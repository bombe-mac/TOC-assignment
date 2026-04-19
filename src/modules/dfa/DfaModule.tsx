import { useMemo, useState } from 'react'
import { Plus, Shuffle, Trash2 } from 'lucide-react'
import type { DFAMachine } from '../../types/automata'
import { ModuleLayout } from '../../components/layout/ModuleLayout'
import { SimulationControls } from '../../components/layout/SimulationControls'
import { TracePanel } from '../../components/layout/TracePanel'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { GraphCanvas } from '../../components/visualization/GraphCanvas'
import { usePlayback } from '../../hooks/usePlayback'
import { dfaExample } from './example'
import {
  findUnreachableStates,
  minimizeDfa,
  simulateDfa,
  type DfaSimulationResult,
} from './engine'
import { buildDfaGraph } from '../../utils/graph'
import { randomString } from '../../utils/random'
import { MultiSelectChips } from '../../components/forms/MultiSelectChips'
import { TagInput } from '../../components/forms/TagInput'

interface DfaTransitionRow {
  id: string
  from: string
  symbol: string
  to: string
}

function rowsFromMachine(machine: DFAMachine): DfaTransitionRow[] {
  const rows: DfaTransitionRow[] = []
  Object.entries(machine.transitions).forEach(([from, bySymbol]) => {
    Object.entries(bySymbol).forEach(([symbol, to]) => {
      rows.push({ id: `${from}-${symbol}-${to}`, from, symbol, to })
    })
  })
  return rows
}

function machineFromForm(
  states: string[],
  alphabet: string[],
  startState: string,
  acceptStates: string[],
  rows: DfaTransitionRow[],
): DFAMachine {
  const transitions: DFAMachine['transitions'] = {}
  states.forEach((state) => {
    transitions[state] = {}
  })

  rows.forEach((row) => {
    if (!row.from || !row.symbol || !row.to) {
      return
    }

    transitions[row.from] = transitions[row.from] ?? {}
    transitions[row.from][row.symbol] = row.to
  })

  return {
    states,
    alphabet,
    startState,
    acceptStates,
    transitions,
  }
}

