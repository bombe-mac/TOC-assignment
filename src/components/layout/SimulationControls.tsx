import { Play, RotateCcw, SkipForward, WandSparkles } from 'lucide-react'
import { Button } from '../ui/button'
import { Slider } from '../ui/slider'

interface SimulationControlsProps {
  isSimulating?: boolean
  speed: number
  onSpeedChange: (value: number) => void
  onSimulate: () => void
  onStep?: () => void
  onReset: () => void
  onLoadExample?: () => void
}

export function SimulationControls({
  isSimulating = false,
  speed,
  onSpeedChange,
  onSimulate,
  onStep,
  onReset,
  onLoadExample,
}: SimulationControlsProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <Button onClick={onSimulate}>
          <Play className="mr-2 h-4 w-4" />
          {isSimulating ? 'Simulating' : 'Simulate'}
        </Button>
        <Button variant="secondary" onClick={onReset}>
          <RotateCcw className="mr-2 h-4 w-4" />
          Reset
        </Button>

        {onStep ? (
          <Button variant="secondary" onClick={onStep}>
            <SkipForward className="mr-2 h-4 w-4" />
            Step
          </Button>
        ) : (
          <div />
        )}

        {onLoadExample ? (
          <Button variant="ghost" onClick={onLoadExample}>
            <WandSparkles className="mr-2 h-4 w-4" />
            Example
          </Button>
        ) : (
          <div />
        )}
      </div>

      <div className="space-y-2 rounded-xl border border-white/15 bg-white/[0.04] p-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">Speed</p>
        <Slider value={speed} onChange={onSpeedChange} />
      </div>
    </div>
  )
}
