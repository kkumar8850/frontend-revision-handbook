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
Dependency injection is the heart of Nest. Expect "how does Nest know what to inject?", scopes, and how to solve a circular dependency.
#model
The container is a **storekeeper with a labelled shelf**. You say the label (the token), and you get the thing. What's behind the label can change without you noticing.
#body
### How it knows

TypeScript writes the types of constructor parameters into metadata when a class has a decorator. Nest reads them and uses the **class itself as the token**. Interfaces don't exist at runtime, so they need a token of their own.

```
import { Inject, Injectable, Module, Scope } from '@nestjs/common';

export interface Clock { now(): Date }
export const CLOCK = Symbol('CLOCK');

@Injectable()
export class InvoiceService {
  constructor(@Inject(CLOCK) private readonly clock: Clock) {}
  number() {
    return 'INV-' + this.clock.now().getUTCFullYear();
  }
}

@Module({
  providers: [InvoiceService, { provide: CLOCK, useValue: { now: () => new Date() } }],
  exports: [InvoiceService],
})
export class InvoiceModule {}
```

| Provider | Use it for |
|---|---|
| `useClass` | A different class per environment |
| `useValue` | Constants and test doubles |
| `useFactory` | Objects that need setup, also async |
| `useExisting` | A second name for the same object |

```
{ provide: 'DB', useFactory: async (config: ConfigService) => connect(config.get('DB_URL')), inject: [ConfigService] }
```

### Scopes

| Scope | Instances |
|---|---|
| Default | One for the app |
| `Scope.REQUEST` | One per request |
| `Scope.TRANSIENT` | One for each consumer |

Request scope **spreads upwards**: a controller that uses a request-scoped service is also created for every request. For the current user or a trace id, `AsyncLocalStorage` is usually the better tool.

### Circular dependencies

If A needs B and B needs A, `forwardRef(() => B)` on both sides makes it start. It's better to move the shared part into a third service, or to send an event.
#pit
Injecting an interface by its type :: It's gone at runtime. Use a token with `@Inject`.
`import type` for a class you inject :: The class is removed from the output, so Nest finds no token.
State in a singleton :: All requests share it. Never store the current user in a service field.
`forwardRef` everywhere :: It hides a design problem.
#iq
What is dependency injection? :: A class asks for what it needs, and something else creates and passes it. You can replace parts in tests, and classes don't need to know how to build their helpers.
How does Nest know what to inject? :: From metadata that TypeScript adds for decorated classes. The type of each constructor parameter is the token. For interfaces and values you name a token with `@Inject`.
What are provider scopes? :: Default is one instance for the app, request is one per request and transient is one per consumer. Request scope costs time, because the objects that depend on it are also created each time.
How do you solve a circular dependency? :: Move the shared code into a third provider or use events. `forwardRef` works as a last step.
`useFactory` vs `useClass`? :: `useClass` lets Nest create the object. `useFactory` is your own function, so it can wait for a connection or choose between options.
#take
- The class is the token.
- Interfaces need `@Inject(TOKEN)`.
- One instance per app unless you change the scope.
- Request scope spreads to everything above it.
#check
A service has Scope.REQUEST. What happens to the controller that injects it? || Nothing || It fails to start || *It's also created for each request || It becomes transient :: The scope spreads upwards.
Why can't Nest inject by an interface type? || Interfaces are private || *They don't exist at runtime || They need exports || Decorators block them :: Use a symbol or string token.
#cards
Inject by a custom token :: `@Inject(TOKEN)`
Provider that needs async setup :: `useFactory`
Break a circular dependency quickly :: `forwardRef`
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
"In which order do middleware, guards, interceptors, pipes and filters run?" is the most asked NestJS question. Knowing **why** the order is like that makes it easy to remember.
#model
Think of a **concert**. Middleware is the street outside. The guard checks your ticket. The interceptor starts the clock. The pipe checks your bag. Then the show starts. On the way out, the interceptor stops the clock. If something goes wrong anywhere, the filter is the first-aid tent.
#body
| Step | Question it answers | Example |
|---|---|---|
| **Middleware** | Anything for every request? | Request id, cookies |
| **Guard** | May this request go on? | Signed in, role |
| **Interceptor, before** | Wrap the call? | Start a timer, look in the cache |
| **Pipe** | Is the input right? | Validate, convert to a number |
| **Controller** | What's the answer? | Your code |
| **Interceptor, after** | Change the answer? | Wrap it, hide fields |
| **Exception filter** | Something was thrown? | Turn it into a response |

The order makes sense: there's no point in checking the input of someone who isn't allowed in.

### Three levels

Each of them can be set for the whole app, for a controller or for one route. They run from **global to route**. On the way out, interceptors run in reverse, and the filter closest to the route is tried first.

