import GateLayout from "../components/EnrolledStudentLayout";
import type { ReactNode } from "react";

export default async function EnrolledStudentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <GateLayout>{children}</GateLayout>;
}
