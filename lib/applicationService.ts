import { apiClient } from "@/lib/axios";
import { isAxiosError } from "axios";
import type { ApplicationSubmissionResponseDTO, Application, CreateApplicationRequestDTO, StepProgress, ApplicationDetailsDTO } from "@/types";

const BASE_URL = "/applications";

export const applicationService = {
  async getMyApplications(): Promise<Application[]> {
    const { data } = await apiClient.get<Application[]>(`${BASE_URL}/mine`, { params: { full: "true", includeSteps: "true" } });
    return data;
  },
  async getMyApplicationById(id: number): Promise<Application> {
    const { data } = await apiClient.get<Application>(`${BASE_URL}/candidate/by-id/${id}`);
    return data;
  },
  async createApplication(payload: CreateApplicationRequestDTO): Promise<Application> {
    const { data } = await apiClient.post<Application>(BASE_URL, payload);
    return data;
  },
  async getAllApplications(status?: string, search?: string, sort?: string): Promise<Application[]> {
    const params: Record<string, string> = {};
    if (status && status !== 'all') params.status = status;
    if (search) params.search = search;
    if (sort) params.sort = sort;
    params.full = "true"; // Toujours demander les détails complets
    params.includeSteps = "true"; // Inclure les données des étapes

    const { data } = await apiClient.get<Application[]>(BASE_URL, { params });
    return data;
  },
  async getApplicationById(id: number): Promise<Application> {
    const { data } = await apiClient.get<Application>(`${BASE_URL}/${id}`, { params: { includeSteps: "true", full: "true" } });
    return data;
  },
  async getApplicationStatuses(): Promise<string[]> {
    const { data } = await apiClient.get<string[]>(`${BASE_URL}/statuses`);
    return data;
  },
  async getAssignedApplications(): Promise<Application[]> {
    const { data } = await apiClient.get<Application[]>(`${BASE_URL}/assigned`, { params: { includeSteps: "true", full: "true" } });
    return data;
  },
  async submitApplication(id: number, primaryMajorId: number, secondaryMajorId?: number | null): Promise<ApplicationSubmissionResponseDTO> {
    const params = new URLSearchParams();
    params.append('primaryMajorId', primaryMajorId.toString());
    
    if (secondaryMajorId !== undefined && secondaryMajorId !== null) {
      params.append('secondaryMajorId', secondaryMajorId.toString());
    }

    const url = `/applications/submit/${id}?${params.toString()}`;
    const response = await apiClient.post(url);
    const data = response.data as Partial<ApplicationSubmissionResponseDTO> | undefined;
    if (data && typeof data === 'object' && 'readyForSubmission' in data) {
      return data as ApplicationSubmissionResponseDTO;
    }
    return {
      readyForSubmission: true,
      message: typeof data === 'string' ? data : 'Candidature soumise avec succès',
      missing: [],
      steps: [],
      documents: [],
      majors: [],
    } as ApplicationSubmissionResponseDTO;
  },
  async revertApplication(userId: number): Promise<unknown> {
    const { data } = await apiClient.post<unknown>(`${BASE_URL}/revert/${userId}`);
    return data;
  },
  async resetSteps(userId: number): Promise<unknown> {
    const { data } = await apiClient.post<unknown>(`${BASE_URL}/reset-steps/${userId}`);
    return data;
  },
  async reassignAgent(id: number, newAgentId: number): Promise<string> {
    const { data } = await apiClient.patch<string>(`${BASE_URL}/${id}/reassign-agent`, null, { params: { newAgentId } });
    return data;
  },
  async assignAgent(id: number, agentId: number): Promise<string> {
    const { data } = await apiClient.patch<string>(`${BASE_URL}/${id}/assign-agent`, null, { params: { agentId } });
    return data;
  },
  async getMyApplicationBySession(sessionId: number): Promise<Application | null> {
    try {
      const { data } = await apiClient.get<Application>(`${BASE_URL}/mine/session/${sessionId}`);
      return data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) {
        return null; // Pas de candidature trouvée, ce qui est un cas normal
      }
      throw error; // Renvoyer les autres erreurs
    }
  },
  async deleteApplication(id: number): Promise<unknown> {
    const { data } = await apiClient.delete<unknown>(`${BASE_URL}/${id}`);
    return data;
  },

  async isReadyForSubmission(userId: number): Promise<{ isReady: boolean }> {
    const { data } = await apiClient.get<{ isReady: boolean }>(`${BASE_URL}/is-ready-for-submission/${userId}`);
    return data;
  },

  async markApplicationAsPaid(id: number): Promise<unknown> {
    const { data } = await apiClient.patch<unknown>(`${BASE_URL}/${id}/mark-as-paid`);
    return data;
  },

  async rejectApplication(id: number, reason: string): Promise<unknown> {
    const { data } = await apiClient.patch<unknown>(`${BASE_URL}/${id}/reject`, { reason });
    return data;
  },

  async approveApplication(id: number, reason?: string): Promise<unknown> {
    const payload = reason ? { reason } : {};
    const { data } = await apiClient.patch<unknown>(`${BASE_URL}/${id}/approve`, payload);
    return data;
  },

  async getUserStepsProgress(userId: number): Promise<StepProgress[]> {
    // Utiliser l'endpoint spécifique pour un utilisateur
    const { data } = await apiClient.get(`/steps/user/${userId}/progress`);
    return data;
  },

  async validateApplication(
    id: number, 
    status: "APPROVED" | "REJECTED", 
    comment?: string
  ): Promise<string> {
    const payload = { status, comment };
    const { data } = await apiClient.patch<string>(`${BASE_URL}/${id}/validate`, payload);
    return data;
  },

  async forceSubmitApplication(id: number, primaryMajorId: number, secondaryMajorId?: number): Promise<string> {
    const params = new URLSearchParams();
    params.append('primaryMajorId', primaryMajorId.toString());
    
    if (secondaryMajorId !== undefined && secondaryMajorId !== null) {
      params.append('secondaryMajorId', secondaryMajorId.toString());
    }

    const { data } = await apiClient.post<string>(`${BASE_URL}/force-submit/${id}?${params.toString()}`);
    return data;
  },

  async getApplicationDetails(id: number): Promise<ApplicationDetailsDTO> {
    const { data } = await apiClient.get<ApplicationDetailsDTO>(`${BASE_URL}/${id}/details`);
    return data;
  },
  async getMyApplicationDetails(id: number): Promise<ApplicationDetailsDTO> {
    const { data } = await apiClient.get<ApplicationDetailsDTO>(`${BASE_URL}/candidate/${id}/details`);
    return data;
  }
};
