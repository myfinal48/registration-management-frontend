
"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";

export function PaymentCancelModule() {
  const router = useRouter();

  return (
    <div className="max-w-md mx-auto mt-8">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <XCircle className="h-16 w-16 text-red-500" />
          </div>
          <CardTitle className="text-red-700">Paiement annulé</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p>Votre paiement a été annulé.</p>
          <p className="text-sm text-muted-foreground">
            Vous pouvez réessayer le paiement à tout moment.
          </p>
          <div className="space-y-2">
            <Button 
              onClick={() => router.push("/payment")} 
              className="w-full"
            >
              Réessayer le paiement
            </Button>
            <Button 
              onClick={() => router.push("/dashboard")} 
              variant="outline" 
              className="w-full"
            >
              Retour au tableau de bord
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
