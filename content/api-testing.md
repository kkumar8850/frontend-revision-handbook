@@ ap-basics | What to check in an API
#why
Most teams test more through the API than through the browser, because it's faster and more stable. The first question is "what do you check, besides status 200?"
#model
The page is the **waiter**, the API is the **kitchen**. If you test the kitchen directly, you find out much sooner why the soup is cold.
#body
### A request and its answer

```
POST /api/orders HTTP/1.1
Host: shop.example.com
Authorization: Bearer eyJ…
Content-Type: application/json

{ "productId": 17, "quantity": 2 }
```

```
HTTP/1.1 201 Created
Location: /api/orders/981

{ "id": 981, "status": "new", "total": 59.80 }
```

### Eight things to check

1. **Status code**: the exactly right one
2. **Body**: values, types, required fields, and nothing too much (no password hash!)
3. **Headers**: content type, caching, location
4. **Effect**: is the order really stored? Ask with GET or in the database
5. **Invalid input**: missing, wrong type, edges, unknown fields
6. **Permission**: no token, expired, another user's data
7. **Errors**: same format, helpful, without internal details
8. **Time**: within the agreed limit

### Status codes testers must know

| Code | Meaning |
|---|---|
| 200, 201, 204 | OK, created, OK without content |
| 301, 302, 304 | Moved, found elsewhere, not changed |
| **400**, **422** | Wrong request, or understood but not valid |
| **401**, **403** | Who are you? I know you, but you may not |
| 404, 409, 429 | Not found, conflict, too many requests |
| 500, 502, 503, 504 | Server error, bad answer from behind, not available, too slow |

### Methods

| Method | For | Idempotent? |
|---|---|---|
| GET | Read | yes |
| POST | Create | **no** |
| PUT | Replace completely | yes |
| PATCH | Change in part | not necessarily |
| DELETE | Delete | yes |

**Idempotent**: sending it twice leaves the same state as once. Test it: send the same DELETE twice. The second may answer 404, but nothing else may happen.

### REST and SOAP

REST uses addresses and methods, usually with JSON. SOAP uses XML with a fixed contract (WSDL) and is still common at banks and insurers.
#pit
Only checking the status :: A 200 with `{"error": …}` or with wrong data is a bug too.
Only the happy way :: Most API bugs are in missing checks of input and rights.
Comparing the whole body as text :: Ids and dates change. Check the fields that matter, and the schema.
Tests that need a certain order :: Create what you need in the test itself.
#iq
What do you check in an API test? :: Status, body and schema, headers, the effect on the data, invalid input, permissions, error format and time.
401 vs 403? :: 401: not signed in or an invalid token. 403: signed in, but without permission.
PUT vs PATCH? :: PUT replaces the whole object. PATCH changes only the sent fields.
What does idempotent mean? :: Several equal requests leave the same state as one. GET, PUT and DELETE are, POST isn't.
Why test through the API instead of the browser? :: It's faster, more stable and available earlier, and reaches cases that the page doesn't allow. A few browser tests remain for the whole way.
How do you test an API without documentation? :: I look at the network tab of the app, ask the developers, look for an OpenAPI file, and try step by step.
#take
- The status is only the first check.
- Check the effect, not only the answer.
- 401 who, 403 may not.
- Always try another user's data.
#check
A user without admin rights calls an admin address with a valid token. Which code is right? || 200 || 401 || *403 || 500 :: Known, but not allowed.
A POST is sent twice because of a bad connection. What's the risk? || A 404 || *Two orders || A lost header || None :: POST isn't idempotent.
#cards
Created successfully :: 201
Too many requests :: 429
Same effect if sent twice :: Idempotent

@@ ap-postman | Postman: from request to collection
#why
Postman is named in most testing job descriptions. Interviewers ask about variables, scripts, chaining requests and running them in CI.
#model
A collection is a **cookbook**, and the environment is the **kitchen**: the same recipe works at home and at your friend's.
#body
### Variables

Write `{{baseUrl}}/orders/{{orderId}}`. The **environment** (local, staging) gives the values. From narrow to wide: local, data, environment, collection, global. The narrowest wins.

### Scripts after the answer

```
pm.test("status is 201", () => {
  pm.response.to.have.status(201);
});

const order = pm.response.json();

pm.test("total is correct", () => {
  pm.expect(order.total).to.eql(59.8);
  pm.expect(order.items).to.be.an("array").that.is.not.empty;
});

pm.test("no internal fields", () => {
  pm.expect(order).to.not.have.property("passwordHash");
});

pm.environment.set("orderId", order.id);   // for the next request
```

### Scripts before the request

```
pm.variables.set("email", `test-${Date.now()}@example.com`);
```

### Chaining

