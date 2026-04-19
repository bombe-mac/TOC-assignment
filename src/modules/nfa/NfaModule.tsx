import { useMemo, useState } from 'react'
import { GitCompareArrows, Plus, Trash2 } from 'lucide-react'
import type { NFAMachine } from '../../types/automata'
import { ModuleLayout } from '../../components/layout/ModuleLayout'
import { SimulationControls } from '../../components/layout/SimulationControls'
import { TracePanel } from '../../components/layout/TracePanel'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { GraphCanvas } from '../../components/visualization/GraphCanvas'
import { usePlayback } from '../../hooks/usePlayback'
import { nfaExample } from './example'
import { nfaToDfa, simulateNfa, type NfaSimulationResult } from './engine'
import { buildDfaGraph, buildNfaGraph } from '../../utils/graph'
import { MultiSelectChips } from '../../components/forms/MultiSelectChips'
import { TagInput } from '../../components/forms/TagInput'

interface NfaTransitionRow {
  id: string
  from: string
  symbol: string
  to: string[]
}

function rowsFromMachine(machine: NFAMachine): NfaTransitionRow[] {
  const rows: NfaTransitionRow[] = []

  Object.entries(machine.transitions).forEach(([from, bySymbol]) => {
    Object.entries(bySymbol).forEach(([symbol, targets]) => {
      rows.push({ id: `${from}-${symbol}-${targets.join(',')}`, from, symbol, to: targets })
    })
  })

  return rows
}

function machineFromForm(
  states: string[],
  alphabet: string[],
  startState: string,
  acceptStates: string[],
  rows: NfaTransitionRow[],
): NFAMachine {
  const transitions: NFAMachine['transitions'] = {}

  rows.forEach((row) => {
    const targets = row.to.filter(Boolean)
    if (!row.from || !row.symbol || targets.length === 0) {
      return
    }

    transitions[row.from] = transitions[row.from] ?? {}
    transitions[row.from][row.symbol] = targets
  })

  return {
    states,
    alphabet,
    startState,
    acceptStates,
    transitions,
  }
}

export function NfaModule() {
  const [states, setStates] = useState<string[]>(nfaExample.states)
  const [alphabet, setAlphabet] = useState<string[]>(nfaExample.alphabet)
  const [startState, setStartState] = useState(nfaExample.startState)
  const [acceptStates, setAcceptStates] = useState<string[]>(nfaExample.acceptStates)
  const [rows, setRows] = useState<NfaTransitionRow[]>(rowsFromMachine(nfaExample))
  const [input, setInput] = useState('abbb')
  const [result, setResult] = useState<NfaSimulationResult | null>(null)
  const [showDfaComparison, setShowDfaComparison] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const machine = useMemo(
    () => machineFromForm(states, alphabet, startState, acceptStates, rows),
    [states, alphabet, startState, acceptStates, rows],
  )

  const playback = usePlayback({ totalSteps: result?.steps.length ?? 1, initialSpeed: 1 })
  const activeStep = result?.steps[playback.currentStep]

  const nfaGraph = useMemo(
    () => buildNfaGraph(machine, activeStep?.activeStates ?? []),
    [activeStep?.activeStates, machine],
  )

  const comparisonDfa = useMemo(() => nfaToDfa(machine), [machine])
  const dfaGraph = useMemo(() => buildDfaGraph(comparisonDfa), [comparisonDfa])

  const traceLines = useMemo(() => {
    if (!result) {
      return []
    }

    return result.steps.map(
      (step) => `Step ${step.step}: ${step.symbol ?? 'ε'} => {${step.activeStates.join(', ')}}`,
    )
  }, [result])

  const shownTrace = traceLines.slice(0, playback.currentStep + 1)

  const simulate = () => {
    const sim = simulateNfa(machine, input)
    setResult(sim)
    setError(sim.reason ?? null)
    playback.reset()
    playback.run()
  }

  const loadExample = () => {
    setStates(nfaExample.states)
    setAlphabet(nfaExample.alphabet)
    setStartState(nfaExample.startState)
    setAcceptStates(nfaExample.acceptStates)
    setRows(rowsFromMachine(nfaExample))
    setInput('abbb')
    const sim = simulateNfa(nfaExample, 'abbb')
    setResult(sim)
    setError(sim.reason ?? null)
    playback.reset()
    playback.run()
  }

  return (
    <ModuleLayout
      title="NFA Simulator"
      subtitle="Parallel nondeterministic paths with epsilon-closure dynamics"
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
                placeholder="a"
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
                <Input value={input} onChange={(event) => setInput(event.target.value)} placeholder="abbb" />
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
                  className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.3fr)_auto] items-center gap-2"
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
                    {[...alphabet, 'ε'].map((symbol) => (
                      <option key={symbol} value={symbol}>
                        {symbol}
                      </option>
                    ))}
                  </select>
                  <Input
                    value={row.to.join(',')}
                    onChange={(event) =>
                      setRows((prev) =>
                        prev.map((item) =>
                          item.id === row.id
                            ? {
                                ...item,
                                to: event.target.value
                                  .split(',')
                                  .map((value) => value.trim())
                                  .filter(Boolean),
                              }
                            : item,
                        ),
                      )
                    }
                    placeholder="q1,q2"
                    className="h-9 min-w-0 text-xs"
                  />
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
                      symbol: alphabet[0] ?? 'ε',
                      to: [states[0] ?? ''],
                    },
                  ])
                }
                className="w-full"
              >
                <Plus className="mr-2 h-4 w-4" /> Add Transition
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-2">
            <Button variant="secondary" onClick={() => setShowDfaComparison((prev) => !prev)}>
              <GitCompareArrows className="mr-2 h-4 w-4" /> Compare
            </Button>
          </div>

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
          <GraphCanvas nodes={nfaGraph.nodes} edges={nfaGraph.edges} />
          <TracePanel accepted={result?.accepted ?? null} title="Active State Trace" lines={shownTrace} />
          {showDfaComparison && (
            <Card>
              <CardHeader>
                <CardTitle>NFA to DFA Subset Construction</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-slate-300">
                  Constructed DFA has {comparisonDfa.states.length} states.
                </p>
                <GraphCanvas nodes={dfaGraph.nodes} edges={dfaGraph.edges} />
              </CardContent>
            </Card>
          )}
        </div>
      }
    />
  )
}
