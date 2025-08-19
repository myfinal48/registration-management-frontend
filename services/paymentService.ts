
import { apiClient } from "@/lib/axios";
import type { PaymentDTO, PaymentDetailDTO, CreateSessionResponse, RegistrationFee } from "@/types/payment";

class PaymentService {
  // Crée une session de paiement Stripe
  async createPaymentSession(): Promise<CreateSessionResponse> {
    try {
      const response = await apiClient.post('/payment/create-session');
      // Le backend retourne directement l'URL, on la transforme en objet
      if (typeof response.data === 'string') {
        return { sessionId: '', url: response.data };
      }
      return response.data;
    } catch (error) {
      console.error('Error creating payment session:', error);
      throw error;
    }
  }

  // Crée une session de paiement Stripe avec un montant spécifié
  async createPaymentSessionWithAmount(amount: number): Promise<CreateSessionResponse> {
    try {
      const response = await apiClient.post(`/payment/create-session/${amount}`);
      console.log('Backend response:', response.data);
      // Le backend retourne directement l'URL, on la transforme en objet
      if (typeof response.data === 'string') {
        return { sessionId: '', url: response.data };
      }
      return response.data;
    } catch (error) {
      console.error('Error creating payment session with amount:', error);
      throw error;
    }
  }

  // Crée une session de paiement Stripe avec un montant pour une session spécifique
  async createPaymentSessionWithAmountAndSession(amount: number, sessionId: string): Promise<CreateSessionResponse> {
    try {
      const response = await apiClient.post(`/payment/create-session/${amount}/session/${sessionId}`);
      // Le backend retourne directement l'URL, on la transforme en objet
      if (typeof response.data === 'string') {
        return { sessionId: '', url: response.data };
      }
      return response.data;
    } catch (error) {
      console.error('Error creating payment session with amount and session:', error);
      throw error;
    }
  }

  // Vérifie si le paiement a été effectué pour l'utilisateur dans la session actuelle
  async checkPaymentStatus(): Promise<string> {
    try {
      const response = await apiClient.get('/payment/status');
      return response.data;
    } catch (error) {
      console.error('Error checking payment status:', error);
      throw error;
    }
  }

  // Déclenche le webhook Stripe pour mettre à jour le statut
  async triggerStripeWebhook(sessionId: string): Promise<any> {
    try {
      const response = await apiClient.post(`/payment/webhook/stripe?session_id=${sessionId}`);
      return response.data;
    } catch (error) {
      console.error('Error triggering stripe webhook:', error);
      throw error;
    }
  }

  // Vérifie si le paiement a été effectué (boolean)
  async checkPaymentStatusBoolean(): Promise<boolean> {
    try {
      const response = await apiClient.get('/payment/status/boolean');
      return response.data;
    } catch (error) {
      console.error('Error checking payment status boolean:', error);
      throw error;
    }
  }

  // Vérifie si un paiement existe déjà (en attente ou complété)
  async checkExistingPayment(): Promise<PaymentDTO | null> {
    try {
      const response = await apiClient.get('/payment/current');
      const data = response.data;
      if (data && data.status) {
        // Normaliser le statut en majuscules
        data.status = data.status.toUpperCase();
      }
      return data;
    } catch (error) {
      console.error('Error checking existing payment:', error);
      throw error;
    }
  }

  // Vérifie si le paiement a été effectué pour une session spécifique
  async checkPaymentStatusBySession(sessionId: string): Promise<PaymentDTO> {
    try {
      const response = await apiClient.get(`/payment/status/session/${sessionId}`);
      return response.data;
    } catch (error) {
      console.error('Error checking payment status by session:', error);
      throw error;
    }
  }

  // Récupère les informations de paiement pour l'utilisateur actuel
  async getCurrentPayment(): Promise<PaymentDTO | null> {
    try {
      const response = await apiClient.get('/payment/current');
      return response.data;
    } catch (error) {
      console.error('Error getting current payment:', error);
      throw error;
    }
  }

  // Récupère le montant des frais d'inscription
  async getRegistrationFee(): Promise<RegistrationFee> {
    try {
      const response = await apiClient.get('/payment/registration-fee');
      if (typeof response.data === 'number') {
        return { amount: response.data, currency: 'XAF' };
      }
      return response.data;
    } catch (error) {
      console.error('Error getting registration fee:', error);
      throw error;
    }
  }

  // Récupère l'historique des paiements
  async getPaymentHistory(): Promise<PaymentDTO[]> {
    try {
      const response = await apiClient.get('/payment/history');
      const data = response.data;
      // Normaliser les statuts en majuscules
      if (Array.isArray(data)) {
        data.forEach(payment => {
          if (payment.status) {
            payment.status = payment.status.toUpperCase();
          }
        });
      }
      return data;
    } catch (error) {
      console.error('Error getting payment history:', error);
      throw error;
    }
  }

  // Récupère l'URL de paiement existante si elle existe
  async getExistingPaymentUrl(): Promise<string | null> {
    try {
      const response = await apiClient.get('/payment/current');
      if (response.data && response.data.status === 'PENDING') {
        // Si le paiement est en attente, on peut rediriger vers Stripe
        // Note: Cette logique peut nécessiter une adaptation selon votre backend
        return null; // Pour l'instant, on retourne null
      }
      return null;
    } catch (error) {
      console.error('Error getting existing payment URL:', error);
      return null;
    }
  }

  // Récupère les détails d'un paiement
  async getPaymentDetails(paymentId: number): Promise<PaymentDetailDTO> {
    try {
      const response = await apiClient.get(`/payment/${paymentId}/detail`);
      return response.data;
    } catch (error) {
      console.error('Error getting payment details:', error);
      throw error;
    }
  }
}

// Export d'une instance singleton
const paymentService = new PaymentService();
export default paymentService;
