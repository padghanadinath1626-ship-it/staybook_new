package com.staybook.staybook.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.staybook.staybook.model.Hotel;

public interface HotelRepository extends JpaRepository<Hotel, Long> {
}
