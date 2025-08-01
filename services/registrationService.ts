import { apiClient } from "@/lib/axios"
import type { Step1Data, Step2Data, Step3Data, StepRegistration, RegistrationProgress, SubmissionStatusDTO, ApplicationSubmissionResponseDTO } from "@/types"
import { AxiosError } from "axios"

const BASE_URL = "/steps"

export const registrationService = {
  // Sauvegarder une étape
  async saveStep1(data: Step1Data): Promise<StepRegistration> {
    const response = await apiClient.post(`${BASE_URL}/1`, data)
    return response.data
  },

  async saveStep2(data: Step2Data): Promise<StepRegistration> {
    const response = await apiClient.post(`${BASE_URL}/2`, data)
    return response.data
  },

  async saveStep3(data: Step3Data): Promise<StepRegistration> {
    const response = await apiClient.post(`${BASE_URL}/3`, data)
    return response.data
  },

  async saveStep4(): Promise<StepRegistration> {
    const response = await apiClient.post(`${BASE_URL}/4`);
    return response.data;
  },

  // Mettre à jour une étape
  async updateStep1(data: Step1Data): Promise<StepRegistration> {
    const response = await apiClient.put(`${BASE_URL}/1`, data)
    return response.data
  },

  async updateStep2(data: Step2Data): Promise<StepRegistration> {
    const response = await apiClient.put(`${BASE_URL}/2`, data)
    return response.data
  },

  async updateStep3(data: Step3Data): Promise<StepRegistration> {
    const response = await apiClient.put(`${BASE_URL}/3`, data)
    return response.data
  },

  // Récupérer une étape - peut retourner null selon le backend
  async getStep(stepNumber: number): Promise<StepRegistration | null> {
    try {
      const response = await apiClient.get(`${BASE_URL}/${stepNumber}`)
      return response.data
    } catch (error: unknown) {
      const axiosError = error as AxiosError;
      if (axiosError.response?.status === 404) {
        return null
      }
      throw error
    }
  },

  // Récupérer le progrès - retourne une liste de statuts
  async getProgress(): Promise<RegistrationProgress> {
    const response = await apiClient.get(`${BASE_URL}/progress`)
    return response.data
  },

  // Vérifier si on peut modifier une étape
  async canModifyStep(stepNumber: number): Promise<boolean> {
    const response = await apiClient.get(`${BASE_URL}/${stepNumber}/can-modify`)
    return response.data
  },

  // Récupérer toutes les étapes validées
  async getAllValidatedSteps(): Promise<StepRegistration[]> {
    const response = await apiClient.get(`${BASE_URL}/all-validated`)
    return response.data
  },

  // Récupérer le statut de soumission
  async getSubmissionStatus(): Promise<SubmissionStatusDTO> {
    const response = await apiClient.get(`${BASE_URL}/submission-status`);
    return response.data;
  },

  // Soumettre la candidature
  async submitSteps(): Promise<ApplicationSubmissionResponseDTO> {
    const response = await apiClient.post<ApplicationSubmissionResponseDTO>(`${BASE_URL}/submit`);
    return response.data;
  },

  // Récupérer le pourcentage de progression
  async getProgressPercentage(): Promise<number> {
    const response = await apiClient.get<number>(`${BASE_URL}/progress-percentage`);
    return response.data;
  },

  // Récupérer la progression d'un utilisateur spécifique (pour admin)
  async getUserProgress(userId: number): Promise<RegistrationProgress> {
    const response = await apiClient.get(`${BASE_URL}/user/${userId}/progress`);
    return response.data;
  },
}
