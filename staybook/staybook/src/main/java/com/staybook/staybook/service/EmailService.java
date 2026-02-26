package com.staybook.staybook.service;

public interface EmailService {
    void sendOTPEmail(String email, String otp);
    void sendCheckInReminderEmail(String email, String userName, String roomName, String checkInDate, String bookingId);
    void sendCheckOutReminderEmail(String email, String userName, String roomName, String checkOutDate, String bookingId);
}
