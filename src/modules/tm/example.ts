import type { TuringMachine } from '../../types/automata'

export const tmExample: TuringMachine = {
  states: ['q0', 'q1', 'qa', 'qr'],
  tapeAlphabet: ['0', '1', 'X', '_'],
  blankSymbol: '_',
  startState: 'q0',
  acceptState: 'qa',
  rejectState: 'qr',
  transitions: {
    q0: {
      0: { to: 'q1', write: 'X', move: 'R' },
      X: { to: 'q0', write: 'X', move: 'R' },
      _: { to: 'qa', write: '_', move: 'S' },
      1: { to: 'qr', write: '1', move: 'S' },
    },
    q1: {
      0: { to: 'q1', write: '0', move: 'R' },
      1: { to: 'q0', write: 'X', move: 'L' },
      X: { to: 'q1', write: 'X', move: 'R' },
      _: { to: 'qr', write: '_', move: 'S' },
    },
  },
}
