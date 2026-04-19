import { Plus, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '../ui/button'
import { Input } from '../ui/input'

interface TagInputProps {
  label: string
  values: string[]
  onChange: (values: string[]) => void
  placeholder?: string
}

export function TagInput({ label, values, onChange, placeholder }: TagInputProps) {
  const [draft, setDraft] = useState('')

  const normalized = useMemo(() => [...new Set(values.filter(Boolean))], [values])

  const addTag = () => {
    const trimmed = draft.trim()
    if (!trimmed) {
      return
    }

    if (!normalized.includes(trimmed)) {
      onChange([...normalized, trimmed])
    }
    setDraft('')
  }

  const removeTag = (value: string) => {
    onChange(normalized.filter((item) => item !== value))
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</p>
      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={placeholder}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              addTag()
            }
          }}
        />
        <Button type="button" size="icon" variant="secondary" onClick={addTag}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex min-h-10 flex-wrap gap-2 rounded-xl border border-white/10 bg-slate-950/60 p-2">
        {normalized.length === 0 && <p className="text-xs text-slate-500">No items added.</p>}
        {normalized.map((value) => (
          <span
            key={value}
            className="inline-flex items-center gap-1 rounded-full border border-cyan-300/30 bg-cyan-300/10 px-2.5 py-1 text-xs text-cyan-100"
          >
            {value}
            <button
              type="button"
              onClick={() => removeTag(value)}
              className="rounded-full p-0.5 text-cyan-200 hover:bg-cyan-300/20"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
    </div>
  )
}
