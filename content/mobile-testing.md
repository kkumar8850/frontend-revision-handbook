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

@@ mb-android | Android testing: adb, permissions, devices and Espresso
#why
Android has most of the users in India, on hundreds of devices from many makers. Interviewers ask which adb commands you use, how runtime permissions and background limits affect testing, how to test deep links, and what Espresso is.
#model
Android is a **city with many builders**. The plan (Android) is the same, but each builder, such as Samsung, Xiaomi or Oppo, adds their own rooms and rules. A test that passes in one house may fail in the next street.
#body
### adb: the tester's remote control

| Command | Does |
|---|---|
| `adb devices` | Lists connected devices and emulators |
| `adb install -r app.apk` | Installs or updates, keeping the data |
| `adb shell pm clear com.shop` | Clears the app's data |
| `adb logcat --pid=$(adb shell pidof com.shop)` | The app's log |
| `adb shell am start -W -a android.intent.action.VIEW -d "shop://order/42" com.shop` | Opens a deep link |
| `adb shell pm grant com.shop android.permission.CAMERA` | Gives a permission |
| `adb shell pm revoke com.shop android.permission.CAMERA` | Takes it away |
| `adb shell settings put system font_scale 1.3` | Larger font |
| `adb shell svc wifi disable` | Turns off Wi-Fi |
| `adb shell dumpsys deviceidle force-idle` | Puts the device into Doze, the deep battery saver |
| `adb exec-out screencap -p > screen.png` | Takes a screenshot |

### Permissions

- Since Android 6, dangerous permissions are asked **at run time**, not at install.
- Since Android 13, apps must ask to show **notifications**.
- Users can choose "only this time" for location, camera and microphone.
- If the user refuses twice, Android stops showing the dialog. The app must explain and send them to the settings.

Test each permission: allowed, refused, refused twice, allowed once, and taken away later in the settings while the app is in the background.

### Life cycle

Android can kill a background app to free memory. Turn on **"Don't keep activities"** in the developer options: every screen is destroyed when you leave it. Then check that forms, scroll positions and half-finished payments survive returning to the app. Also rotate the screen in the middle of every flow.

### Makers and background limits

Many makers add aggressive battery savers that stop background work, so notifications, uploads and alarms may arrive late or never. Test the important background features on the phones your users really have, such as Xiaomi, Samsung, Vivo, Oppo and Realme, not only on Pixels.

### Deep links and App Links

`shop://order/42` is a custom scheme. **App Links** are normal `https://` links that open the app directly, verified through a file on the website. Test: app installed, not installed (opens the website or the store), signed out (login first, then the right page), and an invalid id.

### Builds and releases

Apps are uploaded to Google Play as **App Bundles** (`.aab`), and Play creates the APK for each device. Test the build that users will get, for example through the internal testing track, not only a debug APK: shrinking with R8 can remove code that the debug build still had.

### Espresso

```
@Test
fun showsErrorForWrongPassword() {
    onView(withId(R.id.email)).perform(typeText("asha@example.com"))
    onView(withId(R.id.password)).perform(typeText("wrong"), closeSoftKeyboard())
    onView(withId(R.id.sign_in)).perform(click())
    onView(withText("Wrong email or password")).check(matches(isDisplayed()))
}
```

