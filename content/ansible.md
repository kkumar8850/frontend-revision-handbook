@@ an-core | Ansible basics: inventory, playbooks, modules
#why
Ansible is in most DevOps job descriptions with real servers. The first questions are "how does it work without an agent?" and "what does idempotent mean?"
#model
Ansible is a **visiting craftsman with a checklist**. He comes by SSH, looks at each point, fixes only what's wrong, and leaves nothing behind.
#body
### The parts

| Term | Meaning |
|---|---|
| **Control node** | The computer where Ansible runs |
| **Inventory** | The list of servers, in groups |
| **Module** | A tool for one task: `apt`, `copy`, `service` |
| **Task** | One call of a module |
| **Play** | Tasks for one group of hosts |
| **Playbook** | A file with one or more plays |

No agent is installed. Ansible copies small Python programs over SSH, runs them and removes them. Servers need Python and an SSH login.

```
# inventory.ini
[web]
web1.example.com
web2.example.com

[db]
db1.example.com

[prod:children]
web
db

[web:vars]
http_port=8080
```

```
- name: Set up the web servers
  hosts: web
  become: true
  vars:
    app_user: shop
  tasks:
    - name: Create the user
      ansible.builtin.user:
        name: "{{ app_user }}"
        system: true

    - name: Write the configuration
      ansible.builtin.template:
        src: app.conf.j2
        dest: /etc/shop/app.conf
        owner: "{{ app_user }}"
        mode: "0640"
      notify: Restart the app

    - name: Start the app at boot
      ansible.builtin.systemd_service:
        name: shop
        enabled: true
        state: started

  handlers:
    - name: Restart the app
      ansible.builtin.systemd_service:
        name: shop
        state: restarted
```

### Idempotent

The task says which **state** you want. If it's already there, the result is `ok` and nothing happens. Otherwise it's `changed`. A second run should show `changed=0`.

A **handler** runs once at the end of the play, and only if a task reported a change.

### Commands

```
ansible all -i inventory.ini -m ping
ansible-playbook -i inventory.ini site.yml --check --diff
ansible-playbook -i inventory.ini site.yml --limit web1.example.com
```

`--check --diff` shows what would change. It's the plan of Ansible.
#pit
`shell` and `command` for everything :: They always report `changed`. Use a real module, or add `creates:` or `changed_when:`.
A handler doesn't run after an error :: The play stopped before its end. The next run sees no change any more, so the restart never happens. Use `--force-handlers` or fix it by hand.
`mode: 644` without quotes :: YAML can read it as a normal number. Write `"0644"`.
`ping` as a network test :: The `ping` module tests the login and Python, not ICMP.
#iq
How does Ansible work without an agent? :: It connects over SSH, copies small programs to the server, runs them with Python and reads their result as JSON.
What does idempotent mean in Ansible? :: You can run a playbook again and again, and it only changes what differs from the desired state.
What is a handler? :: A task that's started by `notify`, runs once at the end of the play, and only if something changed. Typical for restarting a service.
Playbook vs play vs task vs role? :: A playbook contains plays, a play connects hosts with tasks, a task calls a module, and a role is a reusable package of tasks, files and defaults.
Ad-hoc command vs playbook? :: Ad-hoc is one quick command on many servers. A playbook is stored, reviewed and repeatable.
What does `become` do? :: It runs tasks as another user, normally root through sudo.
#take
- SSH and Python, no agent.
- Describe states, not commands.
- Handlers run once and only after changes.
- `--check --diff` before the real run.
#check
A task uses shell: useradd shop. What's the problem on the second run? || Nothing || *It fails, because the user already exists || It's skipped || It runs faster :: The user module checks first.
Three tasks notify the same handler. How often does it run? || Never || *Once || Three times || After each task :: At the end of the play.
#cards
Show changes without making them :: `--check --diff`
List of servers and groups :: Inventory
Run tasks as root :: `become: true`
#play Why idempotent tasks matter
// Each task looks first and changes only what's wrong.
const server = { users: ['root'], files: {}, services: {} };

const modules = {
  user: ({ name }) => server.users.includes(name) ? 'ok' : (server.users.push(name), 'changed'),
  copy: ({ dest, content }) => server.files[dest] === content ? 'ok' : (server.files[dest] = content, 'changed'),
  service: ({ name, state }) => {
    if (state === 'restarted') { server.services[name] = 'started'; return 'changed'; }
    return server.services[name] === state ? 'ok' : (server.services[name] = state, 'changed');
  },
  shell: ({ run }) => { run(); return 'changed'; },        // never looks
};

