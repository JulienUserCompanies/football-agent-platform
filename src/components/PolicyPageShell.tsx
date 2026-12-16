import type { ReactNode } from "react";
import { PublicHeader } from "./PublicHeader";
import { PublicFooter } from "./PublicFooter";

export function PolicyPageShell({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-bg">
      <PublicHeader />
      <div className="mx-auto max-w-[1180px] px-14 py-20">
        <div className="mx-auto mb-14 max-w-xl text-center">
          <div className="mb-2.5 text-[12.5px] font-bold tracking-[0.08em] uppercase text-accent-dark">
            {eyebrow}
          </div>
          <h1 className="mb-3.5 font-display text-[34px] font-extrabold tracking-[-0.02em]">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[15.5px] leading-[1.55] text-muted">{subtitle}</p>
          )}
        </div>
        <div className="mx-auto max-w-[720px]">{children}</div>
      </div>
      <PublicFooter />
    </div>
  );
}

export function PolicySection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mb-10">
      <h2 className="mb-3 font-display text-[19px] font-extrabold tracking-[-0.01em]">
        {title}
      </h2>
      <div className="flex flex-col gap-3.5 text-[14.5px] leading-[1.7] text-ink">
        {children}
      </div>
    </section>
  );
}

export function PolicyNote({ children }: { children: ReactNode }) {
  return (
    <div className="mb-12 rounded-[16px] border border-line bg-surface px-6 py-4.5 text-[13.5px] leading-[1.6] text-muted">
      {children}
    </div>
  );
}
