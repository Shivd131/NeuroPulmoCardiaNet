"use client"

import { useFormik } from "formik"
import * as Yup from "yup"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"
import { ImagePreview } from "@/components/image-preview"

// Validation is now only for the image
const validationSchema = Yup.object().shape({
    image: Yup.mixed().required("An image is required"),
})

export function LungModule() {
    const [isLoading, setIsLoading] = useState(false)
    const [result, setResult] = useState<any>(null)
    const [error, setError] = useState<string | null>(null)

    const formik = useFormik({
        // Hardcode all fields except the image
        initialValues: {
            image: null as File | null,
            patientId: "LUNG_PATIENT_001",
            scanType: "X-Ray",
            notes: "Submitted from Lung Module",
        },
        validationSchema,
        onSubmit: async (values) => {
            setIsLoading(true)
            setResult(null)
            setError(null)

            if (!values.image) {
                setError("No image file found.")
                setIsLoading(false)
                return
            }

            try {
                // The API expects all four fields, so we send them all.
                const formData = new FormData()
                formData.append("image", values.image)
                formData.append("patientId", values.patientId)
                formData.append("scanType", values.scanType)
                formData.append("notes", values.notes)

                // Fetch from the correct, absolute endpoint
                const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_API_URL}/api/analyze/lung`, {
                    method: "POST",
                    body: formData,
                })

                const data = await response.json()
                if (response.ok) {
                    setResult(data)
                } else {
                    // Display API errors (e.g., "Lung model is not loaded.")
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
                    <CardTitle>Lung Analysis</CardTitle>
                    <CardDescription>Upload a chest X-ray or CT scan for analysis</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={formik.handleSubmit} className="space-y-6">
                        {/* Only the image upload is visible to the user */}
                        <div className="space-y-2">
                            <Label htmlFor="image">Medical Image</Label>
                            <Input
                                id="image"
                                type="file"
                                accept="image/jpeg, image/png, image/bmp"
                                onChange={(event) => {
                                    const file = event.currentTarget.files?.[0]
                                    // Set to null if user cancels to avoid controlled component error
                                    formik.setFieldValue("image", file || null)
                                }}
                            />
                            {formik.touched.image && formik.errors.image && (
                                <p className="text-sm text-destructive">{formik.errors.image}</p>
                            )}
                            {formik.values.image && <ImagePreview file={formik.values.image} />}
                        </div>

                        {/* Patient ID and Notes are hidden from the UI */}

                        <Button type="submit" disabled={isLoading} className="w-full">
                            {isLoading ? "Analyzing..." : "Analyze Image"}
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
                            Prediction based on the uploaded X-Ray. (Patient ID: {result.patientId})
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
