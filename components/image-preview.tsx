"use client"

import { useEffect, useState } from "react"

interface ImagePreviewProps {
    file: File
}

export function ImagePreview({ file }: ImagePreviewProps) {
    const [preview, setPreview] = useState<string>("")

    useEffect(() => {
        const reader = new FileReader()
        reader.onloadend = () => {
            setPreview(reader.result as string)
        }
        reader.readAsDataURL(file)
    }, [file])

    if (!preview) return null

    return (
        <div className="mt-4 rounded-lg border border-border overflow-hidden">
            <img src={preview || "/placeholder.svg"} alt="Preview" className="max-h-64 w-full object-contain bg-muted" />
            <p className="text-xs text-muted-foreground p-2">
                {file.name} ({(file.size / 1024).toFixed(2)} KB)
            </p>
        </div>
    )
}
