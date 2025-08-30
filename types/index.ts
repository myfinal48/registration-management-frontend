
export const UserRoles = {
    ADMIN: "ADMIN",
    CANDIDATE: "CANDIDATE",
    AGENT: "AGENT",
    FINANCIAL: "FINANCIAL"
} as const;

export type UserRole = (typeof UserRoles)[keyof typeof UserRoles];


export interface UserResponseData{
  id:number
  username:string
  email:string
  firstName:string
  lastName:string
  role:UserRole
}

export interface ApiError {
    response?: {
        data?: {
            message?: string;
            status?: number
        };
    };
}

export interface ApiResponse {
  success: boolean;
  message: string;
  data?: any;
}

export interface Session {
  id: number;
  name: string;
  year: string;
  startDate: string;
  endDate: string;
  registrationFee: number;
}

export interface SessionDTO {
  name: string;
  year: string;
  startDate: string;
  endDate: string;
  registrationFee: number;
}

// export types

export * from "./user"
export * from "./payment"
export * from "./registration"
export * from "./application"
export * from "./document"
export * from "./appeal"
export * from "./session"
export * from "./statistics"
export *from "./payment"