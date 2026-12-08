import { Outlet } from 'react-router-dom'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { IntroSplash } from '../components/IntroSplash'
import { TabBar } from '../components/TabBar'
import { useRealtime } from '../hooks/useRealtime'

export function AppLayout() {
  useRealtime()

  return (
    <div className="app-shell">
      <IntroSplash />
      <Header />
      <main className="main-content">
        <Outlet />
      </main>
      <Footer />
      <TabBar variant="mobile" />
    </div>
  )
}
