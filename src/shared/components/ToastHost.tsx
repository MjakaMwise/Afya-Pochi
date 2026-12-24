import { CheckCircle2, Info, XCircle } from "lucide-react";
import { useToastStore } from "@/shared/store/toastStore";

const icons = {
  success: <CheckCircle2 size={18} className="text-brand" />,
  error: <XCircle size={18} className="text-red-500" />,
  info: <Info size={18} className="text-sky-500" />,
};

export function ToastHost() {
  const { toasts, dismiss } = useToastStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-12 z-[60] flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <div
          key={t.id}
          onClick={() => dismiss(t.id)}
          className="pointer-events-auto flex w-full max-w-sm animate-[pop-in_0.35s_ease-out] items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-float"
        >
          {icons[t.tone]}
          <span className="text-sm font-medium text-slate-700">{t.message}</span>
        </div>
      ))}
    </div>
  );
}
