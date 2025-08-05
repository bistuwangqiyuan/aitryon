export const ERROR_MESSAGES = {
  // Upload errors
  UPLOAD_SIZE: '图片大小必须在5KB到5MB之间',
  UPLOAD_FORMAT: '请上传JPG、JPEG、PNG、BMP或HEIC格式的图片',
  PERSON_VALIDATION: '请上传一张正面全身照片',
  GARMENT_VALIDATION: '请上传清晰的服装图片',
  
  // API errors
  API_UNAVAILABLE: 'AI服务暂时不可用，请稍后再试',
  RATE_LIMIT: '您的请求过于频繁，请稍后再试',
  NO_FALLBACK: '无法处理您的请求，请确保图片符合要求',
  TASK_TIMEOUT: '处理时间过长，请重试',
  
  // Auth errors
  LOGIN_REQUIRED: '请先登录',
  INVALID_CREDENTIALS: '邮箱或密码错误',
  
  // Generic errors
  UNKNOWN_ERROR: '发生未知错误，请重试',
  NETWORK_ERROR: '网络连接失败，请检查网络',
} as const

export function getErrorMessage(code: string): string {
  switch (code) {
    case 'InvalidParameter':
      return ERROR_MESSAGES.UPLOAD_FORMAT
    case 'InvalidURL':
      return ERROR_MESSAGES.GARMENT_VALIDATION
    case 'RateLimitExceeded':
      return ERROR_MESSAGES.RATE_LIMIT
    case 'TaskTimeout':
      return ERROR_MESSAGES.TASK_TIMEOUT
    case 'NETWORK_ERROR':
      return ERROR_MESSAGES.NETWORK_ERROR
    default:
      return ERROR_MESSAGES.UNKNOWN_ERROR
  }
}

export async function handleAPIError(error: unknown) {
  console.error('API Error:', error)
  
  if (error instanceof Error && 'code' in error) {
    const apiError = error as any
    return {
      error: getErrorMessage(apiError.code),
      code: apiError.statusCode || 500,
      details: apiError.details,
    }
  }
  
  return {
    error: ERROR_MESSAGES.UNKNOWN_ERROR,
    code: 500,
  }
}