export function Header() {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">PulmoNeuroCardiaNet</h1>
            <p className="mt-1 text-sm text-muted-foreground">Advanced Multi-Organ Diagnostic Analysis</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Medical Diagnostic Platform
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}
