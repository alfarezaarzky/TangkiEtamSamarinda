import { AppRouter } from './app/router'
import { InteractionFX } from './components/InteractionFX'
import { ScrollProgress } from './components/ScrollProgress'

function App() {
  return (
    <>
      <ScrollProgress />
      <InteractionFX />
      <AppRouter />
    </>
  )
}

export default App