```
@UseGuards(AuthGuard)
@UseInterceptors(TimingInterceptor)
@Controller('reports')
export class ReportsController {
  @Get()
  @UsePipes(new DefaultValuePipe('2026'))
  list(@Query('year') year: string) {
    return { year };
  }
}
```

### Global, with dependencies

```
providers: [{ provide: APP_GUARD, useClass: AuthGuard }]
```

`app.useGlobalGuards(new AuthGuard())` creates the object outside the container, so nothing can be injected into it. `APP_GUARD`, `APP_PIPE`, `APP_INTERCEPTOR` and `APP_FILTER` solve that.

### Guard or middleware?

Middleware doesn't know which handler will run. A guard does: it gets the `ExecutionContext` and can read metadata such as the required role.
#pit
Permission checks in middleware :: It doesn't know the route's metadata. Use a guard.
Validation in a guard :: It runs before the pipes, so the input isn't checked or converted yet.
`useGlobalGuards(new X())` with dependencies :: Nothing is injected. Use `APP_GUARD`.
Expecting an interceptor to see a guard's rejection :: The guard runs first, so the interceptor never starts. A filter sees it.
#iq
What is the request lifecycle in NestJS? :: Middleware, guards, interceptors before, pipes, the controller, interceptors after, and then the response. Exception filters handle what is thrown on the way.
Guard vs middleware? :: A guard runs after all middleware and knows which controller and method will handle the request. So it can read metadata and decide. Middleware is for work that's the same for all requests.
Interceptor vs middleware? :: An interceptor wraps the handler, so it can change the result, measure the time or skip the handler. Middleware only sees the request and response objects.
Which comes first, a global or a route guard? :: Global, then controller, then route. Exception filters look from the route outwards.
How do you register a global guard that needs a service? :: As a provider with the token `APP_GUARD`, so that Nest creates it.
#take
- Middleware, guard, interceptor, pipe, controller, interceptor.
- Filters catch what is thrown.
- Global first, route last, and the reverse on the way out.
- Guards decide, pipes check, interceptors wrap.
#check
A guard returns false. Which of these still runs? || The pipe || The controller || The route's interceptor || *The exception filter :: A false guard throws a ForbiddenException, which the filter turns into a 403.
Where do you convert "42" to a number? || Guard || *Pipe || Middleware || Filter :: Pipes check and transform the input.
#cards
Order after middleware :: Guards, interceptors, pipes, controller
Global guard with injection :: `APP_GUARD`
Knows the handler and its metadata :: `ExecutionContext`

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
"Protect this route so that only admins can use it" is the typical live exercise. It combines a guard, a custom decorator and metadata.
#model
The decorator puts a **sign on the door**: "admins only". The guard is the person who **reads the sign** and looks at your badge. The sign alone stops nobody.
#body
```
import { CanActivate, createParamDecorator, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';

export const Public = Reflector.createDecorator<boolean>();
export const Roles = Reflector.createDecorator<string[]>();

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, private readonly reflector: Reflector) {}

  async canActivate(ctx: ExecutionContext) {
    const targets = [ctx.getHandler(), ctx.getClass()];
    if (this.reflector.getAllAndOverride(Public, targets)) return true;

    const req = ctx.switchToHttp().getRequest();
    const [type, token] = (req.headers.authorization ?? '').split(' ');
    if (type !== 'Bearer' || !token) throw new UnauthorizedException();
    try {
      req.user = await this.jwt.verifyAsync(token);
    } catch {
      throw new UnauthorizedException();
    }
    const roles = this.reflector.getAllAndOverride(Roles, targets);
    return !roles || roles.includes(req.user.role);
  }
}

export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().user);
```

```
@Controller('reports')
export class ReportsController {
  @Public(true)
  @Get('status')
  status() { return { ok: true }; }

  @Get('mine')
  mine(@CurrentUser() user: { sub: string }) { return { owner: user.sub }; }

  @Roles(['admin'])
  @Get('all')
  all() { return { reports: 12 }; }
}
```

- **401** means "I don't know who you are": the guard throws `UnauthorizedException`.
- **403** means "I know you, but no": the guard returns `false`.
- Register it with `APP_GUARD`. Then every new route is protected, and you open the public ones on purpose.
- `getAllAndOverride` looks at the method first and then at the class.

### Passport?

