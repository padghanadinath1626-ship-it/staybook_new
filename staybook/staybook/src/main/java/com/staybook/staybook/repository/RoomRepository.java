package com.staybook.staybook.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.staybook.staybook.model.Room;

public interface RoomRepository extends JpaRepository<Room, Long> {
    void deleteByHotelId(Long hotelId);
}
