package com.staybook.staybook.service;

import com.staybook.staybook.model.Rating;
import java.util.List;

public interface RatingService {
    Rating addRating(Rating rating);
    List<Rating> getRatingsByRoom(Long roomId);
    double getAverageRating(Long roomId);
    void deleteRating(Long id);
    Rating updateRating(Long id, Rating rating);
}
