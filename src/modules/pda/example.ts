import type { PDAMachine } from '../../types/automata'

export const pdaExample: PDAMachine = {
  states: ['q0', 'q1', 'q2'],
  inputAlphabet: ['a', 'b'],
  stackAlphabet: ['Z', 'A'],
  startState: 'q0',
  initialStackSymbol: 'Z',
  acceptStates: ['q2'],
  acceptanceMode: 'final',
  transitions: [
    { from: 'q0', input: 'a', stackTop: 'Z', to: 'q0', stackReplacement: 'AZ' },
    { from: 'q0', input: 'a', stackTop: 'A', to: 'q0', stackReplacement: 'AA' },
    { from: 'q0', input: 'b', stackTop: 'A', to: 'q1', stackReplacement: 'ε' },
    { from: 'q1', input: 'b', stackTop: 'A', to: 'q1', stackReplacement: 'ε' },
    { from: 'q1', input: null, stackTop: 'Z', to: 'q2', stackReplacement: 'ε' },
  ],
}
