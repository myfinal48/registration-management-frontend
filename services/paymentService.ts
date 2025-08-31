import { apiClient } from "@/lib/axios";
import type { PaymentDTO, PaymentDetailDTO, CreateSessionResponse, RegistrationFee } from "@/types/payment";

const BASE_URL = "/payment";

export const paymentService = {
  // POST /api/v1/payment/create-session
  createSession: async (): Promise<CreateSessionResponse> => {
    const response = await apiClient.post(`${BASE_URL}/create-session`);
    if (typeof response.data === 'string') {
      return { sessionId: '', url: response.data };
    }
    return response.data;
  },

  // POST /api/v1/payment/create-session/{amount}
  createSessionWithAmount: async (amount: number): Promise<CreateSessionResponse> => {
    const response = await apiClient.post(`${BASE_URL}/create-session/${amount}`);
    if (typeof response.data === 'string') {
      return { sessionId: '', url: response.data };
    }
    return response.data;
  },

  // POST /api/v1/payment/create-session/{amount}/session/{sessionId}
  createSessionWithAmountAndSession: async (amount: number, sessionId: string): Promise<CreateSessionResponse> => {
    const response = await apiClient.post(`${BASE_URL}/create-session/${amount}/session/${sessionId}`);
    if (typeof response.data === 'string') {
      return { sessionId: '', url: response.data };
    }
    return response.data;
  },

  // GET /api/v1/payment/status
  getStatus: async (): Promise<string> => {
    const response = await apiClient.get(`${BASE_URL}/status`);
    return response.data;
  },

  // GET /api/v1/payment/status/boolean
  getStatusBoolean: async (): Promise<boolean> => {
    const response = await apiClient.get(`${BASE_URL}/status/boolean`);
    return response.data;
  },

  // GET /api/v1/payment/status/session/{sessionId}
  getStatusBySession: async (sessionId: string): Promise<PaymentDTO> => {
    const response = await apiClient.get(`${BASE_URL}/status/session/${sessionId}`);
    return response.data;
  },

  // GET /api/v1/payment/current
  getCurrent: async (): Promise<PaymentDTO | null> => {
    const response = await apiClient.get(`${BASE_URL}/current`);
    const data = response.data;
    if (data && data.status) {
      data.status = data.status.toUpperCase();
    }
    return data;
  },

  // GET /api/v1/payment/registration-fee
  getRegistrationFee: async (): Promise<RegistrationFee> => {
    const response = await apiClient.get(`${BASE_URL}/registration-fee`);
    if (typeof response.data === 'number') {
      return { amount: response.data, currency: 'XAF' };
    }
    return response.data;
  },

  // GET /api/v1/payment/history
  getHistory: async (): Promise<PaymentDTO[]> => {
    const response = await apiClient.get(`${BASE_URL}/history`);
    const data = response.data;
    if (Array.isArray(data)) {
      data.forEach(payment => {
        if (payment.status) {
          payment.status = payment.status.toUpperCase();
        }
      });
    }
    return data;
  },

  // GET /api/v1/payment/{id}/detail
  getDetails: async (paymentId: number): Promise<PaymentDetailDTO> => {
    const response = await apiClient.get(`${BASE_URL}/${paymentId}/detail`);
    return response.data;
  },

  // POST /api/v1/payment/webhook/stripe
  triggerWebhook: async (sessionId: string): Promise<unknown> => {
    const response = await apiClient.post(`${BASE_URL}/webhook/stripe?session_id=${sessionId}`);
    return response.data;
  },
};
