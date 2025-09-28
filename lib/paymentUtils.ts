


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

export function getPaymentStatusBadgeClass(status: PaymentStatus): string {
  return PaymentStatusConfig[status]?.color || "bg-gray-100 text-gray-800";
}


export function getPaymentStatusText(status: PaymentStatus): string {
  return PaymentStatusConfig[status]?.label || status;
}

export function getPaymentStatusIcon(status: PaymentStatus): string {
  return PaymentStatusConfig[status]?.icon || "alert-circle";
}

export function isPaymentCompleted(status: PaymentStatus): boolean {
  return status === "COMPLETED";
}

export function isPaymentPending(status: PaymentStatus): boolean {
  return status === "PENDING";
}

export function isPaymentCancelled(status: PaymentStatus): boolean {
  return status === "CANCELLED";
}

export function convertBooleanToPaymentStatus(isPaid: boolean): PaymentStatus {
  return isPaid ? "COMPLETED" : "PENDING";
}
