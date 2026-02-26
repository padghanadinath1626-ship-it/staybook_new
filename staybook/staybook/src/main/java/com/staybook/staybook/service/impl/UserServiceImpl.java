package com.staybook.staybook.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.staybook.staybook.dto.LoginRequest;
import com.staybook.staybook.dto.RegisterRequest;
import com.staybook.staybook.dto.SendOTPRequest;
import com.staybook.staybook.dto.VerifyOTPRegisterRequest;
import com.staybook.staybook.model.OTP;
import com.staybook.staybook.model.Role;
import com.staybook.staybook.model.User;
import com.staybook.staybook.repository.OTPRepository;
import com.staybook.staybook.repository.UserRepository;
import com.staybook.staybook.service.EmailService;
import com.staybook.staybook.service.UserService;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository repo;
    private final OTPRepository otpRepo;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    public UserServiceImpl(UserRepository repo, OTPRepository otpRepo, PasswordEncoder passwordEncoder, EmailService emailService) {
        this.repo = repo;
        this.otpRepo = otpRepo;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    @Override
    public User register(RegisterRequest req) {

        // Prevent duplicate email
        if (repo.findByEmail(req.getEmail()).isPresent()) {
            throw new RuntimeException("Email already registered!");
        }

        User u = new User();
        u.setName(req.getName());
        u.setEmail(req.getEmail());
        u.setPassword(passwordEncoder.encode(req.getPassword()));
        u.setRole(Role.USER);

        return repo.save(u);
    }

    @Override
    public void sendOTP(SendOTPRequest request) {
        String email = request.getEmail();

        // Check if email already registered
        if (repo.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email already registered!");
        }

        // Generate OTP
        String otp = generateOTP();

        // Save or update OTP
        OTP otpRecord = otpRepo.findByEmail(email).orElse(new OTP());
        otpRecord.setEmail(email);
        otpRecord.setCode(otp);
        otpRecord.setCreatedAt(LocalDateTime.now());
        otpRecord.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        otpRecord.setUsed(false);

        otpRepo.save(otpRecord);

        // Send OTP to email
        emailService.sendOTPEmail(email, otp);
    }

    @Override
    public User verifyOTPAndRegister(VerifyOTPRegisterRequest request) {
        String email = request.getEmail();
        String otp = request.getOtp();

        // Check if email already registered
        if (repo.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email already registered!");
        }

        // Find OTP record
        OTP otpRecord = otpRepo.findByEmailAndCode(email, otp)
                .orElseThrow(() -> new RuntimeException("Invalid OTP!"));

        // Check if OTP is expired
        if (LocalDateTime.now().isAfter(otpRecord.getExpiresAt())) {
            throw new RuntimeException("OTP has expired!");
        }

        // Check if OTP is already used
        if (otpRecord.isUsed()) {
            throw new RuntimeException("OTP already used!");
        }

        // Mark OTP as used
        otpRecord.setUsed(true);
        otpRepo.save(otpRecord);

        // Create and register user
        User user = new User();
        user.setName(request.getName());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.USER);

        return repo.save(user);
    }

    @Override
    public User login(LoginRequest req) {

        User user = repo.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found!"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid password!");
        }

        return user;
    }

    @Override
    public List<User> getAllUsers() {
        return repo.findAll();
    }

    private String generateOTP() {
        Random random = new Random();
        int otpNumber = 100000 + random.nextInt(900000);
        return String.valueOf(otpNumber);
    }
}
