import { AppRouter } from './app/router'
import { InteractionFX } from './components/InteractionFX'
import { ScrollProgress } from './components/ScrollProgress'
import { SmoothScroll } from './components/SmoothScroll'

function App() {
  return (
    <>
      <ScrollProgress />
      <SmoothScroll />
      <InteractionFX />
      <AppRouter />
    </>
  )
}

export default App
