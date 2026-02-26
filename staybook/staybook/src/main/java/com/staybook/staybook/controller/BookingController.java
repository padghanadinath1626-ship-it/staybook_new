package com.staybook.staybook.controller;

import com.staybook.staybook.model.Booking;
import com.staybook.staybook.service.BookingService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    private final BookingService service;

    public BookingController(BookingService service) {
        this.service = service;
    }

    @PostMapping
    public Booking createBooking(@RequestBody Booking booking) {
        return service.createBooking(booking);
    }

    @GetMapping("/user/{userId}")
    public List<Booking> getBookingsByUser(@PathVariable Long userId) {
        return service.getBookingsByUser(userId);
    }
    @DeleteMapping("/{id}")
    public String cancelBooking(
            @PathVariable Long id) {

        service.cancelBooking(id);

        return "Booking cancelled";
    }

}