Sign in → store the token → create an order → store the id → read it → delete it. Set the token at the **collection**, so that all requests inherit it.

### Check the schema

```
const schema = {
  type: "object",
  required: ["id", "status", "total"],
  properties: {
    id: { type: "integer" },
    status: { enum: ["new", "paid", "shipped"] },
    total: { type: "number", minimum: 0 }
  }
};
pm.test("schema fits", () => pm.response.to.have.jsonSchema(schema));
```

### Many data sets, and CI

With a CSV file, the collection runs once for each line. In a pipeline:

```
newman run shop.postman_collection.json \
  -e staging.postman_environment.json \
  -d users.csv \
  -r cli,junit --reporter-junit-export results.xml
```

**Newman** runs collections on the command line. Postman's own CLI does the same and connects to your workspace.

### When code is better

With many tests, shared logic and reviews, tests in code (REST Assured, pytest, Playwright) are easier to maintain. Postman stays great for trying things out and for documentation.
#pit
Tokens stored in the collection :: They're shared or land in Git. Use secret variables that stay local, and CI secrets.
A test without `pm.test` :: An error in the script isn't reported as a named test. Wrap every check.
Fixed ids such as 981 :: They don't exist in the next environment. Create and store them.
Testing against production by mistake :: Look at the environment, and give it a warning name.
#iq
Which kinds of variables does Postman have? :: Global, collection, environment, data and local. The narrowest scope wins.
How do you pass data between requests? :: With `pm.environment.set` or `pm.collectionVariables.set` in the script after the first answer, and `{{name}}` in the next request.
How do you run Postman tests in CI? :: With Newman or the Postman CLI, with environment and data files, and a JUnit report for the pipeline.
Pre-request vs post-response script? :: The first runs before sending, for example for a signature or test data. The second checks the answer.
How do you test with 100 users? :: With a data file and the collection runner: one run for each line.
Postman or code? :: Postman for exploring and small collections. Code for large suites, because it can be reviewed, reused and refactored.
#take
- Environments for addresses.
- Store ids, don't type them.
- Check the schema.
- Newman for CI.
#check
Where do you put a base address that differs between local and staging? || In each request || *In the environment || In a test script || In a header :: Change the environment, and all requests follow.
#cards
Run a collection on the command line :: Newman
Store a value for the next request :: `pm.environment.set("id", …)`
One run for each line of a CSV :: Data file with the runner

@@ ap-auto | API tests in code: Java and Python
#why
"Automate this endpoint" is a typical live task. Java teams expect REST Assured, Python teams pytest.
#model
Every test has three parts, like a **short story**: the scene (given), the action (when), and the ending (then).
#body
### Java with REST Assured

```
import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

import io.restassured.http.ContentType;
import java.util.Map;
import org.testng.annotations.Test;

public class OrderApiTest {
    private static final String BASE = System.getProperty("baseUrl", "http://localhost:8080");

    @Test
    public void createsAnOrder() {
        int id =
            given()
                .baseUri(BASE)
                .auth().oauth2(System.getenv("TOKEN"))
                .contentType(ContentType.JSON)
                .body(Map.of("productId", 17, "quantity", 2))
            .when()
                .post("/api/orders")
            .then()
                .statusCode(201)
                .body("status", equalTo("new"))
                .body("items.size()", greaterThan(0))
                .time(lessThan(1000L))
                .extract().path("id");

        given().baseUri(BASE).auth().oauth2(System.getenv("TOKEN"))
            .when().get("/api/orders/{id}", id)
            .then().statusCode(200).body("id", equalTo(id));
    }
}
```

### Python with pytest

```
import pytest
import requests

BASE = "http://localhost:8080"


@pytest.fixture
def api():
    with requests.Session() as session:
        session.headers["Authorization"] = "Bearer test-token"
        yield session


@pytest.fixture
def order(api):
    response = api.post(f"{BASE}/api/orders", json={"productId": 17, "quantity": 2}, timeout=5)
    assert response.status_code == 201, response.text
    data = response.json()
    yield data
    api.delete(f"{BASE}/api/orders/{data['id']}", timeout=5)


def test_order_can_be_read(api, order):
    response = api.get(f"{BASE}/api/orders/{order['id']}", timeout=5)
    assert response.status_code == 200
    assert response.json()["status"] == "new"


@pytest.mark.parametrize("quantity, expected", [(0, 422), (1, 201), (100, 201), (101, 422), ("two", 422), (None, 422)])
def test_quantity_limits(api, quantity, expected):
    response = api.post(f"{BASE}/api/orders", json={"productId": 17, "quantity": quantity}, timeout=5)
    assert response.status_code == expected
```

