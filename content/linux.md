@@ lx-files | Files, permissions and users
#why
Nearly every DevOps interview starts in a terminal. "What does 755 mean?" and "permission denied, what now?" are the warm-up questions.
#model
A file has **three locks**: one for the owner, one for the group and one for everyone else. Each lock has three keys: read, write and execute.
#body
### Reading ls -l

```
-rwxr-x---  1 app  web  2048 May  4 10:12 deploy.sh
```

| Part | Meaning |
|---|---|
| `-` | A file. `d` is a directory, `l` a link |
| `rwx` | The owner `app` may read, write and run it |
| `r-x` | The group `web` may read and run it |
| `---` | Everyone else: nothing |

Numbers add up: read 4, write 2, execute 1. So `rwxr-x---` is **750**.

```
chmod 750 deploy.sh        # set exactly
chmod u+x deploy.sh        # add execute for the owner
chown app:web deploy.sh    # owner and group
```

On a **directory**, `x` means you may enter it and `r` means you may list it. To open a file you need `x` on **every** directory above it.

### Where things are

| Path | Content |
|---|---|
| `/etc` | Configuration |
| `/var/log` | Logs |
| `/home`, `/root` | Users' files |
| `/tmp` | Temporary files |
| `/proc`, `/sys` | Live information from the kernel |

### Finding things

```
find /var/log -name '*.log' -size +100M -mtime +7
grep -rn "timeout" /etc/nginx
du -xh --max-depth=1 /var | sort -h
```

### Hard and soft links

A **soft link** is a signpost to a path. If the target goes away, it points to nothing. A **hard link** is a second name for the same data. The data stays until the last name is deleted.
#pit
`chmod 777` to fix "permission denied" :: Now everyone can change the file. Find out which user runs the process, and give only that one access.
Checking only the file :: The missing `x` is often on a directory above it. `namei -l /path/to/file` shows every step.
`rm -rf $DIR/` with an empty variable :: It becomes `rm -rf /`. Use `"${DIR:?}"`, which stops if it's empty.
Working as root all day :: One typing mistake can damage the system. Use your own user with `sudo`.
#iq
What does `chmod 644` mean? :: The owner can read and write, the group and others can only read. It's typical for normal files. 755 is typical for directories and programs.
What does `x` mean on a directory? :: You may enter it and reach the files inside. Without it, read access to the files doesn't help.
Hard link vs soft link? :: A hard link is another name for the same data on the same file system. A soft link stores a path, can cross file systems and breaks when the target is deleted.
What is the sticky bit? :: On a shared directory such as `/tmp`, only the owner of a file may delete it.
How do you find what fills a disk? :: `df -h` shows the full file system, and `du -xh --max-depth=1` shows the large directories step by step.
What is `umask`? :: The permissions that are taken away from new files. With 022, new files get 644 and new directories 755.
#take
- Owner, group, others: read 4, write 2, execute 1.
- `x` on every directory of the path.
- Never fix access with 777.
- Soft links point to a path, hard links to the data.
#check
Which number is rwxr-xr--? || 755 || *754 || 745 || 654 :: 7, then 4+1=5, then 4.
A web server can't read /srv/app/index.html with mode 644. What do you check next? || The size of the file || *The x permission on /srv and /srv/app || The soft links in /tmp || umask :: It must be able to enter each directory.
#cards
Permissions 750 in letters :: `rwxr-x---`
Show permissions of every part of a path :: `namei -l`
Delete protection in /tmp :: The sticky bit

@@ lx-proc | Processes, signals and systemd
#why
"How do you stop a process?" leads to signals, and signals lead to graceful shutdown, containers and Kubernetes. It's one chain.
#model
A signal is a **message to a process**. SIGTERM is a polite request: "please finish". SIGKILL doesn't talk to the process at all. The kernel removes it.
#body
### Signals

| Signal | Meaning | Can be handled? |
|---|---|---|
| `SIGTERM` (15) | Please stop. The default of `kill` | Yes |
| `SIGINT` (2) | Ctrl+C | Yes |
| `SIGHUP` (1) | Often: read the configuration again | Yes |
| `SIGKILL` (9) | Removed at once | **No** |

First SIGTERM, then wait, and SIGKILL only if nothing happens. With SIGKILL the program can't finish requests or close files.

### Looking at processes

