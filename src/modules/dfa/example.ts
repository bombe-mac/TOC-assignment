import type { DFAMachine } from '../../types/automata'

export const dfaExample: DFAMachine = {
  states: ['q0', 'q1'],
  alphabet: ['0', '1'],
  startState: 'q0',
  acceptStates: ['q0'],
  transitions: {
    q0: { 0: 'q0', 1: 'q1' },
    q1: { 0: 'q1', 1: 'q0' },
  },
}
