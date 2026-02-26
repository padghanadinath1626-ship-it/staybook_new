package com.staybook.staybook.controller;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import com.staybook.staybook.model.Booking;
import com.staybook.staybook.model.Payment;
import com.staybook.staybook.repository.BookingRepository;
import com.staybook.staybook.repository.PaymentRepository;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "http://localhost:5173")
public class PaymentController {

    @Autowired
    private RazorpayClient razorpayClient;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Value("${razorpay.key.secret}")
    private String keySecret;

    @Value("${razorpay.key.id}")
    private String keyId;

    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> data) {
        try {
            Long bookingId = Long.parseLong(data.get("bookingId").toString());
            Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);

            if (bookingOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Booking not found");
            }

            Booking booking = bookingOpt.get();

            // Razorpay logic
            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", (int) (booking.getTotalPrice() * 100)); // Amount in paise
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "txn_" + bookingId);

            Order order = razorpayClient.orders.create(orderRequest);
            String orderId = order.get("id");

            // Update booking with order ID
            booking.setRazorpayOrderId(orderId);
            booking.setPaymentStatus("PENDING");
            bookingRepository.save(booking);

            return ResponseEntity.ok(Map.of(
                    "orderId", orderId,
                    "amount", booking.getTotalPrice() * 100,
                    "key", keyId));

        } catch (RazorpayException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error creating Razorpay order: " + e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error: " + e.getMessage());
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(@RequestBody Map<String, String> data) {
        try {
            String razorpayOrderId = data.get("razorpay_order_id");
            String razorpayPaymentId = data.get("razorpay_payment_id");
            String razorpaySignature = data.get("razorpay_signature");

            // Verify signature
            JSONObject options = new JSONObject();
            options.put("razorpay_order_id", razorpayOrderId);
            options.put("razorpay_payment_id", razorpayPaymentId);
            options.put("razorpay_signature", razorpaySignature);

            boolean isValid = Utils.verifyPaymentSignature(options, keySecret);

            if (isValid) {
                Booking booking = bookingRepository.findByRazorpayOrderId(razorpayOrderId);
                if (booking != null) {
                    booking.setPaymentStatus("PAID");
                    booking.setRazorpayPaymentId(razorpayPaymentId);
                    booking.setStatus("CONFIRMED"); // Auto-confirm after payment
                    bookingRepository.save(booking);

                    // Persist a Payment record for auditing and reporting
                    try {
                        Payment payment = new Payment();
                        payment.setBooking(booking);
                        payment.setRazorpayOrderId(razorpayOrderId);
                        payment.setRazorpayPaymentId(razorpayPaymentId);
                        payment.setAmount(booking.getTotalPrice());
                        payment.setCurrency("INR");
                        payment.setStatus("PAID");
                        payment.setCreatedAt(java.time.LocalDateTime.now());
                        paymentRepository.save(payment);
                    } catch (Exception ex) {
                        // Log but do not fail the whole flow if payment record can't be saved
                        System.err.println("Failed to persist payment record: " + ex.getMessage());
                    }
                    return ResponseEntity.ok("Payment successful");
                } else {
                    return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Booking not found");
                }
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid signature");
            }

        } catch (RazorpayException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error verifying payment: " + e.getMessage());
        }
    }

    @PostMapping("/refund/{bookingId}")
    public ResponseEntity<?> refundBooking(@PathVariable Long bookingId) {
        try {
            Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
            if (bookingOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Booking not found");
            }
            Booking booking = bookingOpt.get();

            if (!"PAID".equals(booking.getPaymentStatus())) {
                return ResponseEntity.badRequest().body("Booking not paid or already refunded");
            }

            // Razorpay Refund
            // Calculate refund amount (e.g., 80% if cancelling) - adhering to 20%
            // cancellation charge mentioned in frontend
            double refundAmount = booking.getTotalPrice() * 0.80;

            JSONObject refundRequest = new JSONObject();
            refundRequest.put("payment_id", booking.getRazorpayPaymentId());
            refundRequest.put("amount", (int) (refundAmount * 100)); // paise
            refundRequest.put("speed", "normal");

            // In a real app, you might want to call refunds.create utilizing the client
            // com.razorpay.Refund refund = razorpayClient.payments.refund(refundRequest);
            // Since Java SDK usage varies slightly by version, standard is payments.refund
            // for older or payments.refund(paymentId, request)

            razorpayClient.payments.refund(refundRequest);

            booking.setPaymentStatus("REFUNDED");
            booking.setStatus("CANCELLED");
            bookingRepository.save(booking);

            return ResponseEntity.ok("Refund initiated successfully");

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Refund failed: " + e.getMessage());
        }
    }
}
