# Clean-Slate Manual: Expo Accounts, CLI Setup, and Mobile Compilation for Finance App 🚀🔧

Welcome to the clean-slate setup guide! This handbook is written specifically for the **Finance App**. It contains no legacy developer references and is designed to take you from a fresh sign-up to a fully configured mobile build.

---

## 1. Core Architecture: How a Compiled Mobile App Runs

When you build a mobile application using React Native and Expo, the resulting package functions differently from a web application:

### A. The Client-Side Native App

In a standard web app (like React with Vite), the user opens a browser and requests pages. The web server dynamically sends the HTML, CSS, and JS files over the network every single time.
With a mobile application:

- When compiled, **all UI views, screens, logic, fonts, and assets are packaged directly inside the installer file (`FinanceApp.apk` or `.ipa`)**.
- Once installed on a mobile device, **it does not need any web hosting server to display its pages or run its layout logic**. Everything executes natively on the device's hardware.

### B. The API Server (Your Supabase Local Backend)

The installed application only requires an active network connection to perform data operations:

- Checking login credentials against your SQL database.
- Synchronizing transactions, accounts, and budget categories.
- Executing AI chats and generating dynamic financial insights.
  These requests hit your local or hosted Supabase database and Edge Functions on port `54321` (e.g. `EXPO_PUBLIC_SUPABASE_URL`) via lightweight REST and GraphQL calls.

---

## 2. Phase 1: Creating a New Expo Account

Expo Go and EAS (Expo Application Services) require an account to coordinate your project identifiers and manage secure cloud-compilation servers.

### Step-by-Step Account Creation:

1. **Navigate to the SignUp Page**: Open your web browser and go to [expo.dev/signup](https://expo.dev/signup).
2. **Fill in Account Credentials**:
   - **Email**: Enter your preferred contact email.
   - **Username**: Choose a unique username for your organization or personal handle (e.g., `lifestyle-clarity`). This username will act as your project's "Owner" slug.
   - **Password**: Create a secure password.
3. **Email Verification**: Check your inbox, retrieve the verification email, and click the confirmation link to activate your account.
4. **Access your Console**: Sign in to [expo.dev](https://expo.dev) to view your clean dashboard.

---

## 3. Phase 2: Installing CLI Tools & Logging In Fresh

To communicate with your Expo account, compile APK files, and coordinate updates directly from your computer, you need the CLI (Command Line Interface) tools installed.

### Step 1: Install EAS Command Line Tools Globally

Open your terminal and install the tools:

```bash
# Install EAS CLI globally on your system
npm install -g eas-cli
```

### Step 2: Navigate to your Mobile App Workspace

Change your terminal directory to the React Native folder:

```bash
cd /Users/eduardobrito/Desktop/finance-app
```

### Step 3: Disconnect any prior login sessions

Before logging into your new account, ensure your terminal is completely clean of any prior developer credentials:

```bash
npx eas-cli logout
```

_Expected Terminal Output_: `Logged out.`

### Step 4: Log into your new Account

Now, log in with your fresh credentials:

```bash
npx eas-cli login
```

_Action_:

1. The terminal will prompt you to enter your **Expo Username or Email**.
2. Next, it will securely prompt you for your **Expo Password** (as you type, the password characters will remain hidden for security).
3. Press Enter to submit.

### Step 5: Verify your Session

Ensure your computer is successfully logged in under your new identity:

```bash
npx eas-cli whoami
```

_Expected Terminal Output_: Displays your new **Expo username**, indicating your computer is connected.

---

## 4. Phase 3: Cleaning `app.json` of Old Identifiers

Your mobile project config file (`app.json`) should be checked for old GUIDs (Globally Unique Identifiers) or update links associated with previous owners. If you are starting fresh or starting a brand-new project, you want a clean config.

_Note: In the finance-app, `app.json` is already clean! You can proceed directly to Phase 4._

---

## 5. Phase 4: Re-linking the Codebase to your Account

We will register this project inside your new Expo profile. This automatically generates new unique identifiers.

### Step 1: Run the Link Wizard

In your terminal, execute the project link command:

```bash
npx eas-cli project:init
```

### Step 2: Respond to Terminal Prompts

1. **Choose Owner**: Select your logged-in username or organization.
2. **Create New Project**: The wizard will ask:
   _"Would you like to associate this directory with an existing project or create a new one?"_
   👉 Select **"Create a new project"** and press Enter.
3. **Specify Project Slug**: Keep the default slug name (`finance-app`) and press Enter.
4. **Complete Registration**: EAS will automatically create a brand-new project container inside your [expo.dev](https://expo.dev) account.

### Step 3: Verify Auto-Generated Configuration

Open `app.json` in your editor. You will notice that EAS has automatically injected your brand-new, unique `projectId` block:

```json
"extra": {
  "eas": {
    "projectId": "YOUR_NEW_UNIQUE_PROJECT_GUID_HERE"
  }
}
```

---

## 6. Phase 5: Generating your EAS Configuration (`eas.json`)

Since `eas.json` holds your cloud compile profiles, we need to generate this file in the project root if it does not exist yet.

### Step 1: Run the EAS Build Configure wizard

Execute the following command:

```bash
npx eas-cli build:configure
```

### Step 2: Respond to Terminal Prompts

1. **Select Platform**: Select **"All"** (Android and iOS) to configure builds for both platforms.
2. This creates a brand new `eas.json` file in your project root with standard build profiles like `development`, `preview`, and `production`.

---

## 7. Phase 6: The Local Development Loop (Expo Go)

During active development (writing code, tweaking layouts, testing forms), you do not need to compile an APK. You can run and test code changes instantly on your physical phone inside **Expo Go**.

### Step 1: Start the Local Development Server

From your terminal, launch the local Metro bundler:

```bash
npm run start
```

_(This triggers `npx expo start` which initializes the local JavaScript compilation server)._

### Step 2: Scan the QR Code

Your terminal will display a large, interactive QR code.

- **On Android**: Open the **Expo Go** application (downloaded from the Play Store), tap **"Scan QR Code"**, and point your camera at the screen.
- **On iOS**: Open your phone's native **Camera app**, point it at the QR code, and tap the yellow Expo Go link bubble.

### Step 3: Connect your Phone to your Database Backend (`.env`)

For the app on your physical phone to communicate with the Supabase backend running on your Mac, both your phone and Mac must be connected to the **same local Wi-Fi network**.

1. Find your computer's local Wi-Fi IPv4 address (e.g., `192.168.20.224`).
2. Open `/Users/eduardobrito/Desktop/finance-app/.env` in VS Code.
3. Update `EXPO_PUBLIC_SUPABASE_URL` to point to your computer's local network IP on port 54321:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=http://192.168.20.224:54321
   ```

_(This ensures that whenever you log in or sync on your phone, the network requests hit your local Mac mini database)_.

---

## 8. Phase 7: Cloud-Publishing for Shared Testing (EAS Update)

If you want to share your progress with other engineers, clients, or team members _without_ needing them to connect to your local computer's Wi-Fi network or run your code, you can publish a permanent copy to Expo's cloud.

### Step 1: Publish your Bundle

Run the cloud publish command:

```bash
npx eas-cli update --branch development --message "Fresh build with transaction management"
```

_(This compiles your JavaScript/TypeScript code, packages all your images, and securely uploads them to Expo's cloud CDN)._

### Step 2: Share and Open the Cloud Bundle

Once published, your laptop can be completely shut down, and others can load your application from anywhere in the world:

- **Method A: The Permanent QR Code (Easiest)**:
  1. Sign in to your account at [expo.dev](https://expo.dev).
  2. Click on your project, then go to the **Updates** tab.
  3. Select your `development` branch.
  4. Display or send the **permanent QR code** shown on that page.
  5. Anyone in the world can scan that QR code using their phone's camera (iOS) or Expo Go (Android) to instantly run your latest build!

- **Method B: Logging in to Expo Go**:
  1. Tell your team members to install the **Expo Go** application.
  2. Have them sign in with your shared Expo account credentials.
  3. The `finance-app` project will automatically appear on their Home tab, ready to click and run instantly!

---

## 9. Phase 8: Cloud-Compiling your Standalone Android APK

When you want to distribute a permanent installer package (`.apk` file) that can be installed directly onto your engineering tablets or devices without needing the Expo Go app, you must compile it natively inside the cloud:

### Step 1: Trigger the Native Compile Command

Execute the build command pointing to the `preview` profile:

```bash
npx eas-cli build -p android --profile preview
```

_(We target the `preview` profile because it is configured to generate a downloadable installer package instead of a Google Play Store listing bundle)._

### Step 2: Handle CLI Setup Prompts

During your very first build, the CLI will ask you configuration questions:

1. **Generate Android Keystore**: _"Generate a new Android Keystore?"_
   👉 Select **"Yes"**. EAS will securely generate, sign, and store your cryptographic app-signing credentials in the cloud so you never lose them.
2. **Compile Progress**: EAS will bundle your files, upload them, and place your build in the cloud compiler queue.

### Step 3: Monitor and Download your completed APK

EAS will output a live tracking dashboard URL in your terminal. Compilation takes approximately 5–15 minutes.
Once completed, the terminal will display a success message along with your direct download link:

```text
✔ Build finished!
👉 Download your build: https://expo.dev/artifacts/eas/your-custom-build-id.apk
```

Click the link to download your fresh `FinanceApp.apk` package onto your computer!
