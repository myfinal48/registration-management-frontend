export const ApplicationCacheKeys = {
  All: ["applications"],
  ById: (id: number) => ["application", id],
  Statuses: ["application-statuses"],
  Assigned: ["assigned-applications"],
  MyApplications: ["my-applications"],
  MyApplicationById: (id: number) => ["my-application", id],
  MyApplicationBySession: (sessionId: number) => ["my-application-session", sessionId],
  IsReady: (userId: number) => ["is-application-ready", userId],
  UserStepsProgress: (userId: number) => ["user-steps-progress", userId],
  SubmissionStatus: ["submission-status"],
} as const;

export const RegistrationCacheKeys = {
  Progress: ["registration-progress"],
  ProgressPercentage: ["registration-progress-percentage"],
  Step: (stepNumber: number) => ["registration-step", stepNumber],
} as const;

export const SessionCacheKeys = {
  All: ["sessions"],
  Active: ["active-sessions"],
  ById: (id: number) => ["session", id],
} as const;

export const MajorCacheKeys = {
  All: ["majors"],
  ById: (id: number) => ["major", id],
} as const;

export const UserCacheKeys = {
  All: ["users"],
  Agents: ["agents"],
  ById: (id: number) => ["user", id],
} as const;

export const DocumentCacheKeys = {
  All: ["documents"],
  ByApplication: (applicationId: number) => ["documents", "application", applicationId],
  ById: (id: number) => ["document", id],
} as const;