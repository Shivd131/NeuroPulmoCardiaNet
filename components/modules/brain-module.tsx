"use client"

import { useFormik } from "formik"
import * as Yup from "yup"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
// Textarea is no longer needed
// import { Textarea } from "@/components/ui/textarea" 
import { useState } from "react"
import { ImagePreview } from "@/components/image-preview"

// FIX 1: Validation is now only for the image
const validationSchema = Yup.object().shape({
    image: Yup.mixed().required("An image is required"),
})

export function BrainModule() {
    const [isLoading, setIsLoading] = useState(false)
    const [result, setResult] = useState<any>(null)
    const [error, setError] = useState<string | null>(null) // Will only store strings

    const formik = useFormik({
        initialValues: {
            // FIX 2: Only 'image' is needed in initial values
            image: null as File | null,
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
                const formData = new FormData()

                // FIX 3: Hardcode the other fields.
                // The backend gets what it needs, but the UI is simple.
                formData.append("patientId", "PATIENT_001") // Hardcoded value
                formData.append("scanType", "MRI") // Hardcoded value
                formData.append("notes", "No notes provided.") // Hardcoded value
                formData.append("image", values.image) // This comes from the form

                const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_API_URL}/api/analyze/brain`, {
                    method: "POST",
                    body: formData,
                })

                const data = await response.json()

                if (response.ok) {
                    setResult(data)
                } else {
                    // Robust error handling (no change from before)
                    let errorMessage = "An unknown error occurred."
                    if (typeof data.detail === "string") {
                        errorMessage = data.detail
                    } else if (Array.isArray(data.detail) && data.detail[0]?.msg) {
                        errorMessage = `Validation Error: ${data.detail[0].msg}`
                    }
                    setError(errorMessage)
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
                    <CardTitle>Brain Tumor Analysis</CardTitle>
                    <CardDescription>Upload an MRI brain scan for neurological assessment</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={formik.handleSubmit} className="space-y-6">

                        {/* FIX 4: All other form fields are removed. Only image upload remains. */}

                        {/* Image Upload */}
                        <div className="space-y-2">
                            <Label htmlFor="image">MRI Scan Image</Label>
                            <Input
                                id="image"
                                type="file"
                                accept="image/jpeg, image/png, image/bmp"
                                onChange={(event) => {
                                    const file = event.currentTarget.files?.[0]
                                    formik.setFieldValue("image", file || null)
                                }}
                            />
                            {formik.touched.image && formik.errors.image && (
                                <p className="text-sm text-destructive">
                                    {typeof formik.errors.image === "string"
                                        ? formik.errors.image
                                        : "Invalid image file"}
                                </p>
                            )}
                            {formik.values.image && <ImagePreview file={formik.values.image} />}
                        </div>

                        <Button type="submit" disabled={isLoading} className="w-full">
                            {isLoading ? "Analyzing..." : "Analyze Image"}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Error Display Card (no change) */}
            {error && (
                <Card className="border-destructive">
                    <CardHeader>
                        <CardTitle className="text-destructive">Error</CardTitle>
                        <CardDescription>{error}</CardDescription>
                    </CardHeader>
                </Card>
            )}

            {/* Result Card (no change) */}
            {result && (
                <Card className="border-primary">
                    <CardHeader>
                        <CardTitle>Analysis Results</CardTitle>
                        <CardDescription>Prediction based on the uploaded MRI scan.</CardDescription>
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
                                <p className="text-2xl font-bold">{(result.confidence * 100).toFixed(2)}%</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}