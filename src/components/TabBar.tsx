import { NavLink } from 'react-router-dom'
import { PumpIcon, UsersIcon } from './icons'

interface TabBarProps {
  variant: 'header' | 'mobile'
}

const items = [
  { to: '/', label: 'Publik', Icon: UsersIcon, end: true },
  { to: '/petugas', label: 'Panel Petugas', Icon: PumpIcon, end: false },
]

export function TabBar({ variant }: TabBarProps) {
  return (
    <nav
      className={variant === 'header' ? 'tabs' : 'mobile-tabbar'}
      aria-label="Navigasi utama"
    >
      {items.map(({ to, label, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            isActive ? 'tab tab--active' : 'tab'
          }
        >
          <Icon width={18} height={18} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
