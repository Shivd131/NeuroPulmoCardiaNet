"use client"

import { useFormik } from "formik"
import * as Yup from "yup"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"

const validationSchema = Yup.object().shape({
    csvFile: Yup.mixed().required("CSV file is required"),
    patientId: Yup.string().required("Patient ID is required"),
    recordingDate: Yup.string().required("Recording date is required"),
    notes: Yup.string(),
})

export function HeartModule() {
    const [isLoading, setIsLoading] = useState(false)
    const [result, setResult] = useState<any>(null)
    const [fileName, setFileName] = useState<string>("")

    const formik = useFormik({
        initialValues: {
            csvFile: null as File | null,
            patientId: "",
            recordingDate: "",
            notes: "",
        },
        validationSchema,
        onSubmit: async (values) => {
            setIsLoading(true)
            try {
                const formData = new FormData()
                if (values.csvFile) formData.append("csvFile", values.csvFile)
                formData.append("patientId", values.patientId)
                formData.append("recordingDate", values.recordingDate)
                formData.append("notes", values.notes)

                // Replace with actual endpoint
                const response = await fetch("/api/analyze/heart", {
                    method: "POST",
                    body: formData,
                })

                if (response.ok) {
                    const data = await response.json()
                    setResult(data)
                }
            } catch (error) {
                console.error("Analysis failed:", error)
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
                        {/* Patient ID */}
                        <div className="space-y-2">
                            <Label htmlFor="patientId">Patient ID</Label>
                            <Input id="patientId" placeholder="Enter patient ID" {...formik.getFieldProps("patientId")} />
                            {formik.touched.patientId && formik.errors.patientId && (
                                <p className="text-sm text-destructive">{formik.errors.patientId}</p>
                            )}
                        </div>

                        {/* Recording Date */}
                        <div className="space-y-2">
                            <Label htmlFor="recordingDate">Recording Date</Label>
                            <Input id="recordingDate" type="datetime-local" {...formik.getFieldProps("recordingDate")} />
                            {formik.touched.recordingDate && formik.errors.recordingDate && (
                                <p className="text-sm text-destructive">{formik.errors.recordingDate}</p>
                            )}
                        </div>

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
                                        formik.setFieldValue("csvFile", file)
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
                                <p className="text-sm text-destructive">{formik.errors.csvFile}</p>
                            )}
                        </div>

                        {/* Notes */}
                        <div className="space-y-2">
                            <Label htmlFor="notes">Clinical Notes (Optional)</Label>
                            <textarea
                                id="notes"
                                placeholder="Add any relevant clinical notes..."
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                rows={4}
                                {...formik.getFieldProps("notes")}
                            />
                        </div>

                        <Button type="submit" disabled={isLoading} className="w-full">
                            {isLoading ? "Analyzing..." : "Analyze Data"}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {result && (
                <Card className="border-primary bg-primary/5">
                    <CardHeader>
                        <CardTitle>Analysis Results</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <pre className="overflow-auto rounded bg-muted p-4 text-sm">{JSON.stringify(result, null, 2)}</pre>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