The fixture creates the order, and cleans up after `yield`, even if the test fails. `parametrize` turns your edge values into six tests.

### What makes it good

- A **client class** with methods such as `create_order()`, so that tests don't repeat addresses.
- Print the request and answer when a test fails.
- Own data for each test, so that they can run in parallel.
- Addresses and tokens from outside, never in the code.
#pit
Requests without a timeout :: In Python, `requests` waits forever by default. The pipeline hangs.
Cleaning up at the end of the test :: If a check fails, that line isn't reached. Use a fixture or `@AfterMethod`.
Twenty checks in one test :: After the first failure you don't see the others. Split by purpose.
Comparing money as decimals without care :: 0.1 + 0.2 isn't 0.3. Compare in cents or with a tolerance.
#iq
How is a REST Assured test built? :: `given` sets up the request, `when` sends it, and `then` checks the answer. With `extract` I take values out.
What is a fixture in pytest? :: A function that prepares something for tests and cleans up after `yield`. It can have a scope, such as function or session.
How do you test several inputs? :: With `@pytest.mark.parametrize`, or a `@DataProvider` in TestNG.
How do you handle the token? :: I get it once for each run in a shared setup, take the credentials from the environment, and renew it if it expires.
How do you check a large answer? :: With a JSON schema for the structure, and single checks for the important values.
How do you structure an API project? :: Clients for each area, data builders, tests, configuration for each environment, and reports.
#take
- Given, when, then.
- Create and clean up in fixtures.
- Edge values as parameters.
- Always set a timeout.
#check
The check in the middle of the test fails, and the created order stays in the database. What's better? || try without finally || *Clean up in a fixture after yield || Delete it by hand || Ignore it :: It also runs after a failure.
#cards
Many inputs for one pytest test :: `@pytest.mark.parametrize`
Take a value out of a REST Assured answer :: `.extract().path("id")`
Cleaning up in pytest :: After `yield` in the fixture

@@ ap-adv | Authentication, contracts and mocks
#why
After the basics come "how do you test an API whose partner service isn't ready?" and "how do you notice that another team has broken our interface?"
#model
Two teams build a **tunnel from both sides**. The contract is the plan with the meeting point. Without it, both do good work and still miss each other.
#body
### Authentication

| Kind | What to test |
|---|---|
| **API key** | Missing, wrong, blocked key. Not in the address, because it ends up in logs |
| **Session cookie** | `HttpOnly`, `Secure`, gone after signing out |
| **Bearer token (JWT)** | Expired, changed, another user's, signed out |
| **OAuth 2** | Missing scope, expired refresh token, wrong redirect address |

A JWT has three parts and is only **signed**, not encrypted: everyone can read it. Change one letter of the content, and the server must answer 401.

### Testing access in a table

| Call | Guest | User A | User B | Admin |
|---|---|---|---|---|
| Read A's order | 401 | 200 | **403/404** | 200 |
| Delete A's order | 401 | 200 | **403/404** | 200 |
| List all users | 401 | 403 | 403 | 200 |

Build it once as a parametrised test. The column "User B" finds the worst errors.

### Mocks for missing partners

With **WireMock**, MockServer or Prism you answer instead of the partner:

```
{
  "request": { "method": "POST", "urlPath": "/payments" },
  "response": {
    "status": 503,
    "fixedDelayMilliseconds": 3000,
    "jsonBody": { "error": "temporarily unavailable" }
  }
}
```

So you can test what's hard to create in reality: slow, broken and strange answers. But a mock only knows what **you** believe about the partner.

### Contract tests

That's the gap they close. With **Pact**:

1. The **consumer** writes down what it sends and which fields it needs.
2. This contract is shared.
3. The **provider** checks in its own pipeline whether it fulfils it.

If someone renames a field, their own build turns red, and not your app a week later.

A simpler way: both check against the same **OpenAPI** file. Tools such as Schemathesis create hundreds of requests from it and look for crashes.

### What breaks a client?

Breaking: removing or renaming a field, changing a type, making an optional field required. Not breaking: a new optional field, if clients ignore unknown ones. Test that yours does.

### Asynchronous APIs

The answer is 202, and the result comes later. Ask repeatedly until the status changes, with a time limit. Test webhooks for: wrong signature, sent twice, wrong order.

### GraphQL

