'use client'

import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import Image from 'next/image'
import { Upload, X, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ERROR_MESSAGES } from '@/lib/errors'

interface ImageUploaderProps {
  type: 'person' | 'garment'
  onUpload: (file: File) => Promise<void>
  maxSize?: number
  acceptedFormats?: string[]
  className?: string
}

export function ImageUploader({
  type,
  onUpload,
  maxSize = 5 * 1024 * 1024, // 5MB
  acceptedFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/bmp', 'image/heic'],
  className,
}: ImageUploaderProps) {
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  const validateFile = useCallback((file: File) => {
    // Check file size
    if (file.size < 5 * 1024) {
      return ERROR_MESSAGES.UPLOAD_SIZE
    }
    if (file.size > maxSize) {
      return ERROR_MESSAGES.UPLOAD_SIZE
    }

    // Check file format
    if (!acceptedFormats.includes(file.type)) {
      return ERROR_MESSAGES.UPLOAD_FORMAT
    }

    return null
  }, [maxSize, acceptedFormats])

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return

    const validationError = validateFile(file)
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    setIsUploading(true)

    try {
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)

      // Upload file
      await onUpload(file)
    } catch (err) {
      setError(err instanceof Error ? err.message : ERROR_MESSAGES.UNKNOWN_ERROR)
      setPreview(null)
    } finally {
      setIsUploading(false)
    }
  }, [validateFile, onUpload])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': acceptedFormats.map(format => format.replace('image/', '.')),
    },
    maxFiles: 1,
    disabled: isUploading,
  })

  const clearImage = () => {
    setPreview(null)
    setError(null)
  }

  return (
    <div className={cn('w-full', className)}>
      <div
        {...getRootProps()}
        className={cn(
          'relative rounded-lg border-2 border-dashed transition-colors cursor-pointer',
          'hover:border-primary/50 hover:bg-accent/5',
          isDragActive && 'border-primary bg-accent/10',
          error && 'border-destructive',
          preview && 'border-solid border-border',
          isUploading && 'opacity-50 cursor-not-allowed',
          'min-h-[300px] flex items-center justify-center'
        )}
      >
        <input {...getInputProps()} />
        
        {preview ? (
          <div className="relative w-full h-full">
            <Image
              src={preview}
              alt={type === 'person' ? '人物照片' : '服装图片'}
              fill
              className="object-contain rounded-lg"
            />
            {!isUploading && (
              <Button
                size="icon"
                variant="destructive"
                className="absolute top-2 right-2"
                onClick={(e) => {
                  e.stopPropagation()
                  clearImage()
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        ) : (
          <div className="text-center p-6">
            <Upload className={cn(
              'mx-auto h-12 w-12 mb-4',
              error ? 'text-destructive' : 'text-muted-foreground'
            )} />
            <p className="text-sm font-medium mb-1">
              {isDragActive
                ? '放开以上传图片'
                : type === 'person'
                ? '上传人物照片'
                : '上传服装图片'}
            </p>
            <p className="text-xs text-muted-foreground">
              拖拽或点击上传 • JPG/PNG/BMP • 最大5MB
            </p>
            {type === 'person' && (
              <p className="text-xs text-muted-foreground mt-2">
                请上传正面全身照片
              </p>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="mt-2 flex items-center gap-2 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}