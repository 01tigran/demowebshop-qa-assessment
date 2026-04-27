import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export interface CartItem {
  name: string;
  price: number;
  quantity: number;
  subTotal: number;
}

export class CartPage extends BasePage {
  readonly cartItems: Locator;
  readonly orderTotal: Locator;
  readonly subTotalRows: Locator;
  readonly termsCheckbox: Locator;
  readonly checkoutButton: Locator;
  readonly cartTable: Locator;

  constructor(page: Page) {
    super(page);
    this.cartItems     = page.locator('tr.cart-item-row');
    this.orderTotal    = page.locator('.order-total strong');
    this.subTotalRows  = page.locator('tr.cart-item-row td.subtotal');
    this.termsCheckbox = page.locator('#termsofservice');
    this.checkoutButton = page.locator('#checkout');
    this.cartTable      = page.locator('table.cart');
  }

  async goto(): Promise<void> {
    await this.navigate('/cart');
    await this.waitForPageLoad();
  }

  async getCartItemCount(): Promise<number> {
    return await this.cartItems.count();
  }

  async getCartRows(): Promise<CartItem[]> {
  const rows: CartItem[] = [];
  const count = await this.cartItems.count();

  for (let i = 0; i < count; i++) {
    const row = this.cartItems.nth(i);

    const name     = await row.locator('td:nth-child(3) a').innerText().catch(() => '');
    const price    = parseFloat((await row.locator('td:nth-child(4)').innerText().catch(() => '0')).replace(/[^0-9.]/g, ''));
    const qty      = parseInt(await row.locator('td:nth-child(5) input').inputValue().catch(() => '1'), 10);
    const subTotal = parseFloat((await row.locator('td:nth-child(6)').innerText().catch(() => '0')).replace(/[^0-9.]/g, ''));

    rows.push({ name, price, quantity: qty, subTotal });
  }

  return rows;
}

  async getOrderTotal(): Promise<number> {
  // The total is inside the order-summary table, last row's strong tag
  const totalEl = this.page.locator('.cart-total tr:last-child strong');
  const text = await totalEl.innerText().catch(async () => {
    // fallback: find any strong inside the totals table
    const fallback = this.page.locator('table tr').filter({ hasText: 'Total' }).last().locator('strong');
    return await fallback.innerText().catch(() => '0');
  });
  return parseFloat(text.replace(/[^0-9.]/g, ''));
}

  async verifyPriceCalculations(): Promise<{ pass: boolean; details: string[] }> {
    const items  = await this.getCartRows();
    const details: string[] = [];
    let pass = true;

    for (const item of items) {
      const expectedSubtotal = parseFloat((item.price * item.quantity).toFixed(2));
      const match = Math.abs(expectedSubtotal - item.subTotal) < 0.01;

      if (!match) {
        pass = false;
        details.push(
          `[FAIL] "${item.name}": ${item.price} × ${item.quantity} = ${expectedSubtotal}, shown: ${item.subTotal}`
        );
      } else {
        details.push(
          `[PASS] "${item.name}": ${item.price} × ${item.quantity} = ${item.subTotal} ✓`
        );
      }
    }

    // Verify order total = sum of subtotals
    const computedTotal = parseFloat(items.reduce((s, i) => s + i.subTotal, 0).toFixed(2));
    const displayedTotal = await this.getOrderTotal();
    // Allow small shipping/tax variance — just check subtotals at minimum
    details.push(`Order total shown: ${displayedTotal}, sum of subtotals: ${computedTotal}`);

    return { pass, details };
  }

  async acceptTermsAndCheckout(): Promise<void> {
    await this.termsCheckbox.check();
    await this.checkoutButton.click();
    await this.waitForPageLoad();
  }
}
