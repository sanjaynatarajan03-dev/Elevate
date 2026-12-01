export interface ServiceResult<T> {
  data: T | null;
  error: string | null;
}

export function okResult<T>(data: T): ServiceResult<T> {
  return { data, error: null };
}

export function errResult<T>(error: string): ServiceResult<T> {
  return { data: null, error };
}
