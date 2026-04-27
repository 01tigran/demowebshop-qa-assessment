import { test, expect } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

import { LoginPage }    from '../pages/LoginPage';
import { ProductPage }  from '../pages/ProductPage';
import { CartPage }     from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

dotenv.config();

// ------------------------------------------------------------------
// Load test data from external JSON file
// ------------------------------------------------------------------
const rawData = fs.readFileSync(path.join(__dirname, '../data/testData.json'), 'utf-8');
const testData = JSON.parse(rawData);

// Resolve credentials: prefer env vars, fall back to JSON placeholders
const USER_EMAIL    = process.env.TEST_USER_EMAIL    || '';
const USER_PASSWORD = process.env.TEST_USER_PASSWORD || '';

// ------------------------------------------------------------------
// Test Suite
// ------------------------------------------------------------------
test.describe('Place order with multiple products (price calculation checks)', () => {

test.beforeEach(async ({ page }) => {
  const baseURL = process.env.BASE_URL || 'https://demowebshop.tricentis.com';

  // Login first so we can clear the cart
  if (USER_EMAIL && USER_PASSWORD) {
    await page.goto(`${baseURL}/login`);
    await page.locator('#Email').fill(USER_EMAIL);
    await page.locator('#Password').fill(USER_PASSWORD);
    await page.locator('input[value="Log in"]').click();
    await page.waitForLoadState('domcontentloaded');
  }

  // Clear cart
  await page.goto(`${baseURL}/cart`);
  await page.waitForLoadState('domcontentloaded');
  const removeCheckboxes = page.locator('input[name="removefromcart"]');
  const count = await removeCheckboxes.count();
  if (count > 0) {
    for (let i = 0; i < count; i++) {
      await removeCheckboxes.nth(i).check();
    }
    await page.locator('input[value="Update shopping cart"]').click();
    await page.waitForTimeout(1500);
  }
});
  // ----------------------------------------------------------------
  // TC-01  Login
  // ----------------------------------------------------------------
  test('TC-01: User can log in successfully', async ({ page }) => {
    if (!USER_EMAIL || !USER_PASSWORD) {
      test.skip(true, 'TEST_USER_EMAIL / TEST_USER_PASSWORD not set in environment');
    }

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(USER_EMAIL, USER_PASSWORD);
    await loginPage.assertLoggedIn(USER_EMAIL);
  });

  // ----------------------------------------------------------------
  // TC-02  Add multiple products and verify price calculations
  // ----------------------------------------------------------------
  test('TC-02: Add multiple products to cart and verify price calculations', async ({ page }) => {
    // Step 1 – Login
    if (USER_EMAIL && USER_PASSWORD) {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.login(USER_EMAIL, USER_PASSWORD);
    }

    const productPage = new ProductPage(page);
    const cartPage    = new CartPage(page);

    // Track expected totals from each product
    const addedProducts: { name: string; price: number; qty: number }[] = [];

    // Step 2 – Add each product from testData
    for (const product of testData.products) {
      await productPage.navigateToProduct(product.url);

      // Capture the price from the page (source of truth)
      const livePrice = await productPage.getProductPrice();
      const price = livePrice > 0 ? livePrice : product.price;

      await productPage.setQuantity(product.quantity);
      await productPage.addToCart();

      addedProducts.push({ name: product.name, price, qty: product.quantity });

      // Small wait between product additions
      await page.waitForTimeout(800);
    }

    // Step 3 – Open cart
    await cartPage.goto();
    const cartCount = await cartPage.getCartItemCount();
    expect(cartCount).toBeGreaterThanOrEqual(testData.products.length);

    // Step 4 – Verify price calculations
    const { pass, details } = await cartPage.verifyPriceCalculations();

    // Log details to the test report
    for (const detail of details) {
      console.log(detail);
    }

    expect(pass, `Price calculation failures:\n${details.join('\n')}`).toBe(true);
  });

  // ----------------------------------------------------------------
  // TC-03  End-to-end: place order with multiple products
  // ----------------------------------------------------------------
  test('TC-03: Place order with multiple products end-to-end', async ({ page }) => {
    test.setTimeout(150000);
    if (!USER_EMAIL || !USER_PASSWORD) {
      test.skip(true, 'TEST_USER_EMAIL / TEST_USER_PASSWORD not set in environment');
    }

    // ── Login ────────────────────────────────────────────────────────
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(USER_EMAIL, USER_PASSWORD);

    // ── Add products ─────────────────────────────────────────────────
    const productPage = new ProductPage(page);
    for (const product of testData.products) {
      await productPage.navigateToProduct(product.url);
      await productPage.setQuantity(product.quantity);
      await productPage.addToCart();
      await page.waitForTimeout(800);
    }

    // ── Cart: price checks + proceed to checkout ──────────────────────
    const cartPage = new CartPage(page);
    await cartPage.goto();

    const { pass, details } = await cartPage.verifyPriceCalculations();
    for (const d of details) console.log(d);
    expect(pass, `Price calculation failures:\n${details.join('\n')}`).toBe(true);

    await cartPage.acceptTermsAndCheckout();

    // ── Checkout flow ────────────────────────────────────────────────
    const checkoutPage = new CheckoutPage(page);

    await checkoutPage.fillBillingAddress(testData.shipping);
    await checkoutPage.clickBillingContinue();

    // Shipping address step (same as billing for guest)
    if (await checkoutPage.shippingContinueBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await checkoutPage.clickShippingContinue();
    }

    await checkoutPage.selectShippingMethodAndContinue();
    await checkoutPage.selectPaymentMethodAndContinue();

    if (await checkoutPage.paymentInfoContinueBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await checkoutPage.clickPaymentInfoContinue();
    }

    await checkoutPage.confirmOrder();
    await checkoutPage.assertOrderCompleted();

    const orderNumber = await checkoutPage.getOrderNumber();
    console.log(`Order placed successfully. Order number: ${orderNumber}`);
    expect(orderNumber).toBeTruthy();
  });

  // ----------------------------------------------------------------
  // TC-04  Price calculation edge case: single product, qty > 1
  // ----------------------------------------------------------------
  test('TC-04: Price calculation correct for single product with quantity > 1', async ({ page }) => {
    const productPage = new ProductPage(page);
    const cartPage    = new CartPage(page);

    const product = testData.products[0];

    await productPage.navigateToProduct(product.url);
    const livePrice = await productPage.getProductPrice();
    await productPage.setQuantity(2);
    await productPage.addToCart();
    await page.waitForTimeout(800);

    await cartPage.goto();
    const items = await cartPage.getCartRows();

    // Find our product in cart
    const cartItem = items.find(i => i.quantity === 2);
    if (cartItem) {
      const expected = parseFloat((cartItem.price * 2).toFixed(2));
      expect(Math.abs(cartItem.subTotal - expected)).toBeLessThan(0.01);
      console.log(`[PASS] Qty 2 subtotal: ${cartItem.price} × 2 = ${cartItem.subTotal}`);
    }
  });
});
