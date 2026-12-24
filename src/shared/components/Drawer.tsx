import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";

/** Longest usual time between the two clicks of a double click. */
const DOUBLE_CLICK_MS = 500;

/** Slide-over drawer used for info panels and detail views. */
export function Drawer({
  open,
  onClose,
  title,
  children,
  side = "right",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  side?: "right" | "bottom";
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Keyboard users start inside the drawer and return to where they were.
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    return () => before?.focus();
  }, [open]);

  // The second half of a double click must not reach the page behind the drawer.
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    if (!open) return;
    setClosing(true);
    return () => {
      setTimeout(() => setClosing(false), DOUBLE_CLICK_MS);
    };
  }, [open]);

  if (!open) return closing ? <div className="fixed inset-0 z-50" /> : null;

  const panel =
    side === "right"
      ? "right-0 top-0 h-full w-full max-w-md animate-[fade-in_0.25s_ease-out] sm:rounded-l-3xl"
      : "inset-x-0 bottom-0 mx-auto max-h-[85%] max-w-lg rounded-t-3xl animate-[fade-in_0.25s_ease-out]";

  return (
    <div
      className="fixed inset-0 z-50 flex"
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`absolute flex flex-col overflow-hidden bg-white shadow-2xl outline-none ${panel}`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-lg font-bold text-slate-800">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
        <div className="no-scrollbar flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