Espresso runs **inside** the app's process and waits automatically until the screen is idle. Background work it can't see needs an **IdlingResource**. It's fast and stable, but Android only, and usually written by developers in Kotlin.
#pit
Testing only on emulators and Pixels :: Makers' battery savers and skins behave differently. Test real popular devices.
Allowing every permission once and forgetting the rest :: Refused, refused twice and taken away later are where apps crash.
Testing the debug build only :: Code shrinking in the release build can break features.
Never rotating or leaving the app :: State loss on recreation is one of the most common Android bugs.
#iq
Which adb commands do you use most? :: `devices`, `install -r`, `logcat`, `shell pm clear`, `shell am start` for deep links, `pm grant` and `pm revoke` for permissions, and `screencap` for screenshots.
How do you test runtime permissions? :: Allow, deny, deny twice, allow only once, and revoke in the settings while the app runs. The app must explain what's missing and not crash.
What does "Don't keep activities" help you find? :: Bugs where the app loses state when Android destroys a screen in the background, such as empty forms or crashes on return.
How do you test a deep link on Android? :: Open it with `adb shell am start -a android.intent.action.VIEW -d <link>`, with the app installed and not installed, signed in and out, and with invalid ids.
Why test on devices from different makers? :: Makers change Android, especially battery savers and background limits, so notifications and background work behave differently.
What is Espresso, and how does it wait? :: Google's UI testing framework that runs inside the app's process and waits until the main thread and known background tasks are idle. Other work needs an IdlingResource.
What's the difference between an APK and an App Bundle? :: An APK is the installable file. An App Bundle is uploaded to Google Play, which builds an optimised APK for each device.
#take
- adb is your remote control.
- Test every permission state.
- Destroy activities and rotate.
- Popular makers, not only Pixels.
- Test the release build from the store track.
#check
Which adb command opens a deep link? || adb install || *adb shell am start -a android.intent.action.VIEW -d <link> || adb logcat || adb shell pm clear :: It sends a VIEW intent with the link.
Notifications arrive late on some phones but fine on a Pixel. Likely cause? || A server bug || *The maker's battery saver limits background work || Wrong locale || Espresso :: Test on the devices your users have.
#cards
Clear an app's data :: `adb shell pm clear <package>`
Developer option that destroys screens you leave :: Don't keep activities
Wait for background work in Espresso :: IdlingResource

@@ mb-ios | iOS testing: simulators, TestFlight, permissions and XCUITest
#why
iPhone users are fewer in India but often the most valuable customers, and iOS has its own rules: signing, TestFlight, permission prompts that appear only once, and strict App Store review. Interviewers check that you know how testing an iPhone app differs.
#model
iOS is a **gated housing society**. Everything is neat and the rules are the same for every house, but you need the right pass for every gate: certificates, profiles and Apple's review.
#body
### Simulator or device

The iOS **Simulator** runs on a Mac with Xcode. It's fast, but it runs on the Mac's processor and has no real camera, no real push notifications from Apple's servers, and different speed and memory. Real devices are needed for camera, performance, push, Face ID and payments.

| Command | Does |
|---|---|
| `xcrun simctl list devices` | Lists simulators |
| `xcrun simctl openurl booted "shop://order/42"` | Opens a link |
| `xcrun simctl push booted com.shop payload.json` | Sends a test notification to the simulator |
| `xcrun simctl privacy booted grant photos com.shop` | Gives a permission |
| `xcrun simctl privacy booted reset all com.shop` | Resets permissions |
| `xcrun simctl status_bar booted override --time 9:41` | Clean screenshots |

### Signing and builds

Every app on a real device must be **signed**. A **provisioning profile** says which app, which devices and which certificate. "The app won't install" is often an expired profile or a device that isn't registered. Test builds reach testers through **TestFlight**:

- Internal testers: up to 100 members of the team, without review.
- External testers: up to 10,000, after a short beta review.
- Builds expire after 90 days.

### Permissions are asked once

iOS shows a permission dialog **once**. If the user says no, the app can't ask again and must explain how to enable it in the Settings. To test the first-time dialog again, delete the app or reset permissions. The text of each dialog comes from the app's `Info.plist` and must explain why, or App Store review rejects the app.

Also test: App Tracking Transparency, "Allow once" and "While using" for location, limited photo access, and notification settings changed later.

### Universal links

`https://shop.example.com/order/42` opens the app directly if the website's `apple-app-site-association` file allows it. Test installed, not installed, signed out, long-press "open in Safari", and links from WhatsApp, Mail and Notes, which handle them differently.

### iOS-specific behaviour

- Low Power Mode slows background work.
- Background App Refresh can be off.
- Dynamic Type: the largest text sizes break layouts.
- Dark mode, the notch and Dynamic Island, and iPad split screen if supported.
- Updates: iOS users update quickly, so support for older versions can usually be shorter than on Android.