```
ps aux --sort=-%mem | head      # who uses the most memory
pgrep -af node                  # find by name
ss -ltnp                        # who listens on which port
lsof -p 1234                    # open files of a process
```

A process in state **D** waits for a disk or network file system and can't be killed until that answers. A **zombie** (Z) has finished, but its parent hasn't collected the result. It uses no memory, only a number.

### systemd

A service is described by a unit file:

```
[Unit]
Description=Orders API
After=network-online.target

[Service]
User=app
WorkingDirectory=/srv/orders
EnvironmentFile=/etc/orders.env
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=2
MemoryMax=512M

[Install]
WantedBy=multi-user.target
```

```
systemctl daemon-reload
systemctl enable --now orders
systemctl status orders
journalctl -u orders -f --since "10 min ago"
```

`enable` starts it at boot, `start` starts it now. `--now` does both.

### Scheduled work

`0 3 * * 1` in cron means Monday at 03:00. The fields are minute, hour, day, month and weekday. systemd timers do the same, with logs in the journal and a catch-up after downtime.
#pit
`kill -9` as the first step :: Open requests are lost and files can be left half written. Send SIGTERM first.
Starting a server with `&` in the shell :: It may end with your session and nobody restarts it. Use a systemd service.
Changing a unit file without `daemon-reload` :: systemd still uses the old version.
A cron job that works by hand but not in cron :: Cron has a short `PATH` and no shell profile. Use full paths and write the output to a log.
#iq
SIGTERM vs SIGKILL? :: SIGTERM asks the process to stop, and the process can clean up. SIGKILL ends it immediately and can't be caught.
What is a zombie process? :: A process that has ended while its parent hasn't read its exit status. You fix or restart the parent, because the zombie itself is already dead.
How do you find which process uses port 8080? :: `ss -ltnp 'sport = :8080'` or `lsof -i :8080`.
What is the difference between a process and a thread? :: A process has its own memory. Threads belong to one process and share its memory.
What does systemd do? :: It starts services in the right order, restarts them, limits their resources and collects their logs.
What is load average? :: The average number of processes that run or wait for the CPU or disk, over 1, 5 and 15 minutes. Compare it with the number of cores.
#take
- SIGTERM first, SIGKILL last.
- `ss -ltnp` shows the listeners.
- Servers run as systemd services.
- `journalctl -u name` shows their logs.
#check
A process ignores kill -9. What's the likely state? || Z, zombie || *D, waiting for the disk || S, sleeping || T, stopped :: It can't be removed before the system call returns. A zombie is already dead.
What does systemctl enable do? || Starts the service now || *Starts it at every boot || Reloads the unit || Allows users to run it :: Add --now to do both.
#cards
Signal that can't be handled :: `SIGKILL` (9)
Logs of one service, live :: `journalctl -u name -f`
Load of 8 on 4 cores :: Twice as much work as the CPU can do

@@ lx-disk | Disks, file systems and boot
#why
"Add a disk to this server and make it survive a restart" is a real exercise in many Linux interviews. "What happens when Linux starts?" is its theoretical sister.
#model
A disk is an **empty field**. A partition is a fence, a file system is the rows you plant in, and mounting is the **path** that leads to the field.
#body
### Add a disk

```
lsblk                                  # which disks are there?
sudo mkfs.ext4 /dev/nvme1n1            # only on an EMPTY disk
sudo mkdir -p /data
sudo blkid /dev/nvme1n1                # shows the UUID
echo 'UUID=3f1c-example /data ext4 defaults,nofail 0 2' | sudo tee -a /etc/fstab
sudo mount -a                          # test before you restart
df -h /data
```

Use the **UUID** and not `/dev/nvme1n1`, because names can change. `nofail` lets the server start even if the disk is missing. `mount -a` finds a typing mistake now and not during the restart.

### Make it larger

In the cloud you first enlarge the disk, then the partition, then the file system:

```
sudo growpart /dev/nvme0n1 1
sudo resize2fs /dev/nvme0n1p1          # ext4; for XFS: xfs_growfs /
```

Both work while the system is running. XFS can't be made smaller.

### LVM

| Level | Meaning |
|---|---|
| Physical volume | A disk or partition |
| Volume group | A pool made of them |
| Logical volume | A flexible "partition" from the pool |

With LVM you add a disk to the pool and enlarge a volume without moving data.

### RAID in one line each

