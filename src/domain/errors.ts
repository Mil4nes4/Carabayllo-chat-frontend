export type ChatErrorCode =
  | 'invalid_question'
  | 'invalid_rating'
  | 'conversation_not_found'
  | 'forbidden'
  | 'message_not_found'
  | 'already_rated'
  | 'rate_limited'
  | 'service_unavailable'
  | 'network'
  | 'unexpected'

export interface ChatErrorOptions {
  readonly cause?: unknown
  readonly retryAfterSeconds?: number
}

export class ChatError extends Error {
  readonly code: ChatErrorCode
  readonly retryAfterSeconds: number | undefined

  constructor(code: ChatErrorCode, message: string, options: ChatErrorOptions = {}) {
    super(message, options.cause === undefined ? undefined : { cause: options.cause })
    this.name = 'ChatError'
    this.code = code
    this.retryAfterSeconds = options.retryAfterSeconds
  }
}
