
"use client";

import { PaymentStatus } from "@/components/modules/payment";

interface PaymentConfirmationPageProps {
  searchParams: {
    session_id?: string;
  };
}

export default function PaymentConfirmationPage({ searchParams }: PaymentConfirmationPageProps) {
  const sessionId = searchParams.session_id;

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
