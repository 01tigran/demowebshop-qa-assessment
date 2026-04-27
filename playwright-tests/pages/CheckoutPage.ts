import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export interface ShippingInfo {
  firstName: string;
  lastName: string;
  email: string;
  country: string;
  city: string;
  address: string;
  zip: string;
  state: string;
  phone: string;
}

export class CheckoutPage extends BasePage {
  // Billing / Shipping address form
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly countrySelect: Locator;
  readonly cityInput: Locator;
  readonly addressInput: Locator;
  readonly zipInput: Locator;
  readonly stateSelect: Locator;
  readonly phoneInput: Locator;

  // Step buttons
  readonly billingContinueBtn: Locator;
  readonly shippingContinueBtn: Locator;
  readonly shippingMethodContinueBtn: Locator;
  readonly paymentMethodContinueBtn: Locator;
  readonly paymentInfoContinueBtn: Locator;
  readonly confirmOrderBtn: Locator;

  // Success page
  readonly orderSuccessMsg: Locator;
  readonly orderNumber: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.locator('#BillingNewAddress_FirstName');
    this.lastNameInput  = page.locator('#BillingNewAddress_LastName');
    this.emailInput     = page.locator('#BillingNewAddress_Email');
    this.countrySelect  = page.locator('#BillingNewAddress_CountryId');
    this.cityInput      = page.locator('#BillingNewAddress_City');
    this.addressInput   = page.locator('#BillingNewAddress_Address1');
    this.zipInput       = page.locator('#BillingNewAddress_ZipPostalCode');
    this.stateSelect    = page.locator('#BillingNewAddress_StateProvinceId');
    this.phoneInput     = page.locator('#BillingNewAddress_PhoneNumber');

    this.billingContinueBtn        = page.locator('#billing-buttons-container input[value="Continue"]');
    this.shippingContinueBtn       = page.locator('#shipping-buttons-container input[value="Continue"]');
    this.shippingMethodContinueBtn = page.locator('#shipping-method-buttons-container input[value="Continue"]');
    this.paymentMethodContinueBtn  = page.locator('#payment-method-buttons-container input[value="Continue"]');
    this.paymentInfoContinueBtn    = page.locator('#payment-info-buttons-container input[value="Continue"]');
    this.confirmOrderBtn           = page.locator('#confirm-order-buttons-container input[value="Confirm"]');

    this.orderSuccessMsg = page.locator('.order-completed .title');
    this.orderNumber     = page.locator('.order-completed .details a');
  }

  async fillBillingAddress(info: ShippingInfo): Promise<void> {
    // If a new address form is visible, fill it; otherwise re-use existing
    if (await this.firstNameInput.isVisible().catch(() => false)) {
      await this.firstNameInput.fill(info.firstName);
      await this.lastNameInput.fill(info.lastName);
      await this.emailInput.fill(info.email);
      await this.countrySelect.selectOption({ label: info.country });
      await this.page.waitForTimeout(800); // Wait for state dropdown to populate
      await this.stateSelect.selectOption({ label: info.state });
      await this.cityInput.fill(info.city);
      await this.addressInput.fill(info.address);
      await this.zipInput.fill(info.zip);
      await this.phoneInput.fill(info.phone);
    }
  }

  async clickBillingContinue(): Promise<void> {
    await this.billingContinueBtn.click();
    await this.page.waitForTimeout(1000);
  }

  async clickShippingContinue(): Promise<void> {
    await this.shippingContinueBtn.click();
    await this.page.waitForTimeout(1000);
  }

  async selectShippingMethodAndContinue(): Promise<void> {
    // Select first available shipping method
    const firstMethod = this.page.locator('input[name="shippingoption"]').first();
    if (await firstMethod.isVisible().catch(() => false)) {
      await firstMethod.check();
    }
    await this.shippingMethodContinueBtn.click();
    await this.page.waitForTimeout(1000);
  }

  async selectPaymentMethodAndContinue(): Promise<void> {
    // Select "Check / Money Order" (or first available)
    const checkMoney = this.page.locator('input[value="Payments.CheckMoneyOrder"]');
    if (await checkMoney.isVisible().catch(() => false)) {
      await checkMoney.check();
    }
    await this.paymentMethodContinueBtn.click();
    await this.page.waitForTimeout(1000);
  }

  async clickPaymentInfoContinue(): Promise<void> {
    await this.paymentInfoContinueBtn.click();
    await this.page.waitForTimeout(1000);
  }

  async confirmOrder(): Promise<void> {
    await this.confirmOrderBtn.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async getOrderNumber(): Promise<string> {
    const text = await this.orderNumber.innerText().catch(() => '');
    return text.trim();
  }

  async assertOrderCompleted(): Promise<void> {
    await expect(this.orderSuccessMsg).toBeVisible({ timeout: 15000 });
    await expect(this.orderSuccessMsg).toContainText('Your order has been successfully processed');
  }
}
