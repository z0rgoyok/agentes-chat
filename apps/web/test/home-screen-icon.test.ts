import { expect, test } from "bun:test";
import { join } from "node:path";
import { WEB_PRODUCT_NAME } from "../src/lib/product-name";

test("the page gives iOS a short home-screen name, not its long <title>", async () => {
  const html = await Bun.file(join(import.meta.dir, "..", "index.html")).text();
  expect(html).toContain('<link rel="apple-touch-icon" href="/tich-rooms/apple-touch-icon.png" />');
  expect(html).toContain(`<meta name="apple-mobile-web-app-title" content="${WEB_PRODUCT_NAME}" />`);
});
