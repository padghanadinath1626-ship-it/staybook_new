package com.staybook.staybook.service.impl;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import jakarta.mail.internet.MimeMessage;
import org.springframework.stereotype.Service;

import com.staybook.staybook.service.EmailService;

@Service
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    public EmailServiceImpl(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Override
    public void sendOTPEmail(String email, String otp) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject("StayBook Registration - Your OTP");
            message.setText("Dear User,\n\n"
                    + "Your One-Time Password (OTP) for StayBook registration is:\n\n"
                    + "OTP: " + otp + "\n\n"
                    + "This OTP will expire in 10 minutes.\n"
                    + "Please do not share this OTP with anyone.\n\n"
                    + "If you did not request this OTP, please ignore this email.\n\n"
                    + "Best regards,\n"
                    + "StayBook Team");
            message.setFrom("noreply@staybook.com");

            mailSender.send(message);
        } catch (Exception e) {
            throw new RuntimeException("Failed to send OTP email: " + e.getMessage());
        }
    }

    @Override
    public void sendCheckInReminderEmail(String email, String userName, String roomName, String checkInDate, String bookingId) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);

            helper.setTo(email);
            helper.setSubject("Check-in Reminder - StayBook");
            
            String htmlContent = String.format(
                "<html><body style='font-family: Arial, sans-serif; background-color: #f5f5f5;'>" +
                "<div style='max-width: 600px; margin: 20px auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);'>" +
                "<h2 style='color: #5b4eff; text-align: center;'>🏨 Check-in Reminder - StayBook</h2>" +
                "<p style='font-size: 16px; color: #333;'>Hi <strong>%s</strong>,</p>" +
                "<p style='font-size: 15px; color: #555;'>Your check-in at <strong>%s</strong> is approaching soon!</p>" +
                "<div style='background-color: #f0f4ff; padding: 20px; border-radius: 8px; margin: 20px 0;'>" +
                "<p style='margin: 10px 0;'><strong>Booking Details:</strong></p>" +
                "<p style='margin: 8px 0;'>📍 <strong>Room:</strong> %s</p>" +
                "<p style='margin: 8px 0;'>📅 <strong>Check-in Date:</strong> %s</p>" +
                "<p style='margin: 8px 0;'>🎫 <strong>Booking ID:</strong> %s</p>" +
                "</div>" +
                "<p style='font-size: 14px; color: #777;'>Please make sure to arrive before 3:00 PM. If you have any questions, feel free to contact our support team.</p>" +
                "<p style='text-align: center; margin-top: 30px; color: #999; font-size: 12px;'>© 2025 StayBook. All rights reserved.</p>" +
                "</div></body></html>",
                userName, roomName, roomName, checkInDate, bookingId
            );

            helper.setText(htmlContent, true);
            mailSender.send(message);
            System.out.println("Check-in reminder email sent to: " + email);
        } catch (Exception e) {
            System.err.println("Failed to send check-in reminder email: " + e.getMessage());
            e.printStackTrace();
        }
    }

    @Override
    public void sendCheckOutReminderEmail(String email, String userName, String roomName, String checkOutDate, String bookingId) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);

            helper.setTo(email);
            helper.setSubject("Checkout Reminder - StayBook");
            
            String htmlContent = String.format(
                "<html><body style='font-family: Arial, sans-serif; background-color: #f5f5f5;'>" +
                "<div style='max-width: 600px; margin: 20px auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);'>" +
                "<h2 style='color: #5b4eff; text-align: center;'>🔔 Checkout Reminder - StayBook</h2>" +
                "<p style='font-size: 16px; color: #333;'>Hi <strong>%s</strong>,</p>" +
                "<p style='font-size: 15px; color: #555;'>Your checkout at <strong>%s</strong> is approaching soon!</p>" +
                "<div style='background-color: #fff8e1; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #fbbf24;'>" +
                "<p style='margin: 10px 0;'><strong>Checkout Details:</strong></p>" +
                "<p style='margin: 8px 0;'>📍 <strong>Room:</strong> %s</p>" +
                "<p style='margin: 8px 0;'>📅 <strong>Checkout Date:</strong> %s</p>" +
                "<p style='margin: 8px 0;'>🎫 <strong>Booking ID:</strong> %s</p>" +
                "</div>" +
                "<p style='font-size: 14px; color: #777;'>Please complete your checkout by 11:00 AM. Leave your keys at the front desk. Thank you for choosing StayBook!</p>" +
                "<p style='text-align: center; margin-top: 30px; color: #999; font-size: 12px;'>© 2025 StayBook. All rights reserved.</p>" +
                "</div></body></html>",
                userName, roomName, roomName, checkOutDate, bookingId
            );

            helper.setText(htmlContent, true);
            mailSender.send(message);
            System.out.println("Checkout reminder email sent to: " + email);
        } catch (Exception e) {
            System.err.println("Failed to send checkout reminder email: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
