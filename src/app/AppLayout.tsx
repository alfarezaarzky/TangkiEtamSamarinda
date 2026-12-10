import { Outlet, useLocation } from 'react-router-dom'
import { AmbientDecorations } from '../components/AmbientDecorations'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { TabBar } from '../components/TabBar'
import { useRealtime } from '../hooks/useRealtime'

export function AppLayout() {
  useRealtime()
  const { pathname } = useLocation()
  const isAdmin = pathname.startsWith('/admin')

  return (
    <div className={isAdmin ? 'app-shell app-shell--admin' : 'app-shell'}>
      <AmbientDecorations />
      <Header />
      <main className="main-content">
        <Outlet />
      </main>
      {!isAdmin && <Footer />}
      <TabBar variant="mobile" />
    </div>
  )
}