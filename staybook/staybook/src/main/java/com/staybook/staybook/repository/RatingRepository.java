package com.staybook.staybook.repository;

import com.staybook.staybook.model.Rating;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RatingRepository extends JpaRepository<Rating, Long> {
    List<Rating> findByRoomIdOrderByCreatedAtDesc(Long roomId);
    List<Rating> findByRoomId(Long roomId);
}
