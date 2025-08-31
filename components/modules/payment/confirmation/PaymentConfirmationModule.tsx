"use client";

import { PaymentStatus } from "@/components/modules/payment";

interface PaymentConfirmationModuleProps {
  sessionId?: string;
}

export function PaymentConfirmationModule({ sessionId }: Readonly<PaymentConfirmationModuleProps>) {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Confirmation de paiement</h1>
        <p className="text-muted-foreground">
          Vérification du statut de votre paiement
        </p>
      </div>

      <PaymentStatus 
        sessionId={sessionId} 
        redirectPath="/dashboard"
      />
    </div>
  );
}