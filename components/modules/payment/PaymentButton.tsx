
"use client";

import { Button } from "@/components/ui/button";
import { usePayment } from "@/hooks/usePayment";
import { Loader2, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";

interface PaymentButtonProps {
  amount?: number;
  disabled?: boolean;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}

export function PaymentButton({ 
  amount, 
  disabled = false, 
  variant = "default",
  size = "default",
  className = "w-full"
}: PaymentButtonProps) {
  const { registrationFee, createPaymentSessionWithAmount, isRedirecting } = usePayment();

  const paymentAmount = amount || registrationFee?.amount;
  const currency = registrationFee?.currency || "XAF";
  const isLoading = isRedirecting || createPaymentSessionWithAmount.isPending;

  const handlePayment = () => {
    if (!paymentAmount) {
      toast.error("Montant de paiement non disponible");
      return;
    }

    createPaymentSessionWithAmount.mutate(paymentAmount);
  };

  return (
    <Button 
      onClick={handlePayment} 
      disabled={disabled || isLoading || !paymentAmount}
      variant={variant}
      size={size}
      className={className}
    >
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Redirection...
        </>
      ) : (
        <>
          <CreditCard className="mr-2 h-4 w-4" />
          Payer {paymentAmount ? formatCurrency(paymentAmount, currency) : ""}
        </>
      )}
    </Button>
  );
}
