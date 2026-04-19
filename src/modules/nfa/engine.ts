import type { DFAMachine, NFAMachine } from '../../types/automata'

export interface NfaStep {
  step: number
  pointer: number
  symbol: string | null
  activeStates: string[]
}

export interface NfaSimulationResult {
  accepted: boolean
  steps: NfaStep[]
  finalStates: string[]
  reason?: string
}

const EPSILON = 'ε'

export function epsilonClosure(
  transitions: NFAMachine['transitions'],
  states: Iterable<string>,
): Set<string> {
  const closure = new Set<string>()
  const stack = [...states]

  stack.forEach((state) => closure.add(state))

  while (stack.length > 0) {
    const state = stack.pop()
    if (!state) {
      continue
    }

    const epsilonTargets = transitions[state]?.[EPSILON] ?? []
    epsilonTargets.forEach((target) => {
      if (!closure.has(target)) {
        closure.add(target)
        stack.push(target)
      }
    })
  }

  return closure
}

export function simulateNfa(machine: NFAMachine, input: string): NfaSimulationResult {
  let active = epsilonClosure(machine.transitions, [machine.startState])
  const steps: NfaStep[] = [
    {
      step: 0,
      pointer: 0,
      symbol: null,
      activeStates: [...active].sort(),
    },
  ]

  for (let i = 0; i < input.length; i += 1) {
    const symbol = input[i] ?? ''
    if (!machine.alphabet.includes(symbol)) {
      return {
        accepted: false,
        steps,
        finalStates: [...active],
        reason: `Input symbol ${symbol} is not in alphabet.`,
      }
    }

    const next = new Set<string>()
    active.forEach((state) => {
      ;(machine.transitions[state]?.[symbol] ?? []).forEach((target) => {
        next.add(target)
      })
    })

    active = epsilonClosure(machine.transitions, next)
    steps.push({
      step: steps.length,
      pointer: i,
      symbol,
      activeStates: [...active].sort(),
    })
  }

  const accepted = [...active].some((state) => machine.acceptStates.includes(state))
  return {
    accepted,
    steps,
    finalStates: [...active].sort(),
  }
}

function subsetKey(states: Iterable<string>): string {
  return [...states].sort().join(',')
}

export function nfaToDfa(machine: NFAMachine): DFAMachine {
  const alphabet = machine.alphabet.filter((symbol) => symbol !== EPSILON)
  const startClosure = epsilonClosure(machine.transitions, [machine.startState])
  const startKey = subsetKey(startClosure)

  const queue: Set<string>[] = [startClosure]
  const seen = new Map<string, Set<string>>([[startKey, startClosure]])
  const transitions: DFAMachine['transitions'] = {}

  while (queue.length > 0) {
    const subset = queue.shift()
    if (!subset) {
      continue
    }

    const fromKey = subsetKey(subset)
    transitions[fromKey] = transitions[fromKey] ?? {}

    alphabet.forEach((symbol) => {
      const rawNext = new Set<string>()

      subset.forEach((state) => {
        ;(machine.transitions[state]?.[symbol] ?? []).forEach((target) => {
          rawNext.add(target)
        })
      })

      const closure = epsilonClosure(machine.transitions, rawNext)
      const toKey = subsetKey(closure)

      if (closure.size === 0) {
        transitions[fromKey][symbol] = '∅'
        return
      }

      transitions[fromKey][symbol] = toKey

      if (!seen.has(toKey)) {
        seen.set(toKey, closure)
        queue.push(closure)
      }
    })
  }

  const states = [...seen.keys()]
  if (Object.values(transitions).some((row) => Object.values(row).includes('∅'))) {
    states.push('∅')
    transitions['∅'] = Object.fromEntries(alphabet.map((s) => [s, '∅']))
  }

  const acceptStates = states.filter((subset) => {
    if (subset === '∅') {
      return false
    }
    return subset
      .split(',')
      .some((state) => machine.acceptStates.includes(state))
  })

  return {
    states,
    alphabet,
    startState: startKey,
    acceptStates,
    transitions,
  }
}
