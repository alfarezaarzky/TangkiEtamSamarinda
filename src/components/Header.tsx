import { Link } from 'react-router-dom'
import { TabBar } from './TabBar'
import { ThemeToggle } from './ThemeToggle'

export function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="brand" to="/" aria-label="Tangki Etam Samarinda, ke halaman publik">
          <img className="brand__img" src="/logo-tangki-etam.png" alt="" />
          <img
            className="brand__img brand__img--samarinda"
            src="/img/logo-samarinda-240.png"
            alt="Logo Kota Samarinda"
          />
          <span className="brand__tagline">Pantauan BBM · Samarinda</span>
        </Link>
        <div className="site-header__nav">
          <TabBar variant="header" />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
