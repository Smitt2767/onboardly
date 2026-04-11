export type ApiSuccess<T> = {
  success: true
  data: T
}

export type ApiResponse<T> = ApiSuccess<T>

export function ok<T>(data: T): ApiSuccess<T> {
  return { success: true, data }
}
