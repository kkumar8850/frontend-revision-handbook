@@ ns-modules | Modules, controllers and providers
#why
"What are the building blocks of NestJS?" is the first question in almost every Nest interview. The follow-up is always about `exports`.
#model
A Nest app is an **office building**. Each module is a department with its own staff (providers) and a front desk (controller). Other departments can only use the people you **export**.
#body
```
import { Body, Controller, Get, Injectable, Module, NotFoundException, Param, ParseIntPipe, Post } from '@nestjs/common';

type Order = { id: number; total: number };

@Injectable()
export class OrdersService {
  private orders: Order[] = [{ id: 1, total: 250 }];

  find(id: number) {
    const order = this.orders.find(o => o.id === id);
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }
  create(total: number) {
    const order = { id: this.orders.length + 1, total };
    this.orders.push(order);
    return order;
  }
}

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get(':id')
  find(@Param('id', ParseIntPipe) id: number) {
    return this.orders.find(id);
  }
  @Post()
  create(@Body('total') total: number) {
    return this.orders.create(total);
  }
}

@Module({
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
```

| Part | Job |
|---|---|
| **Controller** | Reads the request and calls a service |
| **Provider** | Anything Nest can inject: services, repositories, helpers |
| **Module** | Groups them and decides what others may use |

- The return value becomes JSON. GET answers 200 and POST 201.
- Nest creates the objects. You only ask for them in the constructor.
- To use `OrdersService` in another module, that module **imports** `OrdersModule`, and `OrdersModule` **exports** the service.

### What's below

Nest runs on Express by default, or on Fastify. It adds structure and dependency injection on top, and you can still reach the original request when you need it.

### Version 12

NestJS 12 ships its packages as ES modules. New projects choose between CommonJS and ESM, and ESM projects get Vitest by default. Existing CommonJS apps keep working.
#pit
"Nest can't resolve dependencies of X" :: A provider isn't in this module, or the other module doesn't export it, or you didn't import that module.
Adding the same service to `providers` in two modules :: You get two instances with separate state. Export it from one module.
Making everything `@Global()` :: It hides who depends on what. Keep it for configuration and logging.
Business rules in controllers :: The same as everywhere: they can't be reused or tested without HTTP.
#iq
What is a module in NestJS? :: A class with `@Module` that groups controllers and providers. It imports other modules and exports the providers they may use. The app starts from one root module.
Controller vs provider? :: A controller handles requests and returns answers. A provider does the work and is injected where it's needed.
Why can't my module use a service from another one? :: Providers are private to their module. The owner must export the service, and the user must import the owner's module.
Is a NestJS service a singleton? :: By default yes, one instance for the whole app. You can change the scope to one per request.
NestJS vs Express? :: Express gives you routing and middleware, and you design the rest. NestJS gives a full structure with modules, dependency injection, validation and testing tools, and uses Express or Fastify below.
#take
- Modules group, controllers answer, providers work.
- Providers are private until exported.
- One instance per app by default.
- Nest sits on top of Express or Fastify.
#check
UsersModule needs MailService from MailModule. What's required? || Add MailService to the providers of both || *MailModule exports it and UsersModule imports MailModule || Only an import statement in TypeScript || Make UsersModule global :: Otherwise Nest can't find it, or creates a second one.
Which status does a successful @Post() return by default? || 200 || 204 || *201 || 202 :: Change it with @HttpCode.
#cards
Make a service usable in other modules :: `exports` in its module
Turn a path parameter into a number :: `ParseIntPipe`
Default HTTP layer of NestJS :: Express

@@ ns-di | Dependency injection, scopes and custom providers
#why
Dependency injection is the heart of Nest, and interviewers probe it from three sides: **how** Nest knows what to inject (decorator metadata, and why interfaces and `import type` break it), **how many** instances exist (scopes, and why request scope quietly slows the app), and what to do when two services need each other. Seniors also explain the module boundary: a provider that isn't exported doesn't exist for other modules.
#model
At startup Nest builds a graph of providers. Each provider is registered under a token, usually the class itself. For every class, Nest reads the constructor parameter types from the metadata TypeScript writes when the class has a decorator, and looks each one up, first in the same module and then in what imported modules export. It creates the dependencies first, then the class, and by default keeps one instance for the whole app. Two consequences interviewers like: interfaces and `import type` don't exist at runtime, so they need `@Inject(TOKEN)`; and request scope bubbles up to every class that injects it, so I use `AsyncLocalStorage` for per-request data instead.

**If they ask for an analogy:** a storekeeper with a labelled shelf. You ask for a label and get what's behind it, and that can be a fake in tests without you knowing.

#body
### What the metadata really contains

```
export interface Clock { now(): Date }

@Injectable() class Mailer {}
@Injectable() class Users { constructor(private mail: Mailer, private clock: Clock) {} }

Reflect.getMetadata('design:paramtypes', Users)   // [Mailer, Object]
```

The class `Mailer` survives compilation, so it's a usable token. The interface `Clock` doesn't exist at runtime and is written down as `Object`, which tells Nest nothing. Booting that module failed with:

> Nest can't resolve dependencies of the Users (Mailer, ?). Please make sure that the argument at index [1] is available in the current module.

The `?` marks the parameter Nest couldn't identify. The same thing happens with `import type { Mailer }`: the import is erased, the metadata says `Object`, and I got `Nest can't resolve dependencies of the Bad (?)`.

### Tokens for things that aren't classes

```
import { Inject, Injectable, Module } from '@nestjs/common';

export const CLOCK = Symbol('CLOCK');

@Injectable()
export class InvoiceService {
  constructor(@Inject(CLOCK) private readonly clock: Clock) {}
  number() { return 'INV-' + this.clock.now().getUTCFullYear(); }
}

