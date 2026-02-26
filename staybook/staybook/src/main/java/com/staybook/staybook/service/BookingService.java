package com.staybook.staybook.service;

import com.staybook.staybook.model.Booking;
import java.util.List;

public interface BookingService {
    Booking createBooking(Booking booking);
    List<Booking> getBookingsByUser(Long userId);
    void cancelBooking(Long bookingId);

}
