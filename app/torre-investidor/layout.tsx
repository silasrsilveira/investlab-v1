import type { ReactNode } from "react";
import EnrolledStudentLayout from "../components/EnrolledStudentLayout";
import SequentialRegionGate from "../components/SequentialRegionGate";

export default function InvestorTowerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <EnrolledStudentLayout>
      <SequentialRegionGate regionId="investor-tower">
        {children}
      </SequentialRegionGate>
    </EnrolledStudentLayout>
  );
}
