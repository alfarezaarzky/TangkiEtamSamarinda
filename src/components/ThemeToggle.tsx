import { MoonIcon, SunIcon } from './icons'
import { useTheme } from '../hooks/useTheme'

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-pressed={theme === 'dark'}
      aria-label={theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
      title={theme === 'dark' ? 'Tema terang' : 'Tema gelap'}
    >
      <MoonIcon className="icon-moon" width={18} height={18} />
      <SunIcon className="icon-sun" width={18} height={18} />
    </button>
  )
}
