import { useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import type { PDAMachine, PdaAcceptanceMode } from '../../types/automata'
import { ModuleLayout } from '../../components/layout/ModuleLayout'
import { SimulationControls } from '../../components/layout/SimulationControls'
import { TracePanel } from '../../components/layout/TracePanel'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { usePlayback } from '../../hooks/usePlayback'
import { pdaExample } from './example'
import { simulatePda, type PdaSimulationResult } from './engine'
import { MultiSelectChips } from '../../components/forms/MultiSelectChips'
import { TagInput } from '../../components/forms/TagInput'

interface PdaRow {
  id: string
  from: string
  input: string
  stackTop: string
  to: string
  replacement: string
}

function rowsFromMachine(machine: PDAMachine): PdaRow[] {
  return machine.transitions.map((transition, index) => ({
    id: `${transition.from}-${index}`,
    from: transition.from,
    input: transition.input ?? 'ε',
    stackTop: transition.stackTop ?? 'ε',
    to: transition.to,
    replacement: transition.stackReplacement || 'ε',
  }))
}

function machineFromForm(
  states: string[],
  inputAlphabet: string[],
  stackAlphabet: string[],
  startState: string,
  initialStackSymbol: string,
  acceptStates: string[],
  acceptanceMode: PdaAcceptanceMode,
  rows: PdaRow[],
): PDAMachine {
  return {
    states,
    inputAlphabet,
    stackAlphabet,
    startState,
    initialStackSymbol,
    acceptStates,
    acceptanceMode,
    transitions: rows.map((row) => ({
      from: row.from,
      input: row.input === 'ε' || row.input === '' ? null : row.input,
      stackTop: row.stackTop === 'ε' || row.stackTop === '' ? null : row.stackTop,
      to: row.to,
      stackReplacement: row.replacement || 'ε',
    })),
  }
}

export function PdaModule() {
  const [states, setStates] = useState<string[]>(pdaExample.states)
  const [inputAlphabet, setInputAlphabet] = useState<string[]>(pdaExample.inputAlphabet)
  const [stackAlphabet, setStackAlphabet] = useState<string[]>(pdaExample.stackAlphabet)
  const [startState, setStartState] = useState(pdaExample.startState)
  const [initialStackSymbol, setInitialStackSymbol] = useState(pdaExample.initialStackSymbol)
  const [acceptStates, setAcceptStates] = useState<string[]>(pdaExample.acceptStates)
  const [acceptanceMode, setAcceptanceMode] = useState<PdaAcceptanceMode>(pdaExample.acceptanceMode)
  const [rows, setRows] = useState<PdaRow[]>(rowsFromMachine(pdaExample))
  const [input, setInput] = useState('aaabbb')
  const [result, setResult] = useState<PdaSimulationResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const playback = usePlayback({ totalSteps: result?.steps.length ?? 1, initialSpeed: 1 })
  const current = result?.steps[playback.currentStep]

  const traceLines = useMemo(() => {
    if (!result) {
      return []
    }

    return result.steps.map((step) => {
      const stackText = step.config.stack.length > 0 ? step.config.stack.join('') : 'ε'
      return `Step ${step.step}: q=${step.config.state}, i=${step.config.inputIndex}, stack=${stackText} :: ${step.action}`
    })
  }, [result])

  const shownTrace = traceLines.slice(0, playback.currentStep + 1)

  const simulate = () => {
    const machine = machineFromForm(
      states,
      inputAlphabet,
      stackAlphabet,
      startState,
      initialStackSymbol,
      acceptStates,
      acceptanceMode,
      rows,
    )

    const sim = simulatePda(machine, input)
    setResult(sim)
    setError(sim.reason ?? null)
    playback.reset()
    playback.run()
  }

  const loadExample = () => {
    setStates(pdaExample.states)
    setInputAlphabet(pdaExample.inputAlphabet)
    setStackAlphabet(pdaExample.stackAlphabet)
    setStartState(pdaExample.startState)
    setInitialStackSymbol(pdaExample.initialStackSymbol)
    setAcceptStates(pdaExample.acceptStates)
    setAcceptanceMode(pdaExample.acceptanceMode)
    setRows(rowsFromMachine(pdaExample))
    setInput('aaabbb')
    const sim = simulatePda(pdaExample, 'aaabbb')
    setResult(sim)
    setError(sim.reason ?? null)
    playback.reset()
    playback.run()
  }

  return (
    <ModuleLayout
      title="PDA Simulator"
      subtitle="Stack-driven nondeterministic computation"
      left={
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Machine Inputs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <TagInput label="States" values={states} onChange={setStates} placeholder="q0" />
              <TagInput
                label="Input Alphabet"
                values={inputAlphabet}
                onChange={setInputAlphabet}
                placeholder="a"
              />
              <TagInput
                label="Stack Alphabet"
                values={stackAlphabet}
                onChange={setStackAlphabet}
                placeholder="Z"
              />

              <div className="grid grid-cols-2 gap-2">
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

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Initial Stack Symbol</p>
                  <Input
                    value={initialStackSymbol}
                    onChange={(event) => setInitialStackSymbol(event.target.value)}
                    placeholder="Z"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Acceptance Mode</p>
                <div className="grid grid-cols-3 gap-2">
                  {(['final', 'empty', 'both'] as PdaAcceptanceMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setAcceptanceMode(mode)}
                      className={`rounded-lg border px-2 py-2 text-xs font-semibold uppercase tracking-[0.08em] ${
                        acceptanceMode === mode
                          ? 'border-cyan-300/40 bg-cyan-300/15 text-cyan-100'
                          : 'border-white/15 bg-white/5 text-slate-300 hover:border-cyan-300/30'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <MultiSelectChips
                label="Accept States"
                options={states}
                selected={acceptStates}
                onChange={setAcceptStates}
              />

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Input String</p>
                <Input value={input} onChange={(event) => setInput(event.target.value)} placeholder="aaabbb" />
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
                  className="grid min-w-[620px] grid-cols-[120px_90px_90px_120px_120px_36px] items-center gap-2"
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
                    value={row.input}
                    onChange={(event) =>
                      setRows((prev) =>
                        prev.map((item) =>
                          item.id === row.id ? { ...item, input: event.target.value } : item,
                        ),
                      )
                    }
                    className="h-9 min-w-0 text-xs"
                    placeholder="a or ε"
                  />
                  <Input
                    value={row.stackTop}
                    onChange={(event) =>
                      setRows((prev) =>
                        prev.map((item) =>
                          item.id === row.id ? { ...item, stackTop: event.target.value } : item,
                        ),
                      )
                    }
                    className="h-9 min-w-0 text-xs"
                    placeholder="A or ε"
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
                    value={row.replacement}
                    onChange={(event) =>
                      setRows((prev) =>
                        prev.map((item) =>
                          item.id === row.id ? { ...item, replacement: event.target.value } : item,
                        ),
                      )
                    }
                    className="h-9 min-w-0 text-xs"
                    placeholder="AZ or ε"
                  />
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
                      input: 'ε',
                      stackTop: 'ε',
                      to: states[0] ?? '',
                      replacement: 'ε',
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
              <CardTitle>Current Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-slate-200">
              <p>State: {current?.config.state ?? '-'}</p>
              <p>Input pointer: {current?.config.inputIndex ?? 0}</p>
              <p>Remaining input: {input.slice(current?.config.inputIndex ?? 0) || 'ε'}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stack View (Top to Bottom)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex min-h-56 flex-col items-center justify-start gap-2 rounded-xl border border-white/10 bg-slate-950/60 p-4">
                {(current?.config.stack ?? []).length === 0 ? (
                  <p className="text-sm text-slate-400">Empty stack</p>
                ) : (
                  [...(current?.config.stack ?? [])].reverse().map((symbol, index) => (
                    <div
                      key={`${symbol}-${index}`}
                      className="w-28 rounded-lg border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 text-center font-mono text-sm text-cyan-100"
                    >
                      {symbol}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <TracePanel accepted={result?.accepted ?? null} title="Execution Trace" lines={shownTrace} />
        </div>
      }
    />
  )
}
