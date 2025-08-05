// src/components/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  // Fungsi untuk scroll ke atas
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <footer className="text-white bg-dark pt-5 pb-4">
      <div className="container text-center text-md-start">
        <div className="row text-center text-md-start">

          {/* Kolom 1: Langganan & Brand */}
          <div className="col-md-6 col-lg-3 mx-auto mt-3">
            <h5 className="text-uppercase mb-4 fw-bold" style={{color: '#535bf2'}}>BeritaKeren</h5>
            <h6>Langganan newsletter kami</h6>
            <div className="input-group mb-3">
              <input type="email" className="form-control" placeholder="Email Anda" />
              <button className="btn btn-primary" type="button">Subscribe</button>
            </div>
          </div>

          {/* Kolom 2: Alamat */}
          <div className="col-md-6 col-lg-2 mx-auto mt-3">
            <h6 className="text-uppercase mb-4 fw-bold">Alamat</h6>
            <p>
              Jl. Z.A. Pagar Alam No.99,
              Bandar Lampung, Lampung
            </p>
          </div>

          {/* Kolom 3: Kontak */}
          <div className="col-md-6 col-lg-2 mx-auto mt-3">
            <h6 className="text-uppercase mb-4 fw-bold">Kontak</h6>
            <p><i className="bi bi-telephone-fill me-2"></i> 0812-3456-7890</p>
            <p><i className="bi bi-envelope-fill me-2"></i> kontak@beritakeren.com</p>
            <div>
              <a href="#" className="text-white me-3"><i className="bi bi-facebook fs-4"></i></a>
              <a href="#" className="text-white"><i className="bi bi-instagram fs-4"></i></a>
            </div>
          </div>

          {/* Kolom 4: Pengguna */}
          <div className="col-md-6 col-lg-2 mx-auto mt-3">
            <h6 className="text-uppercase mb-4 fw-bold">Pengguna</h6>
            {/* Ganti link ini sesuai dengan rute login/daftar Anda nanti */}
            <p><Link to="/profil" className="text-white text-decoration-none"><i className="bi bi-box-arrow-in-right me-2"></i> Masuk</Link></p>
            <p><Link to="/profil" className="text-white text-decoration-none"><i className="bi bi-person-plus-fill me-2"></i> Daftar</Link></p>
          </div>
        </div>

        <hr className="mb-4" />

        {/* Baris Copyright & Tombol Scroll ke Atas */}
        <div className="d-flex justify-content-between align-items-center">
          <p className="mb-0">
            &copy; {currentYear} BeritaKeren. Hak Cipta Dilindungi.
          </p>
          <button onClick={scrollToTop} className="btn btn-primary">
            <i className="bi bi-arrow-up"></i>
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;