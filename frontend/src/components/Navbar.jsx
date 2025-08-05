// src/components/Navbar.jsx
import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jwtDecode } from 'jwt-decode';

const Navbar = () => {
  const { token, logout } = useAuth();
  const userRole = token ? jwtDecode(token).role : null;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark fixed-top">
      <div className="container-fluid">

        {/* BAGIAN KIRI: Logo */}
        <Link className="navbar-brand" to="/">
          Kosuke News
        </Link>

        {/* Tombol Hamburger */}
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Wrapper untuk semua item yang akan di-collapse */}
        <div className="collapse navbar-collapse" id="navbarNav">

          {/* BAGIAN TENGAH: Menu Navigasi */}
          <ul className="navbar-nav mx-auto">
            <li className="nav-item">
              <NavLink className="nav-link" to="/">BERANDA</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/berita">BERITA</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/edukasi">EDUKASI</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/tentang-kami">TENTANG KAMI</NavLink>
            </li>
          </ul>

          {/* BAGIAN KANAN: Tombol Profil */}
          <div className="d-flex">
          {token ? (
            // Jika ada token (sudah login)
            <>
            {/* Link dinamis berdasarkan peran */}
            <Link to={userRole === 'ADMIN' ? '/admin/dashboard' : '/dashboard'} className="btn btn-primary me-2">
              Dasbor
            </Link>
            <button onClick={logout} className="btn btn-outline-light">Logout</button>
          </>
          ) : (
            // Jika tidak ada token (belum login)
            <Link to="/login" className="btn btn-outline-light">
              👤 Masuk / Daftar
            </Link>
          )}
        </div>


        </div>
      </div>
    </nav>
  );
};

export default Navbar;