`@nestjs/passport` is useful for many login methods, such as Google or SAML. For your own JWT, the guard above is enough.
#pit
Protecting routes one by one :: One is forgotten. Protect all and mark the exceptions.
Roles only in the token :: After a role change the old token still works until it expires. Keep tokens short or check important actions in the database.
Checking the role but not the owner :: Any user can then read `/orders/8` of someone else.
Returning `false` for a missing token :: The client gets 403 instead of 401 and doesn't know it must sign in.
#iq
How do you implement role-based access in NestJS? :: A decorator stores the roles as metadata on the route. A guard reads them with the `Reflector`, compares them with the user and returns true or false.
What is the Reflector? :: A helper that reads metadata from handlers and classes. That's how a guard knows what the decorators on this route say.
How do you get the current user in a controller? :: The guard puts it on the request, and a custom parameter decorator reads it. The controller then doesn't touch the request object.
How do you make some routes public with a global guard? :: With a `Public` decorator. The guard checks it first and lets the request through.
Where do you check that a record belongs to the user? :: In the service, best as part of the query. A guard usually doesn't have the record yet.
#take
- Decorators store metadata, guards read it.
- Global guard, with public routes as exceptions.
- 401 for unknown, 403 for not allowed.
- Check the owner in the service.
#check
A guard returns false. What does the client get? || 401 || *403 || 404 || 500 :: Nest throws ForbiddenException. For 401 throw UnauthorizedException yourself.
What does @Roles(['admin']) do without a guard? || Blocks everyone else || Throws at startup || *Nothing, it's only metadata || Adds a role to the user :: A guard must read it.
#cards
Read metadata in a guard :: `Reflector`
Make your own `@CurrentUser()` :: `createParamDecorator`
Error for a missing token :: `UnauthorizedException`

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
After the theory comes "how do you connect a database and where do the settings come from?" That leads to `forRoot`, `forRootAsync` and transactions.
#model
A normal module is a **finished kit**. A dynamic module is a kit with a **form to fill in**: you pass options, and it builds itself accordingly.
#body
### Configuration that fails early

```
import { z } from 'zod';
import { ConfigModule } from '@nestjs/config';

export const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.url(),
});

ConfigModule.forRoot({ isGlobal: true, validationSchema: envSchema });
```

If `DATABASE_URL` is missing, the app **doesn't start**. That's better than an error in the first request at night.

### forRoot, forRootAsync, forFeature

| Method | Meaning |
|---|---|
| `forRoot(options)` | Set up once, in the root module |
| `forRootAsync({ inject, useFactory })` | The same, with options from another service |
| `forFeature([User])` | Use a part of it in a feature module |

```
TypeOrmModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({ type: 'postgres', url: config.getOrThrow('DATABASE_URL'), autoLoadEntities: true }),
});
```

### Your own dynamic module

```
@Module({})
export class MailModule {
  static forRoot(options: { from: string }): DynamicModule {
    return {
      module: MailModule,
      providers: [{ provide: MAIL_OPTIONS, useValue: options }, MailService],
      exports: [MailService],
    };
  }
}
```

### Which ORM?

- **Prisma**: a schema file and a generated client with exact types.
- **TypeORM**: classes with decorators, close to Nest's style and common in older projects.
- **Drizzle**: close to SQL, with types.

Nest works with all of them. Put the client in a provider that connects in `onModuleInit` and disconnects in `onModuleDestroy`.

### Transactions

A transaction belongs in the **service**, because it covers one business action. Everything inside must use the transaction's client, not the normal one.
#pit
`process.env` all over the code :: No types, no checks, and hard to test. Use one validated config.
`synchronize: true` in production with TypeORM :: It changes your tables at startup and can delete columns. Use migrations.
Reading config directly in `forRoot` :: It runs before the config module has loaded. Use `forRootAsync`.
A normal repository inside a transaction :: Its query runs outside and isn't rolled back.
#iq
What is a dynamic module? :: A module whose providers depend on options. A static method such as `forRoot` returns the module definition.
`forRoot` vs `forRootAsync`? :: `forRoot` takes the options directly. `forRootAsync` gets them from a factory that can inject other providers, such as the config service.
`forRoot` vs `forFeature`? :: `forRoot` sets up the shared connection once. `forFeature` registers the entities or models that one module uses.
How do you manage configuration? :: With `@nestjs/config`, validated by a schema at startup, and injected with `ConfigService`. Secrets come from the environment or a secret store.
How do you close the database on shutdown? :: Implement `onModuleDestroy` and call `app.enableShutdownHooks()`, so that Nest reacts to SIGTERM.
#take
- Validate the environment at startup.
- `forRoot` once, `forFeature` per module.
- Async options come from a factory.
- Transactions belong in services.
- Migrations, never `synchronize`, in production.
#check
Which method passes options that depend on ConfigService? || forRoot || forFeature || *forRootAsync || forChild :: Its factory can inject other providers.
What must you call so that onModuleDestroy runs on SIGTERM? || app.close() only || *app.enableShutdownHooks() || app.init() || process.exit() :: Nest then listens for the signals.
#cards
Read a setting that must exist :: `config.getOrThrow('KEY')`
Danger of `synchronize: true` :: It can drop columns
Hook for opening a connection :: `onModuleInit`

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
