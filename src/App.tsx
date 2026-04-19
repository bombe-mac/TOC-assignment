import { AnimatePresence, motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AppFrame } from './components/layout/AppFrame'
import { AboutModule } from './modules/about/AboutModule'
import { DfaModule } from './modules/dfa/DfaModule.tsx'
import { NfaModule } from './modules/nfa/NfaModule.tsx'
import { PdaModule } from './modules/pda/PdaModule.tsx'
import { TmModule } from './modules/tm/TmModule.tsx'
import { HomePage } from './pages/HomePage'

function EngineRoute({ children }: { children: ReactNode }) {
  return <AppFrame>{children}</AppFrame>
}

function App() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.22 }}
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/dfa" element={<EngineRoute><DfaModule /></EngineRoute>} />
          <Route path="/nfa" element={<EngineRoute><NfaModule /></EngineRoute>} />
          <Route path="/pda" element={<EngineRoute><PdaModule /></EngineRoute>} />
          <Route path="/tm" element={<EngineRoute><TmModule /></EngineRoute>} />
          <Route path="/about" element={<EngineRoute><AboutModule /></EngineRoute>} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}

export default App
