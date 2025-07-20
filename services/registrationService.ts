import { apiClient } from "@/lib/axios"
import type { Step1Data, Step2Data, Step3Data, Step4Data, Step5Data, StepRegistration, RegistrationProgress, SubmissionStatusDTO } from "@/types/registration"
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

  async saveStep4(data: Step4Data): Promise<StepRegistration> {
    const response = await apiClient.post(`${BASE_URL}/4`, data)
    return response.data
  },

  async saveStep5(data: Step5Data): Promise<StepRegistration> {
    const response = await apiClient.post(`${BASE_URL}/5`, data)
    return response.data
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

  async updateStep4(data: Step4Data): Promise<StepRegistration> {
    const response = await apiClient.put(`${BASE_URL}/4`, data)
    return response.data
  },

  async updateStep5(data: Step5Data): Promise<StepRegistration> {
    const response = await apiClient.put(`${BASE_URL}/5`, data)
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

  // Vérifier si toutes les étapes sont validées
  async checkAllStepsValidated(): Promise<boolean> {
    const response = await apiClient.get(`${BASE_URL}/all-steps-validated`)
    return response.data
  },

  // Récupérer le statut de soumission
  async getSubmissionStatus(): Promise<SubmissionStatusDTO> {
    const response = await apiClient.get(`${BASE_URL}/submission-status`);
    return response.data;
  },

  // Soumettre la candidature
  async submitSteps(): Promise<unknown> {
    const response = await apiClient.post(`${BASE_URL}/submit`);
    return response.data;
  },

  // Utilitaire pour parser les données JSON du backend
  parseStepData<T>(step: StepRegistration): T {
    try {
      return JSON.parse(step.data) as T
    } catch (error) {
      console.error("Erreur lors du parsing des données de l'étape:", error)
      throw new Error("Données de l'étape invalides")
    }
  },
}
