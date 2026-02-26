import React, { useState } from 'react';
import RoomService from '../services/RoomService';

export default function RatingForm({ roomId, userId, onSubmitted }) {
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!rating) { setError('Please select a rating'); return; }
    setLoading(true);
    try {
      const payload = { room: { id: roomId }, user: { id: userId }, rating, review };
      await RoomService.addRating(payload);
      setRating(0); setReview('');
      if (onSubmitted) onSubmitted();
    } catch (err) {
      console.error('Rating submit error', err);
      setError('Failed to submit rating');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ marginTop: 20 }}>
      <h4 style={{ margin: '8px 0' }}>Leave a Review</h4>
      {error && <div style={{ color: '#b91c1c' }}>{error}</div>}
      <form onSubmit={submit}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          {[1,2,3,4,5].map(s => (
            <button key={s} type="button" onClick={() => setRating(s)} style={{ fontSize: 22, background: 'none', border: 'none', cursor: 'pointer', color: s <= rating ? '#f59e0b' : '#d1d5db' }}>★</button>
          ))}
        </div>
        <textarea value={review} onChange={e=>setReview(e.target.value)} placeholder="Write an optional review" style={{ width: '100%', minHeight: 80 }} />
        <button type="submit" disabled={loading} style={{ marginTop: 8 }}>{loading ? 'Submitting...' : 'Submit Review'}</button>
      </form>
    </div>
  );
}
