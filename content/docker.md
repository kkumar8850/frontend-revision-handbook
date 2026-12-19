@@ dk-what | Containers, images and virtual machines
#why
"What is a container, really?" separates people who have used Docker from people who understand it. The good answer contains two Linux features.
#model
A virtual machine is a **house** with its own foundation. A container is a **flat**: its own door and walls, but the foundation (the kernel) is shared.
#body
### What a container is

A container is a **normal Linux process** with a limited view:

- **Namespaces** decide what it can **see**: its own processes, network, file system and host name.
- **Cgroups** decide how much it can **use**: CPU, memory and number of processes.
- The **image** provides the files.

| | Container | Virtual machine |
|---|---|---|
| Kernel | Shared with the host | Its own |
| Start | Less than a second | Tens of seconds |
| Size | Megabytes | Gigabytes |
| Isolation | Good | Stronger |

### Image and container

An image is a **read-only template** made of layers. A container adds a thin layer for writing. When you delete the container, that layer is **gone**. Data that must stay belongs in a volume.

Ten containers from one image share the same layers on disk.

### Tag and digest

`node:26` is a **tag**. It can point to another image tomorrow. `node@sha256:…` is a **digest** and always means exactly the same content. `latest` is just a tag with a misleading name.

### Who does what

`docker` (the command) talks to the Docker daemon, the daemon uses **containerd**, and containerd starts the process with **runc**. Images follow the open **OCI** standard. So Kubernetes can run images built by Docker without Docker itself.

On macOS and Windows, Docker runs a small Linux machine in the background.
#pit
"Containers are small virtual machines" :: They share the kernel. A hole in the kernel concerns all of them.
Saving files inside the container :: They're lost when it's replaced. Use a volume or object storage.
`latest` in production :: You can't tell which version is running, and you can't go back. Use a version or the commit.
One container with app, database and cron :: You can't scale or restart them separately. One main process for each container.
#iq
Container vs virtual machine? :: A container is an isolated process that shares the host's kernel, so it starts fast and is small. A virtual machine has its own kernel and stronger isolation.
Which Linux features make containers possible? :: Namespaces for the view, cgroups for the limits, and a layered file system such as overlayfs for images.
Image vs container? :: The image is the template. The container is a running instance of it, with its own writable layer.
Can an image built on a Mac run on a server? :: Only if the architecture matches. Many Macs are arm64 and many servers amd64. Build for both with `docker buildx build --platform linux/amd64,linux/arm64`.
Does Kubernetes need Docker? :: No. It uses a runtime such as containerd or CRI-O. Images built with Docker work, because the format is a standard.
#take
- A container is a process with limits.
- Namespaces for seeing, cgroups for using.
- The writable layer disappears.
- A tag can move, a digest can't.
#check
What do cgroups do? || Hide other processes || *Limit CPU and memory || Store image layers || Encrypt traffic :: Namespaces do the hiding.
Which reference always gives the same image? || app:latest || app:1.4 || *app@sha256:… || app:stable :: Tags can be moved.
#cards
Limits the view of a container :: Namespaces
Limits CPU and memory :: Cgroups
Standard for container images :: OCI