function play(tasks, handlers) {
  const notified = new Set(), count = { ok: 0, changed: 0 };
  for (const [name, module, args, notify] of tasks) {
    const result = modules[module](args);
    count[result]++;
    if (result === 'changed' && notify) notified.add(notify);
    console.log(result.padEnd(8), name);
  }
  for (const h of notified) { modules[handlers[h][0]](handlers[h][1]); console.log('handler ', h); }
  console.log(`ok=${count.ok} changed=${count.changed}\n`);
}

let log = 0;
const tasks = [
  ['Create the user', 'user', { name: 'shop' }],
  ['Write the config', 'copy', { dest: '/etc/shop.conf', content: 'port=8080' }, 'restart shop'],
  ['Start the app', 'service', { name: 'shop', state: 'started' }],
  ['Shell command', 'shell', { run: () => log++ }],
];
const handlers = { 'restart shop': ['service', { name: 'shop', state: 'restarted' }] };

console.log('## first run'); play(tasks, handlers);
console.log('## second run: only the shell task changes again'); play(tasks, handlers);
server.files['/etc/shop.conf'] = 'edited by hand';
console.log('## somebody edited the file'); play(tasks, handlers);

@@ an-vars | Variables, conditions and templates
#why
"Where does this value come from?" is the most annoying question in Ansible, and a popular one in interviews. You don't need all levels by heart, only the order of the important ones.
#model
Variables are **notes stuck on top of each other**. The top one counts. Role defaults are at the very bottom, and what you type on the command line is on top.
#body
### Who wins

From weak to strong, the ones that matter:

1. `defaults/main.yml` of a role
2. `group_vars/all`
3. `group_vars/web`
4. `host_vars/web1.example.com`
5. `vars:` in the play
6. `vars/main.yml` of a role
7. `set_fact` and `register`
8. `-e key=value` on the command line: **always wins**

Values that users should change belong in `defaults`. Values that must stay the same belong in `vars`.

### Facts

At the start, Ansible collects information about each server: `ansible_facts['os_family']`, memory, addresses. `gather_facts: false` saves time if you don't need them.

### Conditions, loops and results

```
- hosts: web
  become: true
  tasks:
    - name: Install packages on Debian
      ansible.builtin.apt:
        name: "{{ item }}"
        state: present
      loop: [nginx, curl]
      when: ansible_facts['os_family'] == 'Debian'

    - name: Read the version
      ansible.builtin.command: nginx -v
      register: nginx_version
      changed_when: false

    - name: Wait until the app answers
      ansible.builtin.uri:
        url: http://localhost:8080/health
      register: health
      until: health.status == 200
      retries: 10
      delay: 3
```

- `register` stores the result of a task.
- `changed_when: false` marks a task that only reads.
- `until` repeats until it works.

### Templates

Jinja2 fills in values:

```
# app.conf.j2
port = {{ http_port | default(8080) }}
{% for host in groups['db'] %}
database = {{ host }}
{% endfor %}
```

### Errors

```
- hosts: web
  tasks:
    - block:
        - name: Deploy
          ansible.builtin.command: /opt/shop/deploy.sh
      rescue:
        - name: Go back
          ansible.builtin.command: /opt/shop/rollback.sh
      always:
        - name: Back into the load balancer
          ansible.builtin.command: /opt/shop/enable.sh
```

`block`, `rescue` and `always` are like `try`, `catch` and `finally`.
#pit
The same variable in five places :: Nobody knows which one counts. Define each value once, or in `defaults` plus one exception.
`when: "{{ x }}"` :: `when` is already an expression. Write `when: x`.
A value that begins with `{{` without quotes :: YAML takes it for a dictionary. Put the whole value in quotes.
`ignore_errors: true` everywhere :: Real errors go unnoticed. Use `failed_when` with an exact condition.
#iq
Which variable wins in Ansible? :: Extra vars from the command line always win, role defaults are the weakest. In between, host_vars beat group_vars, and these beat `all`.
`defaults` vs `vars` in a role? :: Both contain values. `defaults` are easy to override and are the settings of a role. `vars` are strong and meant for internal values.
What are facts? :: Information about the server that Ansible collects at the start, such as the operating system and addresses.
What does `register` do? :: It stores the result of a task in a variable, so that later tasks can use its output or status.
How do you handle errors in a playbook? :: With `block`, `rescue` and `always`, and with `failed_when` for exact conditions.
`import_tasks` vs `include_tasks`? :: `import` is read at the start and is static. `include` is loaded during the run and can depend on variables.
#take
- `-e` is strongest, `defaults` weakest.
- One place for each value.
- `changed_when: false` for reading tasks.
- `block` and `rescue` for errors.
#check
A value is set in role defaults, in group_vars/all and in host_vars. Which one counts? || Role defaults || group_vars/all || *host_vars || The last one read :: The closer to the host, the stronger.
A task runs df -h and always shows "changed". What do you add? || ignore_errors: true || *changed_when: false || become: false || notify :: It only reads.
#cards
Strongest way to set a variable :: `-e key=value`
Try, catch, finally in Ansible :: `block`, `rescue`, `always`
Template language of Ansible :: Jinja2

