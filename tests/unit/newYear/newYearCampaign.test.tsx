import { act, fireEvent, render, screen } from "@testing-library/react";

import { NewYearPromoModal } from "../../../src/app/masa/campaigns/new-year/NewYearPromoModal";
import { NewYearTicker } from "../../../src/app/masa/campaigns/new-year/NewYearTicker";
import {
  getNewYearCopy,
  isNewYearCampaignActive,
  NEW_YEAR_CAMPAIGN_EXPIRY_MS,
  NEW_YEAR_DISMISSED_KEY,
  NEW_YEAR_PHONE_HREF,
} from "../../../src/app/masa/campaigns/new-year/newYearCampaign";
import { useNewYearCampaign } from "../../../src/app/masa/campaigns/new-year/useNewYearCampaign";

function Harness({ serverNowMs = Date.now(), preview = null, menuReady = true }: {
  serverNowMs?: number;
  preview?: string | null;
  menuReady?: boolean;
}) {
  const campaign = useNewYearCampaign({ serverNowMs, preview, menuReady });
  return (
    <>
      {campaign.isActive ? <NewYearTicker locale="bg" onOpen={campaign.openPromo} /> : null}
      {campaign.isPromoOpen ? (
        <NewYearPromoModal locale="bg" onClose={campaign.dismissPromo} />
      ) : null}
    </>
  );
}

const ticker = () => screen.queryByRole("button", { name: /^НОВА ГОДИНА/ });
const dialog = () => screen.queryByRole("dialog");

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date("2026-12-31T23:59:00+02:00"));
  sessionStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
});

describe("isNewYearCampaignActive", () => {
  it("ends exactly at midnight in Bulgaria", () => {
    expect(NEW_YEAR_CAMPAIGN_EXPIRY_MS).toBe(Date.UTC(2026, 11, 31, 22, 0, 0));
    expect(isNewYearCampaignActive(NEW_YEAR_CAMPAIGN_EXPIRY_MS - 1)).toBe(true);
    expect(isNewYearCampaignActive(NEW_YEAR_CAMPAIGN_EXPIRY_MS)).toBe(false);
  });

  it("lets the preview param override the date in both directions", () => {
    expect(isNewYearCampaignActive(NEW_YEAR_CAMPAIGN_EXPIRY_MS + 1, "1")).toBe(true);
    expect(isNewYearCampaignActive(NEW_YEAR_CAMPAIGN_EXPIRY_MS - 1, "0")).toBe(false);
    expect(isNewYearCampaignActive(NEW_YEAR_CAMPAIGN_EXPIRY_MS, "yes")).toBe(false);
  });
});

describe("copy", () => {
  it("keeps the approved Bulgarian text verbatim", () => {
    expect(getNewYearCopy("bg")).toEqual({
      badge: "НОВА ГОДИНА",
      headline: "Посрещнете Нова година в Ресторант Делиорман!",
      bodyLine1: "Празнична вечер с жива музика и много настроение.",
      bodyLine2: "Очакваме Ви!",
      tickerPhone: "Резервации: 0894 76 62 73",
      ctaMain: "РЕЗЕРВАЦИИ: 0894 76 62 73",
      ctaSub: "НАПРАВИ РЕЗЕРВАЦИЯ",
      close: "Затвори",
    });
    expect(NEW_YEAR_PHONE_HREF).toBe("tel:+359894766273");
  });

  it("translates unless Bulgarian is forced", () => {
    expect(getNewYearCopy("tr", false).badge).toBe("YENİ YIL");
    expect(getNewYearCopy("en", false).badge).toBe("NEW YEAR");
    expect(getNewYearCopy("en", true)).toBe(getNewYearCopy("bg"));
  });
});

describe("campaign behaviour", () => {
  it("waits for the menu before opening the pop-up", () => {
    const { rerender } = render(<Harness menuReady={false} />);
    expect(ticker()).toBeInTheDocument();
    expect(dialog()).not.toBeInTheDocument();

    rerender(<Harness menuReady />);
    expect(dialog()).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "tel:+359894766273");
  });

  it("stays dismissed for the session but reopens from the ticker", () => {
    const first = render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Затвори" }));
    expect(dialog()).not.toBeInTheDocument();
    expect(sessionStorage.getItem(NEW_YEAR_DISMISSED_KEY)).not.toBeNull();
    first.unmount();

    render(<Harness />);
    expect(dialog()).not.toBeInTheDocument();
    fireEvent.click(ticker()!);
    expect(dialog()).toBeInTheDocument();
  });

  it("closes on Escape and on the backdrop, but not on the card", () => {
    render(<Harness />);
    fireEvent.click(dialog()!);
    expect(dialog()).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(dialog()).not.toBeInTheDocument();

    fireEvent.click(ticker()!);
    fireEvent.click(dialog()!.parentElement!);
    expect(dialog()).not.toBeInTheDocument();
  });

  it("removes everything and unlocks scrolling at midnight", () => {
    const { container } = render(<Harness />);
    expect(document.body.style.overflow).toBe("hidden");

    act(() => {
      jest.advanceTimersByTime(59_999);
    });
    expect(ticker()).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(container).toBeEmptyDOMElement();
    expect(document.body.style.overflow).toBe("");
  });

  it("expires when a sleeping phone wakes up after midnight", () => {
    const { container } = render(<Harness />);
    jest.setSystemTime(new Date("2027-01-01T09:00:00+02:00"));
    fireEvent(document, new Event("visibilitychange"));
    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing once expired", () => {
    jest.setSystemTime(new Date("2027-01-01T00:00:00+02:00"));
    const { container } = render(<Harness />);
    expect(container).toBeEmptyDOMElement();
  });

  it("still works when sessionStorage is blocked", () => {
    const getItem = jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const setItem = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Затвори" }));
    expect(dialog()).not.toBeInTheDocument();
    getItem.mockRestore();
    setItem.mockRestore();
  });
});
