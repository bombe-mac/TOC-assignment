import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2 } from 'lucide-react'
import type { TmMove, TuringMachine } from '../../types/automata'
import { ModuleLayout } from '../../components/layout/ModuleLayout'
import { SimulationControls } from '../../components/layout/SimulationControls'
import { TracePanel } from '../../components/layout/TracePanel'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { usePlayback } from '../../hooks/usePlayback'
import { tmExample } from './example'
import { simulateTuringMachine, type TmSimulationResult } from './engine'
import { TagInput } from '../../components/forms/TagInput'

interface TmRow {
  id: string
  from: string
  read: string
  to: string
  write: string
  move: TmMove
}

function rowsFromMachine(machine: TuringMachine): TmRow[] {
  const rows: TmRow[] = []
  Object.entries(machine.transitions).forEach(([from, byRead]) => {
    Object.entries(byRead).forEach(([read, transition]) => {
      rows.push({
        id: `${from}-${read}-${transition.to}-${transition.move}`,
        from,
        read,
        to: transition.to,
        write: transition.write,
        move: transition.move,
      })
    })
  })
  return rows
}

function machineFromForm(
  states: string[],
  tapeAlphabet: string[],
  blankSymbol: string,
  startState: string,
  acceptState: string,
  rejectState: string,
  rows: TmRow[],
): TuringMachine {
  const transitions: TuringMachine['transitions'] = {}

  rows.forEach((row) => {
    if (!row.from || !row.read || !row.to || !row.write) {
      return
    }

    transitions[row.from] = transitions[row.from] ?? {}
    transitions[row.from][row.read] = {
      to: row.to,
      write: row.write,
      move: row.move,
    }
  })

  return {
    states,
    tapeAlphabet,
    blankSymbol,
    startState,
    acceptState,
    rejectState,
    transitions,
  }
}

