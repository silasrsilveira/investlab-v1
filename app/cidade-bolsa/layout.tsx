import type { ReactNode } from "react";
import SequentialRegionGate from "../components/SequentialRegionGate";
import GateLayout from "../components/EnrolledStudentLayout";

export default function StockCityLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <GateLayout>
      <SequentialRegionGate regionId="stock-market-city">
        {children}
      </SequentialRegionGate>
    </GateLayout>
  );
}
