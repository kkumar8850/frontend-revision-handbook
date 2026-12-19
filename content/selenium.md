@@ sl-core | How Selenium works, and good locators
#why
Selenium is still the most requested automation tool in job ads. The first questions: "What happens when you call `click()`?" and "Which locator do you choose?"
#model
Selenium is a **remote control**, WebDriver is the infrared language, and each browser has its own receiver, the driver.
#body
### What happens

```
your test → Selenium library → HTTP → chromedriver → Chrome
```

Your code sends commands in the **W3C WebDriver** standard. The driver (chromedriver, geckodriver) translates them for its browser. That's why every command is a small network request.

**Selenium Manager** has found and downloaded the right driver by itself since 4.6. You don't need `System.setProperty` any more.

```
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;

public class FirstTest {
    public static void main(String[] args) {
        ChromeOptions options = new ChromeOptions();
        options.addArguments("--headless=new", "--window-size=1400,900");
        WebDriver driver = new ChromeDriver(options);
        try {
            driver.get("https://shop.example.com/login");
            driver.findElement(By.id("email")).sendKeys("asha@example.com");
            driver.findElement(By.name("password")).sendKeys("secret");
            driver.findElement(By.cssSelector("button[type='submit']")).click();
            System.out.println(driver.getTitle());
        } finally {
            driver.quit();
        }
    }
}
```

### Locators, best first

1. `data-testid` or a stable **id**
2. `name`
3. **CSS**: `form#login button[type='submit']`
4. Link text, if it doesn't change
5. **XPath**, when you need text or have to go upwards
6. Never: `/html/body/div[3]/div[2]/span`

| Task | CSS | XPath |
|---|---|---|
| Attribute | `input[name='q']` | `//input[@name='q']` |
| Begins with | `[id^='user-']` | `//*[starts-with(@id,'user-')]` |
| Contains text | not possible | `//button[contains(normalize-space(),'Save')]` |
| Parent | `tr:has(td.sold)` | `//td[@class='sold']/parent::tr` |
| Second child | `li:nth-child(2)` | `//li[2]` |

### A row by its content

`//tr[td[normalize-space()='Asha']]//button[text()='Delete']` finds the Delete button in Asha's row. This pattern is asked again and again.

### findElement and findElements

`findElement` throws `NoSuchElementException` if nothing is there. `findElements` gives an empty list. Use the second to check that something does **not** exist.
#pit
Copying XPath from the browser's tools :: It's a long path that breaks with the next change of the layout.
Ids such as `input-4821` :: They're generated and change. Use a fixed part or another attribute.
`close()` instead of `quit()` :: `close` only closes the window. The driver keeps running and fills the memory.
Implicit trust in CSS classes :: They change with the design. Ask for `data-testid`.
#iq
How does Selenium work? :: The library sends W3C WebDriver commands over HTTP to the browser's driver, and the driver controls the browser.
Which locator do you prefer? :: A test id or stable id, then name, then CSS. XPath if I need text or the parent.
CSS vs XPath? :: CSS is shorter and easy to read. XPath can search for text and go to the parent in all browsers. The difference in speed hardly matters today.
Absolute vs relative XPath? :: Absolute begins at the root with `/html` and breaks with every change. Relative begins with `//` and searches for features.
`findElement` vs `findElements`? :: The first throws an exception if nothing is found. The second returns an empty list.
`close` vs `quit`? :: `close` closes the current window. `quit` ends the whole session and the driver.
#take
- Test, library, driver, browser.
- Stable ids before everything else.
- XPath for text and parents.
- Always `quit()`, in `finally`.
#check
You want to check that an error message isn't there. What's suitable? || findElement and hope || *findElements and check that the list is empty || Thread.sleep || getTitle :: No exception, and a clear answer.
Which locator survives a redesign best? || /html/body/div[2]/button || .btn.btn-blue.mt-4 || *[data-testid='save'] || //button[7] :: It exists only for tests.
#cards
Downloads the right driver automatically :: Selenium Manager
Ends the whole session :: `driver.quit()`
Button in the row of "Asha" :: `//tr[td[normalize-space()='Asha']]//button`

