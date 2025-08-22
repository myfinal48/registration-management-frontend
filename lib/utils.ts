
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { StepStatusDTO } from "@/types/application"


export const DEFAULT_CURRENCY = "XAF"



export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


export function formatCurrency(amount: number, currency: string = 'XAF'): string {
  const formatter = new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
  });
  
  return formatter.format(amount);
}


export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getStatusBadge(status?: string): "default" | "destructive" | "secondary" {
  switch (status) {
    case "VALIDATED":
    case "APPROVED":
      return "secondary";
    case "REJECTED":
      return "destructive";
    case "PENDING":
    default:
      return "default";
  }

}

export function calculateProgressPercentage(steps?: StepStatusDTO[]): number {
  if (!steps || steps.length === 0) return 0

  const validatedSteps = steps.filter((step) => step.status === "VALIDATED").length
  return Math.round((validatedSteps / steps.length) * 100)
}

export function getStepStatus(steps: StepStatusDTO[] | undefined, stepNumber: number): string {
  if (!steps) return "NOT_STARTED"
  const step = steps.find((s) => s.stepNumber === stepNumber)
  return step?.status || "NOT_STARTED"
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return "N/A"
  return new Date(dateString).toLocaleDateString("fr-FR")
}

export function getStatusColor(status: string): string {
  const colors = {
    SUBMITTED: "bg-blue-100 text-blue-800",
    IN_PROGRESS: "bg-yellow-100 text-yellow-800",
    APPROVED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
    PAID: "bg-purple-100 text-purple-800",
  }
  return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800"
}

export function getStepStatusColor(status: string): string {
  const colors = {
    VALIDATED: "bg-green-100 text-green-800",
    IN_PROGRESS: "bg-yellow-100 text-yellow-800",
    NOT_STARTED: "bg-gray-100 text-gray-800",
  }
  return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800"
}

export function formatCurrency(amount: number, currency: string = DEFAULT_CURRENCY): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: currency === DEFAULT_CURRENCY ? DEFAULT_CURRENCY : currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}
