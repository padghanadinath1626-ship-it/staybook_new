package com.staybook.staybook.service.impl;

import com.staybook.staybook.model.Rating;
import com.staybook.staybook.model.Room;
import com.staybook.staybook.model.User;
import com.staybook.staybook.repository.RatingRepository;
import com.staybook.staybook.repository.RoomRepository;
import com.staybook.staybook.repository.UserRepository;
import com.staybook.staybook.service.RatingService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class RatingServiceImpl implements RatingService {

    private final RatingRepository ratingRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;

    public RatingServiceImpl(RatingRepository ratingRepository, RoomRepository roomRepository, UserRepository userRepository) {
        this.ratingRepository = ratingRepository;
        this.roomRepository = roomRepository;
        this.userRepository = userRepository;
    }

    @Override
    public Rating addRating(Rating rating) {
        if (rating.getRoom() != null && rating.getRoom().getId() != null) {
            Optional<Room> room = roomRepository.findById(rating.getRoom().getId());
            room.ifPresent(rating::setRoom);
        }

        if (rating.getUser() != null && rating.getUser().getId() != null) {
            Optional<User> user = userRepository.findById(rating.getUser().getId());
            user.ifPresent(rating::setUser);
        }

        return ratingRepository.save(rating);
    }

    @Override
    public List<Rating> getRatingsByRoom(Long roomId) {
        return ratingRepository.findByRoomIdOrderByCreatedAtDesc(roomId);
    }

    @Override
    public double getAverageRating(Long roomId) {
        List<Rating> ratings = ratingRepository.findByRoomId(roomId);
        if (ratings == null || ratings.isEmpty()) return 0.0;
        return ratings.stream().mapToInt(Rating::getRating).average().orElse(0.0);
    }

    @Override
    public void deleteRating(Long id) {
        ratingRepository.deleteById(id);
    }

    @Override
    public Rating updateRating(Long id, Rating rating) {
        Optional<Rating> existing = ratingRepository.findById(id);
        if (existing.isPresent()) {
            Rating r = existing.get();
            r.setRating(rating.getRating());
            r.setReview(rating.getReview());
            return ratingRepository.save(r);
        }
        return null;
    }
}