@@ dk-file | Writing a good Dockerfile | viz=dkcache
#why
"Review this Dockerfile" is a popular exercise. The same mistakes are always in it: wrong order, root user, huge image.
#model
A Dockerfile is a **stack of transparent sheets**. If you change one, you must redraw every sheet above it. So put what rarely changes at the bottom.
#body
```
# syntax=docker/dockerfile:1
FROM node:26-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:26-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

### Why it looks like this

1. **Dependencies before the code.** Docker keeps each layer until its input changes. The code changes every day, the dependencies rarely. So `npm ci` usually comes from the cache.
2. **Multi-stage build.** The compiler and dev packages stay in the first stage. Only the result gets into the final image.
3. **`USER node`.** The process doesn't run as root.
4. **`CMD` as a list.** The app then gets signals directly. As plain text, a shell starts in between and SIGTERM may not arrive.

A `.dockerignore` keeps `node_modules`, `.git` and `.env` out of the build.

### Pairs that get confused

| Pair | Difference |
|---|---|
| `CMD` and `ENTRYPOINT` | `ENTRYPOINT` is the program, `CMD` the default arguments. `docker run image x` replaces `CMD` |
| `COPY` and `ADD` | `ADD` also unpacks archives and loads URLs. Use `COPY` |
| `ARG` and `ENV` | `ARG` exists only during the build, `ENV` also in the container |
| `EXPOSE` and `-p` | `EXPOSE` is documentation. Only `-p` opens a port |

### Secrets during the build

```
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci
```

The secret is there for this one step only and isn't stored in a layer.
#pit
`COPY . .` before `npm ci` :: Every change to the code installs all packages again.
Deleting a file in a later layer :: It's still in the earlier one, and the image isn't smaller. Delete it in the same `RUN`, or use stages.
A token in `ARG` or `ENV` :: `docker history` and `docker inspect` show it. Use a secret mount.
`apt-get update` in its own `RUN` :: The cached list gets old. Write `apt-get update && apt-get install -y --no-install-recommends … && rm -rf /var/lib/apt/lists/*` in one step.
#iq
How does the build cache work? :: Each instruction creates a layer. If the instruction and its files are unchanged, Docker reuses it. After the first change, everything below it is built again.
`CMD` vs `ENTRYPOINT`? :: `ENTRYPOINT` says which program always runs. `CMD` gives default arguments, or the default command if there's no entrypoint.
What is a multi-stage build? :: Several `FROM` in one file. You build in one stage and copy only the result into a small final image.
How do you make an image smaller? :: Multi-stage build, a slim base image, only production packages, a `.dockerignore`, and fewer files in each layer.
`COPY` vs `ADD`? :: `COPY` only copies. `ADD` can also load URLs and unpack archives, which is surprising. `COPY` is the standard choice.
Shell form vs exec form? :: The exec form `["node", "x.js"]` starts the program directly as PID 1, so it receives signals. The shell form starts `/bin/sh -c` first.
#take
- What rarely changes goes first.
- Build in one stage, run in another.
- Not as root.
- `CMD` as a list.
- Never put secrets in layers.
#check
You change one line of code, and npm ci runs again. Why? || The cache is off || npm ci is never cached || *COPY . . comes before npm ci || The base image changed :: Copy the package files first.
RUN rm secrets.txt in a new layer: is the secret gone? || Yes || *No, it's in the earlier layer || Only after docker push || Only with Alpine :: Anyone with the image can read it there.
#cards
Files that stay out of the build :: `.dockerignore`
Only documentation, opens nothing :: `EXPOSE`
Secret for one build step :: `RUN --mount=type=secret`
#play Simulate the build cache
// A layer is reused if its instruction and its input are unchanged,
// and every layer before it was reused too.
function build(steps, files, cache) {
  let valid = true, seconds = 0;
  for (const s of steps) {
    const key = s.run + '|' + (s.uses ?? []).map(f => f + '@' + files[f]).join();
    if (valid && cache.has(key)) { console.log('CACHED ', s.run); continue; }
    valid = false;
    cache.add(key);
    seconds += s.sec;
    console.log(`${String(s.sec).padStart(3)} s  `, s.run);
  }
  console.log('      total', seconds, 's\n');
}

const slow = [
  { run: 'COPY . .', uses: ['package.json', 'app.js'], sec: 1 },
  { run: 'RUN npm ci', sec: 60 },
  { run: 'RUN npm run build', sec: 15 },
];
const fast = [
  { run: 'COPY package.json ./', uses: ['package.json'], sec: 1 },
  { run: 'RUN npm ci', sec: 60 },
  { run: 'COPY . .', uses: ['package.json', 'app.js'], sec: 1 },
  { run: 'RUN npm run build', sec: 15 },
];

for (const [name, steps] of Object.entries({ slow, fast })) {
  const cache = new Set();
  console.log('== ' + name + ': first build');
  build(steps, { 'package.json': 1, 'app.js': 1 }, cache);
  console.log('== ' + name + ': app.js changed');
  build(steps, { 'package.json': 1, 'app.js': 2 }, cache);
}

@@ dk-run | Networks, volumes and running containers
#why
After the Dockerfile come the questions about running: "how do two containers talk to each other?" and "where is my data?"
#model
Each container is an **office with a closed door**. `-p` cuts a window to the street. A network is a corridor inside the building. A volume is a filing cabinet that stays when the tenant moves out.
#body
### Networks

```
docker network create shop
docker run -d --name db --network shop -e POSTGRES_PASSWORD_FILE=/run/secrets/pw -v pgdata:/var/lib/postgresql postgres:18
docker run -d --name api --network shop -p 8080:3000 my-api:1.4
```

- In the same network, containers find each other by **name**: the API connects to `db:5432`.
- `-p 8080:3000` means host port 8080 to container port 3000.
- The database has no `-p`. Nobody outside can reach it.
- `localhost` inside a container is **the container itself**, not your computer.

### Data

| Type | Use |
|---|---|
| **Volume** `pgdata:/path` | Data of databases. Docker manages it |
| **Bind mount** `./src:/app` | Your code during development |
| **tmpfs** | Secrets or cache in memory only |

### Everyday commands

```
docker ps -a
docker logs -f --tail 100 api
docker exec -it api sh
docker stats
docker inspect api
docker system df
```

### Limits

```
docker run -d --memory 512m --cpus 1 --restart unless-stopped --read-only --tmpfs /tmp my-api:1.4
```

Without a memory limit, one container can bring down the whole host. With a limit, only this container is stopped when it uses too much.
#pit
The API connects to `localhost:5432` :: That's the API's own container. Use the name of the database container.
The app listens on `127.0.0.1` :: `-p` then leads to nothing. Listen on `0.0.0.0`.
`docker exec` to fix something in production :: The fix is gone with the next container. Change the image.
Logs that fill the disk :: The default driver doesn't limit the size. Set `max-size` and `max-file`, or use the `local` driver.
#iq
How do containers talk to each other? :: In a user-defined network they reach each other by container name, because Docker has its own DNS there. In the old default bridge names don't work.
Volume vs bind mount? :: Docker manages a volume, and it doesn't depend on the host's folders. A bind mount shows a folder of the host in the container, which is useful for development.
What does `-p 8080:80` do? :: It forwards port 8080 on the host to port 80 in the container.
How do you debug a container that stops immediately? :: `docker logs`, then the exit code with `docker inspect`, then start it with another command, such as `docker run -it --entrypoint sh image`.
What are the network types? :: `bridge` for a private network on one host, `host` to use the host's network directly, `none` for no network, and `overlay` across several hosts.
#take
- Containers find each other by name.
- `localhost` is the container itself.
- Data goes into volumes.
- Always set limits.
#check
The API container gets "connection refused" for localhost:5432, while the database container runs. Why? || The database needs -p || *localhost means the API's own container || The volume is missing || Port 5432 is reserved :: Use the database's name in a shared network.
What happens to a named volume when you remove the container? || It's deleted || *It stays || It becomes read-only || It moves into the image :: docker volume rm deletes it.
#cards
Host port 8080 to container port 3000 :: `-p 8080:3000`
Shell in a running container :: `docker exec -it name sh`
Mount your code during development :: Bind mount

@@ dk-compose | Docker Compose
#why
Compose is how most teams run everything locally. Interviewers ask about start order, because `depends_on` does less than people think.
#model
Compose is a **seating plan for a party**. One file says who comes, who sits together and who must be there before the music starts.
#body
```
services:
  api:
    build: .
    ports: ["8080:3000"]
    environment:
      DATABASE_URL: postgres://app:app@db:5432/shop
    depends_on:
      db:
        condition: service_healthy
      migrate:
        condition: service_completed_successfully
    develop:
      watch:
        - { action: sync, path: ./src, target: /app/src }
        - { action: rebuild, path: package.json }

  migrate:
    build: .
    command: ["npm", "run", "migrate"]
    environment:
      DATABASE_URL: postgres://app:app@db:5432/shop
    depends_on:
      db: { condition: service_healthy }

  db:
    image: postgres:18
    environment: { POSTGRES_USER: app, POSTGRES_PASSWORD: app, POSTGRES_DB: shop }
    volumes: ["pgdata:/var/lib/postgresql"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d shop"]
      interval: 2s
      retries: 20

volumes:
  pgdata:
```

```
docker compose up --build --watch
docker compose logs -f api
docker compose down          # add -v to delete the data too
```

- All services share a network and find each other by **service name**.
- `depends_on` alone only waits until the container has **started**, not until the database is ready. `service_healthy` waits for the health check.
- `watch` copies changed files into the running container.
- A second file, `compose.override.yaml`, is added automatically, for example for your own ports.

### Profiles

A service with `profiles: ["tools"]` starts only with `--profile tools`. That's useful for an admin tool that you rarely need.

### In production?

Compose runs on **one host**. For a small internal tool that can be enough. For updates without downtime, several machines and scaling you need Kubernetes, ECS or a similar platform.
#pit
`docker compose down -v` in a hurry :: It deletes the volumes and with them your local database.
A `version:` line at the top :: It's outdated and has no effect. Leave it out.
Passwords in a committed file :: Fine for a local test database, never for real ones. Use an `.env` file that isn't committed, or secrets.
The app crashes if the database is late :: In production it can also disappear for a moment. The app should try again by itself.
#iq
What is Docker Compose for? :: It describes several containers, networks and volumes in one file and starts them with one command. It's mostly used for development and tests.
Does `depends_on` wait until the database is ready? :: Not by itself. It waits for the start of the container. With a health check and `condition: service_healthy` it waits until it's ready.
How do services find each other? :: By their service name, because Compose creates a network with DNS.
Compose vs Kubernetes? :: Compose runs containers on one machine. Kubernetes runs them on many, replaces broken ones, scales and updates without downtime.
How do you use Compose in CI? :: Start the dependencies with `docker compose up -d --wait`, run the tests, and finish with `down -v`.
#take
- One file for the whole environment.
- Names are addresses.
- `service_healthy` for a real wait.
- `down -v` deletes data.
#check
The API starts before Postgres accepts connections, although depends_on is set. Fix? || A longer name || sleep 30 || *A healthcheck with condition: service_healthy || ports on the database :: Plain depends_on waits only for the start.
#cards
Start and wait until everything is healthy :: `docker compose up -d --wait`
Service that starts only when asked for :: `profiles`
Sync code into a running container :: `docker compose watch`

@@ dk-registry | Registries, tags and images for several platforms
#why
"How do you name your images?" and "our registry costs a lot, what do you do?" come after the Dockerfile. Good answers are short and practical.
#model
A registry is a **library**. The digest is the ISBN and never changes. The tag is a label on the shelf that anyone with access can move.
#body
### How a name is built

`registry.example.com/shop/orders:1.4.2` is registry, path, name and tag. Without a registry, Docker means Docker Hub.

### A good naming scheme

| Tag | For |
|---|---|
| `sha-9f2c1ab` | Every build. Says exactly which code it is |
| `1.4.2` | A release |
| `1.4`, `1` | For others who want updates. It moves |
| `latest` | At most for trying something out |

**Promote without building:** give the tested image another tag, with the same digest.

```
docker buildx imagetools create \
  -t registry.example.com/shop/orders:1.4.2 \
  registry.example.com/shop/orders:sha-9f2c1ab
```

Turn on **immutable tags** in the registry. Then nobody can overwrite `1.4.2`.

### Several platforms

```
docker buildx build --platform linux/amd64,linux/arm64 -t registry.example.com/shop/orders:1.4.2 --push .
```

The tag then points to a **list** with one image for each platform, and every machine takes the right one. Building a foreign platform by emulation is slow. In CI, use a runner of each kind or cross-compile.

### Cache in CI

Each CI machine starts empty. Store the cache in the registry:

```
docker buildx build \
  --cache-from type=registry,ref=registry.example.com/shop/orders:cache \
  --cache-to type=registry,ref=registry.example.com/shop/orders:cache,mode=max \
  -t registry.example.com/shop/orders:sha-9f2c1ab --push .
```

`mode=max` also saves the layers of the build stages.

### Cleaning up

A lifecycle rule deletes untagged images after some days, and old builds after 90. Keep everything that's running or that you might roll back to.

### Pull limits

Docker Hub limits how many images you can load without paying. In a cluster with many nodes that becomes `ImagePullBackOff`. Use a **pull-through cache** or copy base images into your own registry.
#pit
Deploying `latest` :: Two nodes can run different versions with the same name.
Overwriting a tag that was released :: "It worked yesterday" can't be checked any more.
Deleting old images by age only :: The one that has been running for half a year is among them.
Registry password in every project :: Use OIDC in CI and the node's identity in the cluster.
#iq
How do you tag images? :: With the commit for each build and a version for releases. Deployments use an unchangeable tag or the digest.
What is a multi-platform image? :: One name that points to several images. The client takes the one for its architecture.
How do you speed up Docker builds in CI? :: With a cache in the registry, a good order in the Dockerfile, and base images that are nearby.
What's the difference between a registry and a repository? :: The registry is the server. A repository is one image name in it with all its tags.
How do you avoid Docker Hub limits? :: Sign in, use a pull-through cache, or keep copies of the base images in our own registry.
#take
- A commit tag for every build.
- Promote, don't rebuild.
- Immutable tags for releases.
- Cache in the registry for CI.
#check
Staging tested sha-9f2c1ab. How does the same image become 1.4.2? || Build again with a new tag || *Give the same digest a second tag || Rename the Dockerfile || docker commit :: The content stays identical.
#cards
Tag that can't be overwritten :: Immutable tag
Build for amd64 and arm64 :: `docker buildx build --platform …`
Local copy of a foreign registry :: Pull-through cache

@@ dk-secure | Small and secure images
#why
"How would you make this image safe for production?" is a list question. The best answers give the reason with each point.
#model
A production image is a **packed lunch, not a kitchen**. Whoever breaks in should find no knives: no shell, no compiler, no package manager.
#body
### The list

1. **Small base.** `slim`, `alpine` or **distroless**. Fewer programs mean fewer known holes.
2. **Not root.** `USER 10001` in the Dockerfile.
3. **No extra rights.** `--cap-drop ALL`, `--security-opt no-new-privileges`, `--read-only`.
4. **Fixed versions.** Base image with version and digest, updated by a bot.
5. **Scan in CI.** Trivy, Grype or Docker Scout, for the image and its packages.
6. **No secrets** in layers, variables or the repository.
7. **Sign it** and add an **SBOM**, the list of everything inside.

### Distroless

```
FROM golang:1.27 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -o /app ./cmd/server

FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=build /app /app
ENTRYPOINT ["/app"]
```

There's no shell in the final image. For debugging, start a second container in the same network and process space. In Kubernetes that's `kubectl debug`.

### Alpine or slim?

Alpine is very small, but it uses **musl** instead of glibc. Some ready-built Python and Node packages don't fit, and then they're compiled slowly or behave differently. `slim` is the calmer choice.

### The Docker socket

Whoever can use `/var/run/docker.sock` can start a container with the host's whole disk. So it's the same as **root on the host**. Don't mount it into containers.
#pit
`--privileged` because something didn't work :: It removes nearly all isolation. Find the one capability you need.
A scanner with 300 findings that nobody reads :: Block only on serious holes that have a fix, and update the base regularly.
Base images that are never rebuilt :: The code didn't change, but new holes appear every week. Rebuild on a schedule.
Root in the container "is only root in the container" :: With a kernel hole or a mounted folder it's root on the host.
#iq
How do you secure a container image? :: Small base, not root, fixed versions, scans in CI, no secrets in layers, read-only file system and as few rights as possible.
Why shouldn't a container run as root? :: If an attacker breaks out or gets to a mounted folder, they have root rights on the host.
What is a distroless image? :: An image with only the app and its runtime: no shell and no package manager. An attacker has fewer tools, and scanners find less.
Alpine vs Debian slim? :: Alpine is smaller but uses musl, which causes problems with some packages. Slim is larger and more compatible.
What is an SBOM? :: A list of all components in an image. When a new hole is published, you can see at once which images contain the package.
Why is mounting the Docker socket dangerous? :: It gives full control over the Docker daemon, and with it over the host.
#take
- Less in the image, less to attack.
- `USER` and `--read-only`.
- Scan, and rebuild regularly.
- The Docker socket equals root.
#check
A distroless container has no shell. How do you look inside in Kubernetes? || Install bash at runtime || *kubectl debug with a temporary container || docker cp of the node || It's impossible :: The debug container shares the pod's namespaces.
Why rebuild an image when the code didn't change? || To get a new tag || *To get security fixes of the base image || To clear the cache || Registries delete old images :: New holes are found in old packages.
#cards
List of everything in an image :: SBOM
Take away all special rights :: `--cap-drop ALL`
C library in Alpine :: musl

@@ dk-review | Review this Dockerfile
#why
You get a Dockerfile with ten problems and five minutes. It's the most common practical Docker task, and you can prepare for it completely.
#model
Read it like an **editor**: first what's dangerous, then what's slow, and style at the end.
#body
### The file

```
FROM node:latest
COPY . /app
WORKDIR /app
ENV DB_PASSWORD=s3cret
RUN npm install
RUN apt-get update
RUN apt-get install -y vim curl
RUN npm run build
EXPOSE 3000
CMD npm start
```

Find at least eight problems before you go on.

?> **Dangerous:** the password is in the image and in its history. The app runs as root. `node:latest` can be another version tomorrow. **Slow or unreliable:** `COPY .` before the installation destroys the cache. `npm install` instead of `npm ci`. `apt-get update` in its own layer gets old. **Too large:** `vim`, build tools and dev packages stay inside, and there's only one stage. **Stopping:** `CMD npm start` runs through a shell and npm, so SIGTERM may not arrive. A `.dockerignore` is missing too.

### A better version

```
# syntax=docker/dockerfile:1
FROM node:26-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:26-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER 1000
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

The password comes from a secret when the container starts.

### The same for Python

```
FROM python:3.14-slim AS build
WORKDIR /app
RUN python -m venv /venv
COPY requirements.txt ./
RUN /venv/bin/pip install --no-cache-dir -r requirements.txt

FROM python:3.14-slim
WORKDIR /app
ENV PATH="/venv/bin:$PATH" PYTHONUNBUFFERED=1
COPY --from=build /venv /venv
COPY app ./app
USER 10001
CMD ["gunicorn", "-b", "0.0.0.0:8000", "app.main:app"]
```

`PYTHONUNBUFFERED=1` makes logs appear immediately. The virtual environment is copied as a whole, without pip's tools for building.

### How to present it

1. Say your order: security, correctness, speed, size.
2. Give the **reason** for each point.
3. Name one thing that depends on the situation, such as Alpine or distroless.
#pit
Only talking about size :: A password in the image is worse than 200 MB too much.
Changing everything without reasons :: "Because it's best practice" isn't an answer.
`USER` before `RUN apt-get` :: Then the rights are missing. Install first, change the user afterwards.
#iq
What do you look at first in a Dockerfile? :: Secrets and the user, then fixed versions, then the order for the cache, then the size and the start command.
Why `npm ci` instead of `npm install`? :: It installs exactly what's in the lockfile and fails if it doesn't match. So builds are repeatable.
Why a numeric user id? :: Kubernetes can check `runAsNonRoot` only if it knows the number.
Why not `npm start` in CMD? :: npm and a shell stand between Docker and the app, and signals may get lost. It also uses a little more memory.
Why `PYTHONUNBUFFERED=1`? :: Otherwise Python holds back output, and after a crash the last log lines are missing.
#take
- Security, correctness, speed, size.
- A reason for every point.
- Secrets at start, not in the build.
- Start the app directly.
#check
Which problem in the first file is the most urgent? || EXPOSE is missing a protocol || vim is installed || *The password is in the image || There are too many layers :: Everyone who can load the image can read it. Change the password too.
#cards
Show every layer of an image :: `docker history`
Logs from Python immediately :: `PYTHONUNBUFFERED=1`
Order of a review :: Security, correctness, speed, size

@@ dk-trouble | Docker problems and exit codes
#why
Scenario questions test real use: "the container restarts all the time", "the build is slow", "it doesn't stop". Each one has a short diagnosis.
#model
The exit code is the container's **last word**. Read it before you guess.
#body
### Exit codes

| Code | Meaning |
|---|---|
| 0 | Finished normally. The main process had nothing more to do |
| 1 | An error in the app |
| 126 | The file can't be executed |
| 127 | The command wasn't found |
| **137** | Killed with SIGKILL (128 + 9), often **out of memory** |
| 139 | Crash with SIGSEGV (128 + 11) |
| **143** | Ended by SIGTERM (128 + 15): a normal stop |

`docker inspect -f '{{.State.OOMKilled}} {{.State.ExitCode}}' api` says whether memory was the reason.

### Say the diagnosis before you open it

**1. `docker stop` always takes exactly ten seconds.**

?> The app doesn't react to SIGTERM, and Docker sends SIGKILL after ten seconds. Either a shell is PID 1 (use the list form of `CMD`), or the app has no handler for the signal. As PID 1, a process isn't stopped by SIGTERM unless it handles it. `--init` also helps.

**2. "exec format error" on the server.**

?> The image was built for another architecture, usually arm64 on a Mac for an amd64 server. Build with `--platform linux/amd64` or for both.

**3. "exec /entrypoint.sh: no such file or directory", but the file is there.**

?> The program in the first line is missing, such as `/bin/bash` in Alpine. Or the file has Windows line ends. Use `#!/bin/sh` and save with LF.

**4. "permission denied" when writing into a volume.**

?> The container runs as another user than the owner of the folder. Change the owner on the host or in the image, or run with the matching user id.

**5. The container exits with 0 straight away.**

?> The main process is finished. Often it started a service in the background. The main process must stay in the foreground, for example `nginx -g 'daemon off;'`.

**6. The build sends 2 GB "build context".**

?> `.dockerignore` is missing, so `node_modules`, `.git` or data are sent too.
#pit
Reading 137 as "someone stopped it" :: Check `OOMKilled` and the memory limit first.
Raising the memory limit again and again :: If the memory grows without end, it's a leak.
`docker system prune -a --volumes` on a server :: It also deletes volumes that no container uses at the moment.
#iq
What does exit code 137 mean? :: The process got SIGKILL. Usually it used more memory than its limit, or it didn't react to SIGTERM in time.
Why does PID 1 matter in a container? :: The kernel doesn't apply default signal actions to it, so without a handler SIGTERM does nothing. It also has to collect finished child processes. `--init` adds a small program that does both.
A container keeps restarting. What do you do? :: Logs of the last run, exit code, `OOMKilled`, then configuration and dependencies. If needed, I start the image with a shell and run the command by hand.
How do you speed up slow builds in CI? :: Better order in the Dockerfile, a `.dockerignore`, and a cache that's shared between runs, for example `--cache-to` and `--cache-from` with the registry.
How do you reduce disk usage by Docker? :: `docker system df` shows what's large. `docker image prune` and `docker builder prune` remove unused images and cache. I'm careful with volumes.
#take
- Exit code first, then logs.
- 137 is often memory.
- PID 1 must handle SIGTERM.
- Check architecture and line ends.
#check
Exit code 127. What do you check? || Memory || *The command or its path || The network || The volume :: The program wasn't found.
docker stop takes ten seconds each time. What's the cause? || The network is slow || *SIGTERM isn't handled, so SIGKILL follows || The image is too big || The volume is locked :: Use the list form of CMD and handle the signal.
#cards
128 + 9 :: 137, killed
Small init process for PID 1 :: `docker run --init`
"exec format error" :: Wrong CPU architecture