@Module({
  providers: [InvoiceService, { provide: CLOCK, useValue: { now: () => new Date() } }],
  exports: [InvoiceService],
})
export class InvoiceModule {}
```

| Provider | Use it for | Example |
|---|---|---|
| `useClass` | Choosing an implementation | `{ provide: PaymentGateway, useClass: isProd ? Razorpay : FakePay }` |
| `useValue` | Constants, config objects, test doubles | `{ provide: CLOCK, useValue: fixedClock }` |
| `useFactory` | Objects that need setup, also async, with `inject` | A database pool that must connect first |
| `useExisting` | A second token for the same instance | An old token kept for compatibility |

```
{ provide: 'DB', inject: [ConfigService], useFactory: async (config: ConfigService) => connect(config.getOrThrow('DATABASE_URL')) }
```

Nest waits for an async factory to resolve before it creates anything that depends on `'DB'`, so the app never starts half connected.

### Modules are boundaries

`MailModule` declared `Mailer` but didn't export it, and `SignupModule` imported `MailModule` and injected `Mailer`. Startup failed with `Please make sure that the argument Mailer at index [0] is available in the SignupModule module`. Importing a module gives you only what it **exports**. That's deliberate: it keeps a module's internals private.

### Scopes, measured

| Scope | Instances |
|---|---|
| `DEFAULT` | One for the whole app (a singleton) |
| `Scope.REQUEST` | A new one for every request |
| `Scope.TRANSIENT` | A new one for every class that injects it |

Request scope **bubbles up**: anything that injects a request-scoped provider becomes request-scoped too. I gave one service `Scope.REQUEST`, injected it into a controller, and loaded an empty `/ping` route with 50 connections (Nest 12.7, Node 22):

| | Requests per second | p99 | Instances created |
|---|---|---|---|
| Default scope | 8,028 | 11 ms | 1 service, 1 controller |
| Service in request scope | 5,988 | 14 ms | **48,816** services and 48,816 controllers |

On an empty route that's 25% fewer requests per second. In a real route the database dominates, and the Nest docs expect the extra latency to stay around 5% in a well-built app, but every request now allocates the whole chain and the garbage collector pays for it.

### Request data without request scope

The usual reason for request scope is "the service needs the current user". The wrong fix is a field on a singleton. I stored the user in `this.currentUser`, waited, then read it back, with two requests at once:

| | Request for asha (waits 50 ms) | Request for ravi (waits 10 ms) |
|---|---|---|
| Field on a singleton service | **got ravi** | got ravi |
| `AsyncLocalStorage` | got asha | got ravi |

`AsyncLocalStorage` keeps a value per async call chain, so each request sees its own user while every provider stays a singleton. The `nestjs-cls` package wraps it for Nest.

### Circular dependencies

A needing B and B needing A failed at startup with `A circular dependency has been detected inside "A". Please, make sure that each side of a bidirectional relationships are decorated with "forwardRef()"`. `forwardRef(() => B)` on both sides lets it start, but the cycle usually means a missing third service: move the shared logic out, or let one side publish an event the other listens to.
#pit
Injecting an interface by its type :: It's `Object` at runtime. Use a symbol token with `@Inject(TOKEN)`, or an abstract class as the token.
`import type` for a class you inject :: The import is erased, the metadata says `Object`, and Nest can't resolve it.
Using a provider from another module that doesn't export it :: Startup fails. Add it to `exports` of its module, and import that module.
Storing the current user in a service field :: Singletons are shared; I saw one request read another user's value. Use `AsyncLocalStorage`.
Request scope for convenience :: It spreads to every class above it and creates the chain on every request.
`forwardRef` everywhere :: It hides a design problem. Extract a third service or use events.
#iq
What is dependency injection? :: A class declares what it needs in its constructor, and a container creates those objects and passes them in. The class doesn't know how to build its helpers or which implementation it gets, so you can swap a real payment gateway for a fake in tests or per environment. In Nest the container also controls lifetimes: by default one instance per app, created in dependency order at startup.
How does Nest know what to inject? :: With `emitDecoratorMetadata`, TypeScript records the constructor parameter types of decorated classes as `design:paramtypes`. Nest reads that array and uses each class as a token, looking it up in the module and in exports of imported modules. Interfaces, type-only imports and primitives become `Object`, so they need an explicit token: `@Inject(CLOCK)` with a symbol or string. That's why the error message shows `?` for the parameter it couldn't identify.
What are provider scopes? :: Default scope means one instance for the whole app. `Scope.REQUEST` creates a new instance per request, and it bubbles up: every class that injects it becomes request-scoped too. `Scope.TRANSIENT` gives each consumer its own instance. In my test, request scope on one service cut an empty route from 8,028 to 5,988 requests per second and created about 49,000 controllers, so I use `AsyncLocalStorage` for per-request data instead.
How do you solve a circular dependency? :: First I ask why two services need each other: usually some shared logic belongs in a third provider both can use, or one side only needs to notify the other, which an event emitter solves. If the cycle is real and temporary, `forwardRef(() => OtherService)` on both sides lets Nest create them; for module cycles it goes in `imports`. Nest's error names the class where it found the cycle.
`useFactory` vs `useClass`? :: With `useClass` Nest instantiates the class and injects its constructor dependencies. With `useFactory` you write a function, list its dependencies in `inject`, and return whatever object you want; it can be `async`, so Nest waits for a connection or reads config before anything that depends on it is created. I use `useClass` to swap implementations and `useFactory` for clients that need setup, such as a database pool.
#take
- The class is the token; interfaces and type-only imports need `@Inject(TOKEN)`.
- Only exported providers cross a module boundary.
- One instance per app unless you change the scope.
- Request scope bubbles up and costs throughput; use `AsyncLocalStorage` for request data.
- A circular dependency usually means a missing third service.
#check
A service has Scope.REQUEST. What happens to the controller that injects it? || Nothing || It fails to start || *It's also created for each request || It becomes transient :: Request scope bubbles up the injection chain.
Why can't Nest inject by an interface type? || Interfaces are private || *They don't exist at runtime, so the metadata says Object || They need exports || Decorators block them :: Use a symbol or string token with @Inject.
#cards
Inject by a custom token :: `@Inject(TOKEN)`
Per-request data without request scope :: `AsyncLocalStorage` (or `nestjs-cls`)
Provider that needs async setup :: `useFactory` with `inject`
#play Build a tiny container
// What Nest's container does, without decorators.
class Container {
  providers = new Map();
  instances = new Map();
  path = [];
  add(token, { useClass, useValue, useFactory, inject = [] }) {
    this.providers.set(token, { useClass, useValue, useFactory, inject });
    return this;
  }
  get(token) {
    const name = token.name ?? String(token);
    if (this.instances.has(token)) return this.instances.get(token);
    const p = this.providers.get(token);
    if (!p) throw new Error(`Can't resolve ${name}${this.path.length ? ' for ' + this.path.at(-1) : ''}`);
    if (this.path.includes(name)) throw new Error('Circular: ' + [...this.path, name].join(' -> '));
    this.path.push(name);
    const deps = p.inject.map(t => this.get(t));
    this.path.pop();
    const made = p.useValue ?? (p.useFactory ? p.useFactory(...deps) : new p.useClass(...deps));
    this.instances.set(token, made);
    return made;
  }
}

class Mail { constructor(from) { this.from = from; } send(to) { console.log(`${this.from} -> ${to}`); } }
class Users { constructor(mail) { this.mail = mail; } invite(to) { this.mail.send(to); } }

const c = new Container()
  .add('FROM', { useValue: 'hello@shop.in' })
  .add(Mail, { useClass: Mail, inject: ['FROM'] })
  .add(Users, { useClass: Users, inject: [Mail] });