@@ an-roles | Roles, Vault and structure
#why
"How do you organise a large Ansible project, and where are the passwords?" shows whether you've used it beyond one playbook.
#model
A role is a **moving box with a label**. Everything for "nginx" is in one box, always in the same order, and you can carry it into any flat.
#body
### A role

```
roles/nginx/
  defaults/main.yml     settings with default values
  tasks/main.yml        what happens
  handlers/main.yml     restarts
  templates/            Jinja2 files
  files/                fixed files
  meta/main.yml         dependencies
```

```
# site.yml
- hosts: web
  become: true
  roles:
    - common
    - role: nginx
      vars: { nginx_port: 8080 }
```

Start every variable of a role with its name, such as `nginx_port`. There are no separate namespaces, and `port` in two roles collides.

**Collections** are packages with roles and modules, such as `community.postgresql`. List them with a version in `requirements.yml`, and install them with `ansible-galaxy collection install -r requirements.yml`.

### The whole project

```
inventories/
  staging/  hosts.yml  group_vars/
  prod/     hosts.yml  group_vars/
roles/
site.yml
requirements.yml
ansible.cfg
```

Each environment has its own inventory. So you can't hit production by mistake with the staging file.

### Vault

```
ansible-vault create group_vars/prod/vault.yml
ansible-vault edit group_vars/prod/vault.yml
ansible-playbook site.yml --vault-password-file ~/.vault_pass
```

The file is encrypted in Git. A good habit: `vault_db_password` in the encrypted file, and `db_password: "{{ vault_db_password }}"` in the open one. So a search finds every variable.

Vault encrypts **files**. It doesn't rotate secrets, and nobody sees who read them. For that you need HashiCorp Vault or a cloud service, which Ansible can read with a lookup.

Add `no_log: true` to tasks with secrets. Otherwise they can appear in the output.

### Dynamic inventory

In the cloud, servers come and go. A plugin asks AWS or Azure for the current list and groups it by tags:

```
# aws_ec2.yml
plugin: amazon.aws.aws_ec2
regions: [ap-south-1]
filters: { instance-state-name: running }
keyed_groups:
  - { key: tags.Role, prefix: role }
```

### Testing

`ansible-lint` finds bad habits, `--syntax-check` finds typing mistakes, and **Molecule** runs a role in a container, twice: the second run must change nothing.
#pit
One huge playbook :: Nobody dares to change it. Cut it into roles.
The vault password in the repository :: Then the encryption is worth nothing.
A static IP list in an autoscaling world :: It's wrong after an hour. Use a dynamic inventory.
Collections without a version :: A new major version changes your servers by surprise.
#iq
What is a role? :: A fixed folder structure with tasks, handlers, templates and defaults for one purpose. It can be reused and shared.
What is Ansible Vault? :: Encryption of files or single values with a password, so that secrets can be in Git.
Ansible Vault vs HashiCorp Vault? :: Ansible Vault encrypts files. HashiCorp Vault is a server that hands out secrets, with permissions, logs and an expiry time.
What is a dynamic inventory? :: A plugin that asks a source, such as AWS, for the servers at the start of each run, and creates groups from their tags.
How do you test roles? :: Lint, syntax check, and Molecule in a container, including a second run that must show no changes.
What is Ansible Galaxy? :: The public place for roles and collections, and the command that installs them.
#take
- One role, one purpose.
- Prefix variables with the role's name.
- An inventory for each environment.
- Vault for files, a secret server for more.
#check
Two roles use the variable port. What can happen? || Nothing, each role has its own || *One value is used for both || An error at the start || The larger one wins :: Variables aren't separated by role, so use prefixes.
A task prints a password in the CI log. What's missing? || become || *no_log: true || Vault || register :: Vault only protects the file.
#cards
Encrypt a file for Git :: `ansible-vault`
Test a role in a container :: Molecule
Version list for collections :: `requirements.yml`

