import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'

export function AboutModule() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Universal Automata Simulator</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-300">
          <p>
            This lab provides interactive formal-language simulation for DFA, NFA, PDA,
            and Turing Machines.
          </p>
          <p>
            Every module is implemented client-side with explicit transition logic and
            step-by-step trace visualization for academic verification.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>How to Use</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-300">
          <p>1. Choose a module from the sidebar.</p>
          <p>2. Edit machine definition or grammar in structured inputs.</p>
          <p>3. Run or step through simulation using controls.</p>
          <p>4. Inspect traces and visualizations to verify behavior.</p>
        </CardContent>
      </Card>
    </div>
  )
}
