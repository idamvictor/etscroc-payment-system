import { Suspense } from "react";
import PaymentComplete from "./PaymentComplete";

export default function PaymentCompletePage() {
  return (
    <Suspense fallback={null}>
      <PaymentComplete />
    </Suspense>
  );
}
