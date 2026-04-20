# AutomataX

AutomataX is an interactive Theory of Computation simulator designed to make formal machines easier to understand through visual execution and step-by-step traces.

The platform lets you build and run deterministic finite automata (DFA), nondeterministic finite automata (NFA), pushdown automata (PDA), and Turing machines (TM) in one place.

## Project Description

Theory of Computation can feel abstract on paper. AutomataX brings it to life by turning machine definitions into interactive simulations. You can model transitions, run input strings, inspect execution traces, and observe how acceptance decisions are produced.

The goal is to make the mechanics of computation visible for students, self-learners, and anyone exploring automata and formal languages.

## Core Features

- Visual graph-based machine modeling
- Input simulation with execution playback controls
- Trace panels showing machine behavior over time
- Built-in examples for quick experimentation
- Dedicated modules for DFA, NFA, PDA, and TM

## Modules

- DFA Simulator: Deterministic execution with acceptance checks, minimization insights, and unreachable-state analysis.
- NFA Simulator: Nondeterministic state-set simulation with epsilon-closure behavior and DFA comparison.
- PDA Simulator: Stack-aware computation with configuration tracking and rule-based transitions.
- Turing Machine Simulator: Tape, head movement, symbol rewriting, and halting-state visualization.

## Tech Stack

- React + TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- React Flow (@xyflow/react) + Dagre

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Install

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Available Scripts

- npm run dev: Start local development server
- npm run build: Type-check and create production bundle
- npm run lint: Run ESLint
- npm run preview: Preview production build locally
