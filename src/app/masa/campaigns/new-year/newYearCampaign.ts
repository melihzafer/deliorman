import { RESERVATIONS_PHONE_NORMALIZED } from "@library/siteContact";

import type { Locale } from "../../masaTypes";

/**
 * New Year 2027 campaign — single source of truth.
 *
 * To remove the campaign entirely: delete this folder and the few
 * `newYear` lines in `MasaClient.tsx`.
 */

/**
 * Bulgaria winter time (EET) is UTC+2. The campaign stays active through
 * 31 Dec 2026 23:59:59.999 and ends exactly at this instant, regardless of
 * the visitor's or the server's timezone.
 */
export const NEW_YEAR_CAMPAIGN_EXPIRY_ISO = "2027-01-01T00:00:00+02:00";
export const NEW_YEAR_CAMPAIGN_EXPIRY_MS = Date.parse(NEW_YEAR_CAMPAIGN_EXPIRY_ISO);

/** Set to true to show the Bulgarian copy in every menu language. */
export const FORCE_BULGARIAN_COPY = false;

/** QA only: `?previewNewYear=1` forces active, `?previewNewYear=0` forces expired. */
export const NEW_YEAR_PREVIEW_PARAM = "previewNewYear";

export const NEW_YEAR_DISMISSED_KEY = "deliorman_ny2027_popup_dismissed";

export const NEW_YEAR_PHONE_DISPLAY = "0894 76 62 73";
export const NEW_YEAR_PHONE_HREF = `tel:${RESERVATIONS_PHONE_NORMALIZED}`;

export interface NewYearCopy {
  badge: string;
  headline: string;
  bodyLine1: string;
  bodyLine2: string;
  /** Sentence-case phone line used in the ticker. */
  tickerPhone: string;
  ctaMain: string;
  ctaSub: string;
  close: string;
}

// The uppercase labels are typed out on purpose: CSS `text-transform` gets the
// Turkish dotted/dotless i wrong when the document language is not Turkish.
export const NEW_YEAR_COPY: Record<Locale, NewYearCopy> = {
  // Approved by the restaurant — keep verbatim.
  bg: {
    badge: "НОВА ГОДИНА",
    headline: "Посрещнете Нова година в Ресторант Делиорман!",
    bodyLine1: "Празнична вечер с жива музика и много настроение.",
    bodyLine2: "Очакваме Ви!",
    tickerPhone: `Резервации: ${NEW_YEAR_PHONE_DISPLAY}`,
    ctaMain: `РЕЗЕРВАЦИИ: ${NEW_YEAR_PHONE_DISPLAY}`,
    ctaSub: "НАПРАВИ РЕЗЕРВАЦИЯ",
    close: "Затвори",
  },
  tr: {
    badge: "YENİ YIL",
    headline: "Yeni Yılı Restoran Deliorman'da Karşılayın!",
    bodyLine1: "Canlı müzik ve bol eğlenceyle dolu yılbaşı gecesi.",
    bodyLine2: "Sizi bekliyoruz!",
    tickerPhone: `Rezervasyon: ${NEW_YEAR_PHONE_DISPLAY}`,
    ctaMain: `REZERVASYON: ${NEW_YEAR_PHONE_DISPLAY}`,
    ctaSub: "REZERVASYON YAP",
    close: "Kapat",
  },
  en: {
    badge: "NEW YEAR",
    headline: "Celebrate New Year's Eve at Restaurant Deliorman!",
    bodyLine1: "A festive evening with live music and great atmosphere.",
    bodyLine2: "We are waiting for you!",
    tickerPhone: `Reservations: ${NEW_YEAR_PHONE_DISPLAY}`,
    ctaMain: `RESERVATIONS: ${NEW_YEAR_PHONE_DISPLAY}`,
    ctaSub: "MAKE A RESERVATION",
    close: "Close",
  },
};

export function getNewYearCopy(
  locale: Locale,
  forceBulgarian: boolean = FORCE_BULGARIAN_COPY,
): NewYearCopy {
  return forceBulgarian ? NEW_YEAR_COPY.bg : (NEW_YEAR_COPY[locale] ?? NEW_YEAR_COPY.bg);
}

export function isNewYearCampaignActive(
  nowMs: number = Date.now(),
  preview: string | null = null,
): boolean {
  if (preview === "1") return true;
  if (preview === "0") return false;
  return nowMs < NEW_YEAR_CAMPAIGN_EXPIRY_MS;
}