export function DfaModule() {
  const [states, setStates] = useState<string[]>(dfaExample.states)
  const [alphabet, setAlphabet] = useState<string[]>(dfaExample.alphabet)
  const [startState, setStartState] = useState(dfaExample.startState)
  const [acceptStates, setAcceptStates] = useState<string[]>(dfaExample.acceptStates)
  const [rows, setRows] = useState<DfaTransitionRow[]>(rowsFromMachine(dfaExample))
  const [input, setInput] = useState('10101')
  const [result, setResult] = useState<DfaSimulationResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const currentMachine = useMemo(
    () => machineFromForm(states, alphabet, startState, acceptStates, rows),
    [states, alphabet, startState, acceptStates, rows],
  )

  const playback = usePlayback({ totalSteps: result?.steps.length ?? 1, initialSpeed: 1 })
  const activeStep = result?.steps[playback.currentStep]

  const graph = useMemo(() => {
    const activeTransition = activeStep?.symbol
      ? { from: activeStep.from, to: activeStep.to }
      : undefined

    return buildDfaGraph(currentMachine, activeStep?.to, activeTransition)
  }, [activeStep, currentMachine])

  const unreachable = useMemo(() => findUnreachableStates(currentMachine), [currentMachine])
  const minimized = useMemo(() => minimizeDfa(currentMachine), [currentMachine])

  const traceLines = useMemo(() => {
    if (!result) {
      return []
    }

    return result.steps.map(
      (step) =>
        `Step ${step.step}: ${step.symbol ?? 'ε'} :: ${step.from} -> ${step.to} (pointer=${step.pointer})`,
    )
  }, [result])

  const shownTrace = traceLines.slice(0, playback.currentStep + 1)

  const simulate = () => {
    const simulation = simulateDfa(currentMachine, input)
    setResult(simulation)
    setError(simulation.reason ?? null)
    playback.reset()
    playback.run()
  }

  const loadExample = () => {
    setStates(dfaExample.states)
    setAlphabet(dfaExample.alphabet)
    setStartState(dfaExample.startState)
    setAcceptStates(dfaExample.acceptStates)
    setRows(rowsFromMachine(dfaExample))
    setInput('10101')
    const sim = simulateDfa(dfaExample, '10101')
    setResult(sim)
    setError(sim.reason ?? null)
    playback.reset()
    playback.run()
  }

  const reset = () => {
    playback.reset()
    setResult(null)
    setError(null)
  }

  return (
    <ModuleLayout
      title="DFA Simulator"
      subtitle="Deterministic transition traversal with formal validation"
      left={
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Machine Inputs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <TagInput
                label="States"
                values={states}
                onChange={(value) => {
                  setStates(value)
                  if (!value.includes(startState)) {
                    setStartState(value[0] ?? '')
                  }
                  setAcceptStates((prev) => prev.filter((state) => value.includes(state)))
                }}
                placeholder="q0"
              />

              <TagInput
                label="Alphabet"
                values={alphabet}
                onChange={setAlphabet}
                placeholder="0"
              />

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

              <MultiSelectChips
                label="Final States"
                options={states}
                selected={acceptStates}
                onChange={(values) => setAcceptStates(values.filter((state) => states.includes(state)))}
              />

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Input String</p>
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder="10101"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setInput(randomString(alphabet, 8))}
                  >
                    <Shuffle className="mr-2 h-4 w-4" /> Random
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Transition Table</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {rows.map((row) => (
                <div
                  key={row.id}
                  className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2"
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
                  <select
                    value={row.symbol}
                    onChange={(event) =>
                      setRows((prev) =>
                        prev.map((item) =>
                          item.id === row.id ? { ...item, symbol: event.target.value } : item,
                        ),
                      )
                    }
                    className="h-9 w-full min-w-0 rounded-lg border border-white/20 bg-slate-950/60 px-2 text-xs text-slate-100"
                  >
                    {alphabet.map((symbol) => (
                      <option key={symbol} value={symbol}>
                        {symbol}
                      </option>
                    ))}
                  </select>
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
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0"
                    onClick={() => setRows((prev) => prev.filter((item) => item.id !== row.id))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}

              <Button
                variant="secondary"
                onClick={() =>
                  setRows((prev) => [
                    ...prev,
                    {
                      id: crypto.randomUUID(),
                      from: states[0] ?? '',
                      symbol: alphabet[0] ?? '',
                      to: states[0] ?? '',
                    },
                  ])
                }
                className="w-full"
              >
                <Plus className="mr-2 h-4 w-4" /> Add Transition
              </Button>
            </CardContent>
          </Card>

          <SimulationControls
            isSimulating={playback.isRunning}
            speed={playback.speed}
            onSpeedChange={playback.setSpeed}
            onSimulate={simulate}
            onStep={playback.stepForward}
            onReset={reset}
            onLoadExample={loadExample}
          />

          {error && (
            <p className="rounded-xl border border-rose-300/30 bg-rose-300/10 p-3 text-xs text-rose-100">{error}</p>
          )}
        </div>
      }
      center={
        <div className="space-y-4">
          <GraphCanvas nodes={graph.nodes} edges={graph.edges} />
          <TracePanel accepted={result?.accepted ?? null} title="Execution Trace" lines={shownTrace} />
          <Card>
            <CardHeader>
              <CardTitle>Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-slate-200">
              <p>Unreachable states: {unreachable.length > 0 ? unreachable.join(', ') : 'None'}</p>
              <p>
                Minimized DFA states: {minimized.states.length} (from {currentMachine.states.length})
              </p>
            </CardContent>
          </Card>
        </div>
      }
    />
  )
}