c.get(Users).invite('asha@example.com');
console.log('same instance:', c.get(Mail) === c.get(Users).mail);

class A {} class B {}
const loop = new Container().add(A, { useClass: A, inject: [B] }).add(B, { useClass: B, inject: [A] });
try { loop.get(A); } catch (e) { console.log(e.message); }
try { new Container().add(Users, { useClass: Users, inject: [Mail] }).get(Users); } catch (e) { console.log(e.message); }

@@ ns-pipeline | The request lifecycle: guards, pipes and interceptors | viz=nestflow
#why
"In which order do middleware, guards, interceptors, pipes and filters run?" is the most asked NestJS question. Reciting the list is the junior answer. The senior answer explains **why** each piece sits where it does, what each one can see, and the edge cases: parameter pipes run in reverse, only **one** exception filter handles an error, and an error thrown in middleware never reaches your route's filter.
#model
I explain the Nest pipeline by what each layer can see. Middleware runs first, before Nest has chosen a handler, so it only sees `req` and `res`. Guards get the `ExecutionContext`, so they know the controller and method and can read their decorators to decide yes or no. Interceptors wrap the call as an RxJS stream, so they act before and after the handler. Pipes run last, once per parameter, to validate and convert. Each level goes global, then controller, then route on the way in, and the reverse on the way out. If anything throws, only the closest matching exception filter handles it, and an error in middleware only reaches a global filter.

**If they ask why that order:** there's no point validating the body of a request that isn't allowed in, so guards run before pipes.

#body
### The order, measured

I registered a guard, an interceptor, a pipe and a filter at all three levels (global, controller, route), plus pipes on two parameters, and logged every call for `GET /r/1?q=x`:

```
middleware
guard global → guard controller → guard route
interceptor before global → controller → route
pipe global (query boom) (query q) (param id)
pipe controller (query boom) (query q) (param id)
pipe route (query boom) (query q) (param id)
pipe param q → pipe param id
handler
interceptor after route → controller → global
```

| Step | Question it answers | Sees | Example |
|---|---|---|---|
| **Middleware** | Anything for every request? | `req`, `res` | Request id, cookie parsing, raw logging |
| **Guard** | May this request go on? | Handler, class, their metadata | Signed in, has role |
| **Interceptor, before** | Wrap the call? | Context plus the call as a stream | Start a timer, return a cached value |
| **Pipe** | Is each input value right? | One value and its metadata | Validate a DTO, `ParseIntPipe` |
| **Controller** | What's the answer? | Clean arguments | Your code |
| **Interceptor, after** | Change the answer? | The returned value | Wrap in `{ data }`, map errors, log the time |
| **Exception filter** | Something was thrown? | The exception | Turn it into a response |

Two details from the log: levels go from **global to route** on the way in and from **route to global** on the way out, and within each level the pipes handled the parameters from the **last to the first** (`boom`, then `q`, then `id`), which matches the Nest docs.

### When something stops the request

| Case | What ran | Response |
|---|---|---|
| Route guard returns `false` | Middleware, 3 guards, then **only the route filter**. No interceptor, pipe or handler | 403 `{"message":"Forbidden resource","error":"Forbidden","statusCode":403}` |
| Handler throws | Everything up to the handler, then each interceptor's error branch (route, controller, global), then the route filter | 500 from the filter |
| `ParseIntPipe` gets `abc` | Guards, interceptors before, the pipe, then the interceptors' **error** branch | 400 `Validation failed (numeric string is expected)` |
| Middleware throws `BadRequestException` | Middleware, then **the global filter** | 400 |

Pipes run inside `next.handle()`, so an interceptor does see a rejected input. But an interceptor never sees a guard's rejection; logging that counts denied requests belongs in a filter. And an exception filter bound to a controller or route can't catch middleware errors, because the route hasn't been chosen yet; only a global filter can.

### Only one filter handles an error

In the handler-throws case only `filter route` appeared in the log, not the controller or global filters. Nest picks the **closest** filter that matches the exception type, and filters don't pass an error on to the next one. If you want shared behaviour, make the specific filter extend a base filter.

### Interceptors are RxJS streams

```
@Injectable()
export class TimingInterceptor implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const start = performance.now();
    const route = `${ctx.getClass().name}.${ctx.getHandler().name}`;
    return next.handle().pipe(
      tap({
        next: () => console.log(`${route} ${(performance.now() - start).toFixed(1)}ms`),
        error: err => console.log(`${route} failed: ${err.message}`),
      }),
    );
  }
}
```

Code before `next.handle()` runs before the handler. Operators in `pipe()` run after it. If you **don't** call `next.handle()` and return `of(cachedValue)`, the handler never runs, which is how caching interceptors work.

### Three levels and global registration

```
@UseGuards(AuthGuard)
@UseInterceptors(TimingInterceptor)
@Controller('reports')
export class ReportsController {
  @Get(':year')
  list(@Param('year', ParseIntPipe) year: number) {
    return { year };
  }
}

// app.module.ts: global, created by the container so it can inject services
providers: [{ provide: APP_GUARD, useClass: AuthGuard }]
```

