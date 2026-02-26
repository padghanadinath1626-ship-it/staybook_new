package com.staybook.staybook.repository;

import com.staybook.staybook.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Payment findByRazorpayPaymentId(String razorpayPaymentId);
}