**RAID 0**: fast, no protection. **RAID 1**: mirrored. **RAID 5**: one disk may fail. **RAID 10**: mirrored and fast. RAID isn't a backup, because a deleted file is deleted on all disks.

### How Linux starts

1. **Firmware** (UEFI) finds the boot loader.
2. **GRUB** loads the kernel and the initramfs.
3. The **kernel** finds the hardware and mounts the root file system.
4. **systemd** starts as process 1 and brings up the services.

`systemd-analyze blame` shows what takes long. `journalctl -b -1 -p err` shows the errors of the start before.
#pit
`mkfs` on the wrong disk :: All data is gone. Check twice with `lsblk -f` whether a file system exists already.
A mistake in `/etc/fstab` :: The server doesn't start any more. Always run `mount -a` and use `nofail`.
Mounting over a folder with files :: The old files are hidden, but still use space.
Swap as a solution for too little memory :: It delays the problem and makes everything slow.
#iq
How do you add a disk permanently? :: Create a file system, mount it, add the UUID to `/etc/fstab` and test with `mount -a`.
What is LVM good for? :: Several disks form a pool. Volumes can grow and have snapshots without fixed partitions.
ext4 vs XFS? :: Both are solid. XFS is good with large files and parallel writing, but can't shrink. ext4 is simple and can do both.
What is an inode? :: The entry with the data about a file: owner, permissions, size and where the content is. The name is stored in the directory.
Describe the Linux boot process. :: Firmware, boot loader, kernel with initramfs, root file system, systemd, services.
What is swap? :: Disk space where the kernel puts memory pages that are rarely used. It prevents sudden failures but is much slower than memory.
#take
- UUID and `nofail` in fstab.
- `mount -a` before the restart.
- Disk, partition, file system: enlarge in this order.
- RAID isn't a backup.
#check
After enlarging a cloud disk, df still shows the old size. What's missing? || A restart of the app || *Enlarging the partition and the file system || A new UUID || More inodes :: growpart and then resize2fs or xfs_growfs.
#cards
Test fstab without a restart :: `mount -a`
Errors of the previous start :: `journalctl -b -1 -p err`
Process number 1 :: systemd

@@ lx-bash | Shell scripts that don't break
#why
Many interviews include a small script: count errors in a log, delete old files, check a service. How you handle quotes and errors shows your experience.
#model
A shell script is a **conveyor belt without an emergency stop**. If one step fails, the next one still runs, unless you install the stop yourself.
#body
### The first lines

```
#!/usr/bin/env bash
set -euo pipefail
```

| Option | Effect |
|---|---|
| `-e` | Stop when a command fails |
| `-u` | Stop when a variable isn't set |
| `-o pipefail` | A pipeline fails if **any** part fails |

### A complete example

```
#!/usr/bin/env bash
set -euo pipefail

backup_dir=${1:?usage: backup.sh DIR [DAYS]}
days=${2:-7}

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

log() { printf '%s %s\n' "$(date +%FT%T)" "$*" >&2; }

tar -czf "$work/data.tgz" -C "$backup_dir" .
mkdir -p "$backup_dir.archive"
mv "$work/data.tgz" "$backup_dir.archive/$(date +%F).tgz"

find "$backup_dir.archive" -name '*.tgz' -mtime +"$days" -print -delete
log "backup done"
```

- `${1:?message}` stops with a message if the argument is missing. `${2:-7}` gives a default.
- `trap … EXIT` always cleans up, also after an error.
- **Quote every variable**: `"$file"`. Without quotes, a space in a name makes two arguments.
- Messages go to `stderr` with `>&2`, so the output stays usable in a pipeline.

### Working with text

```
# the five addresses with the most requests
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -5

# number of 5xx answers per minute
awk '$9 ~ /^5/ {print substr($4, 2, 17)}' access.log | sort | uniq -c

sed -i 's/debug/info/' app.conf
```

`uniq` only finds duplicates that are **next to each other**. That's why `sort` comes first.

### Exit codes

