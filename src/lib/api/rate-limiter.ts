interface RateLimitConfig {
  maxRequests: number
  windowMs: number
}

interface RateLimitStore {
  [key: string]: {
    count: number
    resetTime: number
  }
}

export class RateLimiter {
  private store: RateLimitStore = {}
  private cleanupInterval: NodeJS.Timeout

  constructor(private config: RateLimitConfig) {
    // Clean up expired entries every minute
    this.cleanupInterval = setInterval(() => {
      this.cleanup()
    }, 60000)
  }

  async checkLimit(identifier: string): Promise<{
    allowed: boolean
    remaining: number
    resetTime: number
  }> {
    const now = Date.now()
    const record = this.store[identifier]

    if (!record || now > record.resetTime) {
      // Create new record
      this.store[identifier] = {
        count: 1,
        resetTime: now + this.config.windowMs,
      }
      return {
        allowed: true,
        remaining: this.config.maxRequests - 1,
        resetTime: this.store[identifier].resetTime,
      }
    }

    if (record.count >= this.config.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: record.resetTime,
      }
    }

    // Increment count
    record.count++
    return {
      allowed: true,
      remaining: this.config.maxRequests - record.count,
      resetTime: record.resetTime,
    }
  }

  private cleanup() {
    const now = Date.now()
    for (const key in this.store) {
      if (this.store[key].resetTime < now) {
        delete this.store[key]
      }
    }
  }

  destroy() {
    clearInterval(this.cleanupInterval)
  }
}

// Create rate limiter instances
export const apiRateLimiter = new RateLimiter({
  maxRequests: 10, // 10 requests per second as per API limits
  windowMs: 1000, // 1 second window
})

export const userRateLimiter = new RateLimiter({
  maxRequests: 50, // 50 requests per minute per user
  windowMs: 60000, // 1 minute window
})

// Task queue for managing concurrent requests
export class TaskQueue {
  private queue: Array<() => Promise<any>> = []
  private running = 0
  private maxConcurrent = 5 // API limit for concurrent tasks

  async add<T>(task: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const result = await task()
          resolve(result)
        } catch (error) {
          reject(error)
        }
      })
      this.process()
    })
  }

  private async process() {
    if (this.running >= this.maxConcurrent || this.queue.length === 0) {
      return
    }

    this.running++
    const task = this.queue.shift()
    
    if (task) {
      try {
        await task()
      } finally {
        this.running--
        this.process()
      }
    }
  }
}

export const taskQueue = new TaskQueue()