import { fireEvent, render, waitFor } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";
import { expandSocialUrl, useFocusTrap } from "./ui";

describe("expandSocialUrl", () => {
  it("turns a bare handle into a platform link", () => {
    expect(expandSocialUrl("brand:instagram", "abdulmueed")).toBe("https://instagram.com/abdulmueed");
  });

  it("strips a leading @", () => {
    expect(expandSocialUrl("brand:youtube", "@abdulmueed")).toBe("https://youtube.com/@abdulmueed");
  });

  it("keeps a full URL untouched", () => {
    expect(expandSocialUrl("brand:x", "https://x.com/foo")).toBe("https://x.com/foo");
  });

  it("keeps the mailto scheme", () => {
    expect(expandSocialUrl("mail", "me@example.com")).toBe("mailto:me@example.com");
  });

  it("adds https to a bare domain for a custom link", () => {
    expect(expandSocialUrl("link", "mysite.com")).toBe("https://mysite.com");
  });

  it("leaves empty input empty", () => {
    expect(expandSocialUrl("brand:instagram", "  ")).toBe("");
  });
});

function Harness() {
  const ref = useFocusTrap();
  return (
    <div ref={ref} data-testid="trap">
      <button type="button">a</button>
      <button type="button">b</button>
      <button type="button">c</button>
    </div>
  );
}

describe("useFocusTrap", () => {
  beforeAll(() => {
    // jsdom reports zero layout, which the trap uses to skip hidden elements.
    Object.defineProperty(HTMLElement.prototype, "offsetWidth", { configurable: true, get: () => 100 });
    Object.defineProperty(HTMLElement.prototype, "offsetHeight", { configurable: true, get: () => 100 });
  });

  it("focuses the first control on open", async () => {
    const { getByText } = render(<Harness />);
    await waitFor(() => expect(document.activeElement).toBe(getByText("a")));
  });

  it("wraps focus from the last control back to the first", async () => {
    const { getByTestId, getByText } = render(<Harness />);
    const first = getByText("a");
    const last = getByText("c");
    await waitFor(() => expect(document.activeElement).toBe(first));
    last.focus();
    fireEvent.keyDown(getByTestId("trap"), { key: "Tab" });
    expect(document.activeElement).toBe(first);
  });

  it("wraps focus backwards from the first control to the last", async () => {
    const { getByTestId, getByText } = render(<Harness />);
    const first = getByText("a");
    const last = getByText("c");
    await waitFor(() => expect(document.activeElement).toBe(first));
    fireEvent.keyDown(getByTestId("trap"), { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(last);
  });
});