@@ sl-waits | Waits: the reason most tests are flaky | viz=slwait
#why
"Implicit, explicit and fluent wait: what's the difference?" is asked in every Selenium interview, because waiting badly is the most frequent cause of unreliable tests.
#model
`Thread.sleep` is an **alarm clock**: it rings after ten minutes, even if the pizza's been ready for five. An explicit wait **looks into the oven** every half second.
#body
### Three kinds

| Kind | How | Verdict |
|---|---|---|
| `Thread.sleep(5000)` | Always waits the whole time | Avoid |
| **Implicit** | Once for the driver, only for "is it in the page?" | Keep at 0 |
| **Explicit** | Waits for a certain condition | **Use this** |
| **Fluent** | Explicit, with your own interval and ignored exceptions | For special cases |

```
import java.time.Duration;
import org.openqa.selenium.*;
import org.openqa.selenium.support.ui.*;

class Waits {
    static void examples(WebDriver driver) {
        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));

        wait.until(ExpectedConditions.elementToBeClickable(By.id("pay"))).click();
        wait.until(ExpectedConditions.invisibilityOfElementLocated(By.cssSelector(".spinner")));
        wait.until(ExpectedConditions.urlContains("/thank-you"));

        // your own condition
        wait.until(d -> d.findElements(By.cssSelector(".cart-item")).size() == 3);

        new FluentWait<>(driver)
            .withTimeout(Duration.ofSeconds(30))
            .pollingEvery(Duration.ofMillis(250))
            .ignoring(StaleElementReferenceException.class)
            .until(d -> d.findElement(By.id("status")).getText().equals("Done"));
    }
}
```

### Present, visible, clickable

- **Present**: it's in the DOM, perhaps invisible
- **Visible**: it can be seen and has a size
- **Clickable**: visible and enabled. But something else may still lie **on top**

### Why not mix both?

If implicit (10 s) and explicit (15 s) waits work together, the times influence each other, and you wait for unpredictable periods. The documentation warns about it. Choose explicit.

### Typical exceptions

| Exception | Meaning | Solution |
|---|---|---|
| `NoSuchElement` | Not there (yet), or in a frame | Wait, check frame and locator |
| **`StaleElementReference`** | The page was redrawn, and your reference is old | Search for it **again** |
| `ElementClickIntercepted` | Something lies on top | Wait until the overlay is gone |
| `ElementNotInteractable` | Invisible or not usable | Wait for visibility |
| `Timeout` | The condition never came true | Look at the screenshot |

### Waiting for the right thing

Don't wait for "the spinner is gone", but for what the **user** waits for: the list has entries, the message is there. Spinners can appear late, and then your wait is over before it has begun.
#pit
Larger and larger sleeps :: The suite takes hours and still fails sometimes.
Storing elements at the start and using them later :: After redrawing they're stale. Search right before use.
Clicking with JavaScript if nothing else works :: It clicks even on covered buttons. The test is green, but the user can't click.
Catching the exception and going on :: The test says green and has checked nothing.
#iq
Implicit vs explicit wait? :: Implicit applies to every search for the whole session and only waits until the element exists. Explicit waits for a certain condition at one place.
What is a fluent wait? :: An explicit wait where I set the interval and the exceptions to ignore. `WebDriverWait` is a ready-made form of it.
What causes a StaleElementReferenceException? :: The element was removed or redrawn after I'd found it. I search again, if necessary in a wait.
Why is `Thread.sleep` bad? :: It always waits the full time and can still be too short. The tests get slow and unreliable.
Clicking fails because an overlay covers the button. What do you do? :: Wait until the overlay is invisible. If it never goes away, it's perhaps a real bug.
#take
- Explicit waits only.
- Wait for what the user sees.
- Stale means: search again.
- No JavaScript clicks to hide problems.
#check
The list is redrawn after sorting, and your stored element fails. Which exception? || NoSuchElement || *StaleElementReference || Timeout || InvalidSelector :: The old reference points to something that's gone.
What's wrong with implicit 10 s and explicit 15 s together? || Nothing || It's faster || *The waiting times become unpredictable || It doesn't compile :: Use only explicit waits.
#cards
Waits for a condition at one place :: Explicit wait (`WebDriverWait`)
Own interval and ignored exceptions :: `FluentWait`
Something lies on top of the button :: `ElementClickInterceptedException`

