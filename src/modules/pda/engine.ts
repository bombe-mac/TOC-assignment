import type { PDAMachine, PdaTransition } from '../../types/automata'

export interface PdaConfiguration {
  state: string
  inputIndex: number
  stack: string[]
}

export interface PdaStep {
  step: number
  config: PdaConfiguration
  action: string
}

export interface PdaSimulationResult {
  accepted: boolean
  steps: PdaStep[]
  reason?: string
}

interface SearchNode {
  key: string
  config: PdaConfiguration
  depth: number
}

function configKey(config: PdaConfiguration): string {
  return `${config.state}|${config.inputIndex}|${config.stack.join('')}`
}

function isAccepted(machine: PDAMachine, config: PdaConfiguration, inputLength: number): boolean {
  const consumedAllInput = config.inputIndex === inputLength
  if (!consumedAllInput) {
    return false
  }

  const byFinal = machine.acceptStates.includes(config.state)
  const byEmpty = config.stack.length === 0

  if (machine.acceptanceMode === 'final') {
    return byFinal
  }

  if (machine.acceptanceMode === 'empty') {
    return byEmpty
  }

  return byFinal && byEmpty
}

function transitionMatches(
  transition: PdaTransition,
  config: PdaConfiguration,
  input: string,
): boolean {
  const currentInput = input[config.inputIndex] ?? null
  const stackTop = config.stack.at(-1) ?? null

  if (transition.input !== null && transition.input !== currentInput) {
    return false
  }

  if (transition.stackTop !== null && transition.stackTop !== stackTop) {
    return false
  }

  return true
}

function applyTransition(
  transition: PdaTransition,
  config: PdaConfiguration,
): PdaConfiguration {
  const nextStack = [...config.stack]

  if (transition.stackTop !== null) {
    nextStack.pop()
  }

  if (transition.stackReplacement !== '' && transition.stackReplacement !== 'ε') {
    for (let i = transition.stackReplacement.length - 1; i >= 0; i -= 1) {
      const symbol = transition.stackReplacement[i]
      if (symbol) {
        nextStack.push(symbol)
      }
    }
  }

  return {
    state: transition.to,
    inputIndex:
      transition.input === null ? config.inputIndex : config.inputIndex + 1,
    stack: nextStack,
  }
}

export function simulatePda(
  machine: PDAMachine,
  input: string,
  maxSteps = 400,
): PdaSimulationResult {
  const initialConfig: PdaConfiguration = {
    state: machine.startState,
    inputIndex: 0,
    stack:
      machine.initialStackSymbol && machine.initialStackSymbol !== 'ε'
        ? [machine.initialStackSymbol]
        : [],
  }

  const startKey = configKey(initialConfig)
  const queue: SearchNode[] = [{ key: startKey, config: initialConfig, depth: 0 }]
  const visited = new Set<string>([startKey])
  const parent = new Map<string, { prev: string; action: string }>()
  const nodes = new Map<string, PdaConfiguration>([[startKey, initialConfig]])

  let bestKey = startKey
  let acceptedKey: string | null = null

  while (queue.length > 0) {
    const node = queue.shift()
    if (!node) {
      continue
    }

    const { config, key, depth } = node

    const bestNode = nodes.get(bestKey)
    if (
      bestNode &&
      (config.inputIndex > bestNode.inputIndex ||
        (config.inputIndex === bestNode.inputIndex && depth < queue.length))
    ) {
      bestKey = key
    }

    if (isAccepted(machine, config, input.length)) {
      acceptedKey = key
      break
    }

    if (depth >= maxSteps) {
      continue
    }

    machine.transitions.forEach((transition) => {
      if (!transitionMatches(transition, config, input)) {
        return
      }

      const nextConfig = applyTransition(transition, config)
      const nextKey = configKey(nextConfig)

      if (visited.has(nextKey)) {
        return
      }

      visited.add(nextKey)
      nodes.set(nextKey, nextConfig)
      parent.set(nextKey, {
        prev: key,
        action: `(${transition.from}, ${transition.input ?? 'ε'}, ${transition.stackTop ?? 'ε'}) -> (${transition.to}, ${transition.stackReplacement || 'ε'})`,
      })
      queue.push({ key: nextKey, config: nextConfig, depth: depth + 1 })
    })
  }

  const targetKey = acceptedKey ?? bestKey
  const pathKeys: string[] = [targetKey]

  while (parent.has(pathKeys[0] ?? '')) {
    const current = pathKeys[0]
    const details = current ? parent.get(current) : undefined
    if (!details) {
      break
    }
    pathKeys.unshift(details.prev)
  }

  const steps: PdaStep[] = pathKeys.map((key, index) => ({
    step: index,
    config: nodes.get(key) ?? initialConfig,
    action: index === 0 ? 'Initial configuration' : parent.get(key)?.action ?? '',
  }))

  return {
    accepted: Boolean(acceptedKey),
    steps,
    reason: acceptedKey
      ? undefined
      : 'No accepting branch found within the step bound.',
  }
}
