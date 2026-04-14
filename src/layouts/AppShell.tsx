import type { ReactNode } from "react";

type AppShellProps = {
  children: ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-[#f4f3fb] text-slate-900">
      <div className="mx-auto max-w-[1440px] px-6 py-8">
        {children}
      </div>
    </div>
  );
}