`0` means success, and everything else is an error. `$?` holds the last one. `cmd1 && cmd2` runs the second only after success, and `cmd1 || cmd2` only after a failure.
#pit
`for f in $(ls)` :: It breaks with spaces in names. Use `for f in *.log`.
`cat file | grep x` with `set -e` :: `grep` without a match returns 1 and ends the script. Use `grep x file || true` if that's fine.
Passwords as arguments :: Everyone can see them in `ps`. Use an environment file or standard input.
Scripts of 500 lines :: Bash has few tools for data and tests. Switch to Python earlier.
#iq
What does `set -euo pipefail` do? :: It stops the script at the first error, at an undefined variable and at an error inside a pipeline.
`$@` vs `$*`? :: `"$@"` passes on every argument separately, also with spaces. `"$*"` joins all of them into one text.
`$(…)` vs `$((…))`? :: The first inserts the output of a command. The second calculates.
What do `>`, `>>` and `2>&1` do? :: `>` writes to a file and replaces it, `>>` appends, and `2>&1` sends the errors to the same place as the output.
How do you find the most frequent IPs in a log? :: `awk '{print $1}' access.log | sort | uniq -c | sort -rn | head`.
How do you stop a cron job from running twice at once? :: With `flock -n /tmp/job.lock command`. The second run ends immediately.
#take
- Start with `set -euo pipefail`.
- Quote all variables.
- `trap` for cleaning up.
- `sort` before `uniq`.
- Longer than a page: use Python.
#check
false | true runs with set -e but without pipefail. What happens? || The script stops || *It goes on, because the last command succeeded || A syntax error || It waits for input :: With pipefail the pipeline would fail.
Why does uniq -c show the same IP twice? || uniq is broken || The file is too large || *The lines weren't sorted first || -c counts pairs :: It only compares neighbours.
#cards
Default value for an argument :: `${1:-default}`
Clean up when the script ends :: `trap '…' EXIT`
All arguments, unchanged :: `"$@"`

@@ lx-ssh | SSH and server access
#why
Everyone uses SSH daily, so the questions go deeper: how do keys work, how do you get through a bastion, and how do you lock down a server?
#model
Your public key is a **padlock** that you can give to everyone. The private key opens it and never leaves your pocket.
#body
### Keys

```
ssh-keygen -t ed25519 -C "asha@laptop"
ssh-copy-id app@server1.example.com
```

The public key goes into `~/.ssh/authorized_keys` on the server. When you sign in, the server sends something to sign, and only the private key can do that. The key itself is never sent.

SSH is strict about permissions: `700` for `~/.ssh` and `600` for private keys and `authorized_keys`.

### ~/.ssh/config

```
Host bastion
  HostName bastion.example.com
  User asha

Host app-*
  User app
  ProxyJump bastion
  IdentityFile ~/.ssh/id_ed25519
```

`ssh app-1` then goes through the bastion by itself. Your private key stays on your computer.

### Tunnels

```
ssh -L 5433:db.internal:5432 bastion     # the remote database on local port 5433
ssh -R 8080:localhost:3000 server1       # your local app, reachable on the server
```

`-L` brings something from there to you. `-R` brings something from you to there.

### Copying

`rsync -avz --delete ./dist/ app@server1:/srv/app/` only sends what's different. With a slash at the end of `./dist/` the **content** is copied, without it the folder itself.

### Locking down a server

In `/etc/ssh/sshd_config`:

```
PermitRootLogin no
PasswordAuthentication no
AllowUsers app deploy
```

Check with `sshd -t`, reload, and **keep your session open** while you test a second one.

### At larger scale

Copying keys to 300 servers doesn't work: who removes them when somebody leaves? Better: **SSH certificates** with a short life, or access without SSH, such as AWS Session Manager. Both are tied to single sign-on and are logged.
#pit
Agent forwarding (`-A`) to strange servers :: An admin there can use your key while you're connected. Use `ProxyJump`.
The same private key for the whole team :: You can't see who it was, and can't lock out one person.
Accepting "host key changed" without thinking :: It can be a new server, or an attack. Check the fingerprint.
Moving the port and feeling safe :: It only reduces noise in the log. Keys and no passwords are what protects.
#iq
How does SSH key authentication work? :: The server knows the public key. The client signs a challenge with the private key, and the server checks the signature. No secret is sent.
What is a bastion host? :: A single, well-protected server through which you reach the private ones. With `ProxyJump` it happens automatically.
Local vs remote port forwarding? :: `-L` makes a remote service available locally. `-R` makes a local service available on the remote side.
How do you harden SSH? :: Only keys, no root, only certain users, reachable only from a VPN or bastion, current software, and logs.
"Permission denied (publickey)": how do you look for the reason? :: `ssh -v` shows which keys are offered. Then user name, `authorized_keys`, its permissions, and the log on the server.
#take
- The private key never leaves your computer.
- `ProxyJump` instead of agent forwarding.
- 700 for the folder, 600 for the keys.
- Test a second session before you close the first.
#check
You want to open the private database db:5432 with a local tool. Which option? || -R || *-L || -D || -A :: It forwards a local port through the bastion.
The key is correct, but the server refuses it. authorized_keys has mode 666. Why? || Wrong format || *SSH ignores files that others can write || The key is too long || DNS :: Use 600.
#cards
Jump through a bastion :: `ProxyJump`
Check the server's configuration :: `sshd -t`
Copy only differences :: `rsync -avz`

