import type { Project } from "@/lib/content";

/** A browser window holding a full-length capture. Animate `[data-strip]` to scroll it. */
export function SiteWindow({
  project,
  eager = false,
  className = "",
}: {
  project: Project;
  eager?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex flex-col overflow-hidden bg-black ${className}`}>
      <WindowBar>{project.domain}</WindowBar>
      <div className="relative min-h-0 grow overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          data-strip
          src={project.image.src}
          width={project.image.width}
          height={project.image.height}
          alt={`Homepage of ${project.name}`}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="absolute inset-x-0 top-0 h-auto w-full will-change-transform"
        />
      </div>
    </div>
  );
}

export function WindowBar({
  children,
  light = false,
}: {
  children: React.ReactNode;
  light?: boolean;
}) {
  return (
    <div
      className={`flex h-[2.6em] shrink-0 items-center justify-center font-mono text-[max(0.75em,7px)] ${
        light
          ? "border-b border-dashed border-graphite/50 text-graphite"
          : "bg-[#222123] text-white/75"
      }`}
    >
      {children}
    </div>
  );
}
