import type { ReactNode } from "react";
import SequentialRegionGate from "../components/SequentialRegionGate";
import GateLayout from "../components/EnrolledStudentLayout";

export default function CrisisTerritoryLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <GateLayout>
      <SequentialRegionGate regionId="crisis-territory">
        {children}
      </SequentialRegionGate>
    </GateLayout>
  );
}