@@ sl-actions | Frames, windows, alerts, uploads, shadow DOM
#why
"How do you handle a dropdown, a frame, a second window, an upload?" is asked like vocabulary. Know one line for each.
#model
Selenium always looks through **one window pane**. A frame, a new tab or an alert is behind another pane, and you have to switch first.
#body
```
import java.nio.file.Path;
import java.time.Duration;
import java.util.Set;
import org.openqa.selenium.*;
import org.openqa.selenium.interactions.Actions;
import org.openqa.selenium.support.ui.*;

class Interactions {
    static void examples(WebDriver driver) throws Exception {
        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));

        // dropdown made of <select>
        Select country = new Select(driver.findElement(By.id("country")));
        country.selectByVisibleText("India");

        // frame
        wait.until(ExpectedConditions.frameToBeAvailableAndSwitchToIt(By.id("payment")));
        driver.findElement(By.name("card")).sendKeys("4242 4242 4242 4242");
        driver.switchTo().defaultContent();

        // new tab
        String first = driver.getWindowHandle();
        driver.findElement(By.linkText("Terms")).click();
        wait.until(ExpectedConditions.numberOfWindowsToBe(2));
        Set<String> handles = driver.getWindowHandles();
        for (String h : handles) if (!h.equals(first)) driver.switchTo().window(h);
        driver.close();
        driver.switchTo().window(first);

        // alert
        driver.findElement(By.id("delete")).click();
        Alert alert = wait.until(ExpectedConditions.alertIsPresent());
        alert.accept();

        // upload: no click, send the path to the input
        driver.findElement(By.cssSelector("input[type='file']"))
              .sendKeys(Path.of("src/test/resources/photo.jpg").toAbsolutePath().toString());

        // mouse: hover, drag and drop
        new Actions(driver).moveToElement(driver.findElement(By.id("menu"))).perform();
        new Actions(driver)
            .dragAndDrop(driver.findElement(By.id("card")), driver.findElement(By.id("done")))
            .perform();

        // shadow DOM
        SearchContext root = driver.findElement(By.cssSelector("date-picker")).getShadowRoot();
        root.findElement(By.cssSelector("button.today")).click();

        // scroll and screenshot
        new Actions(driver).scrollToElement(driver.findElement(By.id("footer"))).perform();
        byte[] png = ((TakesScreenshot) driver).getScreenshotAs(OutputType.BYTES);
    }
}
```

### What to remember

| Situation | Keyword |
|---|---|
| Dropdown that isn't a `<select>` | Click it open, wait, click the entry |
| Back from a frame | `defaultContent()`, or `parentFrame()` for one level |
| Alert: OK, cancel, text | `accept()`, `dismiss()`, `sendKeys()` |
| Upload window of the system | Never open it. Send the path to `input[type=file]` |
| Download | Set the folder in the options and wait for the file |
| Table | Read rows with `findElements`, or build an XPath by content |
| Right or double click | `contextClick()`, `doubleClick()` with `Actions` |

XPath doesn't work inside a shadow root. Use CSS there.

### Captcha and two-factor

Don't try to get around them. In the test environment, the captcha is switched off or uses test keys, and the code comes from a test address or a known secret.
#pit
Element not found, although it's visible :: It's probably in a frame. Look in the DOM for `<iframe>`.
Forgetting to switch back :: All following searches fail in the wrong frame or window.
`Actions` without `perform()` :: Nothing happens, and there's no error.
Testing the captcha of a third party :: It's made to stop exactly that. Switch it off in test.
#iq
How do you work with a frame? :: Switch into it with `switchTo().frame(…)`, best with a wait, and back with `defaultContent()`.
How do you switch to a new tab? :: Remember the current handle, wait until there are two windows, and switch to the other one.
How do you upload a file? :: With `sendKeys` and the absolute path on the file input, without opening the system window.
How do you handle a dropdown? :: A real `<select>` with the class `Select`. Others by clicking and waiting, like a user.
How do you reach elements in a shadow DOM? :: With `getShadowRoot()` on the host element, and then CSS selectors.
How do you deal with a captcha in tests? :: It's switched off in the test environment or runs with the provider's test keys.
#take
- Switch, act, switch back.
- Uploads with `sendKeys`.
- Always `perform()`.
- Captchas are switched off in test.
#check
A field is clearly visible, but findElement doesn't find it, even after waiting. What do you check first? || The browser version || *Whether it's inside an iframe || The screen size || The Java version :: Selenium only searches in the current frame.
#cards
Out of all frames :: `switchTo().defaultContent()`
Into a shadow DOM :: `getShadowRoot()`
Cancel an alert :: `dismiss()`

