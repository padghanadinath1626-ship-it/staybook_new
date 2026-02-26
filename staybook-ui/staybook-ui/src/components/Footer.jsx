import React from 'react';

function Footer() {
  return (
    <footer style={{
      marginTop: 60,
      padding: '28px 28px',
      textAlign: 'center',
      background: '#f8fafc',
      borderTop: '1px solid #e2e8f0',
      color: '#64748b',
      fontSize: 14
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, maxWidth: 900, margin: '0 auto' }}>
        <div style={{ textAlign: 'left' }}>
          <div style={{ marginBottom: 6, fontWeight: 700, color: '#334155' }}>© {new Date().getFullYear()} StayBook</div>
          <div style={{ fontSize: 12, color: '#64748b' }}>Premium Hotel & Room Booking System</div>
        </div>

        <div style={{ display: 'flex', gap: 14, alignItems: 'center', justifyContent: 'center' }}>
          <a href="https://www.instagram.com/a_d_i_n_a_t_h_padghan/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" style={{ color: '#e1306c', textDecoration: 'none' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z" stroke="#e1306c" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" stroke="#e1306c" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="18.5" cy="5.5" r="0.5" fill="#e1306c"/></svg>
          </a>

          <a href="https://m.facebook.com/100030368190416/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" style={{ color: '#1877F2', textDecoration: 'none' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M22 12.07C22 6.48 17.52 2 11.93 2S2 6.48 2 12.07c0 4.99 3.66 9.13 8.44 9.95v-7.05H8.08v-2.9h2.36V9.41c0-2.33 1.38-3.62 3.5-3.62.99 0 2.03.18 2.03.18v2.23h-1.14c-1.12 0-1.47.7-1.47 1.42v1.7h2.5l-.4 2.9h-2.1v7.05C18.34 21.2 22 17.06 22 12.07z" fill="#1877F2"/></svg>
          </a>

          <a href="https://www.snapchat.com/add/adinath_padgh22" target="_blank" rel="noopener noreferrer" aria-label="Snapchat" style={{ color: '#FFFC00', textDecoration: 'none' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2s3.5.1 5.6 1.1c1.9.9 3.4 2.6 3.4 5 0 0-.2 4.1-3.6 5.1 0 0-1.8.6-1.8 1.8 0 1 .9 1.6 1.8 1.7 0 0 1.3.2 1.8.8.4.5.2 1.2-.6 1.5-1 .4-3 .9-6.6.9s-5.6-.5-6.6-.9c-.8-.3-1-.9-.6-1.5.5-.6 1.8-.8 1.8-.8.9-.1 1.8-.7 1.8-1.7 0-1.2-1.8-1.8-1.8-1.8C3.2 15.2 3 11.1 3 11.1 3 8.7 4.6 7 6.5 6.1 8.6 5.1 12 5 12 5V2z" fill="#FFFC00"/></svg>
          </a>

          <a href="https://youtube.com/channel/UC7rIeCupAPgFnNbwpSfJIUw" target="_blank" rel="noopener noreferrer" aria-label="YouTube" style={{ color: '#FF0000', textDecoration: 'none' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M23.5 6.2s-.2-1.6-.8-2.3c-.8-1-1.7-1-2.1-1.1C16.5 2.5 12 2.5 12 2.5h-.1s-4.5 0-8.5.3c-.4 0-1.3.1-2.1 1.1-.6.7-.8 2.3-.8 2.3S0 8 0 9.8v2.5C0 14.1.2 15.7.2 15.7s.2 1.6.8 2.3c.8 1 1.8 1 2.3 1.1 1.7.2 7.3.3 7.3.3s4.5 0 8.5-.3c.4 0 1.3-.1 2.1-1.1.6-.7.8-2.3.8-2.3s.2-1.6.2-3.4V9.8c0-1.8-.2-3.6-.2-3.6z" fill="#FF0000"/><path d="M9.8 15.1V8.9l5.6 3.1-5.6 3.1z" fill="#fff"/></svg>
          </a>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>Built with ❤️ for seamless hotel bookings</div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
