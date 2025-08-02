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

  async completeStep4(): Promise<StepRegistration> {
    const response = await apiClient.patch(`${BASE_URL}/4`);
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
        // L'étape n'existe pas encore, c'est normal
        return null
      }
      // Pour les autres erreurs, on log mais on ne bloque pas l'utilisateur
      console.warn(`Erreur lors de la récupération de l'étape ${stepNumber}:`, axiosError.response?.data);
      return null
    }
  },

  // Récupérer le progrès - retourne une liste de statuts
  async getProgress(): Promise<RegistrationProgress> {
    try {
      const response = await apiClient.get(`${BASE_URL}/progress`)
      return response.data
    } catch (error: unknown) {
      const axiosError = error as AxiosError;
      if (axiosError.response?.status === 404) {
        // Aucun progrès trouvé, retourner un tableau vide
        console.warn('Aucun progrès trouvé, initialisation avec des valeurs par défaut');
        return ['NOT_STARTED', 'NOT_STARTED', 'NOT_STARTED', 'NOT_STARTED'] as RegistrationProgress;
      }
      throw error
    }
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

  // Récupérer le pourcentage de progression - utiliser l'endpoint progress au lieu de progress-percentage
  async getProgressPercentage(): Promise<number> {
    try {
      // Calculer le pourcentage à partir du progrès
      const progress = await this.getProgress();
      if (!Array.isArray(progress)) return 0;
      
      // Logique : 20% par étape (1-3 = 60%, 4 = 20%, 5 = 20%)
      let percent = 0;
      
      // Étapes 1-3 : 20% chacune si IN_PROGRESS ou VALIDATED
      for (let i = 0; i < 3; i++) {
        const status = progress[i];
        if (status === 'IN_PROGRESS' || status === 'VALIDATED') {
          percent += 20;
        }
      }
      
      // Étape 4 : 20% si VALIDATED
      if (progress[3] === 'VALIDATED') {
        percent += 20;
      }
      
      // Note: L'étape 5 (soumission) sera gérée par le backend via l'application status
      
      return Math.min(percent, 100);
    } catch (error: unknown) {
      console.warn('Erreur lors du calcul du pourcentage de progrès:', error);
      return 0;
    }
  },

  // Récupérer une étape par son ID
  async getStepById(stepId: number): Promise<StepRegistration> {
    const response = await apiClient.get(`${BASE_URL}/id/${stepId}`);
    return response.data;
  },

  // Valider ou rejeter une étape (pour les agents)
  async validateStep(stepId: number, status: string, comment?: string): Promise<StepRegistration> {
    const response = await apiClient.patch(`${BASE_URL}/${stepId}/validate`, {
      status,
      comment: comment || ''
    });
    return response.data;
  },

  // Récupérer la progression d'un utilisateur spécifique (pour admin)
  async getUserProgress(userId: number): Promise<RegistrationProgress> {
    const response = await apiClient.get(`${BASE_URL}/user/${userId}/progress`);
    return response.data;
  },
}
