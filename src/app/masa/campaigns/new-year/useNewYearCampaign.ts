import { useCallback, useEffect, useRef, useState } from "react";

import {
  isNewYearCampaignActive,
  NEW_YEAR_CAMPAIGN_EXPIRY_MS,
  NEW_YEAR_DISMISSED_KEY,
} from "./newYearCampaign";

// setTimeout stores its delay in a signed 32-bit int; longer delays fire at once.
const MAX_TIMEOUT_MS = 2_147_483_647;

interface UseNewYearCampaignParams {
  /** Server clock at render time, so the first client render matches the HTML. */
  serverNowMs: number;
  /** Raw value of the `previewNewYear` query param. */
  preview: string | null;
  /** True once the menu is on screen; the pop-up waits for it. */
  menuReady: boolean;
}

// sessionStorage throws when the browser blocks site data.
function wasDismissed(): boolean {
  try {
    return sessionStorage.getItem(NEW_YEAR_DISMISSED_KEY) !== null;
  } catch {
    return false;
  }
}

function rememberDismissed(): void {
  try {
    sessionStorage.setItem(NEW_YEAR_DISMISSED_KEY, "1");
  } catch {
    // Not persisted: the pop-up may show again after a refresh.
  }
}

export function useNewYearCampaign({ serverNowMs, preview, menuReady }: UseNewYearCampaignParams) {
  const [isActive, setIsActive] = useState(() => isNewYearCampaignActive(serverNowMs, preview));
  const [isPromoOpen, setIsPromoOpen] = useState(false);
  const autoOpenHandled = useRef(false);

  useEffect(() => {
    const sync = () => setIsActive(isNewYearCampaignActive(Date.now(), preview));
    sync();

    if (preview === "1" || preview === "0") return undefined;

    const remainingMs = NEW_YEAR_CAMPAIGN_EXPIRY_MS - Date.now();
    if (remainingMs <= 0) return undefined;

    const timer = remainingMs <= MAX_TIMEOUT_MS ? setTimeout(sync, remainingMs) : undefined;

    // Phones suspend timers while asleep, so check again when the menu is back.
    document.addEventListener("visibilitychange", sync);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [preview]);

  // Greet the guest once per page load, unless already dismissed this session.
  useEffect(() => {
    if (!isActive || !menuReady || autoOpenHandled.current) return;
    autoOpenHandled.current = true;
    if (!wasDismissed()) setIsPromoOpen(true);
  }, [isActive, menuReady]);

  const openPromo = useCallback(() => setIsPromoOpen(true), []);

  const dismissPromo = useCallback(() => {
    rememberDismissed();
    setIsPromoOpen(false);
  }, []);

  return { isActive, isPromoOpen: isActive && isPromoOpen, openPromo, dismissPromo };
}
