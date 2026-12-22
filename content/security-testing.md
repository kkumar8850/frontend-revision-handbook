@@ st-basics | Security testing: kinds, the OWASP Top 10 and the rules
#why
More QA roles now include security checks, and interviews start with the basics: what kinds of security testing exist, what the OWASP Top 10 is, and what a tester may and may not do. Knowing the 2025 list shows you're up to date.
#model
Security testing is **checking a building for a fire inspector**. Some checks read the plans (code scanning), some walk the corridors (scanning the running app), and some try the doors one by one (manual testing). And you only test buildings you've been asked to inspect.
#body
### Kinds of security testing

| Kind | Looks at | When | Example tools |
|---|---|---|---|
| **SAST**, static analysis | Source code | On every pull request | Semgrep, SonarQube, CodeQL |
| **SCA**, dependency scanning | Libraries and their known flaws | On every build | Dependabot, Snyk, OWASP Dependency-Check |
| **Secret scanning** | Keys and passwords in code | On every commit | gitleaks, GitHub secret scanning |
| **DAST**, dynamic testing | The running app from outside | Test environment, nightly | ZAP, Burp Suite |
| **IAST** | The running app from inside, with an agent | During functional tests | Contrast and others |
| **Penetration test** | Everything, by an expert acting like an attacker | Before big releases, yearly | Manual, many tools |

A tester usually adds DAST scans to the pipeline, writes security test cases for features, and checks findings.

### OWASP Top 10:2025

The OWASP Top 10 lists the most important risks for web applications. The 2025 edition:

| # | Risk | A tester checks, for example |
|---|---|---|
| A01 | Broken Access Control | Can user A see user B's order by changing the id? |
| A02 | Security Misconfiguration | Debug pages, default passwords, open admin panels |
| A03 | Software Supply Chain Failures | Outdated or untrusted libraries and build tools |
| A04 | Cryptographic Failures | HTTP instead of HTTPS, weak password storage |
| A05 | Injection | SQL and command injection, XSS |
| A06 | Insecure Design | Missing limits in the business flow itself |
| A07 | Authentication Failures | Weak passwords allowed, no lockout, broken sessions |
| A08 | Software or Data Integrity Failures | Unsigned updates, trusting changeable data |
| A09 | Security Logging and Alerting Failures | Attacks leave no trace, nobody is alerted |
| A10 | Mishandling of Exceptional Conditions | Errors that expose details or "fail open" |

New in 2025: **Software Supply Chain Failures** and **Mishandling of Exceptional Conditions**. SSRF was merged into Broken Access Control. Broken Access Control is still first.

For APIs there's a separate list, the **OWASP API Security Top 10** (2023), led by broken object level authorisation.

### Severity

Findings are ranked so teams fix the worst first. **CVSS** gives a score from 0 to 10 for known vulnerabilities. In practice, also ask: can it be reached from the internet, does it need a login, and what data is at risk?

### The rules

- Test only systems you have **written permission** to test, within the agreed scope and time.
- Use test environments and test accounts, not real customers' data.
- Don't run aggressive scans against production unless that's explicitly agreed.
- Report findings privately to the team, never in public channels.

Testing someone else's system without permission is illegal in most countries, including under India's IT Act.
#pit
Treating a scanner's report as the result :: Scanners find false positives and miss logic flaws. Check and explain each finding.
Only testing before release :: Security checks belong in every build, from code to running app.
Scanning production without agreement :: Active scans send thousands of odd requests and can change data.
Quoting the 2021 list as current :: The 2025 edition added supply chain and exceptional conditions.
#iq
What is the difference between SAST and DAST? :: SAST analyses source code without running it and finds problems early. DAST attacks the running application from outside and finds issues in configuration and behaviour. They complement each other.
What is the OWASP Top 10? :: A list of the most critical web application security risks, published by OWASP every few years. The 2025 edition starts with Broken Access Control, Security Misconfiguration and Software Supply Chain Failures.
What changed in the OWASP Top 10 for 2025? :: Two new categories, Software Supply Chain Failures and Mishandling of Exceptional Conditions, and SSRF was merged into Broken Access Control, which stayed first.
What is SCA? :: Software composition analysis: checking the libraries an app uses against databases of known vulnerabilities and licences.
How does a penetration test differ from a vulnerability scan? :: A scan is automated and finds known patterns. A penetration test is done by an expert who combines findings, tests business logic and tries to reach real goals like other users' data.
What must you have before security testing a system? :: Written permission with a clear scope, timeframe and contacts, and test accounts and environments.
How do you prioritise security findings? :: By severity, for example CVSS, and by real exposure: reachable from the internet, needs a login or not, what data is at risk, and how easy it is to exploit.
#take
- SAST, SCA and secrets on every build, DAST on running apps.
- Know the 2025 Top 10, starting with access control.
- Check scanner findings, don't just forward them.
- Prioritise by severity and exposure.
- Only test with written permission.
#check
Which tests the running application from outside? || SAST || SCA || *DAST || Secret scanning :: Dynamic testing sends requests to the live app.
Which is first in the OWASP Top 10:2025? || Injection || *Broken Access Control || Cryptographic Failures || Security Misconfiguration :: It stayed in first place.
#cards
Scanning libraries for known flaws :: SCA (software composition analysis)
Score for vulnerability severity :: CVSS, 0 to 10
New in OWASP 2025, A10 :: Mishandling of Exceptional Conditions

