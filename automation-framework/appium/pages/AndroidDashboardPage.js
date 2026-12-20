const AndroidBasePage = require('./AndroidBasePage');

class AndroidDashboardPage extends AndroidBasePage {
  async waitUntilHomeLoaded() {
    await this.waitForText('RECENT TRANSLATIONS', 15000);
  }

  async openTab(tabDescOrText) {
    const icon = await this.byDesc(tabDescOrText);
    if (await icon.isDisplayed().catch(() => false)) {
      await icon.click();
    } else {
      await this.tapExactText(tabDescOrText, 6000);
    }
  }

  async logout() {
    await this.tapDesc('Logout', 8000);
    await this.waitForText('Are you sure you want to log out?', 8000);
    await this.tapDesc('Log out', 8000);
    await this.waitForText('Welcome back', 10000);
  }
}

module.exports = AndroidDashboardPage;
