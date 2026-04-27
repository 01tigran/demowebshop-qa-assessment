import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {
  readonly addToCartButton: Locator;
  readonly productPrice: Locator;
  readonly productName: Locator;
  readonly quantityInput: Locator;
  readonly successNotification: Locator;

  constructor(page: Page) {
    super(page);
    this.addToCartButton    = page.locator('input[value="Add to cart"]');
    this.productPrice       = page.locator('.product-price span.price-value-1, .price span');
    this.productName        = page.locator('.product-name h1');
    this.quantityInput      = page.locator('#product_enteredQuantity_1, input[name="addtocart_1.EnteredQuantity"]');
    this.successNotification = page.locator('.bar-notification.success');
  }

  async navigateToProduct(url: string): Promise<void> {
    await this.navigate(url);
    await this.waitForPageLoad();
  }

  async getProductPrice(): Promise<number> {
    // Try various price selectors the demo shop uses
    const priceSelectors = [
      '.product-price span',
      'span.price-value-1',
      'div.product-price span',
      '.prices span.price'
    ];

    for (const selector of priceSelectors) {
      const el = this.page.locator(selector).first();
      if (await el.isVisible().catch(() => false)) {
        const text = await el.innerText();
        return parseFloat(text.replace(/[^0-9.]/g, ''));
      }
    }
    return 0;
  }

  async setQuantity(quantity: number): Promise<void> {
    // Some product pages use different quantity field names
    const qtySelectors = [
      'input[name*="EnteredQuantity"]',
      'input[name*="quantity"]',
      '#addtocart_qty'
    ];

    for (const selector of qtySelectors) {
      const el = this.page.locator(selector).first();
      if (await el.isVisible().catch(() => false)) {
        await el.fill(String(quantity));
        return;
      }
    }
  }

  async addToCart(): Promise<void> {
    const addBtns = [
      'input[value="Add to cart"]',
      'button.add-to-cart-button',
      'input.add-to-cart-button'
    ];

    let clicked = false;
    for (const selector of addBtns) {
      const el = this.page.locator(selector).first();
      if (await el.isVisible().catch(() => false)) {
        await el.click();
        clicked = true;
        break;
      }
    }

    if (!clicked) {
      throw new Error(`No "Add to cart" button found on page: ${this.page.url()}`);
    }

    await this.page.waitForTimeout(1500);
  }

  async assertAddedToCart(): Promise<void> {
    await expect(this.successNotification).toBeVisible({ timeout: 8000 });
  }
}
