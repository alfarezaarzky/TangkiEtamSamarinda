import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="not-found">
      <p className="not-found__code">404</p>
      <h1 className="page-title">Halaman tidak ditemukan</h1>
      <p className="state-block__text" style={{ margin: '0.5rem auto 1.5rem' }}>
        Tautan yang Anda buka tidak tersedia atau sudah dipindahkan.
      </p>
      <Link className="btn btn--primary" to="/">
        Kembali ke beranda
      </Link>
    </div>
  )
}
