package com.staybook.staybook.service;

import java.util.List;

import com.staybook.staybook.dto.LoginRequest;
import com.staybook.staybook.dto.RegisterRequest;
import com.staybook.staybook.dto.SendOTPRequest;
import com.staybook.staybook.dto.VerifyOTPRegisterRequest;
import com.staybook.staybook.model.User;

public interface UserService {
    User register(RegisterRequest request);
    User login(LoginRequest request);
    List<User> getAllUsers();
    void sendOTP(SendOTPRequest request);
    User verifyOTPAndRegister(VerifyOTPRegisterRequest request);
}