@@ st-access | Testing access control, logins and sessions
#why
Broken access control is the most common serious flaw, and testers find it with simple, careful tests, often without any tool. Interviewers ask how you'd test that one user can't reach another's data, how you'd test a login, and what you'd check in a session.
#model
Access control is a **hotel key card**. It should open your room, not room 305, not the manager's office, and not after you check out. Testing it means trying the doors your card shouldn't open.
#body
### IDOR: another user's object

Log in as user A, open your order: `GET /api/orders/1041`. Change the id to `1042`, which belongs to user B.

- Expected: `404` or `403`.
- Flaw: B's order is shown. This is called **IDOR** (insecure direct object reference), or BOLA in APIs.

Test it for **every** endpoint with an id: view, edit, delete, download invoice, export. Hiding ids with random UUIDs makes guessing harder but doesn't replace the check.

### Roles

Make a matrix and test every cell:

| Action | Guest | Customer | Support | Admin |
|---|---|---|---|---|
| View own orders | 401 | ✓ | — | ✓ |
| Refund an order | 401 | 403 | ✓ up to ₹5,000 | ✓ |
| Change user roles | 401 | 403 | 403 | ✓ |

- Call admin APIs directly with a customer's token. A hidden button isn't protection.
- Try changing your own role in a profile update: `{"name": "Asha", "role": "admin"}`. If it works, that's **mass assignment**.

### Login

- Wrong password and unknown email give the **same** message and similar timing, so attackers can't find valid accounts.
- Many wrong attempts lead to a limit, a delay or a CAPTCHA.
- The password rules allow long passwords and passphrases, and block known leaked passwords.
- MFA can't be skipped by going directly to the next page.
- Passwords never appear in URLs, logs or error messages.

### Password reset

- The reset link works once, expires (for example in 30 minutes), and is tied to one account.
- Changing the email address in the request doesn't send the link elsewhere.
- After a reset, other sessions are signed out.

### Sessions and tokens

| Check | Expected |
|---|---|
| Cookie flags | `HttpOnly`, `Secure`, `SameSite=Lax` or `Strict` |
| After logout | The old session cookie or token no longer works on the server |
| After password change | Other sessions end |
| Idle and total time limits | Sessions expire |
| New session id after login | Prevents session fixation |

### JWTs

- Change one character in the payload, for example the user id. The server must reject it.
- A token with `"alg": "none"` must be rejected.
- Expired tokens (`exp` in the past) are rejected.
- Nothing secret is stored in the payload. It's only encoded, anyone can read it.

### Business limits

