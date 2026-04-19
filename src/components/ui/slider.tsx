import { cn } from '../../utils/cn'

interface SliderProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  className?: string
}

export function Slider({
  value,
  onChange,
  min = 0.2,
  max = 2,
  step = 0.1,
  className,
}: SliderProps) {
  return (
    <div className={cn('flex w-full items-center gap-3', className)}>
      <input
        type="range"
        aria-label="Simulation speed"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="toc-range h-2 min-w-0 flex-1 cursor-pointer appearance-none rounded-full"
      />
      <span className="w-12 shrink-0 text-right text-xs text-slate-300">{value.toFixed(1)}x</span>
    </div>
  )
}
