
export type PaymentStatus = "PENDING" | "COMPLETED" | "CANCELLED" | "FAILED";

export const PaymentStatusConfig = {
  PENDING: {
    label: "En attente",
    color: "bg-yellow-100 text-yellow-800",
    icon: "clock",
    description: "Paiement en cours de traitement"
  },
  COMPLETED: {
    label: "Complété",
    color: "bg-green-100 text-green-800", 
    icon: "check-circle",
    description: "Paiement effectué avec succès"
  },
  CANCELLED: {
    label: "Annulé",
    color: "bg-red-100 text-red-800",
    icon: "x-circle", 
    description: "Paiement annulé ou échoué"
  },
  FAILED: {
    label: "Échoué",
    color: "bg-red-100 text-red-800",
    icon: "alert-circle",
    description: "Erreur lors du paiement"
  }
} as const;

export function getPaymentStatusConfig(status: PaymentStatus) {
  return PaymentStatusConfig[status] || PaymentStatusConfig.PENDING;
}

export function formatPaymentStatus(status: string): PaymentStatus {
  const upperStatus = status.toUpperCase() as PaymentStatus;
  return Object.keys(PaymentStatusConfig).includes(upperStatus) 
    ? upperStatus 
    : "PENDING";
}
