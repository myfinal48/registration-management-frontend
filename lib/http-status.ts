export enum HttpStatus {
  CONFLICT = 409,
  BAD_REQUEST = 400,
  NOT_FOUND = 404,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  INTERNAL_SERVER_ERROR = 500,
}

export function isHttpError(error: unknown, status: HttpStatus): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'response' in error &&
    typeof (error as { response?: { status?: number } }).response === 'object' &&
    (error as { response: { status: number } }).response.status === status
  );
}

export function getHttpErrorStatus(error: unknown): number | null {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error &&
    typeof (error as { response?: { status?: number } }).response === 'object'
  ) {
    return (error as { response: { status: number } }).response.status;
  }
  return null;
}