`app.useGlobalGuards(new AuthGuard())` creates the object yourself, outside the container, so nothing can be injected into it. `APP_GUARD`, `APP_INTERCEPTOR`, `APP_PIPE` and `APP_FILTER` let Nest build it with its dependencies.
#pit
Permission checks in middleware :: Middleware doesn't know which handler will run or its metadata. Use a guard.
Validation in a guard :: Guards run before pipes, so the body isn't validated or transformed yet.
`useGlobalGuards(new X())` with dependencies :: Nothing is injected. Use `APP_GUARD`.
Expecting an interceptor to see a guard's rejection :: The guard runs first, so the interceptor never starts. A filter sees it.
Expecting a route filter to catch a middleware error :: The route isn't chosen yet. Only a global filter catches it.
Expecting several filters to run :: Only the closest matching filter handles an exception.
#iq
What is the request lifecycle in NestJS? :: Middleware first (global, then module-bound), then guards (global, controller, route), interceptors before the call (same order), pipes (global, controller, route, then parameter pipes, last parameter first), the handler, and interceptors after the call in reverse order. If anything throws, the closest matching exception filter (route, then controller, then global) builds the response. I verified that a false guard skips interceptors, pipes and handler and goes straight to a filter.
Guard vs middleware? :: Middleware runs before routing is resolved, so it sees only the request and response, not which controller method will run. A guard receives an `ExecutionContext` with the handler and class, so it can read metadata such as `@Roles('admin')` or `@Public()` and return true or false, which Nest turns into a 403. Middleware suits request-wide work like request ids or body parsing; authorisation belongs in guards.
Interceptor vs middleware? :: An interceptor wraps the handler call as an RxJS observable, so it runs code before and after, can transform the returned value, map errors, measure time with the handler name, or skip the handler and return a cached value. Middleware runs once before routing and can't see the handler's result as a value. Interceptors also apply to WebSocket and microservice handlers, while middleware is HTTP only.
Which comes first, a global or a route guard? :: Global guards run first, then controller guards, then route guards; the first one that returns false or throws stops the request. Interceptors follow the same order on the way in and the reverse on the way out. Exception filters go the other way: Nest tries the route filter first, then the controller, then the global one, and only one of them handles the exception.
How do you register a global guard that needs a service? :: Register it as a provider in a module: `{ provide: APP_GUARD, useClass: AuthGuard }`. Nest then creates it inside the container and injects its dependencies, such as `JwtService` and `Reflector`. `app.useGlobalGuards(new AuthGuard())` in `main.ts` creates the instance outside the container, so its constructor dependencies would be missing. The same applies to `APP_PIPE`, `APP_INTERCEPTOR` and `APP_FILTER`.
#take
- Middleware, guards, interceptors, pipes, handler, interceptors in reverse.
- Each step sees more context; guards decide, pipes check, interceptors wrap.
- Parameter pipes run from the last parameter to the first.
- One filter handles an error: the closest matching one.
- Middleware errors reach only global filters.
#check
A guard returns false. Which of these still runs? || The pipe || The controller || The route's interceptor || *An exception filter :: A false guard throws a ForbiddenException, which the closest filter turns into a 403.
A route-level filter, a controller filter and a global filter all catch everything. The handler throws. How many filters run? || All three || Two || *One, the route filter || None :: Nest uses the closest matching filter; filters don't chain.
#cards
Order after middleware :: Guards, interceptors, pipes, handler, interceptors in reverse
Global guard with injection :: `APP_GUARD`
Filter that can catch a middleware error :: Only a global filter

@@ ns-validation | Validation: pipes, DTOs and schemas
#why
"How do you validate requests in NestJS?" has had one answer for years: `ValidationPipe` with class-validator. Since version 12 there's a second official one, and knowing both sounds current.
#model
The pipe is a **customs officer** with a form (the DTO or schema). Goods that aren't on the form are removed or sent back.
#body
### The classic way: a class

```
import { IsEmail, IsInt, IsOptional, Min } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email!: string;

  @IsOptional()
  @IsInt()
  @Min(18)
  age?: number;
}
```

```
app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
```

| Option | Effect |
|---|---|
| `whitelist` | Removes fields without a decorator |
| `forbidNonWhitelisted` | Answers 400 instead of removing them |
| `transform` | Turns the plain object into the class and converts simple types |

A DTO must be a **class**, not an interface, because the pipe needs it at runtime.

### The new way: a schema

```
import { z } from 'zod';

export const createUser = z.object({ email: z.email(), age: z.int().min(18).optional() });
type CreateUser = z.infer<typeof createUser>;

@Controller('users')
export class UsersController {
  @Post()
  create(@Body({ schema: createUser }) user: CreateUser) {
    return { id: 1, ...user };
  }
}
```

```
app.useGlobalPipes(new StandardSchemaValidationPipe());
```

NestJS 12 accepts any **Standard Schema** library, such as Zod, Valibot or ArkType. The decorator only attaches the schema. The pipe does the checking. One definition gives you the type and the check.

### Your own pipe

```
@Injectable()
export class ParseDatePipe implements PipeTransform<string, Date> {
  transform(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) throw new BadRequestException('Not a date');
    return date;
  }
}
```
#pit
A DTO as an interface or `import type` :: Nothing is checked, because the class is gone at runtime.
No `whitelist` :: A client can send `isAdmin: true`, and you save it.
Nested objects aren't checked :: With class-validator they need `@ValidateNested()` and `@Type(() => Address)`.
A `schema` without the pipe :: The decorator alone checks nothing.
#iq
How does validation work in NestJS? :: A global pipe checks the input before the controller runs. Either the DTO class has class-validator decorators, or since version 12 the parameter has a schema from a library such as Zod.
What does `whitelist: true` do? :: It removes every field that has no validation decorator. It protects against extra fields, such as a role.
Why are DTOs classes? :: Interfaces disappear when TypeScript is compiled. The pipe needs something that exists at runtime.
What can a pipe do besides validating? :: Transform: text into a number, an id into an entity, or an empty value into a default.
class-validator or Zod? :: class-validator fits existing apps and Swagger decorators. A schema keeps type and rules together and can be shared with the frontend. Both are supported.
#take
- Validate with a global pipe.
- `whitelist` against extra fields.
- DTOs are classes.
- Schemas work with `StandardSchemaValidationPipe`.
#check
ValidationPipe is on, but nothing is checked. The DTO is declared as interface UserDto. Why? || Pipes ignore POST || *The interface doesn't exist at runtime || whitelist is missing || It needs a guard :: Use a class.
With whitelist and forbidNonWhitelisted, an unknown field leads to… || it being removed || it being saved || *a 400 error || a 500 error :: whitelist alone would remove it silently.
#cards
Convert and check a path id :: `ParseIntPipe`
Validate nested objects with class-validator :: `@ValidateNested()` and `@Type()`
Pipe for Zod schemas in NestJS 12 :: `StandardSchemaValidationPipe`

@@ ns-auth | Guards, roles and JWT
#why
"Protect this API so only admins can use this route" is the typical live exercise. It combines a guard, custom decorators, metadata and a JWT. Interviewers then push on the details that separate seniors: **401 vs 403**, which decorator wins when the class and the method disagree, why a role in the token can be stale, and why checking the role is not enough when user 1 asks for user 2's order.
#model
A decorator like `@Roles(['admin'])` does nothing by itself: it only stores metadata on the method or class. The work happens in a global guard, registered with `APP_GUARD`, that runs before every handler. It verifies the JWT, puts the user on the request, reads the metadata with the `Reflector` and compares it with the user's roles. If there's no valid token it throws `UnauthorizedException`, which is a 401; if the user is known but lacks the role it returns `false`, which Nest turns into a 403. Checking that a specific record belongs to the user happens later, in the service query, because the guard doesn't have the record yet.

**If they ask for an analogy:** the decorator is a sign on the door saying "admins only", and the guard is the person who reads the sign and checks your badge.

#body
### The decorators and the guard

