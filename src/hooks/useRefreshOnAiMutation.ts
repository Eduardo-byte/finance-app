import { useEffect, useRef } from "react";
import { useFinanceRefreshStore } from "../store/useFinanceRefreshStore";

/**
 * Re-runs the provided loader callback whenever an AI Copilot draft action is
 * confirmed (incrementing `useFinanceRefreshStore.refreshVersion`), so the
 * currently visible screen updates immediately without switching tabs.
 */
export function useRefreshOnAiMutation(onRefresh: () => void | Promise<void>) {
  const refreshVersion = useFinanceRefreshStore((s) => s.refreshVersion);
  const lastHandledVersion = useRef(refreshVersion);

  useEffect(() => {
    if (refreshVersion > lastHandledVersion.current) {
      lastHandledVersion.current = refreshVersion;
      void onRefresh();
    }
  }, [refreshVersion, onRefresh]);
}
