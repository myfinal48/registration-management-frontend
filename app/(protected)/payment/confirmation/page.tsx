import { PaymentConfirmationModule } from "@/components/modules/payment/confirmation/PaymentConfirmationModule";

interface PaymentConfirmationPageProps {
  searchParams: {
    session_id?: string;
  };
}

export default function PaymentConfirmationPage({ searchParams }: PaymentConfirmationPageProps) {
  return <PaymentConfirmationModule sessionId={searchParams.session_id} />;
}