@@ lx-net | Networking: IP, ports, DNS and load balancers
#why
"What's the difference between TCP and UDP?", "how big is a /24?" and "L4 or L7?" appear in almost every DevOps interview, and you need them again for AWS and Kubernetes.
#model
An IP address is a **street address**, a port is the **flat number**, and DNS is the **phone book**. A firewall is the doorman who looks at all three.
#body
### Layers you need

| Layer | Examples | Typical tool |
|---|---|---|
| 7, application | HTTP, DNS | `curl`, `dig` |
| 4, transport | TCP, UDP, ports | `ss`, `nc` |
| 3, network | IP, routing | `ip route`, `ping`, `traceroute` |

**TCP** makes a connection, keeps the order and repeats lost data. **UDP** just sends: faster, without guarantees, used for DNS, video and HTTP/3 (QUIC).

### Subnets

In `10.0.1.0/24` the first 24 bits are the network. The other 8 bits are for hosts: 2⁸ = **256 addresses**. One number more halves it: `/25` has 128.

Private ranges are `10.0.0.0/8`, `172.16.0.0/12` and `192.168.0.0/16`. They aren't reachable from the internet. With **NAT** they share a public address to go out.

### DNS

| Record | Points to |
|---|---|
| `A`, `AAAA` | An IPv4 or IPv6 address |
| `CNAME` | Another name |
| `MX` | The mail server |
| `TXT` | Text, such as proof that you own the domain |
| `NS` | The responsible name servers |

The **TTL** says how long an answer may be cached. Lower it a day **before** you move a server.

```
dig +short example.com
dig +trace example.com
curl -sv --resolve example.com:443:203.0.113.7 https://example.com/
```

The last line tests a new server before you change DNS.

### Load balancers

- **Layer 4** forwards connections by address and port. Fast, and it doesn't look inside.
- **Layer 7** reads HTTP. It can route by path or host, end TLS and set headers.

They send traffic only to servers that pass the **health check**.
#pit
Connection refused or timeout? :: **Refused**: the machine answered, but nothing listens on the port. **Timeout**: no answer at all, often a firewall or a wrong route.
A service listens on 127.0.0.1 :: Only the machine itself can reach it. In a container it must be `0.0.0.0`.
"DNS is updated, but users see the old server" :: Caches keep the old answer until the TTL ends.
Networks that overlap :: Two networks with 10.0.0.0/16 can't be connected later. Plan the ranges.
#iq
TCP vs UDP? :: TCP has a connection, keeps the order and repeats lost packets. UDP sends without any of that, which is faster and enough for DNS, calls and QUIC.
How many addresses does a /26 have? :: 2⁶ = 64. Cloud providers keep some for themselves. AWS reserves five in each subnet.
What happens in the TCP handshake? :: SYN, SYN-ACK, ACK. After that both sides know that the other can send and receive.
Layer 4 vs layer 7 load balancer? :: Layer 4 works with addresses and ports. Layer 7 understands HTTP and can route by path, change headers and end TLS.
`A` record vs `CNAME`? :: An `A` record contains an address. A `CNAME` points to another name and can't be used at the root of a domain. Providers offer alias records for that.
What is NAT? :: Many private addresses share one public address for outgoing connections. The router remembers which answer belongs to whom.
#take
- Refused means closed port, timeout means blocked.
- Each step in the prefix halves or doubles the size.
- Lower the TTL before a move.
- L4 forwards, L7 understands HTTP.
#check
curl says "Connection refused". What's most likely? || The firewall drops packets || *No process listens on that port || DNS is wrong || The certificate expired :: A firewall that drops packets causes a timeout.
How many addresses are in 10.0.0.0/22? || 256 || 512 || *1,024 || 4,096 :: 32 − 22 = 10 bits, and 2¹⁰ = 1,024.
#cards
Addresses in a /24 :: 256
Test a new server before changing DNS :: `curl --resolve`
Listen on all interfaces :: `0.0.0.0`
#play Calculate a subnet
const toInt = ip => ip.split('.').reduce((n, p) => n * 256 + Number(p), 0);
const toIp = n => [24, 16, 8, 0].map(s => Math.floor(n / 2 ** s) % 256).join('.');