```
import { CanActivate, createParamDecorator, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';

export const Public = Reflector.createDecorator<boolean>();
export const Roles = Reflector.createDecorator<string[]>();
export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().user);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, private readonly reflector: Reflector) {}

  async canActivate(ctx: ExecutionContext) {
    const targets = [ctx.getHandler(), ctx.getClass()];
    if (this.reflector.getAllAndOverride(Public, targets)) return true;

    const req = ctx.switchToHttp().getRequest();
    const [type, token] = (req.headers.authorization ?? '').split(' ');
    if (type !== 'Bearer' || !token) throw new UnauthorizedException('Missing bearer token');
    try {
      req.user = await this.jwt.verifyAsync(token, { algorithms: ['HS256'] });
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
    const roles = this.reflector.getAllAndOverride(Roles, targets);
    return !roles || roles.some(r => req.user.roles?.includes(r));
  }
}
```

Registered once for the whole app, so a new route is protected by default and public routes are opened on purpose:

```
@Module({
  imports: [JwtModule.register({ secret: process.env.JWT_SECRET, signOptions: { expiresIn: '15m' } })],
  providers: [{ provide: APP_GUARD, useClass: AuthGuard }],
})
export class AppModule {}
```

### The controller, with the owner check

```
@Roles(['user', 'admin'])
@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Public(true)
  @Get('status')
  status() { return { ok: true }; }

  @Roles(['admin'])
  @Get()
  all() { return this.orders.findAll(); }

  @Get(':id')
  one(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: { sub: string; roles: string[] }) {
    return this.orders.findForUser(id, user);   // WHERE id = $1 AND (owner = $2 OR admin)
  }
}
```

### What each request got

I ran this with `@nestjs/jwt` and two orders, one owned by `u1` and one by `u2`:

| Request | Status | Why |
|---|---|---|
| Public route, no token | 200 | `@Public` is checked first |
| No token | **401** "Missing bearer token" | We don't know who you are |
| Expired token | 401 "Invalid or expired token" | `verifyAsync` rejects it |
| Token signed with another secret, claiming admin | 401 | The signature doesn't match |
| User `u1`, own order 1 | 200 | Role and owner match |
| User `u1`, order 2 of `u2` | **404** | The service query includes the owner |
| User, admin-only list | **403** "Forbidden resource" | Known user, wrong role |
| Admin, admin-only list | 200 | |

The forged token is why the payload of a JWT can't be trusted until it's verified: anyone can write `"roles": ["admin"]`, only the secret makes it valid. Pinning `algorithms` stops a token from choosing a weaker algorithm.

### Method or class: who wins?

The class says `['user', 'admin']`, the method `all()` says `['admin']`. I asked the Reflector for both:

| Method | Result for `all()` | Use it when |
|---|---|---|
| `getAllAndOverride(Roles, [handler, class])` | `['admin']`, the first one found, the method | A method should narrow or replace the class rule |
| `getAllAndMerge(Roles, [handler, class])` | `['admin', 'user', 'admin']` | Rules should add up |

The order of the array matters: put the handler first so the more specific decorator wins.

### Why 404 and not 403 for someone else's order

Checking the role answers "may users read orders?". It doesn't answer "may **this** user read **this** order?". Missing that check is called IDOR (insecure direct object reference), one of the most common API bugs: change `/orders/1` to `/orders/2` and read a stranger's data. Put the owner in the query itself, and answer 404, so the response doesn't even confirm the order exists.

### Stale roles

A role inside a JWT is a copy taken at login. If an admin is demoted, their token stays valid with the old role until it expires. Keep access tokens short (5 to 15 minutes) with a refresh token that is checked against the database, and for sensitive actions such as payouts check the current role in the database.

### Passport?

`@nestjs/passport` helps when you support several login methods, such as Google, GitHub or SAML, because each strategy is a ready-made plugin. For verifying your own JWT, the guard above is less code and easier to read.
#pit
Protecting routes one by one :: One is forgotten. Register a global guard and mark public routes.
Returning `false` for a missing token :: The client gets 403 instead of 401 and doesn't know it should sign in. Throw `UnauthorizedException`.
Checking the role but not the owner :: Any user reads `/orders/2` of someone else (IDOR). Filter by owner in the query.
Trusting roles in a long-lived token :: A demoted user keeps admin until expiry. Short tokens, and a database check for sensitive actions.
Decoding the token without verifying it :: Anyone can write any payload. Always `verifyAsync` with the secret and pinned algorithms.
`getAllAndOverride(Roles, [ctx.getClass(), ctx.getHandler()])` :: The class wins over the method. Put the handler first.
#iq
How do you implement role-based access in NestJS? :: I create a `Roles` decorator with `Reflector.createDecorator<string[]>()` that stores the allowed roles as metadata, and a global guard registered with `APP_GUARD`. The guard verifies the JWT, puts the user on the request, reads the roles with `reflector.getAllAndOverride(Roles, [handler, class])` and returns whether the user has one of them. Nest turns `false` into 403. A `Public` decorator lets selected routes skip the check.
What is the Reflector? :: A Nest helper for reading metadata that decorators attached to classes and methods. In a guard or interceptor you pass it `ctx.getHandler()` and `ctx.getClass()`, and it returns what decorators like `@Roles` stored there. `getAllAndOverride` returns the first value found, so a method decorator overrides the class one; `getAllAndMerge` combines them. `Reflector.createDecorator` builds a typed decorator and its matching key in one line.
How do you get the current user in a controller? :: The guard verifies the token and sets `req.user`. A custom parameter decorator made with `createParamDecorator` reads it from `ctx.switchToHttp().getRequest()`, so the handler declares `@CurrentUser() user` and never touches the request object. That keeps controllers easy to unit-test and works the same for HTTP and, with a different context switch, for WebSockets.
How do you make some routes public with a global guard? :: A `Public` decorator sets metadata, and the guard checks it first with `getAllAndOverride(Public, [handler, class])`; if it's true, it returns true before looking for a token. Protecting everything by default and opting out is safer than the reverse, because a forgotten decorator then means a locked route instead of an open one. In my test the public route answered 200 without any token.
Where do you check that a record belongs to the user? :: In the service, as part of the database query: `WHERE id = $1 AND owner_id = $2`, with an exception for admins. The guard runs before the record is loaded, so it can't know the owner. I answer 404 rather than 403 so the response doesn't reveal that another user's order exists. This prevents IDOR, where a user changes an id in the URL to read someone else's data.
#take
- Decorators store metadata; a global guard reads it with the `Reflector`.
- Throw `UnauthorizedException` for 401; return `false` for 403.
- Pass `[handler, class]` so the method's decorator wins.
- Check ownership in the service query; answer 404.
- Roles in a JWT can be stale: short tokens, database checks for sensitive actions.
#check
A guard returns false. What does the client get? || 401 || *403 || 404 || 500 :: Nest throws ForbiddenException. For 401, throw UnauthorizedException yourself.
User u1 has a valid token with role user and requests /orders/2, which belongs to u2. The guard checks only roles. What stops the leak? || The guard || CORS || *An owner check in the service query || The JWT expiry :: The guard has no record yet. Filter by owner in the query.
#cards
Read metadata in a guard :: `Reflector`, e.g. `getAllAndOverride(Roles, [handler, class])`
Make your own `@CurrentUser()` :: `createParamDecorator`
Name of the bug where `/orders/2` shows another user's order :: IDOR (insecure direct object reference)

