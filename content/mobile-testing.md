@@ mb-basics | Testing mobile apps
#why
"How is testing an app different from testing a website?" A good answer isn't a list of devices, but what happens to a phone in real life.
#model
A phone is a **restless place**. Calls come in, the lift swallows the signal, the battery dies. A website on a desk doesn't know any of that.
#body
### Kinds of apps

| Kind | Made with | Test especially |
|---|---|---|
| **Native** | Kotlin, Swift | Behaviour of the system, permissions |
| **Hybrid**, cross-platform | React Native, Flutter | Differences between Android and iOS |
| **Web, PWA** | Browser | Offline, install, small screens |

### What's special

| Area | Try |
|---|---|
| **Interruptions** | Call, alarm, notification, lock the screen, switch to another app and back |
| **Network** | Wi-Fi to mobile, flight mode during payment, slow, lift |
| **Permissions** | Refuse camera, allow once, take it away later in the settings |
| **Life cycle** | The system closes the app in the background. Is the form still filled in? |
| **Install, update** | New, update **from an old version** with data, uninstall |
| **Display** | Rotate, large font, dark mode, notch, foldable |
| **Battery, storage** | Energy saving mode, full storage |
| **Input** | Keyboard covers the field, swipe, back gesture |

### Which devices?

Don't guess: look at the analytics. A typical selection:

- The current and the two previous versions of the system
- One small, one normal, one large screen
- On Android, two or three manufacturers, because they change the system
- One **cheap** device with little memory. In India that's what many users have

**Emulator or simulator** for fast checks, **real device** for camera, speed, touch, network and notifications. Device farms such as BrowserStack or AWS Device Farm replace the cupboard.

### Before the store

TestFlight (iOS) and internal test tracks (Google Play) give test versions to people. Publish in **steps**: 1%, 10%, 50%. An app can't be rolled back quickly, because the check takes time and users have to update. So switch risky things on from the server with **feature flags**.

### Old versions live on

Two years later, some people still use version 3. The API must serve them, or the app has to ask for an update. Test both.

### Tools for looking inside

`adb logcat` for Android logs, Xcode's console for iOS, a proxy such as Charles or Proxyman for network traffic. Crash reports come from Crashlytics or Sentry.
#pit
Only testing on your own new phone :: Most users have an older one.
Only updating from the last version :: Many skip several. The change of the local data must work from each one.
Testing offline only at the start :: The connection usually breaks **during** something.
Emulators for speed tests :: They use the power of your computer.
#iq
How is mobile testing different from web testing? :: Interruptions, changing network, permissions, life cycle, updates through stores, many devices and limited resources.
Emulator vs simulator vs real device? :: An emulator imitates hardware and system, a simulator only the behaviour of the software. Real devices are needed for sensors, speed and touch.
How do you choose devices? :: By the usage numbers: systems, screen sizes, manufacturers, plus a weak device.
How do you test an update? :: Install an old version, create data, sign in, update, and check that data, session and settings are still there.
What do you test with a push notification? :: App open, in the background and closed. Does a tap lead to the right page? Permission refused, several at once, signed-out user.
How do you reduce the risk of a release? :: Beta users, publishing in steps, watching crash rates, and feature flags to switch something off.
#take
- Interrupt everything.
- Break the network in the middle.
- Update from old versions.
- One weak real device is worth a lot.
#check
An app can't be rolled back quickly like a website. What helps most with a faulty feature? || A new icon || *Switching it off with a feature flag || More emulators || A longer beta :: No store check and no update is needed.
#cards
Test versions for iOS :: TestFlight
Android logs :: `adb logcat`
Publish to 1%, 10%, 50% :: Staged rollout

@@ mb-appium | Appium, Espresso, XCUITest, Maestro
#why
Appium is the Selenium of phones and the most requested tool for app automation. Questions are about architecture, locators and why tests are slow.
#model
Appium is an **interpreter**. Your test speaks WebDriver. The interpreter passes it on in Android or iOS language.
#body
### Architecture

```
test → Appium server → UiAutomator2 (Android) → app
                     → XCUITest (iOS)         → app
```

