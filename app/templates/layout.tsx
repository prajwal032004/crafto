import { CopyGuard } from "@/components/CopyGuard";

export default function TemplatesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CopyGuard />
      {children}
    </>
  );
}
