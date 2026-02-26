package com.staybook.staybook.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.staybook.staybook.model.OTP;

public interface OTPRepository extends JpaRepository<OTP, Long> {
    Optional<OTP> findByEmailAndCode(String email, String code);
    Optional<OTP> findByEmail(String email);
}
