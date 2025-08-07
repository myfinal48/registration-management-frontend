import { toast } from "sonner";

type ToastType = 'success' | 'error' | 'info' | 'warning';
type ActionType = 'assign' | 'reassign' | 'revert' | 'resetSteps' | 'approve' | 'reject' | 'markPaid' | 'unknown';

const ACTION_MESSAGES = {
  assign: {
    success: "Agent assigné avec succès",
    error: "Erreur lors de l'assignation de l'agent"
  },
  reassign: {
    success: "Agent réassigné avec succès", 
    error: "Erreur lors de la réassignation de l'agent"
  },
  revert: {
    success: "Candidature remise en cours avec succès",
    error: "Erreur lors de la remise en cours"
  },
  resetSteps: {
    success: "Étapes réinitialisées avec succès",
    error: "Erreur lors de la réinitialisation des étapes"
  },
  approve: {
    success: "Candidature approuvée avec succès",
    error: "Erreur lors de l'approbation"
  },
  reject: {
    success: "Candidature rejetée",
    error: "Erreur lors du rejet"
  },
  markPaid: {
    success: "Candidature marquée comme payée",
    error: "Erreur lors du marquage comme payée"
  },
  unknown: {
    success: "Action effectuée avec succès",
    error: "Une erreur est survenue"
  }
} as const;

export function useApplicationToasts() {
  const showActionToast = (
    type: ToastType, 
    action: ActionType, 
    customMessage?: string
  ) => {
    const message = customMessage || ACTION_MESSAGES[action]?.[type as 'success' | 'error'] || ACTION_MESSAGES.unknown[type as 'success' | 'error'];
    
    switch (type) {
      case 'success':
        toast.success(message);
        break;
      case 'error':
        toast.error(message);
        break;
      case 'info':
        toast.info(message);
        break;
      case 'warning':
        toast.warning(message);
        break;
    }
  };

  return { showActionToast };
}