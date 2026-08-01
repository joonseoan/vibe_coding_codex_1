import { expect, test } from "@playwright/test";

test("manages the focused board workflow", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Launch planning" })).toBeVisible();
  await expect(page.getByText("Explore onboarding ideas")).toBeVisible();

  await page.getByRole("button", { name: "Add item" }).first().click();
  await page.getByLabel("Title").fill("Confirm release timing");
  await page.getByLabel(/Details/).fill("Coordinate the final stakeholder check-in.");
  await page.locator("form").getByRole("button", { name: "Add item" }).click();
  await expect(page.getByText("Confirm release timing")).toBeVisible();

  await page.getByLabel("Delete Confirm release timing").click();
  await expect(page.getByText("Confirm release timing")).not.toBeVisible();
});

test("renames a column and moves a card between columns", async ({ page }) => {
  await page.goto("/");

  const backlogName = page.getByLabel("Rename Backlog column");
  await backlogName.fill("Ideas");
  await backlogName.press("Enter");
  await expect(page.getByLabel("Rename Ideas column")).toHaveValue("Ideas");

  const card = page.getByText("Write project brief").locator("..");
  const completeColumn = page.locator('[data-column-id="done"]');
  const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
  await card.dispatchEvent("dragstart", { dataTransfer });
  await completeColumn.dispatchEvent("dragover", { dataTransfer });
  await completeColumn.dispatchEvent("drop", { dataTransfer });
  await expect(completeColumn).toContainText("Write project brief");
  await expect(page.locator('[data-column-id="planned"]')).not.toContainText("Write project brief");
});