@@ sl-testng | TestNG and JUnit: structure, data, parallel
#why
Selenium only controls the browser. Order, data, groups and reports come from the test framework, and TestNG questions are very common in India.
#model
TestNG is the **stage manager**: who comes on when, what's prepared before, and what's cleaned up afterwards.
#body
### Order of the annotations

`@BeforeSuite` → `@BeforeTest` → `@BeforeClass` → **`@BeforeMethod` → `@Test` → `@AfterMethod`** → `@AfterClass` → `@AfterTest` → `@AfterSuite`

The part in bold repeats for each test.

```
import static org.testng.Assert.*;

import org.testng.annotations.*;

public class PriceTest {

    @DataProvider(name = "orders", parallel = true)
    public Object[][] orders() {
        return new Object[][] {
            {499, false, 49},
            {500, false, 0},
            {100, true, 0},
        };
    }

    @Test(dataProvider = "orders", groups = "smoke")
    public void deliveryCost(int total, boolean member, int expected) {
        assertEquals(Delivery.cost(total, member), expected);
    }

    @Test(expectedExceptions = IllegalArgumentException.class)
    public void refusesNegativeTotals() {
        Delivery.cost(-1, false);
    }
}

class Delivery {
    static int cost(int total, boolean member) {
        if (total < 0) throw new IllegalArgumentException("total");
        return member || total >= 500 ? 0 : 49;
    }
}
```

### testng.xml

```
<suite name="Shop" parallel="methods" thread-count="4">
  <test name="Smoke">
    <groups><run><include name="smoke"/></run></groups>
    <classes>
      <class name="PriceTest"/>
    </classes>
  </test>
</suite>
```

### Hard and soft assertions

A hard assertion stops the test. A **soft** one collects errors, and `assertAll()` reports them at the end. Useful for a form with ten fields.

### Parallel tests and ThreadLocal

If all tests share one `static WebDriver`, they click around in the same browser. Each thread needs its own:

```
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.testng.annotations.*;

public class BaseTest {
    private static final ThreadLocal<WebDriver> DRIVER = new ThreadLocal<>();

    protected WebDriver driver() { return DRIVER.get(); }

    @BeforeMethod(alwaysRun = true)
    public void start() { DRIVER.set(new ChromeDriver()); }

    @AfterMethod(alwaysRun = true)
    public void stop() {
        if (DRIVER.get() != null) {
            DRIVER.get().quit();
            DRIVER.remove();
        }
    }
}
```

### TestNG and JUnit

| | TestNG | JUnit 5 and 6 |
|---|---|---|
| Before each test | `@BeforeMethod` | `@BeforeEach` |
| Data | `@DataProvider` | `@ParameterizedTest` |
| Groups | `groups` | `@Tag` |
| Skip | `enabled = false` | `@Disabled` |
| Dependencies | `dependsOnMethods` | Not intended |

### Listeners

`ITestListener` reacts to events, for example with a screenshot in `onTestFailure`. `IRetryAnalyzer` repeats failed tests.
#pit
`static WebDriver driver` with parallel tests :: Tests disturb each other at random. Use `ThreadLocal`.
Forgetting `assertAll()` :: All soft assertions are lost, and the test is green.
Long chains with `dependsOnMethods` :: One failure skips twenty tests. Each test should stand alone.
Retries for everything :: They hide real errors. Count them and look at the reasons.
#iq
Order of TestNG annotations? :: Suite, test, class, method before, then the test, then the same backwards.
What is a DataProvider? :: A method that returns several sets of data. The test runs once for each of them.
Hard vs soft assert? :: Hard stops at the first error. Soft collects and reports with `assertAll()`.
How do you run tests in parallel? :: In `testng.xml` with `parallel` and `thread-count`, with a driver for each thread in a `ThreadLocal` and independent data.
How do you take a screenshot after a failure? :: In a listener, in `onTestFailure`, with `TakesScreenshot`, and attach it to the report.
TestNG vs JUnit? :: TestNG brings groups, dependencies and XML suites. JUnit is the standard in Java and has caught up with parameters, tags and extensions.
#take
- `BeforeMethod`, `Test`, `AfterMethod` for each test.
- Edge values in the DataProvider.
- One driver per thread.
- Never forget `assertAll()`.
#check
Tests pass one by one, but fail at random in parallel. What's a typical cause? || Too many assertions || *A shared static driver || A missing group || testng.xml :: Give each thread its own driver.
Which annotation runs before every single test? || @BeforeClass || @BeforeSuite || *@BeforeMethod || @BeforeTest :: BeforeTest refers to a <test> in the XML.
#cards
Own variable for each thread :: `ThreadLocal`
Reports all soft assertions :: `assertAll()`
Reacts to failures, e.g. with a screenshot :: `ITestListener`

