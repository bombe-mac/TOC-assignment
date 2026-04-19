import type { DFAMachine } from '../../types/automata'

export interface DfaStep {
  step: number
  pointer: number
  symbol: string | null
  from: string
  to: string
}

export interface DfaSimulationResult {
  accepted: boolean
  finalState: string
  steps: DfaStep[]
  reason?: string
}

export function validateDfa(machine: DFAMachine): string[] {
  const errors: string[] = []
  const stateSet = new Set(machine.states)
  const alphabetSet = new Set(machine.alphabet)

  if (!stateSet.has(machine.startState)) {
    errors.push('Start state is not in Q.')
  }

  machine.acceptStates.forEach((state) => {
    if (!stateSet.has(state)) {
      errors.push(`Accept state ${state} is not in Q.`)
    }
  })

  machine.states.forEach((state) => {
    machine.alphabet.forEach((symbol) => {
      const target = machine.transitions[state]?.[symbol]
      if (!target) {
        errors.push(`Missing transition for (${state}, ${symbol}).`)
        return
      }

      if (!stateSet.has(target)) {
        errors.push(`Transition target ${target} is not in Q.`)
      }
    })
  })

  Object.entries(machine.transitions).forEach(([state, row]) => {
    if (!stateSet.has(state)) {
      errors.push(`Transition references unknown state ${state}.`)
    }

    Object.entries(row).forEach(([symbol, target]) => {
      if (!alphabetSet.has(symbol)) {
        errors.push(`Transition uses symbol ${symbol} not in alphabet.`)
      }
      if (!stateSet.has(target)) {
        errors.push(`Transition points to unknown state ${target}.`)
      }
    })
  })

  return [...new Set(errors)]
}

export function findUnreachableStates(machine: DFAMachine): string[] {
  const visited = new Set<string>([machine.startState])
  const queue: string[] = [machine.startState]

  while (queue.length > 0) {
    const current = queue.shift()
    if (!current) {
      continue
    }

    machine.alphabet.forEach((symbol) => {
      const next = machine.transitions[current]?.[symbol]
      if (next && !visited.has(next)) {
        visited.add(next)
        queue.push(next)
      }
    })
  }

  return machine.states.filter((state) => !visited.has(state))
}

export function simulateDfa(machine: DFAMachine, input: string): DfaSimulationResult {
  const validationErrors = validateDfa(machine)
  if (validationErrors.length > 0) {
    return {
      accepted: false,
      finalState: machine.startState,
      steps: [],
      reason: validationErrors[0],
    }
  }

  let current = machine.startState
  const steps: DfaStep[] = [
    {
      step: 0,
      pointer: 0,
      symbol: null,
      from: current,
      to: current,
    },
  ]

  for (let index = 0; index < input.length; index += 1) {
    const symbol = input[index] ?? ''
    const transition = machine.transitions[current]?.[symbol]

    if (!machine.alphabet.includes(symbol)) {
      return {
        accepted: false,
        finalState: current,
        steps,
        reason: `Input symbol ${symbol} is not in alphabet.`,
      }
    }

    if (!transition) {
      return {
        accepted: false,
        finalState: current,
        steps,
        reason: `No transition defined for (${current}, ${symbol}).`,
      }
    }

    steps.push({
      step: steps.length,
      pointer: index,
      symbol,
      from: current,
      to: transition,
    })
    current = transition
  }

  const accepted = machine.acceptStates.includes(current)
  return {
    accepted,
    finalState: current,
    steps,
  }
}

export function minimizeDfa(machine: DFAMachine): DFAMachine {
  const states = machine.states
  const accept = new Set(machine.acceptStates)
  const nonAcceptStates = states.filter((state) => !accept.has(state))
  const partitions: string[][] = [
    states.filter((state) => accept.has(state)),
    nonAcceptStates,
  ].filter((group) => group.length > 0)

  let changed = true
  while (changed) {
    changed = false
    const newPartitions: string[][] = []

    partitions.forEach((group) => {
      const signatures = new Map<string, string[]>()

      group.forEach((state) => {
        const signature = machine.alphabet
          .map((symbol) => {
            const target = machine.transitions[state]?.[symbol]
            const index = partitions.findIndex((partition) =>
              partition.includes(target),
            )
            return `${symbol}:${index}`
          })
          .join('|')

        const bucket = signatures.get(signature) ?? []
        bucket.push(state)
        signatures.set(signature, bucket)
      })

      signatures.forEach((bucket) => newPartitions.push(bucket))
      if (signatures.size > 1) {
        changed = true
      }
    })

    partitions.splice(0, partitions.length, ...newPartitions)
  }

  const representative = new Map<string, string>()
  const newStates = partitions.map((group, index) => {
    const name = `M${index}`
    group.forEach((state) => representative.set(state, name))
    return name
  })

  const transitions: DFAMachine['transitions'] = {}
  newStates.forEach((state) => {
    transitions[state] = {}
  })

  partitions.forEach((group, index) => {
    const fromRep = `M${index}`
    const source = group[0]

    machine.alphabet.forEach((symbol) => {
      const target = machine.transitions[source]?.[symbol]
      if (!target) {
        return
      }
      transitions[fromRep][symbol] = representative.get(target) ?? fromRep
    })
  })

  const startState = representative.get(machine.startState) ?? 'M0'
  const acceptStates = [...new Set(machine.acceptStates.map((s) => representative.get(s) ?? ''))].filter(Boolean)

  return {
    states: newStates,
    alphabet: [...machine.alphabet],
    startState,
    acceptStates,
    transitions,
  }
}
