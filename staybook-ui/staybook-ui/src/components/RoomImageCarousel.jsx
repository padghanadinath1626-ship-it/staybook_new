import React, { useState } from 'react';
import { getRoomImages } from '../data/images';

export default function RoomImageCarousel({ roomId, images }) {
  const imgs = images && images.length ? images : getRoomImages(roomId);
  const [index, setIndex] = useState(0);

  const prev = () => setIndex((i) => (i - 1 + imgs.length) % imgs.length);
  const next = () => setIndex((i) => (i + 1) % imgs.length);

  return (
    <div style={{ width: '100%', maxWidth: 800 }}>
      <div style={{ position: 'relative', borderRadius: 8, overflow: 'hidden' }}>
        <img src={imgs[index]} alt={`room-${roomId}-${index}`} style={{ width: '100%', height: 'auto', display: 'block' }} />

        <button onClick={prev} aria-label="previous" style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.35)', color: 'white', border: 'none', padding: '8px 10px', borderRadius: 6, cursor: 'pointer' }}>‹</button>
        <button onClick={next} aria-label="next" style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.35)', color: 'white', border: 'none', padding: '8px 10px', borderRadius: 6, cursor: 'pointer' }}>›</button>

        <div style={{ position: 'absolute', right: 12, bottom: 12, background: 'rgba(0,0,0,0.5)', color: 'white', padding: '4px 8px', borderRadius: 12, fontSize: 12 }}>
          {index + 1}/{imgs.length}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 8, overflowX: 'auto' }}>
        {imgs.map((src, i) => (
          <button key={i} onClick={() => setIndex(i)} style={{ border: i === index ? '2px solid #5b4eff' : '1px solid #e2e8f0', padding: 0, borderRadius: 6, background: 'white', cursor: 'pointer' }}>
            <img src={src} alt={`thumb-${i}`} style={{ width: 100, height: 66, objectFit: 'cover', display: 'block', borderRadius: 4 }} />
          </button>
        ))}
      </div>
    </div>
  );
}
