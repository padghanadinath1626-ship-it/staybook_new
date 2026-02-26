package com.staybook.staybook.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.staybook.staybook.model.Booking;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
	List<Booking> findByUserIdAndStatusNot(
			Long userId,
			String status);

	// Delete bookings that reference a specific room
	void deleteByRoomId(Long roomId);

	// Delete bookings whose room belongs to a specific hotel
	void deleteByRoom_Hotel_Id(Long hotelId);

	Booking findByRazorpayOrderId(String razorpayOrderId);
}
