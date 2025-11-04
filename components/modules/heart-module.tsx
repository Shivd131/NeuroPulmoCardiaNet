"use client"

import { useFormik } from "formik"
import * as Yup from "yup"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"

// Validation is now only for the csvFile
const validationSchema = Yup.object().shape({
    csvFile: Yup.mixed().required("A CSV file is required"),
})

export function HeartModule() {
    const [isLoading, setIsLoading] = useState(false)
    const [result, setResult] = useState<any>(null)
    const [fileName, setFileName] = useState<string>("")
    const [error, setError] = useState<string | null>(null) // Added for error handling

    const formik = useFormik({
        initialValues: {
            csvFile: null as File | null,
            // Other fields removed from form state
        },
        validationSchema,
        onSubmit: async (values) => {
            setIsLoading(true)
            setResult(null)
            setError(null)

            if (!values.csvFile) {
                setError("No CSV file found.")
                setIsLoading(false)
                return
            }

            try {
                const formData = new FormData()
                formData.append("csvFile", values.csvFile)

                // Hardcode other form fields to satisfy the backend API
                formData.append("patientId", "PATIENT_ECG_001") // Hardcoded value
                formData.append("recordingDate", new Date().toISOString()) // Hardcoded value
                formData.append("notes", "Submitted from simplified UI") // Hardcoded value

                const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_API_URL}/api/analyze//heart`, {
                    method: "POST",
                    body: formData,
                })

                const data = await response.json()
                if (response.ok) {
                    setResult(data)
                } else {
                    setError(data.detail || "An unknown error occurred.")
                }
            } catch (error) {
                console.error("Analysis failed:", error)
                setError("Failed to connect to the analysis server.")
            } finally {
                setIsLoading(false)
            }
        },
    })

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Heart Analysis</CardTitle>
                    <CardDescription>Upload ECG or cardiac time-series data for cardiovascular assessment</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={formik.handleSubmit} className="space-y-6">
                        {/* CSV Upload */}
                        <div className="space-y-2">
                            <Label htmlFor="csvFile">Time-Series Data (CSV)</Label>
                            <div className="rounded-lg border-2 border-dashed border-border p-6 text-center">
                                <Input
                                    id="csvFile"
                                    type="file"
                                    accept=".csv"
                                    onChange={(event) => {
                                        const file = event.currentTarget.files?.[0]
                                        // Use '|| null' to prevent "uncontrolled input" error
                                        formik.setFieldValue("csvFile", file || null)
                                        setFileName(file?.name || "")
                                    }}
                                    className="hidden"
                                />
                                <label htmlFor="csvFile" className="cursor-pointer">
                                    <div className="text-2xl mb-2">📊</div>
                                    <p className="font-medium text-foreground">{fileName || "Click to upload CSV file"}</p>
                                    <p className="text-sm text-muted-foreground">or drag and drop</p>
                                </label>
                            </div>
                            {formik.touched.csvFile && formik.errors.csvFile && (
                                <p className="text-sm text-destructive">
                                    {/* Add type check to prevent object rendering error */}
                                    {typeof formik.errors.csvFile === "string"
                                        ? formik.errors.csvFile
                                        : "Invalid file"}
                                </p>
                            )}
                        </div>

                        {/* All other fields (patientId, recordingDate, notes) are removed from UI */}

                        <Button type="submit" disabled={isLoading} className="w-full">
                            {isLoading ? "Analyzing..." : "Analyze Data"}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Simplified Error Display */}
            {error && (
                <p className="text-sm text-destructive">{error}</p>
            )}

            {/* Clean Result Card Display */}
            {result && (
                <Card className="border-primary">
                    <CardHeader>
                        <CardTitle>Analysis Results</CardTitle>
                        <CardDescription>
                            Prediction based on the uploaded ECG data.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex flex-row items-center justify-around rounded-lg border bg-card p-6">
                            <div className="space-y-1 text-center">
                                <Label className="text-xs uppercase text-muted-foreground">Prediction</Label>
                                <p className="text-2xl font-bold capitalize text-primary">
                                    {result.predicted_class}
                                </p>
                            </div>
                            <div className="space-y-1 text-center">
                                <Label className="text-xs uppercase text-muted-foreground">Confidence</Label>
                                <p className="text-2xl font-bold">
                                    {(result.confidence * 100).toFixed(2)}%
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
