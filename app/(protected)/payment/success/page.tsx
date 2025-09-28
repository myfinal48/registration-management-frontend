import { Suspense } from 'react';
import { PaymentSuccessModule } from "@/components/modules/payment";

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PaymentSuccessModule />
    </Suspense>
  );
}
