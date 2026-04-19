import { Badge } from '../ui/badge'

interface TracePanelProps {
  accepted: boolean | null
  title: string
  lines: string[]
}

export function TracePanel({ accepted, title, lines }: TracePanelProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-base font-semibold text-slate-100">{title}</h3>
        {accepted !== null && (
          <Badge variant={accepted ? 'success' : 'destructive'}>
            {accepted ? 'Accepted' : 'Rejected'}
          </Badge>
        )}
      </div>

      <div className="h-[26rem] space-y-2 overflow-auto rounded-xl border border-white/10 bg-slate-950/60 p-3 text-xs text-slate-200">
        {lines.length === 0 ? (
          <p className="text-slate-400">Run simulation to see trace logs.</p>
        ) : (
          lines.map((line, index) => (
            <p key={`${line}-${index}`} className="font-mono leading-relaxed text-slate-300">
              {line}
            </p>
          ))
        )}
      </div>
    </div>
  )
}
