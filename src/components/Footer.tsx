import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <div className="site-footer__mark" aria-hidden="true">
            <img className="site-footer__logo" src="/logo-tangki-etam.png" alt="" />
            <span className="site-footer__logo-sep" />
            <img
              className="site-footer__logo site-footer__logo--samarinda"
              src="/img/logo-samarinda-240.png"
              alt=""
            />
          </div>
          <div>
            <p className="site-footer__name">Tangki Etam Samarinda</p>
            <p className="site-footer__tagline">Pantauan BBM oleh petugas SPBU.</p>
          </div>
        </div>

        <div className="site-footer__grid">
          <div className="site-footer__col">
            <p className="site-footer__heading">Tentang</p>
            <p className="site-footer__text">
              Data stok diisi petugas SPBU dan bukan informasi resmi Pertamina.
              Konfirmasi ke SPBU bila ragu.
            </p>
          </div>

          <div className="site-footer__col">
            <p className="site-footer__heading">Info singkat</p>
            <ul className="site-footer__list site-footer__list--meta">
              <li>Zona waktu WITA (UTC+8)</li>
              <li>Data &gt; 3 jam ditandai perlu verifikasi</li>
            </ul>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p className="site-footer__copy">
            &copy; {new Date().getFullYear()} Tangki Etam Samarinda
          </p>
          <p className="site-footer__admin">
            <Link className="site-footer__link" to="/admin">
              Panel Admin
            </Link>
          </p>
        </div>
      </div>
    </footer>
  )
}