You already know the commands from Selenium, because it's the same protocol. In Appium 3, just as in 2, **drivers are installed separately**: `appium driver install uiautomator2`.

```
import io.appium.java_client.AppiumBy;
import io.appium.java_client.android.AndroidDriver;
import io.appium.java_client.android.options.UiAutomator2Options;
import java.net.URI;
import java.time.Duration;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

public class AppLogin {
    public static void main(String[] args) throws Exception {
        UiAutomator2Options options = new UiAutomator2Options()
            .setDeviceName("Pixel 9")
            .setApp("/apps/shop-debug.apk")
            .setAutoGrantPermissions(true);
        AndroidDriver driver = new AndroidDriver(URI.create("http://127.0.0.1:4723").toURL(), options);
        try {
            WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(15));
            wait.until(ExpectedConditions.elementToBeClickable(AppiumBy.accessibilityId("email"))).sendKeys("asha@example.com");
            driver.findElement(AppiumBy.accessibilityId("password")).sendKeys("secret");
            driver.findElement(AppiumBy.accessibilityId("sign-in")).click();
            wait.until(ExpectedConditions.visibilityOfElementLocated(AppiumBy.accessibilityId("home")));
        } finally {
            driver.quit();
        }
    }
}
```

### Locators

1. **Accessibility id**: works on both systems and helps blind people too
2. `resource-id` (Android) or name (iOS)
3. UiAutomator or iOS class chain
4. **XPath**: slow, because the whole screen is read. Last choice

With **Appium Inspector** you look at the elements.

### Gestures

```
driver.executeScript("mobile: scrollGesture", Map.of(
    "left", 100, "top", 600, "width", 800, "height", 1000,
    "direction", "down", "percent", 0.8));
```

### Native and web

Hybrid apps contain a small browser. Change with `driver.context("WEBVIEW_com.example.shop")`, and back with `NATIVE_APP`.

### Which tool?

| Tool | For | Strong | Weak |
|---|---|---|---|
| **Appium** | Both systems, many languages | Independent, like Selenium | Slow, complex setup |
| **Espresso** | Android, Kotlin | Fast, waits by itself | Only within the app |
| **XCUITest** | iOS, Swift | From Apple, stable | Only iOS |
| **Detox** | React Native | Knows when the app is busy | Only React Native |
| **Maestro** | Both | Simple YAML, quick to learn | Less control |

A test in Maestro:

```
appId: com.example.shop
---
- launchApp
- tapOn: "Email"
- inputText: "asha@example.com"
- tapOn: "Sign in"
- assertVisible: "Welcome"
```

### Faster and more stable

Keep the app installed and only clear its data. Jump directly to a page with **deep links**. Create data through the API. Switch off animations. Run on several devices in parallel.
#pit
XPath everywhere :: Each search takes seconds. Ask for accessibility ids.
A fixed position for tapping :: Breaks with every other screen size.
Reinstalling the app before each test :: Minutes are lost. Reset the data.
Everything through the interface of the app :: Logic belongs in unit tests. Only test the most important ways with Appium.
#iq
How does Appium work? :: A server takes WebDriver commands and passes them to the driver of the system, such as UiAutomator2 or XCUITest, which controls the app.
What are capabilities or options? :: Settings for the session: system, device, app, permissions.
Which locator do you prefer in Appium? :: Accessibility id, because it's fast, works on both systems and improves accessibility.
How do you test a hybrid app? :: I switch between the native context and the web view with `driver.context`.
Appium vs Espresso? :: Espresso runs inside the app, is fast and waits by itself, but only for Android. Appium works from outside for both systems, but is slower.
How do you make Appium tests faster? :: No XPath, no reinstalling, deep links, data through the API, parallel devices, and fewer tests through the interface.
#take
- Same language as Selenium.
- Accessibility ids first.
- Deep links instead of long ways.
- Espresso and XCUITest for speed.
#check
Your Appium tests need 5 seconds for each element. What do you look at first? || The battery || *Are XPath locators used? || The language || The screen size :: Reading the whole screen is slow.
#cards
Locator for both systems :: Accessibility id
Switch to the web part of a hybrid app :: `driver.context("WEBVIEW_…")`
Simple app tests in YAML :: Maestro