### XCUITest

```
func testWrongPasswordShowsError() {
    let app = XCUIApplication()
    app.launchArguments = ["-uiTesting"]
    app.launch()
    app.textFields["email"].tap()
    app.textFields["email"].typeText("asha@example.com")
    app.secureTextFields["password"].tap()
    app.secureTextFields["password"].typeText("wrong")
    app.buttons["Sign in"].tap()
    XCTAssertTrue(app.staticTexts["Wrong email or password"].waitForExistence(timeout: 5))
}
```

Elements are found by **accessibility identifier**. `launchArguments` let the app start in a test mode, for example with stubbed data. XCUITest runs in a separate process and is the base that Appium uses on iOS.

### App Store review

Apple reviews every release, usually within a day or two, and may reject it for crashes, broken links, missing login details for reviewers, or unclear permission texts. Plan for it, and give reviewers a working test account.
#pit
Only testing on the Simulator :: Speed, camera, push and memory behave differently on real phones.
Testing permissions once :: The dialog appears only once. Reset to test it again, and test the "denied" path.
Forgetting reviewer login details :: Apple rejects apps it can't sign in to.
Old provisioning profiles :: "It won't install" on test day. Check expiry dates.
#iq
When do you need a real iPhone instead of the Simulator? :: The Simulator is fast for layout and logic, but it doesn't have a real camera or performance and doesn't receive real push notifications from Apple. Real devices are needed for those.
What is TestFlight? :: Apple's beta testing service: internal testers get builds at once, external testers after a beta review, and builds expire after 90 days.
How do iOS permission prompts affect testing? :: Each one appears only once. After a refusal the app must guide users to Settings. To test the prompt again, reset permissions or reinstall.
What is a provisioning profile? :: A file that ties the app, the signing certificate and the allowed devices together, so a build can run on a real device.
How do you test universal links? :: With the app installed and not, signed in and out, from different apps like WhatsApp and Mail, and checking the website's association file.
What is XCUITest? :: Apple's UI testing framework in Xcode, written in Swift, which finds elements by accessibility identifiers and runs in a separate process. Appium uses it for iOS.
Why do apps get rejected in App Store review? :: Crashes, broken features, missing reviewer login, unclear permission texts, private APIs, or breaking Apple's guidelines.
#take
- Simulator for speed, device for reality.
- TestFlight builds expire after 90 days.
- Permission prompts appear once: reset to retest.
- Accessibility identifiers for XCUITest.
- Plan for App Store review.
#check
A user refused camera access. What can the app do? || Show the system prompt again || *Explain and link to the Settings || Nothing || Restart itself :: iOS shows each permission prompt only once.
Which needs a real iPhone? || Checking a layout || *Measuring real app performance and camera || Reading a label || Opening a link :: The Simulator uses the Mac's hardware.
#cards
Beta testing service for iOS :: TestFlight
Send a test notification to the Simulator :: `xcrun simctl push`
File that allows universal links :: `apple-app-site-association`

@@ mb-quality | Mobile performance, security and accessibility
#why
Apps are judged by start time, crashes, battery and data use, and stores show these numbers to users. Senior mobile rounds ask what you measure, which tools you use, how you check that data on the phone is safe, and how you test with a screen reader.
#model
A phone app is a **guest in someone's pocket**. It must start quickly, not eat the battery or data, keep secrets safe, and be usable by everyone in the family, or it gets uninstalled.
#body
### Performance: what to measure

| Measure | Why it matters |
|---|---|
| Cold start time | The first impression. Google Play flags cold starts of 5 seconds or more |
| Crash rate | Stores rank and warn about unstable apps |
| ANRs (Android) | "App isn't responding" after the main thread blocks for 5 seconds |
| Frame drops, jank | Scrolling that stutters |
| Memory | Low-end phones kill heavy apps |
| Battery and data use | Users notice and uninstall |
| App size | Many users have little storage and slow data |

Tools: Android Studio Profiler and Perfetto, Xcode Instruments, Firebase Performance Monitoring, and the store dashboards: **Android vitals** in Play Console and the Organizer in Xcode.

