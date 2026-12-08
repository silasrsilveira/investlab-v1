import type { ReactNode } from "react";
import SequentialRegionGate from "../components/SequentialRegionGate";
import GateLayout from "../components/EnrolledStudentLayout";

export default function FixedIncomeFortressLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <GateLayout>
      <SequentialRegionGate regionId="fixed-income-fortress">
        {children}
      </SequentialRegionGate>
    </GateLayout>
  );
}
