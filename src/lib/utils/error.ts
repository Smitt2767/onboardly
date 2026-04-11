import { notFound as notFoundError, redirect as redirectError } from '@tanstack/react-router'
import { setResponseStatus } from '@tanstack/react-start/server'

export type ErrorCode =
  | 'RATE_LIMITED'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'CONFLICT'
  | 'INTERNAL_ERROR'
  | 'BAD_REQUEST'

const ERROR_STATUS_MAP: Record<ErrorCode, number> = {
  RATE_LIMITED: 429,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  VALIDATION_ERROR: 422,
  CONFLICT: 409,
  INTERNAL_ERROR: 500,
  BAD_REQUEST: 400,
}

export class AppError extends Error {
  readonly statusCode: number
  readonly errorCode: ErrorCode
  readonly details?: unknown

  constructor(errorCode: ErrorCode, message: string, details?: unknown) {
    super(message)
    this.name = 'AppError'
    this.errorCode = errorCode
    this.statusCode = ERROR_STATUS_MAP[errorCode]
    this.details = details
    setResponseStatus(this.statusCode)
  }

  static rateLimited(message = 'Too many requests. Please try again later.') {
    return new AppError('RATE_LIMITED', message)
  }

  static unauthorized(message = 'Authentication required.') {
    return new AppError('UNAUTHORIZED', message)
  }

  static forbidden(message = 'You do not have permission to perform this action.') {
    return new AppError('FORBIDDEN', message)
  }

  static notFound(): never {
    throw notFoundError()
  }

  static redirect(...options: Parameters<typeof redirectError>): never {
    throw redirectError(...options)
  }

  static validationError(message: string, details?: unknown) {
    return new AppError('VALIDATION_ERROR', message, details)
  }

  static internal(message = 'An unexpected error occurred.') {
    return new AppError('INTERNAL_ERROR', message)
  }

  static badRequest(message: string) {
    return new AppError('BAD_REQUEST', message)
  }
}
