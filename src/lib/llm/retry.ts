export interface RetryOptions {
  maxRetries: number
  baseDelayMs: number
  maxDelayMs: number
}

const DEFAULT_OPTIONS: RetryOptions = {
  maxRetries: 3,
  baseDelayMs: 1000,
  maxDelayMs: 10000,
}

export class RetryError extends Error {
  constructor(
    message: string,
    public readonly attempts: number,
    public readonly lastError: Error
  ) {
    super(message)
    this.name = 'RetryError'
  }
}

export async function withRetry<T>(
  operation: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<T> {
  const opts = { ...DEFAULT_OPTIONS, ...options }
  let lastError: Error | null = null

  for (let attempt = 0; attempt <= opts.maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error) {
      lastError = error as Error

      // Don't retry if this is the last attempt
      if (attempt >= opts.maxRetries) {
        break
      }

      // Calculate delay with exponential backoff
      const delay = Math.min(
        opts.baseDelayMs * Math.pow(2, attempt),
        opts.maxDelayMs
      )

      // Add some jitter to prevent thundering herd
      const jitter = Math.random() * 0.1 * delay
      await new Promise(resolve => setTimeout(resolve, delay + jitter))
    }
  }

  throw new RetryError(
    `Operation failed after ${opts.maxRetries + 1} attempts: ${lastError?.message}`,
    opts.maxRetries + 1,
    lastError!
  )
}

export function isRetryableError(error: unknown): boolean {
  if (error instanceof Error) {
    // Rate limit errors
    if (error.message.includes('rate limit') || error.message.includes('429')) {
      return true
    }
    // Timeout errors
    if (error.message.includes('timeout') || error.message.includes('ETIMEDOUT')) {
      return true
    }
    // Server errors
    if (error.message.includes('500') || error.message.includes('503')) {
      return true
    }
  }
  return false
}
