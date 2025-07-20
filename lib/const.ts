// const file to export query-key

import type { AuditLogFilters } from "@/types/audit";

export const UsersCacheKeys = Object.freeze({
  Users: 'users',
  User: 'user'
})

export const StaffCacheKeys = Object.freeze({
  Staffs: 'staffs'
})

export const AuditCacheKeys = Object.freeze({
    Base: ["audit"],
    Search: (filters: AuditLogFilters) => ["audit", "search", filters],
    Detail: (id: number) => ["audit", "detail", id],
    All: ["audit", "all"],
});

export const RegistrationCacheKeys = Object.freeze({
    Base: ["registration"],
    Progress: ["registration", "progress"],
    Step: (stepNumber: number) => ["registration", "step", stepNumber],
    CanModify: (stepNumber: number) => ["registration", "can-modify", stepNumber],
    AllValidated: ["registration", "all-validated"],
    SubmissionStatus: ["registration", "submission-status"],
});

export const ApplicationCacheKeys = Object.freeze({
    Base: ["application"],
    All: ["application", "all"],
    ById: (id: number) => ["application", id],
    Mine: ["application", "mine"],
    Candidate: (id: number) => ["application", "candidate", id],
    Statuses: ["application", "statuses"],
    Assigned: ["application", "assigned"],
    Submission: ["application", "submission"],
    ActiveSession: ["application", "active-session"],
});

export const DocumentCacheKeys = Object.freeze({
    ByApplication: (applicationId: number) => ["application-documents", applicationId],
    // Ajoute d'autres clés si besoin (ex: ById, All, etc.)
});

export const AppealCacheKeys = Object.freeze({
    All: ["appeals"],
    ById: (id: number) => ["appeals", id],
    Mine: ["appeals", "mine"],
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