Can a coupon be used twice by sending two requests at the same moment? Can the quantity be negative to lower the total? Can a step of the checkout be skipped? These are **logic flaws**, and scanners don't find them.
#pit
Checking only that the button is hidden :: Call the API directly. The server must refuse.
Testing access with one user only :: You need at least two users of the same role and one of each other role.
Accepting "Invalid password" for real emails and "User not found" for others :: Attackers can collect valid accounts.
Forgetting downloads and exports :: Invoices and CSV exports often skip the check that the page has.
#iq
What is IDOR, and how do you test for it? :: Insecure direct object reference: a user can reach another user's object by changing its id. Log in as one user and request objects that belong to another user on every endpoint with an id. The server must answer 403 or 404.
How do you test role-based access? :: Build a matrix of roles and actions, and call each action directly through the API with each role's token, including actions hidden in the UI.
What do you test on a login page from a security point of view? :: Same message and timing for unknown users and wrong passwords, rate limits or lockouts, password rules, MFA that can't be skipped, and no passwords in URLs or logs.
How do you test a password reset? :: The link is single-use, expires, belongs to one account, can't be redirected by changing the email in the request, and other sessions end after the reset.
What do you check after logout? :: That the old cookie or token no longer works on the server, not only that the page shows the login screen.
How do you test a JWT? :: Change the payload and check it's rejected, try `alg: none`, use an expired token, and check the payload contains nothing secret.
What is mass assignment? :: The server copies all fields from the request into the object, so a user can set fields like `role` or `price` that they shouldn't. Test by adding such fields to requests.
#take
- Change the id, as another user.
- Test the role matrix through the API.
- Same answer for unknown users and wrong passwords.
- Logout must end the session on the server.
- Look for logic flaws that tools miss.
#check
User A opens /api/invoices/88, which belongs to user B, and sees it. The flaw is… || XSS || *IDOR / broken access control || CSRF || SQL injection :: The server didn't check who owns the invoice.
After logout, the old token still works for API calls. What does it mean? || Nothing, the UI shows login || *The session isn't ended on the server || The token is encrypted || It's expected for JWTs always :: Logout must invalidate the session or token.
#cards
Another user's object by changing its id :: IDOR / BOLA
Cookie flag that hides it from JavaScript :: `HttpOnly`
Setting fields like role through a profile update :: Mass assignment

@@ st-injection | Testing for injection, XSS and unsafe uploads
#why
Injection and cross-site scripting are the classic web flaws, and every security round asks how you'd test for them. Testers aren't expected to write exploits, but to know where untrusted input goes, how to probe safely, and what the right fix is.
#model
Injection is **a form that becomes an instruction**. You fill in your name, and the system reads it as a command. Testing means writing names that would only cause trouble if the system confused data with instructions.
#body
### Where input comes from

Not only form fields: URL parameters, headers such as `User-Agent`, cookies, JSON bodies, file names, uploaded files, and data from other systems. Every one can reach a database, a shell, a template or the page.

### SQL injection

A simple first probe in a test environment:

- Enter a single quote `'` in a search field. An SQL error message or a 500 suggests the input reaches SQL unsafely.
- Enter `' OR '1'='1` in a filter. More results than expected is a strong sign.

The fix is always **parameterised queries**, never string building:

```
cursor.execute("SELECT * FROM users WHERE email = %s", (email,))      # safe
cursor.execute(f"SELECT * FROM users WHERE email = '{email}'")         # unsafe
```

Escaping by hand and blocking words like `DROP` aren't real fixes.

### Command injection

If a feature passes input to a system command, such as "ping this host" or "convert this file", the input must never reach a shell. A name like `report.pdf; ls` shouldn't do anything extra. The fix: no shell, a list of arguments, and an allow-list of values.

### Cross-site scripting (XSS)

| Kind | The script comes from |
|---|---|
| Stored | Saved data, such as a comment or profile name |
| Reflected | The URL or request, shown back in the response |
| DOM-based | Front-end code that writes input into the page |

A safe probe: enter `<b>test</b>` or `"><i>x</i>` in a field and look at where it appears. If the text shows **bold or italic**, the page renders your input as HTML, and a script could run too. Check every place the value appears: the page, emails, admin panels, PDF exports.

Fixes: encoding output for the place it's shown, frameworks that escape by default (React, Angular, Django templates), avoiding raw HTML APIs such as `innerHTML` and `dangerouslySetInnerHTML`, and a **Content Security Policy** as a second layer.

### File uploads

- A file named `invoice.pdf.php` or with a changed type is rejected or renamed.
- Size limits work, including for many files at once.
- An SVG or HTML file can contain scripts. It must not be served from the main domain as a page.
- Uploaded files are stored outside the web root, with new names, and served with `Content-Disposition: attachment` where possible.
- Image libraries and archives (zip files) can be attacked too: test very large and broken files.

### Other inputs worth trying

