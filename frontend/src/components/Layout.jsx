// src/components/Layout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

// Komponen untuk membuat satu butir salju
const Snowflake = () => {
  const style = {
    left: `${Math.random() * 100}vw`, // Posisi horizontal acak
    width: `${Math.random() * 3 + 1}px`, // Ukuran acak (1px - 4px)
    height: `${Math.random() * 3 + 1}px`,
    animationDuration: `${Math.random() * 5 + 5}s`, // Durasi turun acak (5s - 10s)
    animationDelay: `${Math.random() * 5}s`, // Waktu mulai acak
    '--x-start': `${Math.random() * 20 - 10}vw`, // Goyangan awal acak
    '--x-end': `${Math.random() * 20 - 10}vw`,   // Goyangan akhir acak
  };
  return <div className="snowflake" style={style}></div>;
};

const Layout = () => {
  // Membuat 50 butir salju
  const snowflakes = Array.from({ length: 50 }).map((_, i) => <Snowflake key={i} />);

  return (
    <div style={{ background: 'transparent' }}>
      {/* Wadah untuk efek salju */}
      <div className="snow-container">
        {snowflakes}
      </div>

      <Navbar />
      <main className="container my-4" style={{ minHeight: '80vh' }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
