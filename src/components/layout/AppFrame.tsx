import { motion } from 'framer-motion'
import { House } from 'lucide-react'
import { type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../ui/button'

interface AppFrameProps {
  children: ReactNode
}

export function AppFrame({ children }: AppFrameProps) {
  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-4 sm:px-6 sm:py-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_16%,rgba(255,255,255,0.08),transparent_32%),radial-gradient(circle_at_88%_10%,rgba(255,255,255,0.05),transparent_28%),linear-gradient(to_bottom,rgba(2,6,23,0.84),rgba(2,6,23,0.9))]" />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative z-10 mx-auto flex max-w-[1680px] flex-col gap-4"
      >
        <header className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-white/15 bg-white/[0.06] px-5 py-4 backdrop-blur-xl sm:flex-row sm:items-center">
          <div>
            <Link to="/" className="font-heading text-2xl font-semibold text-slate-100 hover:text-white">
              Universal Automata Simulator
            </Link>
            <p className="text-sm text-slate-300">Formal language and machine simulation studio</p>
          </div>

          <Button asChild variant="secondary">
            <Link to="/">
              <House className="mr-2 h-4 w-4" />
              Home
            </Link>
          </Button>
        </header>

        <div className="grid grid-cols-1 gap-4">
          <section className="h-[calc(100vh-140px)]">{children}</section>
        </div>
      </motion.div>
    </div>
  )
}
