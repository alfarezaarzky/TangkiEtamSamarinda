import { Link } from 'react-router-dom'
import { TabBar } from './TabBar'
import { ThemeToggle } from './ThemeToggle'

export function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="brand" to="/" aria-label="Tangki Etam Samarinda, ke halaman publik">
          <span className="brand__logos" aria-hidden="true">
            <span className="brand__logo-frame">
              <img className="brand__img" src="/logo-tangki-etam.png" alt="" />
            </span>
            <span className="brand__logo-frame brand__logo-frame--samarinda">
              <img
                className="brand__img brand__img--samarinda"
                src="/img/logo-samarinda-240.png"
                alt="Logo Kota Samarinda"
              />
            </span>
          </span>
          <span className="brand__text">
            <span className="brand__name">Tangki Etam</span>
            <span className="brand__tagline">Pantauan BBM · Samarinda</span>
          </span>
        </Link>
        <div className="site-header__nav">
          <TabBar variant="header" />
          <div className="site-header__actions">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  )
}
