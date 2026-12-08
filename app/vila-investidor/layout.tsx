import type { ReactNode } from "react";
import SequentialRegionGate from "../components/SequentialRegionGate";
import GateLayout from "../components/EnrolledStudentLayout";

export default function InvestorVillageLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <GateLayout>
      <SequentialRegionGate regionId="investor-village">
        {children}
      </SequentialRegionGate>
    </GateLayout>
  );
}