Measure on a **cheap phone**, with the network throttled to a slow mobile connection.

### Security: OWASP MASVS

The **Mobile Application Security Verification Standard** lists what a secure app needs, and the **MASTG** guide explains how to test it.

| Area | Check |
|---|---|
| Storage | No tokens or personal data in plain files, shared preferences or logs. Use Keychain on iOS and Keystore-backed storage on Android |
| Network | HTTPS only, no cleartext traffic, certificate checks, pinning where agreed |
| Logs | No tokens, OTPs or card numbers in `logcat` or the console |
| Screens | Sensitive screens hidden in the app switcher snapshot, screenshots blocked where needed |
| Code | No API secrets inside the app, because apps can be unpacked |
| Device | Behaviour on rooted or jailbroken phones, if the app is a bank or wallet |
| Authentication | Biometrics backed by the system, session expiry, logout clears local data |

Quick checks a tester can do: read `logcat` while signing in, look through the app's data folder on an emulator, use a proxy such as Charles or Burp with the app, and unpack the APK with `apktool` or `jadx` to search for keys.

### Accessibility

- Turn on **TalkBack** (Android) and **VoiceOver** (iOS) and complete the main flows without looking.
- Every button has a meaningful label, not "button 3".
- Touch targets are at least 48 dp on Android and 44 points on iOS.
- The largest font sizes don't cut off text or hide buttons.
- Colour isn't the only way to show an error.
- Tools: Accessibility Scanner on Android, Accessibility Inspector in Xcode.

### Language and region

- Hindi, Tamil and other scripts render correctly and fit the layout. German and Russian text can be much longer than English.
- Right-to-left languages such as Arabic and Urdu, if supported.
- Currency in Indian format, ₹1,00,000, and dates in the user's format.
- Changing the phone's language while the app is open.
#pit
Measuring speed on the newest flagship :: Most users have cheaper phones. Test the slowest one you support.
Secrets inside the app :: Anyone can unpack an APK or IPA. Keys belong on the server.
Testing accessibility only with a scanner :: A screen reader run finds problems tools miss, such as an illogical reading order.
Logging tokens or OTPs while debugging :: Logs on a device can be read by others. Remove them.
#iq
What performance metrics do you check for a mobile app? :: Cold start time, crash and ANR rates, frame drops, memory, battery and data use, and app size, on low-end devices and slow networks.
What is an ANR? :: "Application Not Responding" on Android, shown when the main thread is blocked for about 5 seconds while handling input.
What is OWASP MASVS? :: A standard of security requirements for mobile apps, covering storage, cryptography, authentication, network, platform interaction, code and resilience. MASTG describes how to test them.
How do you check that an app stores data safely? :: Look at its files, preferences and databases on a test device, read the logs during sign-in, check that tokens are in Keychain or Keystore-backed storage, and that logout clears local data.
How do you test mobile accessibility? :: Use TalkBack and VoiceOver for the main flows, check labels, touch target sizes, the largest font sizes and contrast, and run the platform scanners.
Why unpack an app during testing? :: To check that no API keys, secrets or test URLs are inside, since attackers can do the same.
Which tools do you use to measure mobile performance? :: Android Studio Profiler and Perfetto, Xcode Instruments, Firebase Performance Monitoring, and the stores' dashboards such as Android vitals.
#take
- Measure start, crashes, ANRs, memory, battery and size.
- On a cheap phone and a slow network.
- MASVS for security: storage, network, logs.
- Screen readers for the main flows.
- No secrets in the app.
#check
An API key is found inside the APK. Why is it a problem? || It slows the app || *Anyone can unpack the app and use the key || Play rejects it automatically || It breaks Espresso :: Secrets belong on the server.
Android shows "App isn't responding". The main thread was blocked for about… || 1 second || *5 seconds || 30 seconds || 1 minute :: That's when an ANR appears for input.
#cards
Mobile security standard from OWASP :: MASVS
Android screen reader :: TalkBack
Minimum touch target on Android :: 48 dp
