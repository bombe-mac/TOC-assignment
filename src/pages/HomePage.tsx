import { motion } from 'framer-motion'
import {
  CircleDot,
  MoveRight,
  Network,
  ScrollText,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import LineWaves from '../components/background/LineWaves'

const cards = [
  {
    title: 'DFA Simulator',
    description:
      'Deterministic finite automata execution with transition-by-transition visualization and formal acceptance checks.',
    href: '/dfa',
    icon: CircleDot,
  },
  {
    title: 'NFA Simulator',
    description:
      'Explore nondeterministic state sets, epsilon closures, and compare equivalent DFA constructions.',
    href: '/nfa',
    icon: Network,
  },
  {
    title: 'PDA Simulator',
    description:
      'Track stack evolution, nondeterministic branches, and acceptance by final state or empty stack.',
    href: '/pda',
    icon: MoveRight,
  },
  {
    title: 'Turing Machine',
    description:
      'Observe tape updates, head movement, and halting behavior with a cinematic execution timeline.',
    href: '/tm',
    icon: ScrollText,
  },
]

export function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-6 sm:px-6 sm:py-8">
      <div className="pointer-events-none absolute inset-0">
        <LineWaves
          speed={0.3}
          innerLineCount={32}
          outerLineCount={36}
          warpIntensity={1}
          rotation={-45}
          edgeFadeWidth={0}
          colorCycleSpeed={1}
          brightness={0.16}
          color1="#ffffff"
          color2="#ffffff"
          color3="#ffffff"
          enableMouseInteraction
          mouseInfluence={2}
          className="h-full w-full"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(255,255,255,0.08),transparent_38%),radial-gradient(circle_at_90%_8%,rgba(255,255,255,0.05),transparent_32%),linear-gradient(to_bottom,rgba(2,6,23,0.86),rgba(2,6,23,0.9))]" />

      <div className="relative z-10 mx-auto max-w-7xl space-y-8">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="px-6 py-10 text-center"
        >
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-slate-50 md:text-6xl">
            AutomataX
          </h1>
          <p className="mx-auto mt-4 max-w-3xl text-base text-slate-300 md:text-lg">
            Theory of Computation can feel abstract on paper. AutomataX brings it to life. Build and simulate DFAs and NFAs to understand language recognition, experiment with PDAs to see how a stack unlocks context-free power, and run Turing Machines to witness the most powerful model of computation in action. Whether you're a student or a curious mind, AutomataX makes the invisible mechanics of computation visible.
          </p>
        </motion.section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2">
          {cards.map((card, index) => {
            const Icon = card.icon
            return (
              <motion.div
                key={card.href}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.35 }}
              >
                <Link
                  to={card.href}
                  className="group block h-full rounded-2xl border border-white/20 bg-gradient-to-b from-white/[0.08] to-white/[0.03] p-5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/35 hover:shadow-[0_18px_45px_-25px_rgba(255,255,255,0.28)]"
                >
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/25 bg-white/10 text-slate-100 transition-colors group-hover:bg-white/20">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="font-heading text-xl font-semibold text-slate-100">{card.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{card.description}</p>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-slate-200">
                    Open Module
                  </p>
                </Link>
              </motion.div>
            )
          })}
        </section>
      </div>
    </div>
  )
}
