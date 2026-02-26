package com.staybook.staybook.controller;

import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

import com.staybook.staybook.dto.LoginRequest;
import com.staybook.staybook.dto.RegisterRequest;
import com.staybook.staybook.dto.SendOTPRequest;
import com.staybook.staybook.dto.VerifyOTPRegisterRequest;
import com.staybook.staybook.model.User;
import com.staybook.staybook.security.JwtUtil;
import com.staybook.staybook.service.UserService;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    private final UserService service;
    private final JwtUtil jwtUtil;

    public UserController(UserService service, JwtUtil jwtUtil) {
        this.service = service;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    public User register(@RequestBody RegisterRequest req) {
        return service.register(req);
    }

    @PostMapping("/send-otp")
    public Map<String, String> sendOTP(@RequestBody SendOTPRequest req) {
        service.sendOTP(req);
        return Map.of("message", "OTP sent successfully to your email");
    }

    @PostMapping("/verify-otp-register")
    public Map<String, Object> verifyOTPAndRegister(@RequestBody VerifyOTPRegisterRequest req) {
        User user = service.verifyOTPAndRegister(req);
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().toString());

        return Map.of(
                "id", user.getId(),
                "email", user.getEmail(),
                "name", user.getName(),
                "role", user.getRole().toString(),
                "message", "Registration successful",
                "token", token
        );
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody LoginRequest req) {
        User user = service.login(req);
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().toString());
        
        return Map.of(
                "id", user.getId(),
                "email", user.getEmail(),
                "name", user.getName(),
                "role", user.getRole().toString(),
                "token", token
        );
    }

    @GetMapping
    public List<User> getAll() {
        return service.getAllUsers();
    }
}
