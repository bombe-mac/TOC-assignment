import type { TuringMachine } from '../../types/automata'

export interface TmStep {
  step: number
  state: string
  head: number
  read: string
  write: string
  move: 'L' | 'R' | 'S'
  tapeView: Array<{ index: number; symbol: string }>
}

export interface TmSimulationResult {
  accepted: boolean
  halted: boolean
  finalState: string
  steps: TmStep[]
  reason?: string
}

function makeTapeView(
  tape: Map<number, string>,
  head: number,
  blank: string,
  windowRadius = 8,
): Array<{ index: number; symbol: string }> {
  const view: Array<{ index: number; symbol: string }> = []

  for (let i = head - windowRadius; i <= head + windowRadius; i += 1) {
    view.push({
      index: i,
      symbol: tape.get(i) ?? blank,
    })
  }

  return view
}

export function simulateTuringMachine(
  machine: TuringMachine,
  input: string,
  maxSteps = 500,
): TmSimulationResult {
  const tape = new Map<number, string>()
  input.split('').forEach((symbol, index) => {
    tape.set(index, symbol)
  })

  let state = machine.startState
  let head = 0
  const steps: TmStep[] = []

  for (let step = 0; step < maxSteps; step += 1) {
    if (state === machine.acceptState) {
      return {
        accepted: true,
        halted: true,
        finalState: state,
        steps,
      }
    }

    if (state === machine.rejectState) {
      return {
        accepted: false,
        halted: true,
        finalState: state,
        steps,
      }
    }

    const read = tape.get(head) ?? machine.blankSymbol
    const transition = machine.transitions[state]?.[read]

    if (!transition) {
      return {
        accepted: false,
        halted: true,
        finalState: state,
        steps,
        reason: `No transition for (${state}, ${read}).`,
      }
    }

    if (transition.write === machine.blankSymbol) {
      tape.delete(head)
    } else {
      tape.set(head, transition.write)
    }

    const move = transition.move
    const prevHead = head

    if (move === 'L') {
      head -= 1
    } else if (move === 'R') {
      head += 1
    }

    steps.push({
      step,
      state,
      head: prevHead,
      read,
      write: transition.write,
      move,
      tapeView: makeTapeView(tape, head, machine.blankSymbol),
    })

    state = transition.to
  }

  return {
    accepted: false,
    halted: false,
    finalState: state,
    steps,
    reason: `Machine did not halt within ${maxSteps} steps.`,
  }
}
