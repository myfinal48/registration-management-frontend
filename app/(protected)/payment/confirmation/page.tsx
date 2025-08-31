import { PaymentConfirmationModule } from "@/components/modules/payment/confirmation/PaymentConfirmationModule";

interface PaymentConfirmationPageProps {
  searchParams: Promise<{
    session_id?: string;
  }>;
}

export default async function PaymentConfirmationPage({ searchParams }: Readonly<PaymentConfirmationPageProps>) {
  const { session_id } = await searchParams;
  return <PaymentConfirmationModule sessionId={session_id} />;
}