- Very long values, empty values, Unicode and emoji
- Negative and huge numbers
- Types the API doesn't expect: a list instead of a string, `null`, nested objects
- URLs pointing to internal addresses like `http://localhost` or `169.254.169.254` in "fetch this URL" features, which is the SSRF case
#pit
Reporting "no injection" after trying one field :: Every input path needs checking, including headers and JSON.
Recommending input blocklists :: Attackers find another spelling. Recommend parameterised queries and output encoding.
Checking XSS only where the value was entered :: Stored values often appear unescaped in admin panels or emails.
Running destructive payloads :: Probes like a single quote are enough to show the flaw. Never try to delete data.
#iq
How do you test for SQL injection? :: In a test environment, send characters like a single quote or always-true conditions to each input, including parameters, headers and JSON, and watch for SQL errors or changed results. Automated scanners help with coverage.
What is the right fix for SQL injection? :: Parameterised queries or an ORM that uses them, so input is always data. Least-privilege database accounts reduce the damage. Blocklists aren't a fix.
What are the types of XSS? :: Stored, where the script is saved and shown to others; reflected, where it comes from the request; and DOM-based, where front-end code writes input into the page.
How do you check for XSS safely? :: Enter harmless HTML such as `<b>test</b>` and check every place the value appears. If it's rendered as HTML, scripts could run too.
How is XSS prevented? :: Encoding output for its context, frameworks that escape by default, avoiding raw HTML APIs, sanitising rich text with a tested library, and a Content Security Policy.
What do you test in a file upload? :: Type and extension checks, size limits, double extensions, SVG and HTML files, storage outside the web root, new file names, and safe download headers.
What is SSRF? :: Server-side request forgery: a feature that fetches a URL is tricked into calling internal addresses, such as cloud metadata services. Test with internal and local addresses.
#take
- Every input path, not only form fields.
- Probe safely, never destructively.
- Parameterised queries fix SQL injection.
- Check every place a stored value appears.
- Uploads: type, size, name, storage, headers.
#check
Typing <b>hi</b> into a comment shows "hi" in bold to other users. This suggests… || SQL injection || *Stored XSS || CSRF || IDOR :: The page renders saved input as HTML.
The best fix for SQL injection is… || Blocking the word DROP || Escaping quotes by hand || *Parameterised queries || A longer password :: Input then never becomes part of the SQL.
#cards
Script saved and shown to other users :: Stored XSS
A server tricked into calling internal URLs :: SSRF
Second layer against XSS :: Content Security Policy

@@ st-tools | Tools: ZAP, Burp Suite and the browser
#why
"Which security tools have you used?" is asked in every round. You should be able to explain what a proxy does, how ZAP and Burp differ, how to put a scan into a pipeline, and how to read a finding instead of forwarding it.
#model
A testing proxy is **a post office counter between the browser and the server**. Every letter passes the counter. You can read it, change the address or the contents, and send it again as often as you like.
#body
### How a proxy works

The browser sends its traffic through the tool, which shows every request and response. You can stop a request, change it and send it on. For HTTPS, the tool's certificate is installed in a test browser so it can read the traffic.

### ZAP

ZAP (formerly OWASP ZAP) is free and open source.

| Feature | Does |
|---|---|
| Spider / AJAX spider | Finds pages and links |
| Passive scan | Reads traffic and reports issues without sending anything extra |
| Active scan | Sends attack requests to find injection and more |
| Baseline scan | A quick passive scan, suited to CI |
| API scan | Scans from an OpenAPI or GraphQL definition |

In a pipeline:

```
docker run -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py \
  -t https://staging.example.com -r zap-report.html -c zap-rules.conf
```

The rules file marks findings as fail, warn or ignore, so the build fails only on the problems you care about.

### Burp Suite

| Part | Used for |
|---|---|
| Proxy | Seeing and stopping traffic |
| Repeater | Changing one request and sending it again and again |
| Intruder | Sending many variations, such as a list of ids |
| Scanner | Automatic scanning (Professional edition) |
| Decoder, Comparer | Decoding values and comparing responses |

The Community edition is free, without the scanner and with a slow Intruder. Professional is paid and used by most penetration testers.

**Repeater** is the tester's favourite: log in as user A, send `GET /api/orders/1041` to Repeater, change the id and the token, and compare the answers. That's the IDOR test from the access control lesson, in a minute.

### The browser's developer tools

Often enough for first checks:

- **Network**: requests, status codes, headers, cookies and their flags
- **Application**: what's stored in cookies, localStorage and sessionStorage
- **Console**: errors that reveal internal details
- Editing a request with "Copy as cURL" and sending it from a terminal

### Other tools

| Need | Tool |
|---|---|
| Find open ports and services (with permission) | nmap |
| Check TLS settings | testssl.sh, SSL Labs |
| Scan containers and images | Trivy, Grype |
| Scan dependencies | Dependabot, Snyk, OWASP Dependency-Check |
| Find secrets in code | gitleaks |

### Reading a finding

For each finding, answer before you report it:

1. Can I reproduce it by hand?
2. Is it real, or a false positive? A "missing header" on an image may not matter.
3. What can an attacker actually do, and who is affected?
4. What's the fix, and how will we check it?

A clear report has the steps, the request and response, the impact and a suggested fix.
#pit
Active scans against production :: They send attack requests and can change or delete data.
Forwarding the scanner report as it is :: Hundreds of findings, many false, and the team stops reading.
Proxying your everyday browser :: Use a separate browser profile for testing, so personal sessions aren't recorded.
Failing CI on every low finding :: Teams turn the scan off. Start with high findings and tighten over time.
#iq
What does a proxy tool like Burp or ZAP do? :: It sits between the browser and the server, shows every request and response, and lets you stop, change and resend them.
How do ZAP and Burp Suite differ? :: ZAP is free and open source, with good automation and CI support. Burp Suite has a free Community edition and a paid Professional edition with a strong scanner and tools like Repeater and Intruder, used by most penetration testers.
Passive vs active scan? :: A passive scan only reads normal traffic and reports issues. An active scan sends its own attack requests, so it finds more but must only run against test systems.
How do you add security scanning to a CI pipeline? :: Run SAST, dependency and secret scans on each build, and a DAST baseline scan, such as ZAP's, against a test environment, with a rules file deciding which findings fail the build.
What is Burp Repeater used for? :: Sending one request again with changes, such as another id or token, to test access control and input handling by hand.
How do you deal with false positives? :: Reproduce each finding by hand, mark confirmed false positives in the tool's rules with a reason, and report only real, explained issues.
What makes a good security bug report? :: Steps to reproduce, the request and response, the impact and who's affected, the severity, and a suggested fix.
#take
- A proxy shows and changes every request.
- ZAP for free automation, Burp for hands-on testing.
- Passive is safe, active only on test systems.
- Baseline scans in CI with a rules file.
- Reproduce, explain and prioritise every finding.
#check
Which scan only reads normal traffic and sends nothing extra? || Active scan || *Passive scan || Intruder || Fuzzing :: It's safe to run alongside functional tests.
Which Burp tool resends one changed request again and again? || Proxy || *Repeater || Decoder || Spider :: It's ideal for testing ids and tokens by hand.
#cards
Free, open-source DAST tool :: ZAP
Quick ZAP scan for CI :: Baseline scan
Scan container images for known flaws :: Trivy

@@ st-config | Configuration, crypto, headers and error handling
#why
Security Misconfiguration is second in the 2025 list, and it's the area a tester can check quickly with a browser and a checklist. Interviewers ask about HTTPS, headers, cookies, CORS, error messages and logging.
#model
Configuration is **the locks and lights of a shop**, not its goods. The best products don't help if the back door is open, the alarm is off, and the safe code is written on the wall.
#body
### HTTPS and TLS

- Every page uses HTTPS, and HTTP redirects to it.
- `Strict-Transport-Security` (HSTS) is set, so browsers don't try HTTP again.
- Old protocols such as TLS 1.0 and 1.1 are off, and the certificate is valid.
- Check with SSL Labs or `testssl.sh`.

### Security headers

| Header | Purpose |
|---|---|
| `Content-Security-Policy` | Limits where scripts and other resources may come from |
| `Strict-Transport-Security` | HTTPS only |
| `X-Content-Type-Options: nosniff` | No guessing of file types |
| `X-Frame-Options` or CSP `frame-ancestors` | Stops other sites framing the page (clickjacking) |
| `Referrer-Policy` | Limits what URL is sent to other sites |
| `Permissions-Policy` | Turns off camera, microphone and so on when not needed |

### Cookies

Session cookies need `HttpOnly`, `Secure` and `SameSite`. Check also that no sensitive data sits in cookies, localStorage or URLs.