@@ ns-interceptors | Interceptors and exception filters
#why
Interviewers ask for both with a concrete task: "wrap every response in `{ data }`", "log slow requests", "give all errors the same format".
#model
An interceptor is **wrapping paper**: it goes around the call, before and after. A filter is a **translator** for errors: it turns what was thrown into something the client understands.
#body
### An interceptor

```
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { map, tap } from 'rxjs';

@Injectable()
export class WrapInterceptor implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const start = performance.now();
    return next.handle().pipe(
      tap(() => console.log(ctx.getHandler().name, Math.round(performance.now() - start) + 'ms')),
      map(data => ({ data })),
    );
  }
}
```

- Code before `next.handle()` runs **before** the controller.
- `next.handle()` returns an Observable with the result. `map` changes it, `tap` only looks, and `catchError` handles errors.
- If you never call `next.handle()` and return `of(cached)`, the controller is skipped. That's how a cache works.

### An exception filter

```
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Response } from 'express';

@Catch()
export class AllErrorsFilter implements ExceptionFilter {
  private readonly log = new Logger(AllErrorsFilter.name);

  catch(error: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const known = error instanceof HttpException;
    const status = known ? error.getStatus() : 500;
    if (!known) this.log.error(error);
    res.status(status).json({ error: { status, message: known ? error.message : 'Something went wrong' } });
  }
}
```

- `@Catch()` without arguments catches everything. `@Catch(NotFoundException)` catches only that type.
- Built-in exceptions such as `NotFoundException` already have a status. An unknown error becomes a 500 without details, even without your own filter.

### In services

Throwing `NotFoundException` in a service is common and short. If the same service also runs in a queue or a command, throw your own error and let a filter translate it.
#pit
Forgetting to return `next.handle()` :: The controller runs or not, but the client gets no answer.
Wrapping files and streams :: `map` changes every result. Skip streams with a metadata decorator.
A filter that hides errors from the log :: Log unknown errors before you answer.
Swallowing the error in an interceptor :: With `catchError` you must throw again or return a fallback on purpose.
#iq
What is an interceptor used for? :: For work around the handler: timing, changing the response, caching and timeouts. It can also replace the handler's result.
Why do interceptors use RxJS? :: The handler's result is an Observable, so the same code works for one value and for streams. Usually you need only `map`, `tap` and `catchError`.
What is an exception filter? :: A class that catches thrown errors and writes the response. Nest has one by default, and you add your own for a common format or for database errors.
How do you return the same error format everywhere? :: With one global filter, registered as `APP_FILTER`. It handles `HttpException` and unknown errors differently.
How would you add a timeout to all requests? :: An interceptor with the RxJS `timeout` operator that turns the timeout into a `RequestTimeoutException`. The work itself must be cancelled separately.
#take
- Interceptors wrap, filters translate errors.
- Before and after `next.handle()`.
- `@Catch()` without arguments catches all.
- Unknown errors: log them, send a 500 without details.
#check
An interceptor returns of(cached) without calling next.handle(). What happens? || An error || The controller runs later || *The controller is skipped and the client gets the cached value || The cache is cleared :: The handler only runs when handle() is subscribed.
Which RxJS operator wraps every response in { data }? || tap || *map || filter || catchError :: tap can look at the value but doesn't change it.
#cards
Change the response in an interceptor :: `map`
Catch every error type :: `@Catch()` with no arguments
Register a filter for the whole app with injection :: `APP_FILTER`

@@ ns-data | Configuration, databases and dynamic modules
#why
After the theory comes "how do you connect a database and where do the settings come from?" That leads to `forRoot`, `forRootAsync`, transactions and shutdown. Seniors are expected to know three failure modes: an app that starts with a missing setting and fails at 3 a.m., a query inside a transaction that silently isn't part of it, and a container killed with open connections because shutdown hooks were never enabled.
#model
A normal Nest module has a fixed list of providers. A dynamic module is a static method, like `forRoot(options)`, that returns a module definition at startup: it puts the options into a provider under a token, so the same module can be configured differently in each app. `forRootAsync` does the same, but gets the options from a factory that Nest runs after creating other providers, so it can read a validated `ConfigService`. For my own modules I use `ConfigurableModuleBuilder`, which generates both. And configuration itself is just a provider, filled from the environment and validated once at startup, so a missing setting stops the deploy instead of failing at night.

**If they ask for an analogy:** a normal module is a finished kit; a dynamic module is a kit with a form to fill in, and it builds itself from the form.

#body
### Configuration that fails at startup

```
import { z } from 'zod';
import { ConfigModule } from '@nestjs/config';

export const envSchema = z.object({
  PORT: z.coerce.number().int().default(3000),
  DATABASE_URL: z.url(),
});

ConfigModule.forRoot({ isGlobal: true, validationSchema: envSchema });
```

`@nestjs/config` accepts any **Standard Schema** library here (Zod, Valibot, ArkType; Joi from version 18). I ran it three ways:

| Environment | Result |
|---|---|
| `DATABASE_URL` missing | Startup failed: `Config validation error: DATABASE_URL: Invalid input: expected string, received undefined` |
| Everything set, `PORT=8080` | Started; `config.get('PORT')` returned the **number** 8080, coerced by the schema |
| Using `validate: cfg => envSchema.parse(cfg)` instead | Same result; use it when you need custom logic |

Failing on boot means a bad deploy never gets traffic. Read values with `config.getOrThrow('DATABASE_URL')`, which throws instead of returning `undefined`.

### The three setup methods: forRoot, forRootAsync, forFeature

| Method | Meaning | Example |
|---|---|---|
| `forRoot(options)` | Set up once, in the root module, with literal options | `ConfigModule.forRoot({ isGlobal: true })` |
| `forRootAsync({ inject, useFactory })` | The same, options computed from other providers | Database URL from `ConfigService` |
| `forFeature([User])` | Register the parts one feature module uses | Repositories for `User` only |

```
TypeOrmModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({ type: 'postgres', url: config.getOrThrow('DATABASE_URL'), autoLoadEntities: true }),
});
```

Plain `forRoot` with `process.env.DATABASE_URL` reads the variable while the file is imported, before `ConfigModule` has loaded and validated it. `forRootAsync` waits.

### Your own dynamic module, without boilerplate

`ConfigurableModuleBuilder` generates both `forRoot` and `forRootAsync` for you:

