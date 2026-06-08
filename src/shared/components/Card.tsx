import type { HTMLAttributes, ReactNode } from "react";

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padded?: boolean;
}

export function Card({ children, padded = true, className = "", ...rest }: Props) {
  return (
    <div
      {...rest}
      className={`rounded-2xl border border-slate-100 bg-white shadow-card ${padded ? "p-5" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
