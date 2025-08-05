import type {
  TryOnParams,
  TaskResponse,
  TaskStatusResponse,
  ValidationResult,
} from '@/types/alibaba-ai'
import { AIAPIError } from '@/types/alibaba-ai'

const API_BASE_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/image2image/image-synthesis'
const API_KEY = process.env.DASHSCOPE_API_KEY

if (!API_KEY) {
  throw new Error('DASHSCOPE_API_KEY is not configured')
}

export class AlibabaTryOnClient {
  private headers = {
    'Authorization': `Bearer ${API_KEY}`,
    'Content-Type': 'application/json',
    'X-DashScope-Async': 'enable',
  }

  async createTask(params: TryOnParams): Promise<TaskResponse> {
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify({
          model: 'outfitanyone-base',
          input: {
            person_image: params.person_image_url,
            garment_image: params.top_garment_url || params.bottom_garment_url,
          },
          parameters: {
            garment_type: params.top_garment_url ? 'upper' : 'lower',
          },
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new AIAPIError(
          error.code || 'UNKNOWN_ERROR',
          response.status,
          error.message || 'AI API request failed',
          error
        )
      }

      return await response.json()
    } catch (error) {
      if (error instanceof AIAPIError) {
        throw error
      }
      throw new AIAPIError(
        'NETWORK_ERROR',
        500,
        'Failed to connect to AI service',
        error
      )
    }
  }

  async getTaskStatus(taskId: string): Promise<TaskStatusResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/${taskId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
        },
      })

      if (!response.ok) {
        const error = await response.json()
        throw new AIAPIError(
          error.code || 'UNKNOWN_ERROR',
          response.status,
          error.message || 'Failed to get task status',
          error
        )
      }

      const result: TaskStatusResponse = await response.json()
      
      // Extract image URL from results if succeeded
      if (result.output.task_status === 'SUCCEEDED' && result.output.results?.[0]) {
        // The URL is in the results array
        return {
          ...result,
          output: {
            ...result.output,
            results: result.output.results,
          },
        }
      }

      return result
    } catch (error) {
      if (error instanceof AIAPIError) {
        throw error
      }
      throw new AIAPIError(
        'NETWORK_ERROR',
        500,
        'Failed to check task status',
        error
      )
    }
  }

  async validateImage(file: File): Promise<ValidationResult> {
    // Check file size (5KB - 5MB)
    if (file.size < 5 * 1024) {
      return {
        isValid: false,
        error: 'Image size must be at least 5KB',
      }
    }

    if (file.size > 5 * 1024 * 1024) {
      return {
        isValid: false,
        error: 'Image size must not exceed 5MB',
      }
    }

    // Check file format
    const validFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/bmp', 'image/heic']
    if (!validFormats.includes(file.type)) {
      return {
        isValid: false,
        error: 'Please upload JPG, JPEG, PNG, BMP, or HEIC images',
      }
    }

    // Check image dimensions
    return new Promise<ValidationResult>((resolve) => {
      const img = new Image()
      const url = URL.createObjectURL(file)

      img.onload = () => {
        URL.revokeObjectURL(url)
        
        if (img.width < 150 || img.height < 150) {
          resolve({
            isValid: false,
            error: 'Image resolution must be at least 150x150 pixels',
          })
          return
        }

        if (img.width > 4096 || img.height > 4096) {
          resolve({
            isValid: false,
            error: 'Image resolution must not exceed 4096x4096 pixels',
          })
          return
        }

        resolve({ isValid: true })
      }

      img.onerror = () => {
        URL.revokeObjectURL(url)
        resolve({
          isValid: false,
          error: 'Failed to load image',
        })
      }

      img.src = url
    })
  }
}

export const tryOnClient = new AlibabaTryOnClient()