@@ sl-grid | Grid, headless, BiDi and what's new
#why
"How do you run 500 tests on three browsers in 15 minutes?" leads to Grid or a cloud. Questions about Selenium 4 and BiDi show whether you're up to date.
#model
Grid is a **taxi centre**. You order "Chrome on Linux", the centre sends a free car, and you don't care where it's parked.
#body
### Selenium Grid 4

The **router** takes requests, the **distributor** looks for a free place, and **nodes** run the browsers. For small setups all of it is in one process: hub and node, or standalone.

```
services:
  hub:
    image: selenium/hub:4
    ports: ["4444:4444"]
  chrome:
    image: selenium/node-chrome:4
    shm_size: 2gb
    depends_on: [hub]
    environment:
      SE_EVENT_BUS_HOST: hub
      SE_NODE_MAX_SESSIONS: 2
  firefox:
    image: selenium/node-firefox:4
    shm_size: 2gb
    depends_on: [hub]
    environment:
      SE_EVENT_BUS_HOST: hub
```

In the test, only the driver changes:

```
import java.net.URI;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.firefox.FirefoxOptions;
import org.openqa.selenium.remote.RemoteWebDriver;

class Remote {
    static WebDriver firefox() throws Exception {
        return new RemoteWebDriver(URI.create("http://localhost:4444").toURL(), new FirefoxOptions());
    }
}
```

**Cloud services** such as BrowserStack, Sauce Labs or LambdaTest are a rented grid with real phones and old browsers.

### Headless

The browser runs without a window: less load, good for CI. `--headless=new` uses the same engine as the normal Chrome. Set a window size, otherwise you get a small page with a mobile menu.

### What Selenium 4 brought

- The **W3C standard** for all browsers
- **Relative locators**: `with(By.tagName("input")).below(label)`
- New tab or window with `switchTo().newWindow(WindowType.TAB)`
- **Selenium Manager** for drivers
- Screenshot of a single element

### WebDriver BiDi

Classic WebDriver only knows question and answer. With **BiDi**, the browser can report by itself over a WebSocket: console messages, network requests, errors. It's becoming a standard for all browsers and replaces CDP, which only works with Chromium. It's also the main work on the way to Selenium 5.

### Selenium, Playwright or Cypress?

| | Selenium | Playwright | Cypress |
|---|---|---|---|
| Languages | Java, Python, C#, JavaScript, Ruby | JavaScript, Python, Java, C# | JavaScript |
| Waiting | Your job | Automatic | Automatic |
| Browsers | All, also old and real Safari | Chromium, Firefox, WebKit | Chromium, Firefox, WebKit (experimental) |
| Mobile | Through Appium | Emulation only | Emulation only |
| Strong | Standard, large community | Speed, traces, parallel | Convenient for frontend teams |
#pit
More threads than the grid has places :: Sessions wait in the queue and time out.
Chrome crashes in Docker :: The shared memory is too small. Set `shm_size: 2gb`.
All tests on all browsers :: Expensive and slow. Everything on one, and the most important ones on the others.
"Headless is different" as an excuse :: Usually it's the window size or speed. Compare screenshots.
#iq
What is Selenium Grid? :: A system that distributes tests to several machines and browsers, so that they run in parallel.
How do you run 500 tests faster? :: Independent tests, parallel on a grid or in a cloud, as much as possible through the API, and only important paths on all browsers.
What's new in Selenium 4? :: W3C standard, Selenium Manager, relative locators, new windows, a new Grid and BiDi.
What is WebDriver BiDi? :: A standard where browser and test talk in both directions over a WebSocket, for example for console and network events.
Headless: advantages and disadvantages? :: Less load and no screen necessary. Debugging is harder, so record screenshots and logs.
Selenium or Playwright for a new project? :: Playwright is often faster to start with. Selenium if we need Java with existing know-how, real Safari, old browsers or Appium. I'd decide by team and target browsers.
#take
- Grid distributes, nodes run.
- Set a window size in headless.
- BiDi lets the browser report.
- Full suite on one browser, smoke on the rest.
#check
Chrome crashes at random in a container. What helps most often? || More tests || *Larger shared memory || A newer Java || Firefox :: Set shm_size or mount /dev/shm.
#cards
Driver for a remote grid :: `RemoteWebDriver`
Browser reports events by itself :: WebDriver BiDi
Distributes sessions in Grid 4 :: Distributor

