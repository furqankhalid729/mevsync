import type { Metadata } from "next";
import LabClient from "./LabClient";

export const metadata: Metadata = {
  title: "Lab / WebGL",
  robots: { index: false },
};

export default function WebglLabPage() {
  return <LabClient />;
}
