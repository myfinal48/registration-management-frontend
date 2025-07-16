import { RegisterRequest } from "./user";

export interface CreateCandidateRequestData extends Omit<RegisterRequest, "role"> {}