function subnet(cidr) {
  const [ip, prefix] = cidr.split('/');
  const size = 2 ** (32 - prefix);
  const first = Math.floor(toInt(ip) / size) * size;
  return { cidr, size, first: toIp(first), last: toIp(first + size - 1) };
}
const contains = (cidr, ip) => {
  const s = subnet(cidr);
  return toInt(ip) >= toInt(s.first) && toInt(ip) <= toInt(s.last);
};

for (const c of ['10.0.1.0/24', '10.0.1.200/26', '172.16.0.0/12']) {
  const s = subnet(c);
  console.log(`${c}: ${s.first} to ${s.last}, ${s.size} addresses`);
}
console.log('10.0.1.77 in 10.0.1.64/26?', contains('10.0.1.64/26', '10.0.1.77'));

// Split a /16 into /20 networks
const base = toInt('10.0.0.0');
console.log(Array.from({ length: 4 }, (_, i) => toIp(base + i * 2 ** 12) + '/20').join(', '), '…');

@@ lx-web | TLS, reverse proxies and Nginx
#why
Most production systems have a proxy in front. Interviewers ask what it does, how TLS works and what a 502 means.
#model
A reverse proxy is the **reception of a company**. Visitors only talk to reception. It checks them, sends them to the right office and hides how many offices there are.
#body
### A typical Nginx setup

```
upstream orders {
  server 10.0.1.10:3000;
  server 10.0.1.11:3000;
  keepalive 32;
}

server {
  listen 443 ssl;
  http2 on;
  server_name shop.example.com;
  ssl_certificate     /etc/ssl/shop.pem;
  ssl_certificate_key /etc/ssl/shop.key;

  location /api/ {
    proxy_pass http://orders;
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 30s;
  }

  location / {
    root /srv/shop;
    try_files $uri /index.html;
  }
}
```

`nginx -t` checks the file, and `nginx -s reload` loads it without closing connections.

### What the proxy does

It ends TLS, serves static files, spreads the load, compresses, limits requests and gives every app one address.

### TLS in four steps

1. The client says which versions and ciphers it knows.
2. The server sends its **certificate**.
3. The client checks it: right name, not expired, signed by a trusted authority.
4. Both agree on a key. From then on everything is encrypted.

TLS 1.3 needs one round trip for this. Certificates are renewed **automatically** with ACME (certbot, cert-manager), and their lifetime keeps getting shorter.

### Error codes at the proxy

| Code | Meaning |
|---|---|
| **502** | The app isn't running, or sent an invalid answer |
| **503** | No healthy server, or too busy |
| **504** | The app didn't answer in time |
#pit
A slash at the end of `proxy_pass` :: `proxy_pass http://orders/;` removes `/api/` from the path, and without the slash it stays. Test it.
The app sees only the proxy's address :: Send `X-Forwarded-For`, and let the app trust it only from the proxy.
A missing intermediate certificate :: Browsers may still work, while `curl` and phones fail. Send the full chain.
A forgotten certificate :: Renew automatically **and** alert 14 days before it expires.
#iq
Forward proxy vs reverse proxy? :: A forward proxy stands in front of clients and goes out for them, for example in a company network. A reverse proxy stands in front of servers and receives requests for them.
How does HTTPS work? :: The server proves its identity with a certificate. Both sides agree on a key, and the rest is encrypted and protected against changes.
What does 502 mean and how do you look into it? :: The proxy got no valid answer from the app. I check whether the app runs and listens on the right address and port, and then the logs of both.
What is SNI? :: The client sends the host name at the start of the TLS handshake, so one address can serve certificates for many domains.
What is TLS termination? :: Encryption ends at the load balancer or proxy. Behind it, traffic is plain or encrypted again, depending on your security needs.
What is mutual TLS? :: The client also shows a certificate. It's used between services.
#take
- The proxy handles TLS, routing and static files.
- 502 the app is broken, 504 the app is slow.
- `nginx -t` before every reload.
- Certificates renew automatically, with an alert.
#check
The proxy answers 504. What do you look at first? || The certificate || DNS || *Why the app is slow: its logs and database queries || The static files :: It ran into the read timeout.
Which header tells the app that the user came by HTTPS? || Host || X-Forwarded-For || *X-Forwarded-Proto || Connection :: Without it, the app may create http links or redirect in a loop.
#cards
Check an Nginx configuration :: `nginx -t`
App down behind a proxy :: 502 Bad Gateway
Many certificates on one IP :: SNI

