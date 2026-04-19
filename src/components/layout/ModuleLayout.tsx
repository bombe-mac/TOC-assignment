import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

interface ModuleLayoutProps {
  title: string
  subtitle: string
  left: ReactNode
  center: ReactNode
  right?: ReactNode
}

export function ModuleLayout({ title, subtitle, left, center, right }: ModuleLayoutProps) {
  const hasRight = right !== undefined && right !== null

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className={`grid h-full grid-cols-1 gap-4 ${
        hasRight ? 'lg:grid-cols-[320px_minmax(0,1fr)_320px]' : 'lg:grid-cols-[320px_minmax(0,1fr)]'
      }`}
    >
      <section className="overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-xl">
        <header className="border-b border-white/10 px-5 py-4">
          <h2 className="font-heading text-xl font-semibold text-slate-100">{title}</h2>
          <p className="mt-1 text-sm text-slate-300/80">{subtitle}</p>
        </header>
        <div className="h-[calc(100%-80px)] overflow-auto p-5">{left}</div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-xl">
        <div className="h-full overflow-auto p-4">{center}</div>
      </section>

      {hasRight && (
        <section className="overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-xl">
          <div className="h-full overflow-auto p-5">{right}</div>
        </section>
      )}
    </motion.div>
  )
}
