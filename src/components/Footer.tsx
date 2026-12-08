import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <p>
          Data stok diisi langsung oleh petugas SPBU dan bukan informasi resmi Pertamina.
          Selalu konfirmasi ke SPBU bila ragu.
        </p>
        <p className="site-footer__links">
          <span>Tangki Etam Samarinda &middot; Zona Waktu WITA (UTC+8)</span>
          <span aria-hidden="true">&middot;</span>
          <Link to="/admin">Panel Admin</Link>
        </p>
      </div>
    </footer>
  )
}