@@ lx-cmds | Read the output: what's going on here?
#why
Some interviewers show a terminal and ask "what do you see?" It tests whether you can read numbers, not only whether you know commands.
#model
Every output has **one line that matters**. Find it first and ignore the rest.
#body
Say what you see, and what you'd do next.

**1. `top`**

```
load average: 14.2, 9.8, 4.1
%Cpu(s):  6.0 us, 3.0 sy, 0.0 id, 91.0 wa
```

The server has 4 cores.

?> The CPU is hardly calculating: 91% `wa` means waiting for the disk. The load is rising (4 → 10 → 14). Next: `iostat -x 1` and `iotop` to find the disk and the process that's writing.

**2. `free -m`**

```
        total   used   free  shared  buff/cache  available
Mem:     7950   2100    180      40        5670       5500
```

?> Everything is fine. Only 180 MB are `free`, but 5,500 MB are `available`, because the file cache can be given back.

**3. `ss -tan`**

```
State        Recv-Q  Send-Q   Local Address:Port
CLOSE-WAIT   1       0        10.0.1.5:3000      (2,914 lines like this)
```

?> The other side has closed the connection, but the app never does. That's a bug in the app: it forgets to close sockets. It ends with "too many open files". A lot of `TIME-WAIT`, on the other hand, is usually normal.

**4. `curl -v https://api.example.com`**

```
* Connected to api.example.com (203.0.113.7) port 443
* SSL certificate problem: unable to get local issuer certificate
```

?> DNS and network work. The server doesn't send the intermediate certificate, or the issuer is unknown to this machine. Check with `openssl s_client -connect api.example.com:443 -showcerts`.

**5. `dig`**

```
;; ->>HEADER<<- status: NXDOMAIN
```

?> The name doesn't exist. `SERVFAIL` would be something else: the responsible server has a problem. An empty answer with `NOERROR` means that the name exists, but not with this record type.

**6. `ls -l`**

```
-rw-r--r-- 1 root root  512 May  4 10:12 app.log
```

The app runs as user `app` and reports "permission denied".

?> Only root may write. Someone probably started the app once as root, and it created the file. `chown app:app app.log`, and always start it as its own user.

**7. `dmesg`**

```
Out of memory: Killed process 2214 (java) total-vm:9211412kB
```

?> The kernel ended Java because memory ran out. Either a leak, or the heap is set too large for this server. The `-Xmx` value plus other memory must fit.

**8. `vmstat 1`**

```
 r  b   swpd   free   si   so    us sy id wa
 9  0 812000  60000  4200 3900   20 15  5 60
```

?> `si` and `so` are permanently high: the server is swapping pages in and out. It needs more memory or fewer processes.
#pit
Reading only the first number of the load :: The three together show the direction: rising or falling.
Comparing load without the number of cores :: 8 is a lot on 2 cores and little on 32.
Saying what you see but not what you'd do :: Always add the next command.
#iq
What do the three load values mean? :: The average over 1, 5 and 15 minutes. If the first is the highest, the load is growing.
What does `wa` mean in top? :: The share of time in which the CPU had nothing to do because it was waiting for a disk.
CLOSE_WAIT vs TIME_WAIT? :: CLOSE_WAIT: the other side has closed and our app hasn't yet, which is often a bug. TIME_WAIT: closed normally, and the kernel keeps it for a short time.
NXDOMAIN vs SERVFAIL? :: NXDOMAIN: the name doesn't exist. SERVFAIL: the name server couldn't answer.
How do you see what a process is doing right now? :: `strace -p PID` shows system calls, `lsof -p PID` its files, and `perf top` where the CPU time goes.
#take
- Find the line that matters.
- Load only together with cores.
- `wa` is the disk, `si` and `so` are swap.
- Always name the next step.
#check
Thousands of connections are in CLOSE-WAIT. Who's the cause? || The clients || The firewall || *Our own app doesn't close them || DNS :: The other side has already closed.
#cards
Waiting for the disk in top :: `wa`
Name doesn't exist :: `NXDOMAIN`
Show the system calls of a process :: `strace -p`

