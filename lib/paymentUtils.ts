


export type PaymentStatus = "PENDING" | "COMPLETED" | "CANCELLED";

export const PaymentStatusConfig = {
  PENDING: {
    label: "En attente",
    color: "bg-yellow-100 text-yellow-800",
    icon: "clock",
  },
  COMPLETED: {
    label: "Complété",
    color: "bg-green-100 text-green-800",
    icon: "check-circle",
  },
  CANCELLED: {
    label: "Annulé",
    color: "bg-red-100 text-red-800",
    icon: "x-circle",
  },
} as const;

/**
 * Obtient la classe CSS pour le badge de statut
 */
export function getPaymentStatusBadgeClass(status: PaymentStatus): string {
  return PaymentStatusConfig[status]?.color || "bg-gray-100 text-gray-800";
}

/**
 * Obtient le texte d'affichage pour un statut
 */
export function getPaymentStatusText(status: PaymentStatus): string {
  return PaymentStatusConfig[status]?.label || status;
}

/**
 * Obtient l'icône pour un statut
 */
export function getPaymentStatusIcon(status: PaymentStatus): string {
  return PaymentStatusConfig[status]?.icon || "alert-circle";
}

/**
 * Vérifie si un paiement est complété
 */
export function isPaymentCompleted(status: PaymentStatus): boolean {
  return status === "COMPLETED";
}

/**
 * Vérifie si un paiement est en attente
 */
export function isPaymentPending(status: PaymentStatus): boolean {
  return status === "PENDING";
}

/**
 * Vérifie si un paiement a été annulé
 */
export function isPaymentCancelled(status: PaymentStatus): boolean {
  return status === "CANCELLED";
}

/**
 * Convertit un statut boolean en statut string
 */
export function convertBooleanToPaymentStatus(isPaid: boolean): PaymentStatus {
  return isPaid ? "COMPLETED" : "PENDING";
}
