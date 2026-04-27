import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly accountLink: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput    = page.locator('#Email');
    this.passwordInput = page.locator('#Password');
    this.loginButton   = page.locator('input[value="Log in"]');
    this.errorMessage  = page.locator('.validation-summary-errors');
    this.accountLink = page.locator('a.account[href="/customer/info"]').first();
  }

  async goto(): Promise<void> {
    await this.navigate('/login');
    await this.waitForPageLoad();
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    await this.waitForPageLoad();
  }

  async assertLoggedIn(email: string): Promise<void> {
    await expect(this.accountLink).toBeVisible();
    await expect(this.accountLink).toContainText(email);
  }
}