@@ sl-trouble | Selenium problems: what would you do?
#why
"Your tests are green locally and red in Jenkins" is everyday life. Who has a plan here gets the job in the automation team.
#model
A red test has **three possible authors**: the product, the test, or the environment. Find out which, before you change anything.
#body
Decide who's to blame, then open the answer.

**1. Green on your computer, red in the pipeline.**

?> Look at the screenshot and log of the failed run first. Typical: smaller window, slower machine (missing waits), other browser version, missing test data, no access to the address, other language or time zone. Run the same container locally to see it.

**2. A test fails in one of ten runs.**

?> Run it 50 times in a loop, alone and together with others. Only together: shared data or driver. Alone too: waits, animations, random data. Until it's solved, it goes into quarantine with an owner and date.

**3. `StaleElementReferenceException` in a loop over table rows.**

?> The table is redrawn after each action. Don't store the rows. Count them, and search for row number i again in each round. Or wait until the redrawing is finished.

**4. The locators change with every release.**

?> Talk to the developers: `data-testid` costs them a minute. Until then, use labels, roles and text instead of classes. Keep locators in page objects, so that each is changed in only one place.

**5. The suite takes four hours.**

?> Measure: what's slow? Sign in through the API or with a cookie instead of the form for each test. Move checks to the API level. Remove sleeps. Run in parallel. Delete tests that check the same thing. Four hours often become 20 minutes.

**6. 60 of 200 tests fail overnight.**

?> Group by error message. 60 failures usually have two or three reasons: an address is down, the login changed, a certificate expired. Begin with the largest group. Was there a new browser version last night?

**7. The click is done, but nothing happens.**

?> The button was there before its JavaScript was loaded. Wait for a sign that the page is ready, such as a filled list. A real user with a slow phone has the same problem, so report it as well.

**8. The manager wants 100% automation.**

?> Explain with numbers: what's run often, is stable and important gets automated. New, rarely used or visual things are tested by hand. Suggest a goal that helps: "Regression in 30 minutes, with less than 1% flaky tests."
#pit
Adjusting the test until it's green :: Perhaps it has just found a bug.
Ignoring red tests because "they're always red" :: Then the real failure gets lost among them.
No screenshot in the report :: You guess instead of seeing.
#iq
A test passes locally and fails in CI. What do you do? :: Compare screenshot, log, window size, browser version, data and speed, and run the same container locally.
How do you deal with flaky tests? :: Repeat to reproduce, find the cause, isolate it with an owner, and measure the rate. No blind retries.
How do you shorten a long suite? :: Sign in through the API, fewer tests through the browser, parallel, no sleeps, no duplicates.
Many tests fail at once. How do you begin? :: Group by message and look for the common cause, usually environment, login or a deployment.
Can everything be automated? :: No. Stable, frequent and important things yes. Exploring, usability and one-time checks are done by people.
#take
- Product, test or environment?
- The screenshot first.
- Group before you repair.
- Sign in without the form.
#check
The sign-in form is used at the start of 300 tests. What saves the most time? || A faster form || *Set a session through the API or a cookie || Fewer assertions || Headless :: One test for the form is enough.
#cards
Tests that fail at random :: Flaky tests
60 failures: first step :: Group by error message
Rows are redrawn in a loop :: Search for row i again each time
