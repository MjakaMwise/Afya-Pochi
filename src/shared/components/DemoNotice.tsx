import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { RotateCcw } from "lucide-react";
import { useDataStore } from "@/shared/store/dataStore";
import { useToastStore } from "@/shared/store/toastStore";
import { daysBetween, today } from "@/shared/lib/dates";
import { formatDate } from "@/shared/lib/format";
import { Button } from "./Button";
import { Drawer } from "./Drawer";

/** Stays on top of every page. The layouts count on its height (h-9) from the md width on. */
export function DemoNotice() {
  const navigate = useNavigate();
  const startedOn = useDataStore((s) => s.data.startedOn);
  const startAgain = useDataStore((s) => s.startAgain);
  const pushToast = useToastStore((s) => s.push);
  const [open, setOpen] = useState(false);
  const old = daysBetween(startedOn, today()) > 7;

  const confirm = () => {
    startAgain();
    setOpen(false);
    navigate("/");
    pushToast("The demo starts again with the sample families");
  };

  return (
    <>
      <div className="sticky top-0 z-40 flex min-h-9 items-center justify-center gap-3 bg-amber-100 px-4 py-1 text-[11px] leading-tight text-amber-900 md:h-9 md:text-xs">
        <p>
          <strong>Demo with invented people.</strong> Never enter real health
          data.
        </p>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/70 px-2 py-1 font-semibold hover:bg-white"
        >
          <RotateCcw size={12} /> Start again
        </button>
      </div>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Start the demo again?"
        side="bottom"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Everything you added in this browser is removed: new families,
            points, vouchers and decisions. The sample families come back with
            dates that fit today.
          </p>
          {old && (
            <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
              This demo was started on {formatDate(startedOn)}, so some visits
              are overdue by now.
            </p>
          )}
          <Button block size="lg" onClick={confirm}>
            Start again
          </Button>
          <Button block variant="ghost" onClick={() => setOpen(false)}>
            Keep my demo
          </Button>
        </div>
      </Drawer>
    </>
  );
}