@@ an-scale | Rolling updates and many servers
#why
"You have 200 servers and must update them without downtime" is the question where Ansible knowledge becomes practical.
#model
Don't repair **all lifts at the same time**. Take one out, put up the sign, repair it, test it, and only then take the next one.
#body
### A rolling update

```
- name: Update the app
  hosts: web
  become: true
  serial: ["1", "25%"]
  max_fail_percentage: 10

  pre_tasks:
    - name: Take the server out of the load balancer
      ansible.builtin.command: /usr/local/bin/lb disable {{ inventory_hostname }}
      delegate_to: lb1.example.com

  tasks:
    - name: Install the new version
      ansible.builtin.apt:
        name: "shop={{ shop_version }}"
        state: present
        update_cache: true
      notify: Restart the app

    - name: Restart now and not at the end
      ansible.builtin.meta: flush_handlers

    - name: Wait until it's healthy
      ansible.builtin.uri: { url: "http://localhost:8080/health" }
      register: health
      until: health.status == 200
      retries: 20
      delay: 3

  post_tasks:
    - name: Put it back
      ansible.builtin.command: /usr/local/bin/lb enable {{ inventory_hostname }}
      delegate_to: lb1.example.com

  handlers:
    - name: Restart the app
      ansible.builtin.systemd_service: { name: shop, state: restarted }
```

| Setting | Effect |
|---|---|
| `serial` | First 1 server, then 25% at a time |
| `max_fail_percentage` | Stop when too many fail in one group |
| `delegate_to` | Run this task on another machine |
| `run_once` | Only once for all, such as a database migration |

### Making it faster

- `forks` in `ansible.cfg`: the default is **5 servers at a time**. 50 is fine for a strong control node.
- `pipelining = true` saves SSH operations.
- Turn off facts, or cache them.
- Install packages as one list instead of in a loop.
- `strategy: free` doesn't wait for the slowest server after each task.

### Ansible or something else?

| Task | Tool |
|---|---|
| Create networks and servers | Terraform |
| Configure existing servers | **Ansible** |
| Same server image for all | Packer, often with Ansible |
| Apps in containers | Kubernetes, not Ansible |
| Continuous correction by an agent | Puppet, Chef |

Ansible only acts when you start it. If somebody changes a server on Tuesday, it stays that way until the next run. A nightly run in check mode shows such differences.

For teams there's **AWX** or the Ansible Automation Platform: a web page, permissions, schedules and logs.
#pit
No `serial` :: All servers restart at once, and the service is down.
Handlers without `flush_handlers` :: The health check runs before the restart and tests the old version.
Migration without `run_once` :: It runs on every server at the same time.
Ansible as a deployment tool for Kubernetes :: It works, but Helm or GitOps do it better.
#iq
How do you update 200 servers without downtime? :: With `serial` in small groups: take them out of the load balancer, update, check their health, put them back, and stop when too many fail.
How do you make Ansible faster? :: More forks, pipelining, fewer facts, package lists instead of loops, and the free strategy where the order between servers doesn't matter.
What does `delegate_to` do? :: It runs a task for the current host on another machine, such as on the load balancer.
Ansible vs Puppet or Chef? :: Ansible needs no agent and pushes changes over SSH when you start it. Puppet and Chef use agents that fetch and correct the state regularly.
When do you use Ansible and when Terraform? :: Terraform creates the infrastructure and knows its state. Ansible configures the systems on it.
What does `run_once` do? :: The task runs on only one host of the group, for example for a migration.
#take
- `serial` for updates in groups.
- Check the health before the next one.
- `flush_handlers` before the check.
- Raise `forks` for many servers.
#check
An update with serial: 1 passes its health check, but the old version is still running. Why? || serial is too small || *The restart handler only runs at the end of the play || The cache is old || forks is 5 :: Use meta: flush_handlers before the check.
Ansible talks to only 5 servers at a time. What do you change? || serial || *forks || strategy || delegate_to :: The default of forks is 5.
#cards
Update in groups :: `serial`
Run a task on another machine :: `delegate_to`
Run waiting handlers now :: `meta: flush_handlers`
