@@ sb-di | Dependency injection, beans and scopes | viz=sbproxy
#why
Every Spring interview begins with "what is dependency injection?". Good answers don't stop at the definition. They say why the constructor is the right place, what a bean scope is, and why a singleton with a field is a bug.
#model
Spring is the **stage manager** of a theatre. You write the actors and say what each of them needs. The manager creates them, hands everyone their props before the curtain rises, and clears up at the end. The actors never go shopping for props themselves.
#body
**Inversion of control** means that the framework creates your objects, not your code. **Dependency injection** is how: a class says what it needs, and gets it from outside. An object that Spring manages is a **bean**, and the container is the `ApplicationContext`.

```java parse
@Service
class OrderService {
  private final OrderRepository orders;
  private final PaymentClient payments;

  OrderService(OrderRepository orders, PaymentClient payments) {
    this.orders = orders;
    this.payments = payments;
  }
}
```

With a single constructor, you don't even need `@Autowired`.

### Why the constructor

- The fields can be `final`, and the object is never half finished.
- A test just calls `new OrderService(fakeRepo, fakeClient)`, without Spring.
- Seven parameters show you that the class does too much. Field injection hides that.

### How Spring finds beans

`@Component`, and its special forms `@Service`, `@Repository` and `@RestController`, are found by scanning the package of your main class and everything below it. For classes you didn't write, use a `@Bean` method:

```java parse
@Configuration
class ClockConfig {
  @Bean
  Clock clock() { return Clock.systemUTC(); }
}
```

**Two beans of the same type?** Mark one as `@Primary`, or choose by name with `@Qualifier("sms")`. You can also inject all of them as a `List<Notifier>` or a `Map<String, Notifier>`, which is the strategy pattern for free.

### Scopes

