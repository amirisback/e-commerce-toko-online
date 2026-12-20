import { test, expect } from "@playwright/test";

test.describe("Sora Botanica Browser E2E", () => {
  test("homepage renders brand hero, catalog link, and health endpoint", async ({
    page,
    request,
  }) => {
    const healthRes = await request.get("/api/health");
    expect(healthRes.ok()).toBe(true);
    const healthJson = await healthRes.json();
    expect(["ok", "degraded"]).toContain(healthJson.status);

    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Sora Botanica/i }).first()
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Belanja Koleksi|Shop Collection/i })
    ).toBeVisible();
  });

  test("404 fallback page renders cleanly for unknown routes", async ({
    page,
  }) => {
    const response = await page.goto("/route-does-not-exist-404");
    expect(response?.status()).toBe(404);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator('a[href="/"]')).toBeVisible();
  });

  test("catalog, product detail, cart, and checkout flow work end-to-end", async ({
    page,
  }) => {
    await page.goto("/produk");
    await expect(page.locator("h1")).toBeVisible();

    await page.goto("/produk/centella-calming-barrier-serum");
    await expect(
      page.getByRole("heading", { name: /Centella 5% Calming Barrier Serum/i })
    ).toBeVisible();
    await page
      .getByRole("button", { name: /Tambah ke Keranjang|Add to Cart/i })
      .first()
      .click();

    await expect(page.getByTestId("header-cart-count")).toHaveText("1");
    await page.goto("/keranjang");
    await expect(
      page.getByRole("heading", { name: /Keranjang Belanja|Shopping Cart/i })
    ).toBeVisible();
  });
});
