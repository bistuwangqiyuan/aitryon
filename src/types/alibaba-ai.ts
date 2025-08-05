export interface TryOnParams {
  person_image_url: string
  top_garment_url?: string
  bottom_garment_url?: string
}

export interface TaskResponse {
  request_id: string
  output: {
    task_id: string
    task_status: 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'UNKNOWN'
  }
}

export interface TaskStatusResponse {
  request_id: string
  output: {
    task_id: string
    task_status: 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'UNKNOWN'
    task_metrics?: {
      TOTAL: number
      SUCCEEDED: number
      FAILED: number
    }
    results?: Array<{
      url: string
    }>
    code?: string
    message?: string
  }
  usage?: {
    image_count: number
  }
}

export interface ValidationResult {
  isValid: boolean
  error?: string
}

export class AIAPIError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    message: string,
    public details?: any
  ) {
    super(message)
    this.name = 'AIAPIError'
  }
}