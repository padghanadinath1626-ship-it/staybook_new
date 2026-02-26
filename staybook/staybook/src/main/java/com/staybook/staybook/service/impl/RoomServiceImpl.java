package com.staybook.staybook.service.impl;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.staybook.staybook.model.Hotel;
import com.staybook.staybook.model.Room;
import com.staybook.staybook.repository.HotelRepository;
import com.staybook.staybook.repository.RoomRepository;
import com.staybook.staybook.repository.BookingRepository;
import com.staybook.staybook.service.RoomService;

@Service
public class RoomServiceImpl implements RoomService {

    private final RoomRepository roomRepo;
    private final HotelRepository hotelRepo;
    private final BookingRepository bookingRepo;

    public RoomServiceImpl(RoomRepository roomRepo, HotelRepository hotelRepo, BookingRepository bookingRepo) {
        this.roomRepo = roomRepo;
        this.hotelRepo = hotelRepo;
        this.bookingRepo = bookingRepo;
    }

    @Override
    public Room addRoom(Room room) {
        return roomRepo.save(room);
    }

    @Override
    public List<Room> getRoomsByHotel(Long hotelId) {
        Hotel hotel = hotelRepo.findById(hotelId).orElse(null);
        return roomRepo.findAll()
                .stream()
                .filter(r -> r.getHotel().getId().equals(hotelId))
                .toList();
    }

    @Override
    public List<Room> getAllRooms() {
        return roomRepo.findAll();
    }

    @Override
    @Transactional
    public void deleteRoom(Long id) {
        // Remove bookings referencing this room first
        bookingRepo.deleteByRoomId(id);
        roomRepo.deleteById(id);
    }
}
