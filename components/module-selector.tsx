"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { LungModule } from "./modules/lung-module"
import { BrainModule } from "./modules/brain-module"
import { HeartModule } from "./modules/heart-module"

type ModuleType = "lung" | "brain" | "heart" | null

export function ModuleSelector() {
    const [activeModule, setActiveModule] = useState<ModuleType>(null)

    if (activeModule) {
        return (
            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
                <Button variant="outline" onClick={() => setActiveModule(null)} className="mb-6">
                    ← Back to Modules
                </Button>
                {activeModule === "lung" && <LungModule />}
                {activeModule === "brain" && <BrainModule />}
                {activeModule === "heart" && <HeartModule />}
            </div>
        )
    }

    return (
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
                <h2 className="text-2xl font-bold text-foreground">Select Analysis Module</h2>
                <p className="mt-2 text-muted-foreground">Choose the diagnostic module for your analysis</p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {/* Lung Module */}
                <Card
                    className="cursor-pointer transition-all hover:shadow-lg hover:border-primary"
                    onClick={() => setActiveModule("lung")}
                >
                    <CardHeader>
                        <div className="mb-2 text-3xl">🫁</div>
                        <CardTitle>Lung Analysis</CardTitle>
                        <CardDescription>Pulmonary imaging and diagnostic assessment</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            Upload chest X-ray or CT scan images for comprehensive lung analysis
                        </p>
                    </CardContent>
                </Card>

                {/* Brain Module */}
                <Card
                    className="cursor-pointer transition-all hover:shadow-lg hover:border-primary"
                    onClick={() => setActiveModule("brain")}
                >
                    <CardHeader>
                        <div className="mb-2 text-3xl">🧠</div>
                        <CardTitle>Brain Analysis</CardTitle>
                        <CardDescription>Neuroimaging and cerebral assessment</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            Upload MRI or CT brain scans for detailed neurological analysis
                        </p>
                    </CardContent>
                </Card>

                {/* Heart Module */}
                <Card
                    className="cursor-pointer transition-all hover:shadow-lg hover:border-primary"
                    onClick={() => setActiveModule("heart")}
                >
                    <CardHeader>
                        <div className="mb-2 text-3xl">❤️</div>
                        <CardTitle>Heart Analysis</CardTitle>
                        <CardDescription>Cardiac time-series and ECG analysis</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            Upload ECG or cardiac time-series data for cardiovascular assessment
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
