import type { ReactNode } from "react";
import SequentialRegionGate from "../components/SequentialRegionGate";
import GateLayout from "../components/EnrolledStudentLayout";

export default function CryptoValleyLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <GateLayout>
      <SequentialRegionGate regionId="crypto-valley">
        {children}
      </SequentialRegionGate>
    </GateLayout>
  );
}
