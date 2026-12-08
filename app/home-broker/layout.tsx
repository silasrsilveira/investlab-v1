import EnrolledStudentLayout from "../components/EnrolledStudentLayout";
import type { ReactNode } from "react";

export default function HomeBrokerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <EnrolledStudentLayout>{children}</EnrolledStudentLayout>;
}
