# Krest Banking Hub

Create a modern, responsive personal finance web application named "Krest National Bank (KNB)" built with React, Tailwind CSS, Lucide icons, and Shadcn UI components.



1. Brand Identity & Styling:

   - Primary Theme: Deep Navy (#0B2545) and Royal Blue with subtle Metallic Gold accents for a clean corporate aesthetic.

   - Slogan: "Krest National Bank — Elevating Your Financial Future"

   - Subtext: "Personal Digital Banking Dashboard"

   - Footer: Include a standard clean web footer ("© 2026 Krest National Bank. All rights reserved.").



2. Flexible Sign-Up & Registration:

   - Sign-Up Options: Allow registration using Email, Phone number, or Social Single Sign-On.

   - Account ID Generation: Upon new registration, automatically generate a unique 10-digit account ID (e.g., 4839-2018-92) to track user profiles locally.

   - Account Header: Display the generated 10-digit account ID on the main user dashboard card with a 1-tap copy button.



3. Account Recovery Flow:

   - Sign-In Action: Include an "Account Recovery / Forgot Password" option on the login modal.

   - Recovery Step: Prompt the user to enter their 10-digit account ID.

   - Password Reset: Validating the account ID logs the user in and opens a modal titled "Set New Password". Updating the password saves the new credentials to browser storage.









Now add the complete savings module, local transaction editing suite, security settings, and support widget:



1. Savings & Deposit Management:

   - High-Yield Savings Account (HYSA): Add a dedicated savings account view showing APY interest calculations.

   - Certificates of Deposit (CD): Allow users to set up fixed-term CDs (3, 6, 12, or 24 months) with maturity calculators.

   - Goal Buckets: Interactive savings goals (e.g., "Vacation", "Emergency Fund") with target sliders and progress indicators.

   - Recurring Rules: Add UI toggles for automated transfer schedules (Daily, Weekly, Monthly).

   - Yield Simulator: Include a "Simulate Growth" button across savings views to fast-forward dates and calculate potential interest earnings.



2. Display Settings & Custom Ledger Controls:

   - Menu Entry: Add a preferences section labeled "Display Settings" inside the main menu.

   - Passkey Protection: Require setting a 4-digit Security PIN the very first time "Display Settings" is opened. Require this PIN on every subsequent access.

   - Local Transaction Editor (Locked Behind PIN):

     * Provide controls to add, edit, or backdate transaction logs for testing.

     * Customizable Fields: Date & Time (Year, Month, Day, Hour, Minute, AM/PM), Counterparty/Recipient Name, Transaction Type (Credit, Debit, Transfer), and custom Amounts.

     * Auto-Sorting: Keep all transaction entries sorted chronologically across the dashboard history log.



3. Security & Authentication Center:

   - Security Options: Include toggles for 2FA methods (Authenticator App, SMS, Biometric PIN).

   - Authenticator Setup: Toggling "Authenticator App" opens a modal displaying a QR code placeholder and a 6-digit OTP verification input.



4. Live Support & Email Integration:

   - Live Support Widget: In-app chat interface available on all screens.

   - Resend API Integration: Connect support submissions to send email notifications via Resend API using Key `re_gFyp6qpc_3N1JTyRUo97wBX5oCzMxQ9RB`, Sender `onboarding@resend.dev`, and Recipient `philipbenjamin3452@gmail.com`.

   - Toast Alerts: Display animated banner notifications at the top of the screen when support responses arrive.



5. Single-Page Static Deployment:

   - Local Storage: Persist all accounts, balance data, goal buckets, PINs, and transaction histories inside browser `localStorage` for smooth single-page deployment.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://crest-vault-hub.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c982367a-23ba-472f-bce1-1b5415ff3018).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
