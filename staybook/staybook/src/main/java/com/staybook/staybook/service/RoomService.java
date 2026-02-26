package com.staybook.staybook.service;

import java.util.List;
import com.staybook.staybook.model.Room;

public interface RoomService {
    Room addRoom(Room room);

    List<Room> getRoomsByHotel(Long hotelId);

    List<Room> getAllRooms();

    void deleteRoom(Long id);
}
