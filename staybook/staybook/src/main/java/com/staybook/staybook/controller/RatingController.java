package com.staybook.staybook.controller;

import com.staybook.staybook.model.Rating;
import com.staybook.staybook.service.RatingService;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ratings")
@CrossOrigin(origins = "http://localhost:5173")
public class RatingController {

    private final RatingService ratingService;

    public RatingController(RatingService ratingService) {
        this.ratingService = ratingService;
    }

    @PostMapping
    public Rating addRating(@RequestBody Rating rating) {
        return ratingService.addRating(rating);
    }

    @GetMapping("/room/{roomId}")
    public List<Rating> getRatingsByRoom(@PathVariable Long roomId) {
        return ratingService.getRatingsByRoom(roomId);
    }

    @GetMapping("/room/{roomId}/average")
    public Map<String, Object> getAverageRating(@PathVariable Long roomId) {
        List<Rating> ratings = ratingService.getRatingsByRoom(roomId);
        double average = ratingService.getAverageRating(roomId);
        Map<String, Object> response = new HashMap<>();
        response.put("average", average);
        response.put("count", ratings.size());
        response.put("ratings", ratings);
        return response;
    }

    @DeleteMapping("/{id}")
    public void deleteRating(@PathVariable Long id) {
        ratingService.deleteRating(id);
    }

    @PutMapping("/{id}")
    public Rating updateRating(@PathVariable Long id, @RequestBody Rating rating) {
        return ratingService.updateRating(id, rating);
    }
}
