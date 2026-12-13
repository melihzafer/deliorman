import { useEffect, useRef } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { Phone, X } from "lucide-react";

import type { Locale } from "../../masaTypes";
import { NewYearArt } from "./NewYearArt";
import { getNewYearCopy, NEW_YEAR_PHONE_HREF } from "./newYearCampaign";
import styles from "./newYear.module.scss";

interface NewYearPromoModalProps {
  locale: Locale;
  onClose: () => void;
}

const TITLE_ID = "new-year-promo-title";

export function NewYearPromoModal({ locale, onClose }: NewYearPromoModalProps) {
  const copy = getNewYearCopy(locale);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  // Lock body scroll and move focus in; undo both on close or campaign expiry.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  // Keep Tab inside the dialog: close button <-> reservation link.
  const trapFocus = (event: ReactKeyboardEvent) => {
    if (event.key !== "Tab") return;
    event.preventDefault();
    const next = document.activeElement === closeRef.current ? ctaRef.current : closeRef.current;
    next?.focus();
  };

  return (
    <div
      className={styles.overlay}
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className={styles.card}
        role="dialog"
        aria-modal="true"
        aria-labelledby={TITLE_ID}
        tabIndex={-1}
        onKeyDown={trapFocus}
      >
        <div className={styles.cardHeader}>
          <NewYearArt className={styles.art} />

          <button
            ref={closeRef}
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label={copy.close}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.sheet}>
            <h2 id={TITLE_ID} className={styles.headline}>
              {copy.headline}
            </h2>

            <div className={styles.ornamentRule} aria-hidden="true">
              <span className={styles.ruleLead} />
              <span className={styles.ruleDiamond} />
              <span className={styles.ruleTail} />
            </div>

            <p className={styles.body}>
              <span className={styles.bodyLead}>{copy.bodyLine1}</span>
              <span className={styles.bodySignoff}>{copy.bodyLine2}</span>
            </p>
          </div>

          <div className={styles.ticketFoot}>
            <a ref={ctaRef} className={styles.cta} href={NEW_YEAR_PHONE_HREF}>
              <span className={styles.ctaIcon} aria-hidden="true">
                <Phone size={18} fill="currentColor" strokeWidth={0} />
              </span>
              <span className={styles.ctaText}>
                <span className={styles.ctaMain}>{copy.ctaMain}</span>
                <span className={styles.ctaSub}>{copy.ctaSub}</span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
