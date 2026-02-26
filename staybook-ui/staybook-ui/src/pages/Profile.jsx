import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getDisplayRole, getRoleFromStorage } from "../utils/auth";

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [photo, setPhoto] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    const userPhoto = localStorage.getItem(`userPhoto_${userData.id}`) || null;
    setUser(userData);
    setName(userData.name || '');
    setEmail(userData.email || '');
    setPhone(userData.phone || '');
    if (userPhoto) {
      setPhoto(userPhoto);
    }
  }, []);

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      setMessage('Name cannot be empty');
      return;
    }

    const updatedUser = {
      ...user,
      name,
      email,
      phone
    };
    
    localStorage.setItem('user', JSON.stringify(updatedUser));
    if (photo) {
      localStorage.setItem(`userPhoto_${user.id}`, photo);
    }
    
    setUser(updatedUser);
    setIsEditing(false);
    setMessage('Profile updated successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleCancel = () => {
    setName(user.name || '');
    setEmail(user.email || '');
    setPhone(user.phone || '');
    setIsEditing(false);
  };

  if (!user) {
    return (
      <div className="form-container">
        <p style={{ textAlign: 'center', color: '#999' }}>Loading...</p>
      </div>
    );
  }

  return (
    <div className="page">
      <div style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)', padding: '20px', borderRadius: '10px', marginBottom: '20px', textAlign: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.6em', color: '#000', fontWeight: 800 }}>👤 Profile</h1>
      </div>

      <div style={{ maxWidth: '500px', margin: '0 auto', background: 'white', padding: '25px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        
        {message && (
          <div style={{ padding: '10px', background: '#d4edda', color: '#155724', borderRadius: '4px', marginBottom: '15px', fontSize: '13px', textAlign: 'center' }}>
            {message}
          </div>
        )}

        {/* Profile Photo Section */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            background: photo ? '' : '#e2e8f0',
            backgroundImage: photo ? `url(${photo})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            margin: '0 auto',
            border: '3px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '40px'
          }}>
            {!photo && '📷'}
          </div>
          
          {isEditing && (
            <div style={{ marginTop: '10px' }}>
              <input 
                type="file" 
                accept="image/*" 
                onChange={handlePhotoUpload}
                style={{ fontSize: '12px', color: '#666' }}
              />
            </div>
          )}
        </div>

        {/* Profile Info */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '5px' }}>Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!isEditing}
              style={{
                width: '100%',
                padding: '10px',
                border: isEditing ? '1px solid #ddd' : 'none',
                borderRadius: '4px',
                background: isEditing ? 'white' : '#f5f5f5',
                fontSize: '14px',
                color: '#333',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '5px' }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={!isEditing}
              style={{
                width: '100%',
                padding: '10px',
                border: isEditing ? '1px solid #ddd' : 'none',
                borderRadius: '4px',
                background: isEditing ? 'white' : '#f5f5f5',
                fontSize: '14px',
                color: '#333',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '5px' }}>Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={!isEditing}
              placeholder="Optional"
              style={{
                width: '100%',
                padding: '10px',
                border: isEditing ? '1px solid #ddd' : 'none',
                borderRadius: '4px',
                background: isEditing ? 'white' : '#f5f5f5',
                fontSize: '14px',
                color: '#333',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '5px' }}>Role</label>
            <div style={{ padding: '10px', background: '#f5f5f5', borderRadius: '4px', fontSize: '14px', color: '#333' }}>
              {getDisplayRole(getRoleFromStorage() || user.role, "User")}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '10px' }}>
          {!isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(true)}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: '#5b4eff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Edit Profile
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: '#ddd',
                  color: '#333',
                  border: 'none',
                  borderRadius: '4px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Back
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleSave}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: '#059669',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Save
              </button>
              <button
                onClick={handleCancel}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;
