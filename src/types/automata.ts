export type SymbolChar = string

export interface DFAMachine {
  states: string[]
  alphabet: SymbolChar[]
  startState: string
  acceptStates: string[]
  transitions: Record<string, Record<SymbolChar, string>>
}

export interface NfaTransitionMap {
  [state: string]: {
    [symbol: string]: string[]
  }
}

export interface NFAMachine {
  states: string[]
  alphabet: SymbolChar[]
  startState: string
  acceptStates: string[]
  transitions: NfaTransitionMap
}

export interface PdaTransition {
  from: string
  input: SymbolChar | null
  stackTop: string | null
  to: string
  stackReplacement: string
}

export type PdaAcceptanceMode = 'final' | 'empty' | 'both'

export interface PDAMachine {
  states: string[]
  inputAlphabet: SymbolChar[]
  stackAlphabet: SymbolChar[]
  startState: string
  initialStackSymbol: string
  acceptStates: string[]
  transitions: PdaTransition[]
  acceptanceMode: PdaAcceptanceMode
}

export type TmMove = 'L' | 'R' | 'S'

export interface TmTransition {
  to: string
  write: string
  move: TmMove
}

export interface TuringMachine {
  states: string[]
  tapeAlphabet: string[]
  blankSymbol: string
  startState: string
  acceptState: string
  rejectState: string
  transitions: Record<string, Record<string, TmTransition>>
}