`singleton` is the default: one object for the whole application, used by **all requests at the same time**. So a service must not keep the data of a request in a field. Others are `prototype` (a new one each time it's injected), `request` and `session`.

### The life of a bean

Create, inject, `@PostConstruct`, in use, `@PreDestroy`. Between creating and using, Spring may replace your object with a **proxy** that adds behaviour. `@Transactional`, `@Async` and `@Cacheable` all work that way, which explains their most famous trap, in the lesson on transactions.
#pit
Field injection with @Autowired :: Can't be final, hides how many dependencies there are, and needs Spring in every test.
State in a singleton :: `private User currentUser;` in a service mixes up users under load.
Main class in the wrong package :: Scanning starts at its package. Beans next to it or above it aren't found.
Circular dependencies :: A needs B and B needs A. Spring Boot refuses to start. Move the shared part into a third class.
#iq
What is dependency injection, and what does it give you? :: A class receives the objects it needs from outside and doesn't create them itself. So it doesn't depend on a concrete implementation, I can pass a fake in a test, and the wiring is in one place.
Why is constructor injection preferred? :: The dependencies can be final, the object is complete after it's created, and I can test it without Spring. It also shows when a class has too many dependencies.
What's the difference between Component, Service and Repository? :: Technically all three register a bean. Service tells the reader that it contains business logic. Repository also translates database exceptions into Spring's own exception types.
What is the default scope of a bean, and what follows from it? :: Singleton, one instance for the application. Many threads use it at the same time, so it must not hold changeable state that belongs to a request.
What do you do when there are two beans of the same type? :: I mark one as primary, or choose with a qualifier. If the choice depends on the data, I inject a map of all of them and pick by key, which is the strategy pattern.
How do you inject a prototype bean into a singleton? :: Plain injection happens only once, so the singleton would keep the same object forever. I inject an ObjectProvider and ask it for a new instance each time I need one.
#take
- Say what you need in the constructor.
- Singletons are shared by all requests, so they hold no state.
- @Bean for classes you didn't write.
- @Primary or @Qualifier when there are two.
- Proxies add the behaviour of annotations.
#check
A service has a field private User current that is set in each request. What happens under load? || Nothing, Spring copies the bean || *Requests overwrite each other's user || An exception at start || It gets slower :: The bean is a singleton, so all threads share the field.
A bean isn't found at start-up. Its class has @Service. What do you check first? || The name of the method || *Whether its package is below the one of the main class || The Java version || The database :: Component scanning starts at the package of the application class.
#cards
Default bean scope :: singleton
Choose between two beans :: @Primary or @Qualifier
Register a class you didn't write :: @Bean method in a @Configuration class
Run code after injection :: @PostConstruct

@@ sb-boot | Auto-configuration, starters and configuration
#why
"What does Spring Boot add to Spring?" sounds simple. The follow-up is the real question: how does auto-configuration decide what to do, and how do you find out why something wasn't configured?
#model
Plain Spring is a **kitchen in boxes**. Spring Boot is the same kitchen, built by someone who looked into your shopping bags first: you bought coffee, so a coffee machine is connected. If you bring your own machine, they leave the space free.
#body
Spring Boot adds four things: **starters** (sets of dependencies that fit together), **auto-configuration**, an **embedded server**, so that the application is one runnable jar, and tools for production, such as Actuator.

`@SpringBootApplication` is three annotations in one: `@Configuration`, `@EnableAutoConfiguration` and `@ComponentScan`.

### How auto-configuration decides

Each library can bring configuration classes with **conditions**:

```java parse
@AutoConfiguration
@ConditionalOnClass(DataSource.class)
class DataSourceAutoConfiguration {
  @Bean
  @ConditionalOnMissingBean
  DataSource dataSource(DataSourceProperties p) { return p.initializeDataSourceBuilder().build(); }
}
```

Is the class on the classpath? Has the developer not made their own bean? Is a property set? If the conditions are met, the bean is created. `@ConditionalOnMissingBean` is the reason **your own bean always wins**.

To see every decision, start with `--debug`, or open `/actuator/conditions`.

### Configuration

Values come from many places, and the later ones win: `application.yml` in the jar, the profile file `application-prod.yml`, a file next to the jar, **environment variables**, and command-line arguments. `SPRING_DATASOURCE_URL` sets `spring.datasource.url`.

Put your own settings into a typed record, not into twenty `@Value` fields:

```java parse
@ConfigurationProperties("payment")
@Validated
record PaymentProperties(@NotBlank String apiUrl, @DefaultValue("2s") Duration timeout, @Min(1) int retries) {}
```

If a value is missing or wrong, the application doesn't start. That's much better than an error on the first order.

**Profiles** switch beans and files: `@Profile("dev")`, `spring.profiles.active=prod`. Use them for environments, not for features.

### Which version

| Version | Status at the end of 2026 | Notes |
|---|---|---|
| 4.1 (June 2026) | Current | Java 17 or later, Spring Framework 7 |
| 4.0 (November 2025) | Free support ends | Jackson 3, smaller modules, null safety, API versioning |
| 3.5 | Free support ended in June 2026 | Still in many companies |
| 2.7 and older | Old | `javax` packages |

From 2 to 3, the packages changed from `javax` to `jakarta`, and Java 17 became the minimum. From 3 to 4, many starters have new names, for example `spring-boot-starter-webmvc`, and JSON uses Jackson 3.
#pit
Secrets in application.yml :: They end up in Git. Use environment variables or a secret store.
Defining your own bean and losing the rest :: A DataSource or a SecurityFilterChain of your own switches off the automatic one, with all its settings. Know what you replace.
Excluding auto-configuration to silence an error :: Read the condition report first. Usually a dependency is on the classpath by mistake.
@Value everywhere :: No type checks, no validation, and the same key in five classes.
#iq
What does Spring Boot add to Spring? :: Starters with matching dependencies, automatic configuration with sensible defaults, an embedded server so I can run one jar, and features for production such as health checks and metrics. It's still Spring underneath.
How does auto-configuration work? :: Libraries list configuration classes that carry conditions. Spring Boot checks them at start: is a class on the classpath, is a property set, has the developer defined their own bean? Only if they match is the bean created, and my own bean takes precedence.
How do you find out why a bean was not created? :: I start with the debug flag, which prints the condition report with positive and negative matches. With Actuator I can also open the conditions endpoint.
In which order does Spring Boot read configuration? :: Files inside the jar first, then files outside, then environment variables, then command-line arguments, and later ones override earlier ones. Profile files override the general file.
Why would you use ConfigurationProperties and not Value? :: All settings of one topic are in one typed class, durations and sizes are converted, and validation stops the start if something is missing. Value is fine for a single setting.
What changed with Spring Boot 3 and 4? :: Version 3 moved from javax to jakarta and needs Java 17. Version 4 builds on Spring Framework 7, uses Jackson 3, splits the auto-configuration into smaller modules, and adds API versioning and retry in the framework itself.
#take
- Starters, auto-configuration, embedded server, Actuator.
- Conditions decide, and your own bean wins.
- --debug shows why.
- Environment variables override files.
- Typed, validated settings.
#check
application.yml says port 8080, and the environment variable SERVER_PORT is 9000. Which port is used? || 8080 || *9000 || Both || The application doesn't start :: Environment variables override the files.
You define your own ObjectMapper or JsonMapper bean. What does the automatic one do? || Both exist || *It backs off || It throws an error || It wins :: Its condition says: only if this bean is missing.
#cards
Three annotations in @SpringBootApplication :: @Configuration, @EnableAutoConfiguration, @ComponentScan
Why wasn't it configured? :: Start with --debug, or /actuator/conditions
Variable for spring.datasource.url :: SPRING_DATASOURCE_URL
Typed settings :: @ConfigurationProperties on a record

@@ sb-web | REST APIs: controllers, validation and errors
#why
Most practical rounds say "build a small REST API". They look at the details: the right status codes, validation, one place for errors, and that your database entities don't leave the building.
#model
A controller is a **receptionist**. They check that the form is complete, pass it on to the right department, and hand back the answer in the right envelope. They don't do the work of the department.
#body
```java parse
@RestController
@RequestMapping("/api/orders")
class OrderController {
  private final OrderService service;
  OrderController(OrderService service) { this.service = service; }

  @GetMapping("/{id}")
  OrderView one(@PathVariable long id) { return service.find(id); }

  @GetMapping
  Page<OrderView> list(@RequestParam(defaultValue = "OPEN") Status status, Pageable page) {
    return service.list(status, page);
  }

  @PostMapping
  ResponseEntity<OrderView> create(@Valid @RequestBody NewOrder body) {
    OrderView made = service.create(body);
    return ResponseEntity.created(URI.create("/api/orders/" + made.id())).body(made);
  }
}

record NewOrder(@NotBlank String customer, @NotEmpty List<@Valid Item> items) {}
record Item(@NotBlank String sku, @Min(1) int quantity) {}
```

`@RestController` is `@Controller` plus `@ResponseBody`: what you return is written as JSON, not looked up as a page.

### The way of a request

Filters (security, logging), then the `DispatcherServlet`, then interceptors, then your controller. The **DispatcherServlet** finds the method, turns the request into parameters, calls it, and turns the result into JSON with a message converter.

### One place for errors

```java parse
@RestControllerAdvice
class ApiErrors {
  @ExceptionHandler(OrderNotFound.class)
  ProblemDetail notFound(OrderNotFound e) {
    var p = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    p.setTitle("Order not found");
    return p;
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  ProblemDetail invalid(MethodArgumentNotValidException e) {
    var p = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
    p.setProperty("errors", e.getFieldErrors().stream().collect(
        Collectors.toMap(FieldError::getField, FieldError::getDefaultMessage, (a, b) -> a)));
    return p;
  }
}
```

`ProblemDetail` is the standard format for errors, RFC 9457. Clients get the same shape every time, and no stack trace.

### Status codes they expect

| Situation | Code |
|---|---|
| Created | 201 with a `Location` header |
| Deleted, nothing to return | 204 |
| Validation failed | 400 |
| Not signed in / not allowed | 401 / 403 |
| Doesn't exist | 404 |
| Conflict, for example a duplicate or an old version | 409 |

### DTOs, not entities

If you return a JPA entity, a new column appears in the API by itself, lazy relations are loaded while JSON is written, and two entities that point at each other never end. Use records for input and output.

### Calling other services

`RestClient` is the modern blocking client, and `WebClient` the reactive one. `RestTemplate` still works, but it's being phased out. Always set a connect and a read timeout. Spring 7 also supports **API versions** directly: `@GetMapping(path = "/{id}", version = "2")`.
#pit
Forgetting @Valid :: The constraints on the record are then only decoration.
Nested objects without @Valid :: The items in the list aren't checked either. Put `@Valid` inside the list type.
Business logic in the controller :: You can't reuse it, and you need a web test for every rule.
try-catch in every method :: Throw a specific exception and map it once in the advice.
#iq
What happens between an HTTP request and your controller method? :: It passes the servlet filters, where security sits, and reaches the DispatcherServlet. That finds the matching method, runs interceptors, converts and validates the parameters, and calls it. The return value is written as JSON by a message converter.
How do you handle errors in a REST API? :: With one class annotated with RestControllerAdvice. Each handler maps an exception to a status code and a ProblemDetail body. Validation errors list the fields. Unexpected errors give a 500 with an id, and the details go only into the log.
Why don't you return entities from a controller? :: Because the API would change with every change in the database, internal fields could leak, and lazy relations cause extra queries or errors during serialisation. I map to a record that contains exactly what the client needs.
What's the difference between PUT and PATCH, and which methods are idempotent? :: PUT replaces the whole resource, PATCH changes a part. GET, PUT and DELETE are idempotent, so repeating them gives the same state. POST isn't, so for payments I accept an idempotency key.
What's the difference between a filter and an interceptor? :: A filter belongs to the servlet container and sees every request, even before Spring MVC. An interceptor belongs to Spring MVC and knows which controller method will be called. I use filters for security and request ids, interceptors for things that need the handler.
How do you return pages of a large list? :: With a page size that has an upper limit, and a stable sort order. Offset paging is simple but slow on late pages, and it can skip rows when data changes. For large or endless lists, I use the last id as a cursor.
#take
- Thin controllers, records in and out.
- @Valid, also on nested types.
- One @RestControllerAdvice with ProblemDetail.
- 201 with Location, 204, 400, 404, 409.
- Timeouts on every client.
#check
POST /orders creates an order. Which answer is best? || 200 with the text "ok" || *201 with a Location header || 204 || 302 to the list :: 201 says that something was created, and Location says where.
The DTO has @NotBlank, but empty names get through. What's missing? || A setter || *@Valid on the parameter || @ResponseBody || A transaction :: Without it, Spring doesn't run the validation.
#cards
Standard error body :: ProblemDetail, RFC 9457
Front controller of Spring MVC :: DispatcherServlet
Modern blocking HTTP client :: RestClient
Validate items in a list :: List<@Valid Item>

@@ sb-data | Spring Data JPA and Hibernate
#why
The N+1 problem is the best known JPA question, and a real cause of slow services. Interviewers also ask about the persistence context, lazy loading, and how two users editing the same row don't overwrite each other.
#model
The persistence context is a **desk in an archive**. You fetch a file, it lies on your desk, and when you ask for it again you get the same one. You can write in it, and when you leave, the archivist compares it with the original and files the changes. That's why you often don't need to call save.
#body
```java parse
@Entity
@Table(name = "orders")
class Order {
  @Id @GeneratedValue(strategy = GenerationType.SEQUENCE)
  private Long id;
  @Version private long version;
  @Enumerated(EnumType.STRING) private Status status;
  @ManyToOne(fetch = FetchType.LAZY) private Customer customer;
  @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
  private List<OrderItem> items = new ArrayList<>();
}

interface OrderRepository extends JpaRepository<Order, Long> {
  List<Order> findByStatusOrderByIdDesc(Status status);

  @Query("select o from Order o join fetch o.customer where o.status = :status")
  List<Order> findWithCustomer(Status status);
}
```

Spring Data writes the implementation: from the name of the method, or from your query.

### The states of an entity

**New** (never saved), **managed** (on the desk), **detached** (the transaction is over), **removed**. Changes to a managed entity are written at the end of the transaction by themselves. That's **dirty checking**.

### N+1

```java parse
List<Order> orders = repo.findByStatusOrderByIdDesc(Status.OPEN);   // 1 query
for (Order o : orders) System.out.println(o.getCustomer().getName());   // 1 more for each order
```

100 orders make 101 queries. The fixes:

- `join fetch` in the query, or `@EntityGraph(attributePaths = "customer")`.
- A projection: a record with only the columns you need. Often the fastest.
- `hibernate.default_batch_fetch_size=50`, which loads the customers in groups. It's the easy fix for everything you missed.

To find it, count queries in a test, or log SQL in development.

### Lazy and eager

`@OneToMany` is lazy by default, `@ManyToOne` is **eager**. Set that to lazy as well, and load what you need in each query. Access to a lazy relation after the transaction throws a `LazyInitializationException`. The cure isn't EAGER, but loading it in the service, or mapping to a DTO there.

`spring.jpa.open-in-view` is on by default and hides this, because it keeps the session open until the JSON is written. Turn it off.

### Two users, one row

**Optimistic locking**: the `@Version` field is checked on each update. If someone was faster, you get an exception, and answer with 409 or try again. **Pessimistic locking** locks the row in the database, `@Lock(LockModeType.PESSIMISTIC_WRITE)`. Use it when conflicts are common, such as the last seat of a flight.

### When JPA isn't the right tool

Reports, bulk updates and complicated SQL are easier with `JdbcClient` or jOOQ. Loading 100,000 entities to change one column is a typical mistake. One `@Modifying` query does it.
#pit
ddl-auto=update in production :: It changes tables without a plan, and never removes anything. Use Flyway or Liquibase, and `validate`.
equals and hashCode over all fields of an entity :: Lombok's @Data does that, loads relations and breaks sets. Use the id, carefully.
join fetch with paging :: Hibernate loads everything and cuts the page in memory. Load the ids first, or use batch fetching.
EnumType.ORDINAL :: Stores the position. A new value in the middle changes the meaning of old rows.
#iq
What is the N plus 1 problem, and how do you fix it? :: One query loads a list, and then each element triggers another query for its relation. I fix it with a join fetch or an entity graph, or with a projection that reads only the columns I need. I find it by counting the SQL statements in a test.
What is the persistence context? :: The set of entities that are managed in the current transaction. It returns the same object for the same id, and at the end it compares them with their original state and writes the changes. So a changed managed entity doesn't need a save.
What causes a LazyInitializationException? :: Code touches a lazy relation after the session was closed, often while writing JSON. I load the relation inside the transaction, with a fetch join, or map to a DTO in the service. Making it eager only moves the problem.
What's the difference between optimistic and pessimistic locking? :: Optimistic locking uses a version column and notices at the update that someone else was faster. It suits rare conflicts. Pessimistic locking locks the row when it's read, so others wait. It suits frequent conflicts, but it costs throughput and can deadlock.
What's the difference between save, flush and commit? :: save makes an entity managed, and may not send any SQL yet. flush sends the waiting SQL to the database, still inside the transaction. commit ends the transaction and makes it permanent.
When would you not use JPA? :: For reports, bulk operations and queries that depend on database features. There I write SQL with JdbcClient or jOOQ. Both can be used in the same application, side by side with JPA.
#take
- Everything lazy, and fetch what each query needs.
- Managed entities are saved by themselves.
- join fetch, entity graph or projection against N+1.
- @Version against lost updates.
- Flyway for the schema, open-in-view off.
#check
In a transaction you load an order and call order.setStatus(PAID), without save. What happens at the commit? || Nothing || *The change is written || An exception || Only the log changes :: The entity is managed, and dirty checking finds the change.
50 orders, each with a lazy customer that you print. How many queries in the worst case? || 1 || 2 || 50 || *51 :: One for the list and one for each customer.
#cards
Fetch a relation in one query :: join fetch, or @EntityGraph
Column for optimistic locking :: @Version
Default of @ManyToOne :: EAGER, so set it to LAZY
Store an enum safely :: @Enumerated(EnumType.STRING)

@@ sb-tx | @Transactional, and why it sometimes does nothing
#why
`@Transactional` is one line, and it fails silently in at least four ways. "Why doesn't this roll back?" is a favourite question, because the answer shows whether you know how Spring works inside.
#model
Spring wraps your service in a **coat with a doorman**. Whoever comes from outside meets the doorman, who starts the transaction and ends it again. But if you walk from one room to another **inside** the house, you never pass the doorman.
#body
```java parse
@Service
class TransferService {
  @Transactional
  public void transfer(long from, long to, long amount) {
    accounts.withdraw(from, amount);
    accounts.deposit(to, amount);      // fails: the withdrawal is undone too
  }
}
```

Spring creates a **proxy** around the bean. The proxy begins a transaction, calls your method, and then commits or rolls back.

### When it does nothing

1. **A call within the same class.** `this.transfer(...)` doesn't go through the proxy. Move the method to another bean.
2. **A checked exception.** By default, Spring rolls back only for `RuntimeException` and `Error`. Use `@Transactional(rollbackFor = Exception.class)`, or unchecked exceptions.
3. **You caught the exception.** The proxy never sees it, and commits.
4. **A private or final method**, or an object you made with `new`. There's no proxy to help.
5. **Another thread.** The transaction belongs to the current one. What runs in `@Async` has its own.

### Propagation

| Value | Meaning |
|---|---|
| `REQUIRED` (default) | Join the current one, or start a new one |
| `REQUIRES_NEW` | Pause the current one and use a separate one, for example for an audit log |
| `NESTED` | A savepoint within the current one |
| `MANDATORY` | There must be one already |

`REQUIRES_NEW` needs a **second connection** while the first is waiting. With a small pool, that can block everything.

With `REQUIRED`, both methods share one transaction. If the inner one throws and the outer one catches it, the whole is already marked for rollback, and the commit fails with `UnexpectedRollbackException`.

### Isolation, in one table

| Level | Still possible |
|---|---|
| Read committed (default in PostgreSQL) | The same query twice gives different rows |
| Repeatable read (default in MySQL) | Some write conflicts |
| Serializable | Nothing, but transactions can fail and have to be repeated |

### Keep it short

Don't call another service inside a transaction. The connection and the locks are held while you wait, and a rollback can't take back an email. Save the message in an **outbox** table in the same transaction, and send it afterwards. For small cases, `@TransactionalEventListener` runs after the commit.

`readOnly = true` on queries saves dirty checking and can send them to a replica.
#pit
Calling your own @Transactional method :: No proxy, no transaction, and no warning.
catch and log inside :: The data is committed half finished.
@Transactional on the controller :: The transaction stays open while JSON is written.
HTTP calls inside :: One slow partner service empties your connection pool.
#iq
How does Transactional work internally? :: Spring creates a proxy around the bean. A call from outside goes to the proxy, which starts a transaction, calls the real method, and commits, or rolls back when an exception passes through.
Why does a call to a transactional method in the same class have no effect? :: Because the call goes directly to this and not through the proxy. I move the method to another bean, or use a TransactionTemplate where I need the transaction.
For which exceptions does Spring roll back? :: By default for unchecked exceptions and errors, not for checked ones. I can change that with rollbackFor. And if I catch the exception inside the method, there's no rollback at all.
What's the difference between REQUIRED and REQUIRES_NEW? :: REQUIRED joins an existing transaction, so both succeed or fail together. REQUIRES_NEW pauses the outer one and runs in its own, which stays committed even if the outer one rolls back. It needs a second connection.
How do you save data and send a message reliably? :: I write the message to an outbox table in the same transaction as the data. A separate job, or change data capture, sends it and marks it as sent. The receiver must accept duplicates, because it can be sent twice.
What are isolation levels? :: They define what a transaction can see of others that run at the same time. Read committed prevents dirty reads, repeatable read also keeps rows stable, and serializable behaves as if they ran one after the other. Stricter levels cost more waiting or retries.
#take
- A proxy does the work, so only calls from outside count.
- Checked exceptions don't roll back by default.
- Don't swallow the exception.
- Short transactions, no remote calls inside.
- Outbox for messages.
#check
A method saves an order and then throws an IOException. Only @Transactional is set. What happens to the order? || It's rolled back || *It's saved || The application stops || It depends on the database :: IOException is checked, so the default is to commit.
Which change makes the transaction work when save() calls this.audit() with REQUIRES_NEW? || Make audit() private || *Move audit() to another bean || Add synchronized || Call it twice :: Only then does the call go through a proxy.
#cards
Roll back for checked exceptions too :: @Transactional(rollbackFor = Exception.class)
Separate transaction :: Propagation.REQUIRES_NEW
Run code after the commit :: @TransactionalEventListener
Start a transaction in code :: TransactionTemplate

@@ sb-security | Spring Security: filters, JWT and roles
#why
Security questions come in every backend interview: what happens to a request before it reaches your controller, how a JWT is checked, and when you may switch CSRF protection off.
#model
Spring Security is an **airport**: a fixed row of checkpoints. First someone checks who you are, the passport. Then someone else checks whether you may enter this area, the boarding pass. 401 means "I don't know who you are", and 403 means "I know you, but you can't go in here".
#body
Security is a chain of **servlet filters** in front of the DispatcherServlet. You configure it as a bean:

```java parse
@Configuration
@EnableMethodSecurity
class SecurityConfig {
  @Bean
  SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http
        .authorizeHttpRequests(a -> a
            .requestMatchers("/public/**", "/actuator/health").permitAll()
            .requestMatchers("/admin/**").hasRole("ADMIN")
            .anyRequest().authenticated())
        .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .csrf(c -> c.disable())
        .build();
  }

  @Bean
  PasswordEncoder passwordEncoder() { return PasswordEncoderFactories.createDelegatingPasswordEncoder(); }
}
```

The rules are checked **from top to bottom**, and the first match counts. So `anyRequest()` comes last.

### The flow

A filter reads the credentials, the `AuthenticationManager` checks them, and the result is stored in the `SecurityContextHolder` for this request. Then the `AuthorizationFilter` compares the roles with your rules.

### JWT in a resource server

A JWT has three parts: header, payload and signature. The payload is only **encoded**, not encrypted, so nothing secret belongs in it. Your service checks the signature with the public key of the login server, plus the expiry, the issuer and the audience. You only need one line of configuration:

`spring.security.oauth2.resourceserver.jwt.issuer-uri: https://login.example.com`

Don't write your own JWT filter if an identity provider such as Keycloak, Auth0 or Cognito issues the tokens. That's what the starter is for.

**Taking a token back:** you can't, really. So give access tokens a short life, 5 to 15 minutes, and use refresh tokens that are stored on the server and can be deleted.

### CSRF

The attack uses the fact that the browser sends **cookies** by itself. If your API only accepts a token in the `Authorization` header, it isn't affected, and you may switch the protection off. If you sign in with a cookie, leave it on. Say that reason in the interview. "Because it gave a 403" is the wrong one.

### Rules on methods

```java parse
@PreAuthorize("hasRole('ADMIN') or #userId == authentication.name")
public Profile profile(String userId) { return repo.find(userId); }
```

Checking a role isn't enough. "May this user see **this** order?" is the check that is most often forgotten, and broken access control is number one on the OWASP list.

### Passwords

Use a slow hash with a salt: bcrypt or Argon2. Never SHA-256, which is fast for the attacker too, and never encryption.
#pit
hasRole("ROLE_ADMIN") :: Spring adds the prefix itself. Write hasRole("ADMIN") or hasAuthority("ROLE_ADMIN").
CORS errors on preflight requests :: Configure CORS in the security chain, or the OPTIONS request is rejected before it reaches your controller.
Tokens in localStorage :: Any script on the page can read them. Prefer an HttpOnly cookie, and keep CSRF protection on.
Secrets in a JWT :: Everyone can decode it.
#iq
What happens to a request in Spring Security? :: It goes through a chain of filters before the controller. One of them reads the credentials and authenticates the user, the result is stored in the security context, and the last one checks the authorization rules. If that fails, the controller is never called.
What's the difference between 401 and 403? :: 401 means the request isn't authenticated: there's no valid login. 403 means the user is known but isn't allowed to do this.
How does a service check a JWT? :: It checks the signature with the public key of the issuer, and then the expiry, the issuer and the audience. It doesn't have to call the login server for each request. In Spring, the resource server support does this when I configure the issuer.
How do you log a user out when you use JWTs? :: An access token is valid until it expires, so I keep it short, a few minutes. The refresh token is stored on the server and deleted at logout. If I need it immediately, I keep a list of blocked token ids, for example in Redis.
When can you disable CSRF protection? :: When the API doesn't use cookies for authentication, only a token in a header, because the browser doesn't send that by itself. With session cookies, the protection has to stay on.
How do you make sure that a user can only see their own orders? :: I check the owner in the service or directly in the query, such as find by id and customer id. I return 404 when it doesn't match. A role check isn't enough, and the id from the client can't be trusted.
#take
- Filters first, then the controller.
- First matching rule wins, anyRequest last.
- JWT: signature, expiry, issuer, audience.
- CSRF protection stays on with cookies.
- Check the owner, not only the role.
#check
anyRequest().authenticated() stands above requestMatchers("/public/**").permitAll(). What happens? || /public is open || *The configuration is rejected, or /public needs a login || All requests are open || Only admins get in :: Rules are read from the top. Spring even refuses matchers after anyRequest.
What is in the payload of a JWT? || Encrypted data || *Readable data that is signed || The password || Only a random id :: Base64 isn't encryption. The signature only protects against changes.
#cards
Not signed in / not allowed :: 401 / 403
Slow hash for passwords :: bcrypt or Argon2
Rule on a method :: @PreAuthorize
Where the current user is stored :: SecurityContextHolder

@@ sb-testing | Testing Spring Boot applications
#why
"How do you test a REST API in Spring Boot?" separates people who start the whole application for every test from those who know the slices. Slow tests are a real problem in many teams, so this is a good place to show experience.
#model
Testing everything with the full context is like **starting the whole factory to test one screw**. Slices start only the hall you need: the web hall, or the database hall. The full factory runs once, at the end.
#body
| Test | Starts | Use it for |
|---|---|---|
| Plain JUnit | Nothing | Business rules. Most of your tests |
| `@WebMvcTest` | Controllers, validation, advice | Status codes, JSON, security rules |
| `@DataJpaTest` | Repositories, a transaction | Queries and mappings |
| `@SpringBootTest` | Everything | A few complete flows |

### The web slice

```java parse
@WebMvcTest(OrderController.class)
class OrderControllerTest {
  @Autowired MockMvc mvc;
  @MockitoBean OrderService service;

  @Test
  void rejectsAnEmptyOrder() throws Exception {
    mvc.perform(post("/api/orders").contentType(APPLICATION_JSON).content("""
            {"customer": "", "items": []}
            """))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.errors.customer").exists());
  }
}
```

`@MockitoBean` replaces a bean in the context with a mock. Before Spring Boot 3.4 it was called `@MockBean`, which is gone in version 4.

### The database slice, with the real database

```java parse
@DataJpaTest
@AutoConfigureTestDatabase(replace = Replace.NONE)
@Testcontainers
class OrderRepositoryTest {
  @Container @ServiceConnection
  static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:18");

  @Autowired OrderRepository orders;

  @Test
  void findsOnlyOpenOrders() {
    orders.saveAll(List.of(order(OPEN), order(PAID)));
    assertThat(orders.findByStatusOrderByIdDesc(OPEN)).hasSize(1);
  }
}
```

`@ServiceConnection` sets the URL, the user and the password. H2 in memory is faster, but it isn't PostgreSQL: different SQL, different types, different locks.

Each `@DataJpaTest` runs in a transaction that is **rolled back**. That also means the SQL may never be sent. Call `flush()` when you test a constraint.

### Why your tests are slow

Spring **caches** the context between test classes, as long as the configuration is the same. Each different combination of `@MockitoBean`, profiles and properties needs a new context. So use a few shared base classes, and avoid `@DirtiesContext`.

### Other services

Use **WireMock** to answer like the real partner, with errors and delays too. A mock of your own client class can't show you that the timeout is missing.
#pit
@SpringBootTest for everything :: Minutes and not seconds. Start with plain JUnit.
@Transactional on a full web test :: With a real port, the server runs in another thread, so nothing is rolled back.
H2 instead of the real database :: The test is green, and the query fails in production.
Testing Spring itself :: You don't have to check that `save` saves. Test your own queries and rules.
#iq
Which kinds of tests do you write for a Spring Boot service? :: Mostly plain unit tests for the rules, without Spring. Then web slice tests for status codes and validation, repository tests against a real database in a container, and a few full tests for the most important flows.
What's the difference between WebMvcTest and SpringBootTest? :: WebMvcTest loads only the web layer, so services have to be mocked, and it starts fast. SpringBootTest loads the complete application and can open a real port. I use the second for a few flows from end to end.
Why would you use Testcontainers and not H2? :: Because the test then runs against the same database as production. H2 accepts other SQL, has other types and other locking, so it hides errors. The container costs a few seconds and is shared by all tests.
How do you test a call to another service? :: With WireMock. It answers like the real service, and I can also test a slow answer, a 500 and broken JSON. So I see that the timeout and the retry work.
Why does a Spring test suite get slow, and what do you do about it? :: Each different configuration starts a new application context. I keep the number of combinations small, use slices or no Spring at all, and avoid DirtiesContext. The report of the build shows which classes start a context.
How do you test a secured endpoint? :: With the Spring Security test support: WithMockUser for a user with roles, or the jwt request post-processor for a token. I test three cases: no login gives 401, the wrong role gives 403, and the right role works.
#take
- Most tests without Spring.
- @WebMvcTest for the web, @DataJpaTest for queries.
- Testcontainers with @ServiceConnection.
- Few different contexts keep it fast.
- WireMock for partners.
#check
You want to check that an invalid body gives a 400 with the field name. Which test? || @SpringBootTest || @DataJpaTest || *@WebMvcTest || A test of the record :: Validation and the error advice are part of the web slice.
Your unique constraint test in @DataJpaTest passes although a duplicate is saved. Why? || The constraint is wrong || *The SQL was never sent, because the transaction rolled back without a flush || Hibernate ignores constraints || The test needs @Async :: Call saveAndFlush, so the database sees the insert.
#cards
Replace a bean with a mock :: @MockitoBean
Connect a container to Spring :: @ServiceConnection
Fake HTTP service :: WireMock
User with a role in a test :: @WithMockUser(roles = "ADMIN")

@@ sb-services | Microservices: clients, resilience and messaging
#why
Java backend jobs are often microservice jobs. The questions are about what happens when another service is slow, how data stays consistent without a shared transaction, and when you'd rather not split at all.
#model
A monolith is a **family in one house**: you call across the hall. Microservices are relatives in different cities: you need phones, sometimes nobody answers, and you can't all sign the same paper at the same moment.
#body
### When another service is slow

A slow service is worse than a dead one, because your threads wait. Four tools, in this order:

1. **Timeout.** Always, on every call. Without it, nothing else helps.
2. **Retry**, only for idempotent calls, with growing waits and some randomness. Retrying blindly hits a weak service even harder.
3. **Circuit breaker.** After too many failures, stop calling for a while and fail at once. Then try a single call.
4. **Bulkhead.** Limit how many calls may run at the same time, so that one partner can't use up all threads.

```java parse
@Service
class StockClient {
  private final RestClient http;
  StockClient(RestClient.Builder builder) { this.http = builder.baseUrl("http://stock").build(); }

  @Retryable(maxRetries = 2, delay = 200, multiplier = 2, jitter = 50)
  @ConcurrencyLimit(20)
  Stock stockOf(String sku) {
    return http.get().uri("/stock/{sku}", sku).retrieve().body(Stock.class);
  }
}
```

Spring Framework 7 has `@Retryable` and `@ConcurrencyLimit` built in. Switch them on with `@EnableResilientMethods`. For circuit breakers, use **Resilience4j**.

### Messaging with Kafka

Events make services independent: the order service publishes "order placed" and doesn't know who listens.

- Messages with the same **key** go to the same partition, and keep their order there.
- In a **consumer group**, each partition is read by one consumer. More consumers than partitions bring nothing.
- Delivery is **at least once**. A message can come twice, so the consumer must be **idempotent**: store the id of each processed event, with a unique constraint.
- A message that always fails goes to a **dead letter topic** after a few tries. Otherwise it blocks the partition.

### Consistency without one transaction

- **Outbox:** save the data and the event in one local transaction, and send the event later.
- **Saga:** a chain of local transactions. If a later step fails, earlier ones are undone by a compensating action, such as a refund.

Two-phase commit is rarely used between services, because one that hangs blocks all of them.

### What else a system needs

An API gateway for login, routing and limits. Service discovery, which Kubernetes gives you through DNS. Central configuration. And **tracing**: one id that travels through all services, so you can follow a request.

### When not to split

With one small team, a well-structured monolith is faster to build and much easier to run. Spring Modulith checks the boundaries between modules. Split when teams block each other, or when one part has to scale very differently.
#pit
A shared database :: Two services with the same tables can't change separately. That's a monolith with network errors.
Retrying a payment without a key :: The customer pays twice. Send an idempotency key.
Long chains of synchronous calls :: Five services with 99.5 percent each make 97.5 percent together.
Retries on every level :: Three levels with three tries each make 27 calls.
#iq
What does a circuit breaker do? :: It counts the failures of a remote call. Above a limit it opens, and calls fail at once without waiting, so my threads stay free and the other service can recover. After a while it lets a few test calls through, and closes again if they work.
How do you handle duplicate messages from Kafka? :: I expect them, because delivery is at least once. The consumer stores the id of each event in the same transaction as its change, with a unique constraint. If the id is already there, it skips the message.
What is the saga pattern? :: A business process across several services as a chain of local transactions. If a step fails, the earlier ones are undone with compensating actions, such as cancelling a reservation. It can be driven by events or by a central coordinator.
How does Kafka keep messages in order? :: Only within one partition. I use the order id as the key, so that all events of one order go to the same partition and one consumer reads them in sequence. There's no order across partitions.
How do two microservices communicate, and how do you choose? :: With a synchronous call, such as REST or gRPC, when the caller needs the answer right now. With events, when it only wants to announce something. Events keep services independent, but the data is consistent only a little later.
When would you advise against microservices? :: For a small team or a new product whose boundaries aren't clear yet. I'd start with a modular monolith and split out a part when teams or scaling demand it. Microservices cost a lot in operations, testing and debugging.
#take
- Timeout first, then retry, circuit breaker and bulkhead.
- Consumers must accept duplicates.
- Same key, same partition, same order.
- Outbox and saga replace a shared transaction.
- A modular monolith is a good start.
#check
A topic has 4 partitions, and your consumer group has 6 consumers. What happens? || All six share the work || *Two of them are idle || Messages are read twice || Kafka adds partitions :: Each partition belongs to exactly one consumer of the group.
Which call may you retry without further thought? || POST /payments || *GET /stock/42 || POST /emails || A transfer without a key :: Reading changes nothing, so repeating it is safe.
#cards
States of a circuit breaker :: Closed, open, half-open
Delivery guarantee of a normal Kafka consumer :: At least once
Undo a step of a saga :: Compensating action
Retry in Spring Framework 7 :: @Retryable with @EnableResilientMethods

@@ sb-prod | Production: Actuator, performance and deployment
#why
Senior interviews end with "your service is slow, what do you do?". They want a method: look at the numbers first, then at one request, then at the code. It also helps to know which numbers Spring Boot gives you for free.
#model
Running a service without metrics is **driving at night without a dashboard**. You notice the empty tank when the car stops. Actuator is the dashboard, tracing is the navigation history, and logs are your notes about special events.
#body
### Actuator

Add the starter and choose what to show:

```
management:
  endpoints.web.exposure.include: health,info,prometheus
  endpoint.health.probes.enabled: true
```

- `/actuator/health/liveness`: should the process be **restarted**? Don't check the database here, or a database problem restarts all your instances.
- `/actuator/health/readiness`: should it get **traffic**?
- `/actuator/prometheus`: metrics through Micrometer: request times, errors, JVM memory, connection pool.

Never make `env`, `heapdump` or `beans` public. They contain secrets.

### "The service is slow"

1. **Since when, and for whom?** One endpoint or all? After a deployment?
2. **Look at the 95th and 99th percentile**, not at the average.
3. **Is something full?** CPU, memory and garbage collection, the connection pool (`hikaricp_connections_pending`), threads.
4. **Follow one slow request** in the tracing. It shows which call takes the time.
5. **Then the cause:** a missing index, N+1 queries, a slow partner without a timeout, a pool that is too small for the traffic.

The connection pool is worth a sentence of its own. A bigger pool rarely helps, because the database can only work on as many queries as it has cores. 10 to 20 connections for each instance is a normal size. If requests wait for a connection, look for long transactions first.

### Caching

`@Cacheable("products")` stores the result of a method. Like `@Transactional`, it works through a proxy, so calls within the class don't use it. In one instance, Caffeine is enough. With several, use Redis, and always set a time limit.

### Deploying

- Build the image in layers, with `bootBuildImage` or a layered Dockerfile, so that only your own code is uploaded again.
- `server.shutdown=graceful` is the default since Boot 3.4: running requests may finish.
- Set the heap as a share of the container: `-XX:MaxRAMPercentage=75`.
- Change the database **before** the code, in steps that fit the old and the new version: add the column, use it, remove the old one later.

### Faster starts

**Class data sharing** and the AOT cache of newer JDKs save a good part of the start-up time without changing code. A **GraalVM native image** starts in well under a second and uses less memory, but the build takes minutes, and reflection has to be declared. It pays off for functions and command-line tools, and less for a service that runs for weeks.

### Logs

Write one line for each event, as JSON, with the trace id, and without personal data. Spring Boot can do that with `logging.structured.format.console=ecs`.
#pit
Liveness checks the database :: The database is down for a minute, and Kubernetes restarts every instance.
A larger pool as the first reaction :: It moves the queue into the database and makes it slower for everyone.
@Async without your own executor :: Define a pool with a limited queue, and handle the exceptions, because nobody else will.
@Scheduled with several instances :: Every instance runs the job. Use ShedLock or a job queue.
#iq
Your service has become slow. How do you proceed? :: I look at the metrics first: since when, which endpoints, and the 95th percentile. Then I check whether something is full, such as the CPU, the connection pool or the threads. Then I follow one slow request in the traces to the call that takes the time, and only then do I read the code.
What's the difference between liveness and readiness? :: Liveness answers whether the process is broken and has to be restarted. Readiness answers whether it can take requests right now. The database belongs in readiness at most, because a restart doesn't repair a database.
How large should a database connection pool be? :: Smaller than most people think, often 10 to 20 for each instance. The database can only run as many queries at once as it has cores and disks. If requests wait for connections, I shorten the transactions first.
What does Actuator provide, and what do you have to watch out for? :: Endpoints for health, metrics, build information and more. I expose only what I need, and never the environment or the heap dump to the public, because they contain secrets. Ideally it runs on a separate port.
How do you deploy a database change without downtime? :: In steps that work with both versions of the code. I add the new column first, deploy code that writes both, copy the old data, switch the reading, and remove the old column in a later release.
When does a native image make sense? :: When the start time or memory matters a lot, such as for serverless functions, command-line tools or scaling to zero. For a normal long-running service, the JVM often reaches a higher throughput, and the build stays simple.
#take
- Percentiles, not averages.
- Liveness without the database.
- Small pools, short transactions.
- Limited caches with a time limit.
- Database changes in steps.
#check
hikaricp_connections_pending keeps rising, and the database CPU is at 20 percent. What do you look for first? || More CPU cores || *Long transactions that hold connections || A larger heap || A second database :: The connections are taken but aren't working, often because of a remote call within a transaction.
A @Scheduled job sends invoices. You scale to 3 instances. What happens? || One instance sends them || *Every invoice is sent three times || The job stops || Spring elects a leader :: Each instance has its own scheduler. You need a lock or a queue.
#cards
Metrics library behind Actuator :: Micrometer
Is it ready for traffic? :: /actuator/health/readiness
Run a scheduled job on only one instance :: ShedLock, or a job queue
Cache in a single instance :: Caffeine
