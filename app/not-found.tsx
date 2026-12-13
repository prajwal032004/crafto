import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { NotFoundScene } from "@/components/NotFoundScene";

export const metadata: Metadata = {
  title: "Page not found | Crafto",
  description: "This page does not exist.",
};

export default function NotFound() {
  return (
    <>
      <Navbar />
      <NotFoundScene />
    </>
  );
}
