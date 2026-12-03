import { expect, spyOn, test } from "bun:test";
import { switchTheme } from "@agenteschat/ui";
import { setupDom } from "@agenteschat/ui/testing/dom";
import { act, render, waitFor } from "@testing-library/react";
import { ChatWallpaper } from "../src/components/ChatWallpaper";

setupDom();

test("an open conversation repaints its sky when the palette changes within the same mode", async () => {
  const root = document.documentElement;
  const previous = { theme: root.dataset.theme, palette: root.dataset.palette };
  const rect = spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(() => new DOMRect(0, 0, 120, 120));
  let pane = "#ffffff";
  const style = spyOn(globalThis, "getComputedStyle").mockImplementation(
    () => ({ getPropertyValue: (key: string) => (key === "--pane" ? pane : "#0088ff") }) as CSSStyleDeclaration,
  );
  let center: number[] = [];
  const context = spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation((() => ({
    createImageData: (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: ({ width, height, data }: ImageData) => {
      const offset = (Math.floor(height / 2) * width + Math.floor(width / 2)) * 4;
      center = Array.from(data.subarray(offset, offset + 3));
    },
    fillRect() {},
  })) as unknown as HTMLCanvasElement["getContext"]);
  const view = render(<ChatWallpaper wallpaper={{ kind: "sky", color: "auto" }} />);
  const canvas = view.container.querySelector("canvas");
  try {
    for (const [mode, palette, expected] of [
      ["dark", "dracula", [48, 49, 61]],
      ["dark", "synara", [25, 25, 25]],
      ["light", "catppuccin", [244, 246, 248]],
    ] as const) {
      pane = `rgb(${expected.join(", ")})`;
      await act(async () => switchTheme(mode, root, palette));
      await waitFor(() => expect(center).toEqual([...expected]));
      expect(view.container.querySelector("canvas")).toBe(canvas);
    }
  } finally {
    view.unmount();
    context.mockRestore();
    rect.mockRestore();
    style.mockRestore();
    if (previous.theme) root.dataset.theme = previous.theme;
    else delete root.dataset.theme;
    if (previous.palette) root.dataset.palette = previous.palette;
    else delete root.dataset.palette;
  }
});
