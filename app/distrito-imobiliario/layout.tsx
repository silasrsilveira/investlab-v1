import type { ReactNode } from "react";
import SequentialRegionGate from "../components/SequentialRegionGate";
import GateLayout from "../components/EnrolledStudentLayout";

export default function RealEstateDistrictLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <GateLayout>
      <SequentialRegionGate regionId="real-estate-district">
        {children}
      </SequentialRegionGate>
    </GateLayout>
  );
}
