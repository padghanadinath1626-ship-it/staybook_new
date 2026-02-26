package com.staybook.staybook.service;

import java.util.List;
import com.staybook.staybook.model.Hotel;

public interface HotelService {
    Hotel addHotel(Hotel hotel);

    List<Hotel> getAllHotels();

    void deleteHotel(Long id);
}