### CORS

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Credentials: true
```

Browsers refuse that exact pair, but servers that **copy any `Origin` back** with credentials allowed are a real flaw: any website could read the user's data. Test by sending a request with `Origin: https://evil.example` and checking the answer.

### Default and debug settings

- No default passwords on admin panels, databases or dashboards.
- Debug mode and stack traces are off in production.
- Admin pages, `/actuator`, `/.env`, `/.git/` and backup files aren't reachable.
- Directory listing is off.
- Unused features, ports and sample apps are removed.

### Errors: A10 in 2025

**Mishandling of Exceptional Conditions** covers what happens when something goes wrong:

- Error pages show a friendly message and a reference id, not stack traces, SQL or file paths.
- A failing check **fails closed**: if the permission service is down, access is denied, not granted.
- A half-finished operation doesn't leave inconsistent data, such as an order marked paid without a payment.
- Timeouts and very large inputs don't crash the service.

### Cryptography

- Passwords are stored with a slow hash: Argon2, bcrypt or scrypt. Never plain, never MD5 or SHA-256 alone.
- Sensitive data is encrypted at rest and in transit.
- Keys aren't in the code or the repository.

### Logging and alerting: A09

- Logins, failed logins, permission changes and admin actions are logged with time, user and source.
- Logs don't contain passwords, tokens or full card numbers.
- Someone is alerted when there are many failed logins or unusual activity.

Ask the team: "If someone tried 1,000 passwords on one account tonight, who would know tomorrow?"
#pit
Testing headers only on the home page :: APIs, file downloads and error pages need them too.
CORS that reflects any origin with credentials :: Any website can read signed-in users' data.
Stack traces in production :: They show paths, libraries and versions that help attackers.
Checks that fail open :: An outage of one service shouldn't give everyone access.
#iq
What do you check for HTTPS? :: All pages use HTTPS and HTTP redirects, HSTS is set, old TLS versions are off, and the certificate is valid. SSL Labs or testssl.sh help.
Which security headers do you check? :: Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options, frame protection through CSP `frame-ancestors` or X-Frame-Options, Referrer-Policy and Permissions-Policy.
How do you test CORS? :: Send requests with a foreign `Origin` header and check that the server doesn't reflect it with credentials allowed, and that only the expected origins are accepted.
What is "fail closed"? :: When a check can't be done, for example because a service is down, the system denies access instead of allowing it.
What does Mishandling of Exceptional Conditions mean? :: The 2025 OWASP category for poor error handling: leaked details in error messages, checks that fail open, inconsistent state after failures, and crashes on unexpected input.
How should passwords be stored? :: With a slow, salted hash designed for passwords, such as Argon2, bcrypt or scrypt. Never plain text or fast hashes like MD5 or SHA-256 alone.
What should be logged for security? :: Logins and failures, permission and account changes, admin actions and access to sensitive data, with time, user and source, but no secrets, and with alerts on suspicious patterns.
#take
- HTTPS everywhere, with HSTS.
- Check headers on APIs and error pages too.
- CORS must not reflect any origin with credentials.
- No stack traces, and fail closed.
- Log security events, alert on them, keep secrets out.
#check
The permission service is down, and the app lets everyone in. This is… || Fail closed || *Fail open || Rate limiting || CORS :: Failures should deny access.
Which is the right way to store passwords? || SHA-256 || MD5 with a salt || *Argon2 or bcrypt || AES encryption :: Slow password hashes resist guessing.
#cards
Header that forces HTTPS :: `Strict-Transport-Security`
Header that limits script sources :: `Content-Security-Policy`
Password hashing algorithms :: Argon2, bcrypt, scrypt

@@ st-api | API security testing and real situations
#why
Most apps are now APIs behind a mobile app or a single-page site, and many security bugs hide there. Interviewers ask about the OWASP API Security Top 10 and then give you situations: what do you test first, and what do you do when you find something serious?
#model
An API is **the staff entrance at the back of the shop**. The front door has a guard and cameras. The staff entrance often has neither, because "only our app uses it". Attackers know that.
#body
### OWASP API Security Top 10 (2023)

