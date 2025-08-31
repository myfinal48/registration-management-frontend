
// const file to export query-key

import type { AuditLogFilters } from "@/types/audit";

export const UsersCacheKeys = Object.freeze({
  Users: 'users',
  User: 'user'
})

export const StaffCacheKeys = Object.freeze({
  Staffs: 'staffs'
})

export const UserCacheKeys = Object.freeze({
  All: ["users"],
  Agents: ["agents"],
  Staff: ["staff"],
  StaffByRole: (role: string) => ["staff", role],
  AllStaff: ["staff", "all"],
  ById: (id: number) => ["user", id],
});

export const SessionCacheKeys = Object.freeze({
  All: ["sessions"],
  Active: ["active-sessions"],
  ById: (id: number) => ["session", id],
});

export const AuditCacheKeys = Object.freeze({
    Base: ["audit"],
    Search: (filters: AuditLogFilters) => ["audit", "search", filters],
    Detail: (id: number) => ["audit", "detail", id],
    All: ["audit", "all"],
});

export const ApplicationCacheKeys = Object.freeze({
    Base: ["application"],
    All: ["applications"],
    ById: (id: number) => ["application", id],
    Mine: ["application", "mine"],
    Candidate: (id: number) => ["application", "candidate", id],
    Statuses: ["application-statuses"],
    Assigned: ["assigned-applications"],
    Submission: ["application", "submission"],
    ActiveSession: ["application", "active-session"],
    MyApplications: ["my-applications"],
    MyApplicationById: (id: number) => ["my-application", id],
    MyApplicationBySession: (sessionId: number) => ["my-application-session", sessionId],
    IsReady: (userId: number) => ["is-application-ready", userId],
    UserStepsProgress: (userId: number) => ["user-steps-progress", userId],
    SubmissionStatus: ["submission-status"],
});

export const DocumentCacheKeys = Object.freeze({
    All: ["documents"],
    ByApplication: (applicationId: number) => ["documents", "application", applicationId],
    User: ["user-documents"],
    ById: (id: number) => ["document", id]
});

export const RegistrationCacheKeys = Object.freeze({
    Base: ["registration"],
    Progress: ["registration", "progress"],
    ProgressPercentage: ["registration", "progress-percentage"],
    Step: (stepNumber: number) => ["registration", "step", stepNumber],
    UserProgress: (userId: number) => ["registration", "user-progress", userId],
    CanModify: (stepNumber: number) => ["registration", "can-modify", stepNumber],
    AllValidated: ["registration", "all-validated"],
    StepById: (stepId: number) => ["registration", "step-by-id", stepId],
    StepsByIds: (stepIds: number[]) => ["registration", "steps-by-ids", stepIds],
    SubmissionStatus: ["submission-status"],
});


export const PaymentCacheKeys = Object.freeze({
    Base: ["payment"],
    RegistrationFee: ["payment", "registration-fee"],
    History: ["payment", "history"],
    Current: ["payment", "current"],
    Status: ["payment", "status"],
    Details: (id: number) => ["payment", "details", id],
});





export const SessionsCacheKeys = Object.freeze({
  Sessions: 'sessions',
  Session: 'session',
  ActiveSessions: 'activeSessions',
  SessionsByYear: (year: string) => ["sessions", "year", year],
});

export const MajorCacheKeys = Object.freeze({
  Base: ["majors"],
  All: ["majors"],
  Active: ["majors", "active"],
  ById: (id: number) => ["major", id],
});

export const REGISTRATION_STEPS = [
  { id: 1, label: "Informations personnelles" },
  { id: 2, label: "Coordonnées" },
  { id: 3, label: "Parcours scolaire" },
] as const;

export type RegistrationStep = typeof REGISTRATION_STEPS[number];

export const REGISTRATION_PROGRESS_STEPS = [
  { number: 1, title: "Informations personnelles", description: "Vos données de base" },
  { number: 2, title: "Formation et expérience", description: "Votre parcours" },
  { number: 3, title: "Finalisation", description: "Documents et motivation" },
] as const;

export type RegistrationProgressStep = typeof REGISTRATION_PROGRESS_STEPS[number];


export const StatisticsCacheKeys = Object.freeze({
  Base: ["statistics"],
  Session: (sessionId: number) => ["statistics", "session", sessionId],
  ActiveSession: ["statistics", "active-session"],
  Detail: (sessionId: number) => ["statistics", "detail", sessionId],
  Export: (sessionId: number, type: string) => ["statistics", "export", sessionId, type],
});

export const AppealCacheKeys = Object.freeze({
  Base: ["appeals"],
  All: ["appeals"],
  ById: (id: number) => ["appeal", id],
  ByApplication: (applicationId: number) => ["appeals", "application", applicationId],
  Mine: ["appeals", "mine"],
});


