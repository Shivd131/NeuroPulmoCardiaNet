import { Header } from "@/components/header"
import { ModuleSelector } from "@/components/module-selector"

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <Header />
      <ModuleSelector />
    </main>
  )
}
