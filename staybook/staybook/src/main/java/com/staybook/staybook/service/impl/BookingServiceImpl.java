package com.staybook.staybook.service.impl;

import com.staybook.staybook.model.Booking;
import com.staybook.staybook.model.Room;
import com.staybook.staybook.repository.BookingRepository;
import com.staybook.staybook.repository.RoomRepository;
import com.staybook.staybook.service.BookingService;
import org.springframework.stereotype.Service;

import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class BookingServiceImpl implements BookingService {

    private final BookingRepository bookingRepo;
    private final RoomRepository roomRepo;

    public BookingServiceImpl(BookingRepository bookingRepo, RoomRepository roomRepo) {
        this.bookingRepo = bookingRepo;
        this.roomRepo = roomRepo;
    }

    @Override
    public Booking createBooking(Booking booking) {

        Room room = roomRepo
                .findById(booking.getRoom().getId())
                .orElseThrow(() -> new RuntimeException("Room not found"));

        long days = ChronoUnit.DAYS.between(
                booking.getStartDate(),
                booking.getEndDate());

        if (days <= 0) {
            throw new RuntimeException(
                    "Invalid booking dates");
        }

        booking.setRoom(room);
        booking.setTotalPrice(room.getPrice() * days);
        booking.setPaymentStatus("PENDING");

        return bookingRepo.save(booking);
    }

    @Override
    public List<Booking> getBookingsByUser(Long userId) {

        return bookingRepo.findByUserIdAndStatusNot(
                userId,
                "CANCELLED");
    }

    @Override
    public void cancelBooking(Long bookingId) {

        Booking booking = bookingRepo.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        booking.setStatus("CANCELLED");

        bookingRepo.save(booking);
    }

}
