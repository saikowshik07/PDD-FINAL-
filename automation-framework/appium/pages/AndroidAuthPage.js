const AndroidBasePage = require('./AndroidBasePage');

class AndroidAuthPage extends AndroidBasePage {
  async waitUntilLoaded() {
    await this.dismissSystemDialogsIfPresent();
    await this.waitForText('Welcome back', 20000);
  }

  async switchToCreateAccount() {
    if (await this.isTextVisible('Create your account', 1200)) return;
    await this.hideKeyboardSafe();
    await this.tapText("Don't have an account", 8000);
    await this.waitForText('Create your account', 8000);
  }

  async switchToLogin() {
    if (await this.isTextVisible('Welcome back', 1200)) return;
    await this.hideKeyboardSafe();
    await this.tapText('Already have an account', 8000);
    await this.waitForText('Welcome back', 8000);
  }

  async login(email, password) {
    const fields = await $$('android.widget.EditText');
    if (fields.length >= 2) {
      await fields[0].clearValue();
      await fields[0].setValue(email);
      await fields[1].clearValue();
      await fields[1].setValue(password);
    }
    await this.hideKeyboardSafe();
    await this.tapExactText('Sign in', 8000);
  }

  async register({ name, email, password, userTypeLabel = 'General Public' }) {
    await this.switchToCreateAccount();
    const fields = await $$('android.widget.EditText');
    if (fields.length >= 3) {
      await fields[0].clearValue();
      await fields[0].setValue(name);
      await fields[1].clearValue();
      await fields[1].setValue(email);
      await fields[2].clearValue();
      await fields[2].setValue(password);
    }
    await this.hideKeyboardSafe();
    await this.scrollToText(userTypeLabel);
    await this.tapText(userTypeLabel, 8000);
    await this.scrollToExactText('CREATE ACCOUNT');
    await this.tapExactText('Create account', 8000);
  }
}

module.exports = AndroidAuthPage;
