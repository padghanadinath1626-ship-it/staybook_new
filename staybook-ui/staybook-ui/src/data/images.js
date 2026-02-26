// Hotel and room images - using verified working Unsplash URLs

// Verified working room images
const workingRoomImages = [
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&fit=crop&q=80',
  'https://images.unsplash.com/photo-1617325247661-675ab4b64ae2?w=800&fit=crop&q=80',
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&fit=crop&q=80',
];

// Verified working hotel images
const workingHotelImages = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&fit=crop&q=80',
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&fit=crop&q=80',
];

export const getRoomImages = (roomId) => {
  const roomNum = Number(roomId);
  // Distribute verified images across rooms
  const imageIndex = (roomNum - 1) % workingRoomImages.length;
  return [
    workingRoomImages[imageIndex],
    workingRoomImages[(imageIndex + 1) % workingRoomImages.length],
    workingRoomImages[(imageIndex + 2) % workingRoomImages.length],
    workingRoomImages[(imageIndex + 3) % workingRoomImages.length],
  ];
};

export const getRoomThumbnail = (roomId) => {
  const roomNum = Number(roomId);
  const imageIndex = (roomNum - 1) % workingRoomImages.length;
  return workingRoomImages[imageIndex].replace('w=800', 'w=500');
};

export const getHotelImages = (hotelId) => {
  const hotelNum = Number(hotelId);
  const imageIndex = (hotelNum - 1) % workingHotelImages.length;
  return [
    workingHotelImages[imageIndex],
    workingHotelImages[(imageIndex + 1) % workingHotelImages.length],
    workingHotelImages[(imageIndex + 2) % workingHotelImages.length],
  ];
};

export const getHotelThumbnail = (hotelId) => {
  const hotelNum = Number(hotelId);
  const imageIndex = (hotelNum - 1) % workingHotelImages.length;
  return workingHotelImages[imageIndex].replace('w=800', 'w=500');
};