@@ lx-trouble | "The server is slow": finding the cause
#why
The practical part of a DevOps interview is often a story: "users say the site is slow. What do you do?" They're looking for a method, not a list of commands.
#model
Be a **doctor, not a fortune teller**. First ask what hurts and since when. Then measure. Then treat one cause at a time.
#body
### Before you log in

- **What** exactly is slow, for whom and since when?
- What **changed**? A release, a config change, more traffic?
- Is it getting worse? If users suffer and there was a release, **roll back first** and search later.

### The four resources

| Resource | Command | Bad sign |
|---|---|---|
| CPU | `top`, `vmstat 1` | The run queue is longer than the number of cores |
| Memory | `free -h` | Little `available`, swapping |
| Disk | `iostat -x 1`, `df -h`, `df -i` | 100% busy or full |
| Network | `ss -s`, `sar -n DEV 1` | Many connections, errors |

In `top`, a high `wa` means the CPU waits for the disk. A high `st` in a virtual machine means that other machines take your CPU time.

### Four classic cases

**1. "No space left on device", but `df -h` shows space.**

?> The inodes are used up: `df -i` is at 100%. Usually there are millions of small files, such as sessions or cache entries.

**2. You deleted a 20 GB log, and the disk is still full.**

?> A process still has the file open. `lsof +L1` shows deleted files that are in use. Restart the process, or empty the file with `truncate -s 0` instead of deleting it.

**3. A process disappears without an error in its log.**

?> Probably the out-of-memory killer. `dmesg -T | grep -i "killed process"` or `journalctl -k` shows it. Find the leak or raise the limit.

**4. "Too many open files".**

?> Each connection and file needs a descriptor. Check `ls /proc/PID/fd | wc -l` and the limit in `/proc/PID/limits`. If the number keeps growing, the app doesn't close its connections.

### Follow the request

Browser, DNS, load balancer, app, database. Ask at each station: does it arrive, and how long does it take?

```
curl -o /dev/null -s -w 'dns %{time_namelookup} connect %{time_connect} tls %{time_appconnect} first byte %{time_starttransfer} total %{time_total}\n' https://example.com
```

A large gap before the first byte points to the app or the database.
#pit
Restarting everything at once :: The symptom may go away, and so do the traces. Save logs and a thread dump first, if users can wait.
"`free` shows almost no free memory" :: Linux uses free memory as a file cache. Look at `available`.
Changing five things at the same time :: You never learn which one helped.
Only looking at averages :: 1% of users can wait ten seconds while the average looks fine. Look at p95 and p99.
#iq
A server is slow. What do you do? :: Ask what's slow and what changed. Check CPU, memory, disk and network, then follow a request from the load balancer to the database. I change one thing at a time, and roll back first if a release is the likely cause.
High load but low CPU usage. Why? :: Processes are waiting for the disk or a network file system. They count in the load but use no CPU. `iostat` and `ps` with state D confirm it.
How do you see whether the OOM killer was active? :: In the kernel log, with `dmesg -T` or `journalctl -k`. It names the process and its memory.
How do you find out why a disk is full? :: `df -h` and `df -i`, then `du` from the top down, then `lsof +L1` for deleted files that are still open.
Site not reachable: where do you start? :: From outside to inside: DNS, port, TLS, load balancer health checks, app, database. Each test tells me which half to look at.
#take
- What changed?
- Roll back first, then look for the cause.
- CPU, memory, disk, network.
- `available`, not `free`.
- One change at a time.
#check
Load is 30 on 8 cores, CPU usage is 5%. What fits best? || Too many users || *Processes wait for disk or network storage || A DNS problem || The CPU is broken :: State D counts in the load.
df -h shows 60% used, but writing fails with "No space left on device". What do you check? || Memory || *df -i || Swap || The time :: The inodes may be used up.
#cards
Deleted files that still use space :: `lsof +L1`
Find out-of-memory kills :: `dmesg -T` or `journalctl -k`
Memory that programs can still get :: The `available` column of `free`
