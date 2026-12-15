import { useEffect, useState } from "react";
import { APPROVAL_PENDING } from "./constants";
import { fetchApprovalList } from "./api";

const APPROVAL_CHANGED_EVENT = "approval:changed";

export function notifyApprovalChanged() {
  window.dispatchEvent(new Event(APPROVAL_CHANGED_EVENT));
}

export function usePendingApprovalCount(enabled) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setCount(0);
      return;
    }

    let alive = true;
    let controller;

    const load = async () => {
      controller?.abort();
      controller = new AbortController();
      try {
        const rows = await fetchApprovalList(APPROVAL_PENDING, controller.signal);
        if (alive) setCount(rows.length);
      } catch (e) {
        if (e?.name === "AbortError") return;
        // Badge informatif; pertahankan angka terakhir kalau request gagal.
      }
    };

    const onFocus = () => load();
    const onVisibility = () => {
      if (document.visibilityState === "visible") load();
    };

    load();
    window.addEventListener(APPROVAL_CHANGED_EVENT, load);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      alive = false;
      controller?.abort();
      window.removeEventListener(APPROVAL_CHANGED_EVENT, load);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled]);

  return count;
}