| # | Risk | Test |
|---|---|---|
| API1 | Broken Object Level Authorization | Another user's id in every endpoint |
| API2 | Broken Authentication | Tokens, expiry, login limits |
| API3 | Broken Object Property Level Authorization | Extra fields in requests, extra data in responses |
| API4 | Unrestricted Resource Consumption | Huge page sizes, no rate limits, big uploads |
| API5 | Broken Function Level Authorization | Admin endpoints with a user token |
| API6 | Unrestricted Access to Sensitive Business Flows | Bots buying all stock, mass coupon use |
| API7 | Server Side Request Forgery | URL parameters that the server fetches |
| API8 | Security Misconfiguration | CORS, verbose errors, missing TLS |
| API9 | Improper Inventory Management | Old `/v1/` endpoints still open, test APIs in production |
| API10 | Unsafe Consumption of APIs | Trusting data from partner APIs without checks |

### A checklist for one endpoint

- Without a token: `401`. With another user's token: `403` or `404`.
- With a lower role: `403`.
- Extra fields in the body (`"role"`, `"price"`, `"isVerified"`) are ignored.
- The response doesn't include more than needed: no password hashes, internal ids or other users' emails.
- `?limit=100000` is capped.
- Repeated calls are rate-limited, with `429`.
- Invalid types and huge bodies give `400` or `413`, not `500`.
- Old versions such as `/v1/` are closed or have the same checks.

### Situations

**You find that any user can see any invoice by changing the id. It's the day before release.**
Report it privately to the lead and developers at once, with steps and impact. Recommend not releasing that endpoint until it's fixed. Check whether the same flaw exists elsewhere, and ask whether logs show it was already used.

**A developer says "the app never sends that field, so it's fine".**
Show that any user can send it with a proxy or curl. Security can't depend on the client behaving.

**The scanner reports 300 findings.**
Group them, remove duplicates and false positives, sort by severity and exposure, and bring the top ten to the team with clear fixes. Agree on a rule: new high findings fail the build, old ones get a plan.

**You're asked to test a new "upload profile picture by URL" feature.**
Check SSRF with internal addresses, file types and sizes, timeouts, and what happens with redirects to internal addresses.

**Someone asks you to test a competitor's site "to see how it works".**
Decline. Testing without permission is illegal and outside your role.

### Security in the test plan

For each feature, add a few security cases next to the functional ones: who may do this, what input is accepted, what's logged, and what happens on errors. That catches more issues than one big test at the end.
#pit
Testing APIs only through the app's UI :: The app never sends the attacks. Call the API directly.
Ignoring old API versions :: `/v1/` often lacks checks that `/v2/` has.
Reporting a serious flaw in a public channel :: Report privately and quickly to the people who can fix it.
Leaving security to a yearly penetration test :: Add security cases to every feature.
#iq
What is the OWASP API Security Top 10? :: A list of the main API risks, from 2023, led by broken object level authorisation, broken authentication and broken object property level authorisation.
How do you test an API endpoint for security? :: Call it without a token, with another user's and a lower role's token, with extra fields, huge sizes and invalid types, check rate limits and old versions, and check the response doesn't expose extra data.
What is broken object property level authorisation? :: The API lets users read or change object fields they shouldn't, such as setting their own role or seeing another user's email in a response.
You find a serious security flaw the day before release. What do you do? :: Report it privately to the lead and developers immediately with steps and impact, recommend holding that part of the release, check for the same flaw elsewhere, and ask whether it was already exploited.
How do you handle a large scanner report? :: Remove duplicates and false positives, sort by severity and exposure, bring the most important to the team with fixes, and set a rule that new high findings fail the build.
How do you include security in normal feature testing? :: Add security cases to each feature: who may do it, which inputs are allowed, what's logged and what happens on errors.
#take
- Test APIs directly, not through the UI.
- Every endpoint: no token, other user, lower role.
- Extra fields in, extra data out.
- Old versions and rate limits.
- Report serious findings privately, fast.
#check
A user adds "isAdmin": true to a profile update and becomes admin. Which API risk? || API4 Resource Consumption || *API3 Broken Object Property Level Authorization || API9 Inventory || API7 SSRF :: The API accepted a field the user shouldn't set.
/v2/orders checks the owner, /v1/orders doesn't and is still online. Which risk? || API1 only || *API9 Improper Inventory Management || API8 only || API6 :: Forgotten old versions are an inventory problem.
#cards
Status code for too many requests :: `429`
API risk number one (2023) :: Broken Object Level Authorization
Old endpoints still online :: Improper Inventory Management
