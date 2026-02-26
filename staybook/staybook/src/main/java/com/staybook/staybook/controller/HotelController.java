package com.staybook.staybook.controller;

import java.util.List;
import org.springframework.web.bind.annotation.*;

import com.staybook.staybook.model.Hotel;
import com.staybook.staybook.service.HotelService;

@RestController
@RequestMapping("/api/hotels")
@CrossOrigin(origins = "http://localhost:5173")
public class HotelController {

    private final HotelService service;

    public HotelController(HotelService service) {
        this.service = service;
    }

    @PostMapping
    public Hotel add(@RequestBody Hotel hotel) {
        return service.addHotel(hotel);
    }

    @GetMapping
    public List<Hotel> getAll() {
        return service.getAllHotels();
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.deleteHotel(id);
    }
}
