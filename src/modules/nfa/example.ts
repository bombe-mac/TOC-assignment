import type { NFAMachine } from '../../types/automata'

export const nfaExample: NFAMachine = {
  states: ['q0', 'q1', 'q2'],
  alphabet: ['a', 'b'],
  startState: 'q0',
  acceptStates: ['q2'],
  transitions: {
    q0: {
      ε: ['q1'],
      a: ['q0'],
    },
    q1: {
      b: ['q2'],
    },
    q2: {
      b: ['q2'],
    },
  },
}
