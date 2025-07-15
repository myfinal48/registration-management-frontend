// const file to export query-key

import type { AuditLogFilters } from "@/types/audit";

export const UsersCacheKeys = Object.freeze({
    Users: 'users'
})

export const AuditCacheKeys = Object.freeze({
    Base: ["audit"],
    Search: (filters: AuditLogFilters) => ["audit", "search", filters],
    Detail: (id: number) => ["audit", "detail", id],
    All: ["audit", "all"],
});
export const StaffCacheKeys = Object.freeze({
  Staffs: 'staffs'
})

export const AuditCacheKeys = Object.freeze({
    Base: ["audit"],
    Search: (filters: AuditLogFilters) => ["audit", "search", filters],
    Detail: (id: number) => ["audit", "detail", id],
    All: ["audit", "all"],
});

export const SessionsCacheKeys = Object.freeze({
  Sessions: 'sessions',
  Session: 'session',
  ActiveSessions: 'activeSessions',
  SessionsByYear: (year: string) => ["sessions", "year", year],
});
