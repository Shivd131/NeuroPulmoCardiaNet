"use client"

import { useFormik } from "formik"
import * as Yup from "yup"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"
import { ImagePreview } from "@/components/image-preview"

const validationSchema = Yup.object().shape({
    image: Yup.mixed().required("Image is required"),
    patientId: Yup.string().required("Patient ID is required"),
    notes: Yup.string(),
})

export function LungModule() {
    const [isLoading, setIsLoading] = useState(false)
    const [result, setResult] = useState<any>(null)

    const formik = useFormik({
        initialValues: {
            image: null as File | null,
            patientId: "",
            notes: "",
        },
        validationSchema,
        onSubmit: async (values) => {
            setIsLoading(true)
            try {
                // Dummy API call
                const formData = new FormData()
                if (values.image) formData.append("image", values.image)
                formData.append("patientId", values.patientId)
                formData.append("notes", values.notes)

                // Replace with actual endpoint
                const response = await fetch("/api/analyze/lung", {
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
                    <CardTitle>Lung Analysis</CardTitle>
                    <CardDescription>Upload a chest X-ray or CT scan for analysis</CardDescription>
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

                        {/* Image Upload */}
                        <div className="space-y-2">
                            <Label htmlFor="image">Medical Image</Label>
                            <div className="flex items-center gap-4">
                                <Input
                                    id="image"
                                    type="file"
                                    accept="image/*"
                                    onChange={(event) => {
                                        const file = event.currentTarget.files?.[0]
                                        formik.setFieldValue("image", file)
                                    }}
                                    className="flex-1"
                                />
                            </div>
                            {formik.touched.image && formik.errors.image && (
                                <p className="text-sm text-destructive">{formik.errors.image}</p>
                            )}
                            {formik.values.image && <ImagePreview file={formik.values.image} />}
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
                            {isLoading ? "Analyzing..." : "Analyze Image"}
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
