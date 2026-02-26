package com.staybook.staybook.service.impl;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.staybook.staybook.model.Hotel;
import com.staybook.staybook.repository.HotelRepository;
import com.staybook.staybook.repository.RoomRepository;
import com.staybook.staybook.repository.BookingRepository;
import com.staybook.staybook.service.HotelService;

@Service
public class HotelServiceImpl implements HotelService {

    private final HotelRepository repo;
    private final RoomRepository roomRepo;
    private final BookingRepository bookingRepo;

    public HotelServiceImpl(HotelRepository repo, RoomRepository roomRepo, BookingRepository bookingRepo) {
        this.repo = repo;
        this.roomRepo = roomRepo;
        this.bookingRepo = bookingRepo;
    }

    @Override
    public Hotel addHotel(Hotel hotel) {
        return repo.save(hotel);
    }

    @Override
    public List<Hotel> getAllHotels() {
        return repo.findAll();
    }

    @Override
    @Transactional
    public void deleteHotel(Long id) {
        // First delete bookings that reference rooms of this hotel
        bookingRepo.deleteByRoom_Hotel_Id(id);
        // Then delete all rooms for this hotel
        roomRepo.deleteByHotelId(id);
        // Then delete the hotel
        repo.deleteById(id);
    }

}