```
import { ConfigurableModuleBuilder, Inject, Injectable, Module } from '@nestjs/common';

export interface MailOptions { from: string }
export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<MailOptions>().setClassMethodName('forRoot').build();

@Injectable()
export class MailService {
  constructor(@Inject(MODULE_OPTIONS_TOKEN) private readonly opts: MailOptions) {}
}

@Module({ providers: [MailService], exports: [MailService] })
export class MailModule extends ConfigurableModuleClass {}

// app.module.ts
MailModule.forRootAsync({ inject: [ConfigService], useFactory: (c: ConfigService) => ({ from: c.get('MAIL_FROM', 'hello@shop.in') }) });
```

I ran it: `MailService` received `{ from: 'hello@shop.in' }` from the factory.

### A database provider with a lifecycle

```
@Injectable()
export class Db implements OnModuleInit, OnModuleDestroy {
  pool!: Pool;
  constructor(private readonly config: ConfigService) {}

  async onModuleInit() {
    this.pool = new Pool({ connectionString: this.config.getOrThrow('DATABASE_URL') });
    await this.pool.query('select 1');            // fail at startup if the database is unreachable
  }
  async onModuleDestroy() { await this.pool.end(); }

  async tx<T>(work: (client: PoolClient) => Promise<T>) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }
}
```

### Transactions: the query that escapes

A transaction belongs in the **service**, because it covers one business action. Everything inside must use the **transaction's client**. I ran two versions of "insert an order, then the payment fails" against PostgreSQL:

```
async placeRight() { return this.db.tx(async c => { await c.query("insert into orders(note) values ('right')"); throw new Error('payment failed'); }); }
async placeWrong() { return this.db.tx(async c => { await this.db.pool.query("insert into orders(note) values ('wrong')"); throw new Error('payment failed'); }); }
```

After both failed, the table held one row, the one called `wrong`. `pool.query` took a different connection, outside the transaction, so the rollback didn't touch it. ORMs have the same trap: in TypeORM use the `manager` passed into `transaction()`, in Prisma the `tx` client inside `$transaction()`. Libraries such as `@nestjs-cls/transactional` carry the transaction through `AsyncLocalStorage` so repositories pick it up automatically.

### Shutdown hooks, measured

| How the app stopped | `onModuleDestroy` ran? |
|---|---|
| `await app.close()` | Yes, pool closed |
| SIGTERM, without `enableShutdownHooks()` | **No**, the process died with the pool open |
| SIGTERM, with `app.enableShutdownHooks()` | Yes, pool closed |

Kubernetes and most hosts stop containers with SIGTERM, so call `app.enableShutdownHooks()` in `main.ts`. It isn't on by default because each listener costs a little memory.

### Which ORM?

| | Prisma | TypeORM | Drizzle |
|---|---|---|---|
| Model defined in | A `schema.prisma` file | Classes with decorators | TypeScript tables close to SQL |
| Types | Generated client, very exact | Partly inferred | Inferred from the table definitions |
| Feels like | Its own query API | Nest's own style, common in older projects | SQL with types |

Nest works with all of them: put the client in a provider that connects in `onModuleInit` and disconnects in `onModuleDestroy`.
#pit
`process.env` all over the code :: No types, no validation, hard to test. Use one validated config and inject `ConfigService`.
`synchronize: true` in production with TypeORM :: It changes tables at startup to match the entities and can drop columns with data. Use migrations.
Reading config directly in `forRoot` :: It runs at import time, before `ConfigModule` has loaded. Use `forRootAsync`.
Using the normal pool or repository inside a transaction :: Its query runs on another connection; I saw it survive the rollback.
Forgetting `app.enableShutdownHooks()` :: On SIGTERM, `onModuleDestroy` never ran and the pool stayed open.
Validating config with a schema that doesn't coerce :: Environment variables are strings, so `PORT` arrives as `'8080'`. Use `z.coerce.number()`.
#iq
What is a dynamic module? :: A module whose providers depend on options given when it's imported. A static method such as `forRoot(options)` returns a `DynamicModule` object: the module class, providers including one that holds the options under a token, and exports. That lets one library module be configured per app. `ConfigurableModuleBuilder` generates `forRoot` and `forRootAsync` with typed options, so you don't write that boilerplate by hand.
`forRoot` vs `forRootAsync`? :: `forRoot` takes the options as a literal object, evaluated when the module file is imported. `forRootAsync` takes a `useFactory` with an `inject` list, so Nest runs it during startup after creating those providers, for example reading the database URL from a validated `ConfigService` or fetching a secret. Anything that depends on configuration should use `forRootAsync`, otherwise it reads `process.env` before validation.
`forRoot` vs `forFeature`? :: `forRoot` (or `forRootAsync`) is called once in the root module and creates the shared, expensive part, such as the database connection pool. `forFeature([User, Order])` is called in each feature module and registers only what that module needs, such as the repositories for those entities, on top of the shared connection. It keeps modules self-contained without opening a connection per module.
How do you manage configuration? :: With `@nestjs/config`: `ConfigModule.forRoot({ isGlobal: true, validationSchema })` using a Zod schema that coerces types and has defaults, so the app refuses to start if a variable is missing or wrong. Code injects `ConfigService` and reads with `getOrThrow`. Secrets come from the environment or a secret manager, never from the repo, and `.env` files are only for local development; real environment variables override them by default.
How do you close the database on shutdown? :: Implement `onModuleDestroy` in the provider that owns the connection and close the pool there, and call `app.enableShutdownHooks()` in `main.ts` so Nest listens for SIGTERM and SIGINT. I measured that without it a SIGTERM killed the process before `onModuleDestroy` ran. For HTTP traffic, also make sure the load balancer stops sending requests before the pool closes.
#take
- Validate the environment with a Standard Schema at startup and coerce types.
- `forRoot` once, `forFeature` per module; config-dependent setup uses `forRootAsync`.
- `ConfigurableModuleBuilder` writes `forRoot` and `forRootAsync` for you.
- Inside a transaction every query must use the transaction's client.
- Call `app.enableShutdownHooks()` or `onModuleDestroy` won't run on SIGTERM.
#check
Which method passes options that depend on ConfigService? || forRoot || forFeature || *forRootAsync || forChild :: Its factory can inject other providers and runs after the config is loaded.
What must you call so that onModuleDestroy runs on SIGTERM? || app.close() only || *app.enableShutdownHooks() || app.init() || process.exit() :: Nest then listens for the signals and runs the destroy hooks.
#cards
Read a setting that must exist :: `config.getOrThrow('KEY')`
Generate `forRoot` and `forRootAsync` for your own module :: `ConfigurableModuleBuilder`
Query inside a transaction that ignores the rollback :: One sent through the pool instead of the transaction's client