One address, usually status 200 even with errors. So check `errors` in the body. Also test access for each field, and very deep queries.
#pit
Mocking everything :: All tests are green, and nothing works together. Keep a few tests with the real partner.
`sleep(10)` for asynchronous results :: Too long or too short. Ask until it's there.
Only testing that user A sees A's data :: The bug is in whether B sees it.
Trusting a JWT because it's "encrypted" :: It's only encoded. No secrets in it.
#iq
How do you test an API whose partner isn't ready? :: With a mock server from the agreed contract, including errors and delays, and later a few tests with the real one.
What is contract testing? :: The consumer describes what it needs, and the provider checks it in its pipeline. Changes that break something are noticed before the release.
How do you test JWT authentication? :: Valid, missing, expired, changed, wrong signature, token of another user, and whether it still works after signing out or a password change.
How do you test asynchronous operations? :: I send the request, check the 202, and ask for the status with a time limit. For messages I wait for the event and test duplicates.
What's special about GraphQL tests? :: Errors come with status 200 in the body, permissions apply to each field, and queries can be too deep or expensive.
What is a breaking change? :: A change after which existing clients no longer work, such as a removed field or a new required one.
#take
- Test access as a table.
- Mock what's hard to create.
- Contracts find broken interfaces.
- Wait for a condition, not for time.
#check
The provider renames "total" to "amount". Where does a contract test turn red? || In production || In the consumer's app || *In the provider's pipeline || Nowhere :: Before it's released.
A GraphQL request answers 200. Is everything fine? || Yes || *Not necessarily, check errors in the body || Only for mutations || Only with a token :: GraphQL reports many errors this way.
#cards
Fake server for a missing partner :: WireMock
Consumer-driven contracts :: Pact
Accepted, result comes later :: 202

@@ ap-cases | API situations: what would you do?
#why
Here it shows whether you've worked with APIs: an answer that's right in Postman and wrong in the app, or a test that fails only at night.
#model
An API problem has **three suspects**: the request, the server and the data. Question them in this order.
#body
Name your first step, then open the answer.

**1. It works in Postman, but not in the browser.**

?> Usually CORS: browsers check it, Postman doesn't. Look in the console. Otherwise compare the two requests: "Copy as cURL" from the network tab and import it into Postman. Differences are often cookies, a missing header or an expired token.

**2. The API answers 500 with a certain input.**

?> It's a bug in any case: wrong input should give 400 or 422. Report the request, time and trace id from the headers. Find the smallest input that causes it. Often it's a null, a too long text or an emoji.

**3. Creating works, but reading directly afterwards answers 404.**

?> Perhaps a replica that's a moment behind, or a cache. Ask whether that's intended. If so, the test waits with a time limit, and the user interface must handle it too. If not, it's a bug.

**4. Tests are green on your computer and fail in the pipeline.**

?> Different address or variables, missing token, a firewall, time zone, or tests running in parallel with the same data. Print the configuration without secrets, and run the same container locally.

**5. Page 2 of the list shows an order from page 1 again.**

?> Sorting isn't unique, or new data was inserted in between. Test: create 25 entries, read all pages, and check that none is double or missing. Solution: sort by date **and** id, or use a cursor.

**6. The developer says: "The page checks that already, the API doesn't need to."**

?> Anyone can call the API directly. Show it with one cURL call: an order with a quantity of −5. The page checks for comfort, the server for safety.

**7. The answer takes 4 seconds, but only sometimes.**

?> Measure 100 times and look at percentiles instead of the average. Compare slow and fast ones: amount of data, first call after a pause, a certain server, a call to another service. Pass the trace id to the developers.

**8. You have an hour to test a new endpoint.**

?> 10 minutes to read and ask. 20 for the normal way and the effect in the data. 20 for permissions and edges. 10 for a summary: what's tested, what's not, and the risk. Automate the important ones afterwards.
#pit
"It works for me" in a bug report about APIs :: Attach the request as cURL. Then nobody has to guess.
Sending real tokens in the ticket :: Remove them before you copy the request.
Blaming the server without checking the request :: Look at what was really sent first.
#iq
It works in Postman but not in the browser. Why? :: Mostly CORS, sometimes cookies or headers. I compare both requests from the network tab.
Is a 500 after wrong input a bug? :: Yes. The server should check the input and answer with 400 or 422 and a clear message.
How do you test pagination? :: First, last and empty page, size limits, stable sorting, no duplicates or gaps, and a page beyond the end.
Why must the server check what the page already checks? :: The page can be bypassed. Checks in the browser are only for comfort.
How do you report an API bug? :: With request as cURL without secrets, answer, expected result, environment, time and trace id.
#take
- Request, server, data: in this order.
- cURL belongs in the ticket.
- A 500 is always a bug.
- Pages must have no gaps and no duplicates.
#check
Why doesn't Postman show a CORS error? || It sends cookies || *CORS is enforced by browsers only || It uses HTTP/2 || It's a proxy :: The server's answer arrives in both cases.
#cards
Best attachment for an API bug :: The request as cURL
Find one request in the logs :: Trace id
Stable sorting for pages :: Sort by date and id
