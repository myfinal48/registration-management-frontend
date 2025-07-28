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

export const SessionsCacheKeys = Object.freeze({
  Sessions: 'sessions',
  Session: 'session',
  ActiveSessions: 'activeSessions',
  SessionsByYear: (year: string) => ["sessions", "year", year],
});
export const MajorCacheKeys = Object.freeze({
  Base: ["majors"],
  All: ["majors", "all"],
  Active: ["majors", "active"],
  ById: (id: number) => ["majors", id],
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