@@ ns-micro | Queues, events and microservices
#why
NestJS jobs often mention microservices. Good candidates first say when **not** to use them, and then know the difference between a message and an event.
#model
A **message** is a phone call: you wait for the answer. An **event** is a notice on the board: whoever cares reads it, and you don't wait.
#body
### Three steps, from simple to complex

| Need | Tool |
|---|---|
| Parts of one app react to something | `@nestjs/event-emitter` |
| Slow or repeatable work | A queue: BullMQ with Redis |
| Separate services and teams | `@nestjs/microservices` |

Most apps never need the third step. A well-cut **modular monolith** is easier to run and can be split later.

### A queue

```
@Injectable()
export class InvoiceService {
  constructor(@InjectQueue('invoices') private readonly queue: Queue) {}

  request(orderId: number) {
    return this.queue.add('create', { orderId }, { jobId: `invoice-${orderId}`, attempts: 5, backoff: { type: 'exponential', delay: 1000 } });
  }
}

@Processor('invoices')
export class InvoiceWorker extends WorkerHost {
  async process(job: Job<{ orderId: number }>) {
    // create the PDF, save it, send the mail
  }
}
```

The API answers at once, and the worker does the job. A job can run **more than once**, so make it safe to repeat. The fixed `jobId` prevents a duplicate in the queue.

### Between services

```
@Controller()
export class PaymentsController {
  @MessagePattern('payment.status')
  status(@Payload() id: string) { return { id, paid: true }; }

  @EventPattern('order.created')
  async onOrder(@Payload() order: { id: string }) { /* no answer expected */ }
}
```

- The sender uses `client.send()` for messages and `client.emit()` for events.
- The transport is a setting: TCP, Redis, NATS, RabbitMQ, Kafka or gRPC. Your handlers stay mostly the same, but the **guarantees don't**: Redis pub/sub loses a message when nobody is listening, while Kafka keeps it.

### Saving and sending

If you save an order and then send an event, the process can die in between. The **outbox** pattern writes the event into a table in the same transaction. A worker sends it afterwards.
#pit
Microservices for a small team :: You get network errors, versions and deployments in exchange for little. Start with modules.
`client.send()` without subscribing :: It returns a lazy Observable. Nothing is sent until you subscribe or use `firstValueFrom`.
Jobs that can't be repeated :: A retry then charges a customer twice.
One database for all services :: They're still tied together. Each service owns its data.
#iq
`@MessagePattern` vs `@EventPattern`? :: A message pattern answers a request, so the sender waits. An event pattern only reacts, and there can be many listeners.
When would you use a queue? :: For slow work, for work that must be retried and to smooth out peaks: emails, PDFs, image processing, calls to unreliable services.
How do you avoid processing a job twice? :: You can't fully prevent it, so the job must be idempotent: check whether the result exists, use a unique key, and save both in one transaction.
When do you split a monolith? :: When teams block each other, or one part needs to scale or fail separately. I'd first separate the modules inside the app.
What is the outbox pattern? :: The event is saved in the same transaction as the data, and a separate worker sends it. So neither exists without the other.
#take
- Modules first, services later.
- Queues for slow and repeatable work.
- Messages wait, events don't.
- Every consumer must handle repeats.
#check
client.send('payment.status', id) is called, but the other service gets nothing. Why? || The pattern must be an object || *Nobody subscribed to the returned Observable || send needs emit first || TCP isn't supported :: Use await firstValueFrom(client.send(…)).
Which fits "tell three other parts that an order was created"? || A message with an answer || *An event || A guard || An interceptor :: The sender doesn't need a result.
#cards
Send and wait for an answer :: `client.send()`
Send without waiting :: `client.emit()`
Event and data saved together :: The outbox pattern

@@ ns-testing | Testing NestJS
#why
Testing is where dependency injection pays off. Interviewers ask how you replace a dependency and when you start the whole app.
#model
The testing module is a **stage with stand-ins**. The actor you test is real, and you choose who plays the others.
#body
### Unit: one class

```
import { Test } from '@nestjs/testing';

const moduleRef = await Test.createTestingModule({
  providers: [InvoiceService, { provide: CLOCK, useValue: { now: () => new Date('2026-05-01') } }],
}).compile();

const service = moduleRef.get(InvoiceService);
console.log(service.number());   // INV-2026
```

A class is only a class. `new InvoiceService(fakeClock)` often does the same with less code.

### Over HTTP

```
import request from 'supertest';

const ref = await Test.createTestingModule({ imports: [AppModule] })
  .overrideProvider(MailService).useValue({ send: async () => {} })
  .compile();

const app = ref.createNestApplication();
app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
await app.init();

await request(app.getHttpServer()).post('/users').send({ email: 'nope' }).expect(400);
await app.close();
```

- `overrideProvider`, `overrideGuard` and the others replace parts of the real app.
- Global pipes from `main.ts` **aren't there** in the test. Put the setup in a function that both use, or register them with `APP_PIPE`.
- `resolve()` instead of `get()` returns request-scoped and transient providers.

### What to test where

| Level | Good for |
|---|---|
| Unit | Rules with many cases |
| HTTP with a real test database | Routes, validation, permissions, queries |
| Few end-to-end tests | The most important flows |

ESM projects in NestJS 12 use Vitest by default and CommonJS projects use Jest. The testing module is the same.
#pit
Mocking the repository in every test :: The queries, where many bugs are, are never tested.
Different setup in test and `main.ts` :: The test passes without the validation that production has, or the other way round.
Not calling `app.close()` :: Open connections keep the test run alive.
Tests that only check "the mock was called" :: They break with every refactoring and find no bugs.
#iq
How do you test a service in NestJS? :: Create a testing module with the service and stand-ins for its dependencies, or simply call the constructor with fakes.
How do you replace a dependency in an integration test? :: Import the real module and call `overrideProvider(X).useValue(fake)` before `compile`.
Why does a request pass in the test but fail in production? :: Often the global pipes or filters are set in `main.ts`, which the test doesn't run. Share the setup.
`get` vs `resolve` on the testing module? :: `get` returns singletons. `resolve` creates request-scoped and transient providers and returns a promise.
How do you test a protected route? :: Sign a test token and send it, so that the guard is tested too. For tests about something else, `overrideGuard` lets everything through.
#take
- Replace with `overrideProvider`.
- Share the setup between test and `main.ts`.
- Test routes against a real database.
- Close the app at the end.
#check
Your e2e test accepts invalid bodies, but production refuses them. Why? || supertest skips pipes || *The global pipe is only set in main.ts || The DTO is an interface || Jest is too old :: Set it in a shared function or with APP_PIPE.
#cards
Replace a service in the real module :: `overrideProvider(X).useValue(y)`
Get a request-scoped provider in a test :: `await ref.resolve(X)`
End of every HTTP test file :: `await app.close()`
