package com.staybook.staybook.controller;

import com.staybook.staybook.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private EmailService emailService;

    /**
     * Send check-in reminder email (24 hours before)
     */
    @PostMapping("/send-checkin-email")
    public ResponseEntity<Map<String, String>> sendCheckInEmail(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String bookingId = request.get("bookingId");
            String roomName = request.get("roomName");
            String checkInDate = request.get("checkInDate");
            String userName = request.get("userName");

            if (email == null || email.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email is required"));
            }

            emailService.sendCheckInReminderEmail(
                email,
                userName != null ? userName : "Guest",
                roomName != null ? roomName : "Your Room",
                checkInDate != null ? checkInDate : "Soon",
                bookingId != null ? bookingId : "N/A"
            );
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Check-in reminder email sent successfully");
            response.put("email", email);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to send check-in email: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Send check-out reminder email (12 hours before)
     */
    @PostMapping("/send-checkout-email")
    public ResponseEntity<Map<String, String>> sendCheckOutEmail(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String bookingId = request.get("bookingId");
            String roomName = request.get("roomName");
            String checkOutDate = request.get("checkOutDate");
            String userName = request.get("userName");

            if (email == null || email.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email is required"));
            }

            emailService.sendCheckOutReminderEmail(
                email,
                userName != null ? userName : "Guest",
                roomName != null ? roomName : "Your Room",
                checkOutDate != null ? checkOutDate : "Soon",
                bookingId != null ? bookingId : "N/A"
            );
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Check-out reminder email sent successfully");
            response.put("email", email);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to send check-out email: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}
