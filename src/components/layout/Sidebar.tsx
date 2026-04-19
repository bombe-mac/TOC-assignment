import {
  Home,
  BookOpen,
  CircleDot,
  MoveRight,
  Network,
  ScrollText,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { NavLink } from 'react-router-dom'
import { cn } from '../../utils/cn'

const items: Array<{
  key: string
  href: string
  label: string
  icon: ComponentType<{ className?: string }>
}> = [
  { key: 'home', href: '/', label: 'Home', icon: Home },
  { key: 'dfa', href: '/dfa', label: 'DFA', icon: CircleDot },
  { key: 'nfa', href: '/nfa', label: 'NFA', icon: Network },
  { key: 'pda', href: '/pda', label: 'PDA', icon: MoveRight },
  { key: 'tm', href: '/tm', label: 'Turing Machine', icon: ScrollText },
  { key: 'about', href: '/about', label: 'About TOC', icon: BookOpen },
]

export function Sidebar() {
  return (
    <aside className="w-full rounded-2xl border border-white/15 bg-white/[0.05] p-3 backdrop-blur-xl lg:w-64">
      <p className="px-3 pb-3 pt-2 font-heading text-sm uppercase tracking-[0.18em] text-slate-400">
        Modules
      </p>

      <nav className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.key}
              to={item.href}
              className={({ isActive }) =>
                cn(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all',
                  isActive
                    ? 'bg-white/15 text-slate-100 shadow-[0_0_0_1px_rgba(255,255,255,0.35)]'
                    : 'text-slate-300 hover:bg-white/10 hover:text-slate-100',
                )
              }
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}