export function TmModule() {
  const [states, setStates] = useState<string[]>(tmExample.states)
  const [tapeAlphabet, setTapeAlphabet] = useState<string[]>(tmExample.tapeAlphabet)
  const [blankSymbol, setBlankSymbol] = useState(tmExample.blankSymbol)
  const [startState, setStartState] = useState(tmExample.startState)
  const [acceptState, setAcceptState] = useState(tmExample.acceptState)
  const [rejectState, setRejectState] = useState(tmExample.rejectState)
  const [rows, setRows] = useState<TmRow[]>(rowsFromMachine(tmExample))
  const [input, setInput] = useState('0011')
  const [result, setResult] = useState<TmSimulationResult | null>(null)
  const [machine, setMachine] = useState<TuringMachine>(tmExample)
  const [error, setError] = useState<string | null>(null)

  const playback = usePlayback({ totalSteps: result?.steps.length ?? 1, initialSpeed: 1 })
  const current = result?.steps[playback.currentStep]

  const activeCellRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!activeCellRef.current) {
      return
    }

    activeCellRef.current.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    })
  }, [current?.head])

  const tapeRange = useMemo(() => {
    if (!result || result.steps.length === 0) {
      return []
    }

    let min = Number.POSITIVE_INFINITY
    let max = Number.NEGATIVE_INFINITY

    result.steps.forEach((step) => {
      step.tapeView.forEach((cell) => {
        min = Math.min(min, cell.index)
        max = Math.max(max, cell.index)
      })
      min = Math.min(min, step.head - 4)
      max = Math.max(max, step.head + 4)
    })

    if (!Number.isFinite(min) || !Number.isFinite(max)) {
      return []
    }

    const list: number[] = []
    for (let index = min - 6; index <= max + 6; index += 1) {
      list.push(index)
    }
    return list
  }, [result])

  const currentTape = useMemo(() => {
    const map = new Map<number, string>()
    current?.tapeView.forEach((cell) => map.set(cell.index, cell.symbol))
    return map
  }, [current?.tapeView])

  const traceLines = useMemo(() => {
    if (!result) {
      return []
    }

    return result.steps.map(
      (step) =>
        `Step ${step.step}: q=${step.state}, head=${step.head}, read=${step.read}, write=${step.write}, move=${step.move}`,
    )
  }, [result])

  const shownTrace = traceLines.slice(0, playback.currentStep + 1)

  const simulate = () => {
    const nextMachine = machineFromForm(
      states,
      tapeAlphabet,
      blankSymbol,
      startState,
      acceptState,
      rejectState,
      rows,
    )

    const sim = simulateTuringMachine(nextMachine, input)
    setMachine(nextMachine)
    setResult(sim)
    setError(sim.reason ?? null)
    playback.reset()
    playback.run()
  }

  const loadExample = () => {
    setStates(tmExample.states)
    setTapeAlphabet(tmExample.tapeAlphabet)
    setBlankSymbol(tmExample.blankSymbol)
    setStartState(tmExample.startState)
    setAcceptState(tmExample.acceptState)
    setRejectState(tmExample.rejectState)
    setRows(rowsFromMachine(tmExample))
    setInput('0011')
    const sim = simulateTuringMachine(tmExample, '0011')
    setMachine(tmExample)
    setResult(sim)
    setError(sim.reason ?? null)
    playback.reset()
    playback.run()
  }

  return (
    <ModuleLayout
      title="Turing Machine Simulator"
      subtitle="Single-tape deterministic TM with dynamic tape motion"
      left={
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Machine Inputs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <TagInput label="States" values={states} onChange={setStates} placeholder="q0" />
              <TagInput
                label="Tape Alphabet"
                values={tapeAlphabet}
                onChange={setTapeAlphabet}
                placeholder="0"
              />

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Blank Symbol</p>
                  <Input
                    value={blankSymbol}
                    onChange={(event) => setBlankSymbol(event.target.value)}
                    placeholder="_"
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Start State</p>
                  <select
                    value={startState}
                    onChange={(event) => setStartState(event.target.value)}
                    className="h-10 w-full rounded-xl border border-white/20 bg-slate-950/60 px-3 text-sm text-slate-100"
                  >
                    {states.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Accept State</p>
                  <select
                    value={acceptState}
                    onChange={(event) => setAcceptState(event.target.value)}
                    className="h-10 w-full rounded-xl border border-white/20 bg-slate-950/60 px-3 text-sm text-slate-100"
                  >
                    {states.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Reject State</p>
                  <select
                    value={rejectState}
                    onChange={(event) => setRejectState(event.target.value)}
                    className="h-10 w-full rounded-xl border border-white/20 bg-slate-950/60 px-3 text-sm text-slate-100"
                  >
                    {states.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Input Tape</p>
                <Input value={input} onChange={(event) => setInput(event.target.value)} placeholder="0011" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Transition Rules</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 overflow-x-auto">
              {rows.map((row) => (
                <div
                  key={row.id}
                  className="grid min-w-[560px] grid-cols-[120px_86px_120px_86px_70px_36px] items-center gap-2"
                >
                  <select
                    value={row.from}
                    onChange={(event) =>
                      setRows((prev) =>
                        prev.map((item) =>
                          item.id === row.id ? { ...item, from: event.target.value } : item,
                        ),
                      )
                    }
                    className="h-9 w-full min-w-0 rounded-lg border border-white/20 bg-slate-950/60 px-2 text-xs text-slate-100"
                  >
                    {states.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                  <Input
                    value={row.read}
                    onChange={(event) =>
                      setRows((prev) =>
                        prev.map((item) =>
                          item.id === row.id ? { ...item, read: event.target.value } : item,
                        ),
                      )
                    }
                    className="h-9 min-w-0 text-xs"
                    placeholder="0"
                  />
                  <select
                    value={row.to}
                    onChange={(event) =>
                      setRows((prev) =>
                        prev.map((item) =>
                          item.id === row.id ? { ...item, to: event.target.value } : item,
                        ),
                      )
                    }
                    className="h-9 w-full min-w-0 rounded-lg border border-white/20 bg-slate-950/60 px-2 text-xs text-slate-100"
                  >
                    {states.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                  <Input
                    value={row.write}
                    onChange={(event) =>
                      setRows((prev) =>
                        prev.map((item) =>
                          item.id === row.id ? { ...item, write: event.target.value } : item,
                        ),
                      )
                    }
                    className="h-9 min-w-0 text-xs"
                    placeholder="X"
                  />
                  <select
                    value={row.move}
                    onChange={(event) =>
                      setRows((prev) =>
                        prev.map((item) =>
                          item.id === row.id
                            ? { ...item, move: event.target.value as TmMove }
                            : item,
                        ),
                      )
                    }
                    className="h-9 w-full min-w-0 rounded-lg border border-white/20 bg-slate-950/60 px-2 text-xs text-slate-100"
                  >
                    <option value="L">L</option>
                    <option value="R">R</option>
                    <option value="S">S</option>
                  </select>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 p-0"
                    onClick={() => setRows((prev) => prev.filter((item) => item.id !== row.id))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}

              <Button
                variant="secondary"
                className="w-full"
                onClick={() =>
                  setRows((prev) => [
                    ...prev,
                    {
                      id: crypto.randomUUID(),
                      from: states[0] ?? '',
                      read: tapeAlphabet[0] ?? blankSymbol,
                      to: states[0] ?? '',
                      write: tapeAlphabet[0] ?? blankSymbol,
                      move: 'R',
                    },
                  ])
                }
              >
                <Plus className="mr-2 h-4 w-4" /> Add Rule
              </Button>
            </CardContent>
          </Card>

          <SimulationControls
            isSimulating={playback.isRunning}
            speed={playback.speed}
            onSpeedChange={playback.setSpeed}
            onSimulate={simulate}
            onStep={playback.stepForward}
            onReset={() => {
              playback.reset()
              setResult(null)
              setError(null)
            }}
            onLoadExample={loadExample}
          />

          {error && (
            <p className="rounded-xl border border-rose-300/30 bg-rose-300/10 p-3 text-xs text-rose-100">{error}</p>
          )}
        </div>
      }
      center={
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Animated Tape</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-slate-950/70 px-4 py-6">
                <div className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-[70px] -translate-x-1/2 rounded-lg border border-cyan-300/45 bg-cyan-300/10" />
                <div className="overflow-x-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-cyan-900/50">
                  <div className="flex min-w-max items-center gap-2 px-[40%]">
                    {tapeRange.map((index) => {
                      const symbol = currentTape.get(index) ?? machine.blankSymbol
                      const isHead = index === current?.head

                      return (
                        <motion.div
                          key={`${index}-${symbol}-${isHead ? 'head' : 'body'}`}
                          ref={isHead ? activeCellRef : null}
                          layout
                          transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                          className={`relative flex h-16 w-16 flex-col items-center justify-center rounded-lg border text-xs ${
                            isHead
                              ? 'border-cyan-300 bg-cyan-300/20 text-cyan-100 shadow-[0_0_24px_-8px_rgba(34,211,238,0.85)]'
                              : 'border-white/20 bg-white/5 text-slate-200'
                          }`}
                        >
                          <motion.span
                            key={`${index}-${symbol}`}
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.18 }}
                            className="font-mono text-base"
                          >
                            {symbol}
                          </motion.span>
                          <span className="text-[10px] text-slate-400">{index}</span>
                        </motion.div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <TracePanel accepted={result?.accepted ?? null} title="Execution Trace" lines={shownTrace} />

          <Card>
            <CardHeader>
              <CardTitle>Current Configuration</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 text-sm text-slate-200">
              <p>State: {current ? current.state : '-'}</p>
              <p>Head Index: {current ? current.head : 0}</p>
              <p>Read: {current ? current.read : machine.blankSymbol}</p>
              <p>
                Action: {current ? `${current.write}, ${current.move}` : '-'}
              </p>
            </CardContent>
          </Card>
        </div>
      }
    />
  )
}
