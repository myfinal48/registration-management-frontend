export enum ActionType {
    LOGIN = "LOGIN",
    PAYMENT = "PAYMENT",
    DOCUMENT_VALIDATION = "DOCUMENT_VALIDATION",
    STEP_REJECTION = "STEP_REJECTION",
    APPEAL = "APPEAL",
    EXPORT_DOWNLOAD = "EXPORT_DOWNLOAD",
    SESSION_CREATION = "SESSION_CREATION",
    DOCUMENT_SUBMISSION = "DOCUMENT_SUBMISSION",
  }
  
  export interface AuditLog {
    id: number
    userId: number
    userFirstName: string
    userLastName: string
    userRole: string
    timestamp: string
    actionType: ActionType
    target: string
    targetId: number
    success: boolean
    details: string
  }
  
  export interface AuditLogFilters {
    userId?: number
    userRole?: string
    actionType?: ActionType
    success?: boolean
    from?: string // LocalDate format: yyyy-MM-dd
    to?: string // LocalDate format: yyyy-MM-dd
  }
  
  export interface ApiResponse<T> {
    message: string
    data: T
  }
  
  // Helper types for UI
  export interface AuditLogStats {
    totalLogs: number
    successfulActions: number
    failedActions: number
    uniqueUsers: number
    actionsByType: Record<ActionType, number>
  }
  