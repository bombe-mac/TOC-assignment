interface MultiSelectChipsProps {
  label: string
  options: string[]
  selected: string[]
  onChange: (values: string[]) => void
}

export function MultiSelectChips({ label, options, selected, onChange }: MultiSelectChipsProps) {
  const toggle = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((item) => item !== value))
      return
    }

    onChange([...selected, value])
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</p>
      <div className="flex min-h-10 flex-wrap gap-2 rounded-xl border border-white/10 bg-slate-950/60 p-2">
        {options.length === 0 && <p className="text-xs text-slate-500">Add states first.</p>}
        {options.map((value) => {
          const active = selected.includes(value)
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(value)}
              className={`rounded-full border px-2.5 py-1 text-xs transition ${
                active
                  ? 'border-white/60 bg-white/20 text-white ring-1 ring-white/25'
                  : 'border-white/15 bg-white/5 text-slate-300 hover:border-white/35 hover:bg-white/12 hover:text-white'
              }`}
            >
              {active ? `✓ ${value}` : value}
            </button>
          )
        })}
      </div>
    </div>
  )
}
