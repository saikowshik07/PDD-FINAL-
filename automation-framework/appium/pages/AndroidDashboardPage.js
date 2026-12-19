const AndroidBasePage = require('./AndroidBasePage');

class AndroidDashboardPage extends AndroidBasePage {
  async waitUntilHomeLoaded() {
    await this.waitForText('RECENT TRANSLATIONS', 15000);
  }

  async openTab(tabDescOrText) {
    try {
      await this.tapDesc(tabDescOrText, 4000);
    } catch {
      await this.tapText(tabDescOrText, 6000);
    }
  }

  async logout() {
    await this.tapDesc('Logout', 8000);
    await this.waitForText('Are you sure you want to log out?', 8000);
    const buttons = await $$('android=new UiSelector().text("Log out").clickable(true)');
    if (buttons.length !== 1) throw new Error('Expected one clickable logout confirmation');
    await buttons[0].click();
    await this.waitForText('Welcome back', 10000);
  }
}

module.exports = AndroidDashboardPage;
