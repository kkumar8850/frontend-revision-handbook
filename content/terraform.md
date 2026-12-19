@@ tf-core | Infrastructure as code with Terraform
#why
"What happens during plan and apply?" tests the basis. It's also the moment to say why you use code instead of clicking.
#model
Terraform is an **architect with three documents**: the plan you want (code), the book of what was built (state) and a look at the building (the real cloud). It compares them and writes a list of work.
#body
```
terraform {
  required_version = "~> 1.15"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = "ap-south-1"
}

variable "env" {
  type = string
  validation {
    condition     = contains(["staging", "prod"], var.env)
    error_message = "env must be staging or prod."
  }
}

data "aws_caller_identity" "current" {}

resource "aws_s3_bucket" "invoices" {
  bucket = "shop-invoices-${var.env}-${data.aws_caller_identity.current.account_id}"
}

resource "aws_s3_bucket_versioning" "invoices" {
  bucket = aws_s3_bucket.invoices.id
  versioning_configuration { status = "Enabled" }
}

output "bucket" {
  value = aws_s3_bucket.invoices.bucket
}
```

| Block | Meaning |
|---|---|
| `resource` | Terraform creates and manages it |
| `data` | Only read something that exists |
| `variable`, `output` | Input and output |
| `locals` | Names for intermediate values |

### The steps

1. `terraform init` loads providers and connects the state.
2. `terraform plan` reads the real state, compares it and shows what would change.
3. `terraform apply` does it.

| Sign in the plan | Meaning |
|---|---|
| `+` | Create |
| `~` | Change in place |
| `-/+` | **Delete and create again** |
| `-` | Delete |

The versioning block uses `aws_s3_bucket.invoices.id`. From this, Terraform knows the **order** and builds a graph. What doesn't depend on each other is created in parallel. You rarely need `depends_on`.

### Terraform and OpenTofu

Since 2023 Terraform has a more restrictive licence (BSL). **OpenTofu** is the open-source fork under the Linux Foundation. Language and commands are nearly the same, and some newer functions differ.
#pit
Not reading the plan :: `-/+` on a database means: the data is gone. Look for "must be replaced".
Changes by hand in the console :: The next apply takes them back, or fails.
No version limits :: A new major version of the provider changes things by surprise. Commit `.terraform.lock.hcl` as well.
`-target` as a habit :: You see only a part, and the rest drifts apart.
#iq
What is infrastructure as code? :: Infrastructure is described in files, versioned, reviewed and created automatically. Environments can be repeated, and every change has a history.
What happens during `terraform plan`? :: Terraform reads the state, asks the provider for the real objects, compares both with the code and shows the differences.
Declarative vs imperative? :: In Terraform you describe the result. A script describes the steps. Running Terraform twice changes nothing the second time.
`resource` vs `data`? :: A resource is created and managed. A data source only reads something that was created elsewhere.
How does Terraform know the order? :: From references between resources. It builds a dependency graph and works in parallel where possible.
Terraform vs OpenTofu vs CloudFormation? :: Terraform and OpenTofu work with many providers. CloudFormation is only for AWS, and AWS keeps its state. OpenTofu is the open-source fork of Terraform.
#take
- Code, state and reality are compared.
- Always read the plan.
- References give the order.
- Fix the versions.
#check
The plan shows -/+ for your database. What happens on apply? || It's renamed || It's changed in place || *It's deleted and created again || Nothing :: Find the attribute marked "forces replacement".
You need the ID of a VPC that another team created. What do you use? || resource || *data || output || locals :: A data source only reads.
#cards
Show changes without doing them :: `terraform plan`
File that fixes provider versions :: `.terraform.lock.hcl`
Open-source fork of Terraform :: OpenTofu
#play Build a tiny plan
// plan = compare the code with the state
const FORCES_NEW = new Set(['name', 'engine']);   // can't be changed in place

function plan(code, state) {
  const out = [];
  for (const [id, want] of Object.entries(code)) {
    const have = state[id];
    if (!have) { out.push(['+', id, 'create']); continue; }
    const changed = Object.keys(want).filter(k => want[k] !== have[k]);
    if (!changed.length) continue;
    const force = changed.filter(k => FORCES_NEW.has(k));
    out.push([force.length ? '-/+' : '~', id, changed.map(k => `${k}: ${have[k]} -> ${want[k]}${FORCES_NEW.has(k) ? ' (forces replacement)' : ''}`).join(', ')]);
  }
  for (const id of Object.keys(state)) if (!code[id]) out.push(['-', id, 'destroy']);
  return out;
}
function show(title, code, state) {
  console.log('## ' + title);
  const p = plan(code, state);
  for (const [sign, id, text] of p) console.log(sign.padStart(4), id, ' ', text);
  if (!p.length) console.log('     No changes.');
}

const code = {
  'db.main': { name: 'shop', engine: 'postgres', size: 'small' },
  'bucket.files': { name: 'shop-files' },
};
show('first run', code, {});

const state = structuredClone(code);              // after apply
show('run again', code, state);

code['db.main'].size = 'large';
delete code['bucket.files'];
show('bigger database, bucket removed from the code', code, state);

code['db.main'].name = 'webshop';
show('database renamed: look closely', code, state);

@@ tf-state | State: the part that goes wrong
#why
Most Terraform accidents happen with the state. "Where is it, who locks it, and what's in it?" is therefore a must in every interview.
#model
The state is the **land register**. The house exists without it, but nobody can prove whose it is any more. Terraform would build a second one next to it.
#body
### Why it exists

The state connects `aws_s3_bucket.invoices` in the code with the real bucket. Without it, Terraform doesn't know what it has created.

### Store it remotely

```
terraform {
  backend "s3" {
    bucket       = "shop-terraform-state"
    key          = "prod/network/terraform.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }
}
```

- **Remote**, so the team and CI use the same one.
- **Locked**, so two people don't write at the same time. `use_lockfile` locks in S3 itself. The old way with a DynamoDB table is deprecated.
- **Versioned**: turn on versioning for the bucket, so you can go back.
- **Protected**: the state often contains **passwords in plain text**. Few people may read it.

Newer versions have **ephemeral** values and write-only arguments that never reach the state.

### Split it

One state for everything is slow, and one mistake hits everything. Split by **environment** and by how often things change: network, data, apps. Another state can be read with a data source.

### Changing the state without an accident

| Task | Today | Before |
|---|---|---|
| Rename or move | `moved` block | `state mv` |
| Take over an existing resource | `import` block | `import` command |
| Forget without deleting | `removed` block | `state rm` |

```
moved {
  from = aws_s3_bucket.invoices
  to   = module.billing.aws_s3_bucket.invoices
}

import {
  to = aws_s3_bucket.legacy
  id = "shop-legacy-files"
}

removed {
  from = aws_s3_bucket.old_logs
  lifecycle { destroy = false }
}
```

The blocks are in the code, appear in the plan and can be reviewed.
#pit
State in Git :: No lock, and passwords in the history. Use a remote backend.
Renaming a resource without `moved` :: Terraform sees one deleted and one new resource.
`force-unlock` without asking :: Maybe somebody is in the middle of an apply. Check first who holds the lock.
Editing the state file by hand :: One wrong comma and nothing works. Use the blocks or commands.
#iq
What is the Terraform state? :: A file that connects the code with real resources and stores their attributes. The plan is calculated from it.
Why a remote backend? :: So that everyone uses the same state, with a lock, encryption and older versions.
How does locking work with S3? :: With `use_lockfile`, Terraform writes a lock file next to the state, and a second run has to wait or stops. DynamoDB isn't needed any more.
How do you bring an existing resource under Terraform? :: With an `import` block and the matching resource block. The plan must then show no changes. `-generate-config-out` can write a first version of the code.
How do you rename a resource without deleting it? :: With a `moved` block.
Someone deleted a resource in the console. What does Terraform do? :: During the plan it notices that the resource is missing, and suggests creating it again.
#take
- Remote, locked, versioned and protected.
- Secrets can be in the state.
- Small states limit the damage.
- `moved` instead of delete and create.
#check
Two engineers run apply at the same time without a lock. What can happen? || One is faster || *The state gets damaged or resources are created twice || Nothing || The code is merged :: That's why the backend locks it.
You rename aws_instance.web to aws_instance.app in the code. What does the plan show? || A rename || No changes || *Delete web and create app || An error :: Add a moved block.
#cards
Lock the state in S3 without DynamoDB :: `use_lockfile = true`
Take over an existing resource :: `import` block
Stop managing a resource but keep it :: `removed` with `destroy = false`

@@ tf-lang | Loops, conditions and lifecycle
#why
"`count` or `for_each`?" is the classic language question, because the wrong choice can delete servers.
#model
`count` gives out **queue numbers**: if number 1 leaves, everyone behind moves up. `for_each` gives out **name tags**: if Asha leaves, Ravi stays Ravi.
#body
### for_each instead of count

```
variable "queues" {
  type = map(object({
    retention = optional(number, 345600)
  }))
  default = {
    orders  = {}
    mails   = { retention = 86400 }
  }
}

resource "aws_sqs_queue" "this" {
  for_each                  = var.queues
  name                      = "shop-${each.key}"
  message_retention_seconds = each.value.retention
}

output "queue_urls" {
  value = { for name, q in aws_sqs_queue.this : name => q.url }
}
```

With `count` and a list of three names, you delete the **first** one. Then all indexes move up, and Terraform changes or replaces the other two. With `for_each`, each resource has a fixed key.

Use `count` only for "yes or no": `count = var.enabled ? 1 : 0`.

### lifecycle

| Setting | Effect |
|---|---|
| `create_before_destroy` | First the new one, then delete the old one |
| `prevent_destroy` | The plan fails if it would delete the resource |
| `ignore_changes` | Someone else may change it, such as autoscaling |
| `replace_triggered_by` | Replace when something else changes |

```
resource "aws_db_instance" "main" {
  identifier          = "shop"
  engine              = "postgres"
  instance_class      = "db.t4g.medium"
  allocated_storage   = 50
  username            = "app"
  password_wo         = var.db_password
  password_wo_version = 1
  deletion_protection = true

  lifecycle {
    prevent_destroy = true
    ignore_changes  = [allocated_storage]
  }
}
```

### Useful functions

`merge` for tags, `try` and `coalesce` for defaults, `templatefile` for configuration files, `jsonencode` for policies, `cidrsubnet("10.0.0.0/16", 8, 3)` gives `10.0.3.0/24`. Try them out with `terraform console`.

### Provisioners

`remote-exec` and `local-exec` run commands. They're the **last resort**: they aren't in the plan, and Terraform doesn't know their result. Better use a ready image, user data or a tool such as Ansible.
#pit
`for_each` over values that are only known after the apply :: Terraform needs the keys during the plan. Use fixed names as keys.
`ignore_changes = all` :: The resource is then hardly managed any more.
Sensitive variables and the state :: `sensitive = true` only hides the value in the output. It's still in the state.
Deep nested loops :: Nobody can read them in half a year. Calculate in `locals` first.
#iq
`count` vs `for_each`? :: `count` uses numbers, and deleting one in the middle moves all others. `for_each` uses keys, so the others stay untouched.
What does `create_before_destroy` do? :: When a resource must be replaced, the new one is created first. That avoids downtime if both can exist at the same time.
When do you use `ignore_changes`? :: When another system is allowed to change an attribute, such as the number of instances by autoscaling.
What is a dynamic block? :: It creates repeated nested blocks from a list, for example rules of a security group.
How do you protect a production database? :: `prevent_destroy` in Terraform, deletion protection in AWS, backups in another account and a review of each plan.
Why avoid provisioners? :: They're outside the model of Terraform: not in the plan, hard to repeat, and they fail halfway.
#take
- `for_each` with fixed keys.
- `count` only for on and off.
- `prevent_destroy` for data.
- `sensitive` doesn't protect the state.
#check
A list of 3 servers uses count. You remove the first entry. What does the plan show? || One server is deleted || *More servers are changed or replaced || Nothing || An error :: The indexes move. for_each avoids it.
Autoscaling changes the number of instances, and Terraform always sets it back. What helps? || prevent_destroy || *ignore_changes for this attribute || count || depends_on :: Terraform then leaves the value alone.
#cards
Optional resource :: `count = var.enabled ? 1 : 0`
Subnet 3 as /24 from a /16 :: `cidrsubnet("10.0.0.0/16", 8, 3)`
Try out expressions :: `terraform console`

@@ tf-modules | Modules and environments
#why
"How do you structure Terraform for dev, staging and production?" has several good answers. Interviewers want to hear the advantages and the price.
#model
A module is a **prefabricated bathroom**. The outside has only a few connections (variables and outputs). How the pipes run inside doesn't concern anyone who installs it.
#body
### A module

```
modules/service/
  main.tf  variables.tf  outputs.tf  versions.tf  README.md
envs/
  staging/main.tf
  prod/main.tf
```

```
module "orders" {
  source  = "git::https://github.com/example/tf-modules.git//service?ref=v2.3.0"

  name     = "orders"
  image    = var.image
  replicas = 3
  tags     = local.tags
}

output "orders_url" {
  value = module.orders.url
}
```

- The **version** is fixed with `ref` or `version`. So staging can test v2.4 while production stays on v2.3.
- A module should do **one thing** and have good defaults.
- If a module only wraps one resource, you usually don't need it.

### Separating environments

| Way | Good | Bad |
|---|---|---|
| **A folder for each environment** | Clear, separate state, separate rights | Some repetition |
| **Workspaces** | One code, switch with a command | Easy to be in the wrong one, same backend |
| **One code with var files** | Little repetition | The backend must be chosen at `init` |
| **Terragrunt**, stacks | Less repetition in large setups | One more tool |

For most teams: folders, small root modules, shared modules with versions. Ideally each environment has its **own AWS account**.

### Testing

```
# tests/name.tftest.hcl
run "refuses_unknown_env" {
  command = plan
  variables {
    env = "playground"
  }
  expect_failures = [var.env]
}
```

`terraform test` runs such tests. In CI also use `fmt -check`, `validate`, **tflint**, and **Trivy** or Checkov for security.
#pit
Copying a module and changing it a little :: Soon there are five versions. Add a variable or split it.
A module with 80 variables :: It does too much. Split it.
Provider configuration inside a module :: It can't be used with `for_each` then, and is hard to remove. Pass providers from outside.
Production and staging in one state :: One mistake hits both.
#iq
What is a Terraform module? :: A folder with resources, variables and outputs that can be reused. Every configuration is a module, and the one you start in is the root module.
How do you separate environments? :: Separate folders with their own state, and ideally their own accounts. They use the same modules in fixed versions with other values.
When do you use workspaces? :: For short-lived copies of the same environment, such as for a feature. For production I prefer separate folders and accounts.
How do you version modules? :: With Git tags or a registry, following semantic versioning. Each environment decides when it updates.
How do you test Terraform code? :: Format and `validate`, linter, security scan, `terraform test` with plan or a real apply in a test account, and a review of the plan.
How do modules exchange values? :: Through outputs and variables, for example the network module gives subnet ids to the service module. Across states with data sources.
#take
- One task for each module.
- Fix the versions.
- Folders and accounts separate environments.
- Plan in CI, with linters and scans.
#check
Staging should test a new module version without touching production. What makes this possible? || Workspaces || *A fixed module version in each environment || depends_on || A shared state :: Production updates later, on purpose.
#cards
Pass a value out of a module :: `output`
Check syntax and types without cloud access :: `terraform validate`
Tests for Terraform code :: `*.tftest.hcl` with `terraform test`

@@ tf-build | Build a small network step by step
#why
Live tasks are often "write Terraform for a VPC with two public and two private subnets". If you've built it once, you can concentrate on explaining.
#model
Build it like a **house**: first the plot (VPC), then rooms (subnets), doors (gateways) and signs (route tables). Every part refers to the one before.
#body
### Values first

```
locals {
  azs  = slice(data.aws_availability_zones.available.names, 0, 2)
  tags = { project = "shop", managed_by = "terraform" }
}

data "aws_availability_zones" "available" {
  state = "available"
}
```

### Network and subnets

```
resource "aws_vpc" "main" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  tags                 = merge(local.tags, { Name = "shop" })
}

resource "aws_subnet" "public" {
  for_each                = { for i, az in local.azs : az => i }
  vpc_id                  = aws_vpc.main.id
  availability_zone       = each.key
  cidr_block              = cidrsubnet(aws_vpc.main.cidr_block, 8, each.value)
  map_public_ip_on_launch = true
  tags                    = merge(local.tags, { Name = "public-${each.key}" })
}

resource "aws_subnet" "private" {
  for_each          = { for i, az in local.azs : az => i }
  vpc_id            = aws_vpc.main.id
  availability_zone = each.key
  cidr_block        = cidrsubnet(aws_vpc.main.cidr_block, 8, each.value + 10)
  tags              = merge(local.tags, { Name = "private-${each.key}" })
}
```

### Ways in and out

```
resource "aws_internet_gateway" "main" {
  vpc_id = aws_vpc.main.id
}

resource "aws_eip" "nat" {
  domain = "vpc"
}

resource "aws_nat_gateway" "main" {
  allocation_id = aws_eip.nat.id
  subnet_id     = aws_subnet.public[local.azs[0]].id
  depends_on    = [aws_internet_gateway.main]
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.main.id
  }
}

resource "aws_route_table" "private" {
  vpc_id = aws_vpc.main.id
  route {
    cidr_block     = "0.0.0.0/0"
    nat_gateway_id = aws_nat_gateway.main.id
  }
}

resource "aws_route_table_association" "public" {
  for_each       = aws_subnet.public
  subnet_id      = each.value.id
  route_table_id = aws_route_table.public.id
}

resource "aws_route_table_association" "private" {
  for_each       = aws_subnet.private
  subnet_id      = each.value.id
  route_table_id = aws_route_table.private.id
}
```

### A security group that refers to another

```
resource "aws_security_group" "alb" {
  name   = "alb"
  vpc_id = aws_vpc.main.id
}

resource "aws_security_group" "app" {
  name   = "app"
  vpc_id = aws_vpc.main.id
}

resource "aws_vpc_security_group_ingress_rule" "app_from_alb" {
  security_group_id            = aws_security_group.app.id
  referenced_security_group_id = aws_security_group.alb.id
  ip_protocol                  = "tcp"
  from_port                    = 3000
  to_port                      = 3000
}
```

### Say this while you write

- One NAT gateway saves money here. In production I'd take one for each zone.
- `for_each` by zone name, so removing a zone doesn't move the others.
- In a real project I'd probably use the well-known VPC module with a fixed version.
#pit
Forgetting the associations :: The subnets then use the main route table, and the "public" ones have no internet.
NAT gateway in a private subnet :: It needs a public one, with a way to the internet gateway.
Rules inside the group **and** as separate resources :: They overwrite each other. Choose one way.
Fixed zone names in a module :: It only works in one region. Read them with a data source.
#iq
Which resources does a minimal VPC with internet access need? :: VPC, subnets, internet gateway, route table with a default route, and the association between table and subnet.
Why `depends_on` for the NAT gateway? :: There's no reference to the internet gateway in the code, but it's needed first. It's one of the rare cases for `depends_on`.
What does `cidrsubnet` do? :: It calculates a smaller network from a larger one: how many bits longer, and which number.
Why separate rule resources for security groups? :: They can refer to each other without a circle, and other modules can add rules.
Write it yourself or use a module? :: In an interview I write it, to show that I understand it. At work I use a tested module with a fixed version, unless it does far too much.
#take
- VPC, subnets, gateways, routes, associations.
- Key by zone name.
- Calculate networks with `cidrsubnet`.
- Explain the compromises.
#check
The instances in a "public" subnet have no internet. The internet gateway and route table exist. What was forgotten? || A NAT gateway || *The route table association || A second VPC || An elastic IP for the VPC :: Without it, the subnet uses the main table.
#cards
Read the zones of a region :: `data "aws_availability_zones"`
Subnet number 3 with 8 more bits :: `cidrsubnet(cidr, 8, 3)`
NAT gateway belongs in a :: Public subnet

@@ tf-team | Terraform in a team, drift and Ansible
#why
With one person Terraform is easy. Interviewers ask how ten people work with it, what drift is and where Ansible fits in.
#model
Drift is when somebody **moves the furniture** without changing the floor plan. The next time you order by the plan, the sofa doesn't fit.
#body
### The way of a change

1. A branch and a **pull request**.
2. CI runs `fmt`, `validate`, lint and scan, and then `plan`. The **plan is shown in the pull request**.
3. Somebody reviews the code **and** the plan.
4. After the merge, CI applies **exactly this saved plan**.

```
terraform plan -out=tfplan -input=false
terraform show -no-color tfplan
terraform apply -input=false tfplan
```

Nobody needs admin rights on their own computer. CI gets a role through OIDC: a reading one for the plan, a writing one for the apply. Tools for this are HCP Terraform, Spacelift, Atlantis or normal CI.

### Drift

Drift is a difference between code and reality, usually because of changes by hand.

- **Find it**: a nightly `terraform plan -detailed-exitcode`. Exit code 2 means "there are changes".
- **Fix it**: take the change into the code, or let `apply` reset it.
- **Prevent it**: only reading rights in the console, and an emergency role with an alarm.

### An apply fails halfway

Terraform has **no transaction** and no rollback. What was created stays and is in the state. Read the error, correct it and run `apply` again. It goes on from there.

### Terraform or Ansible?

| | Terraform | Ansible |
|---|---|---|
| Task | **Create** infrastructure | **Configure** machines |
| Style | Desired state, with a state file | List of tasks, without a state file |
| Connection | APIs of the cloud | SSH |

```
- hosts: web
  become: true
  tasks:
    - name: Install nginx
      ansible.builtin.apt: { name: nginx, state: present, update_cache: true }
    - name: Copy the configuration
      ansible.builtin.template: { src: shop.conf.j2, dest: /etc/nginx/conf.d/shop.conf, mode: "0644" }
      notify: Reload nginx
  handlers:
    - name: Reload nginx
      ansible.builtin.service: { name: nginx, state: reloaded }
```

Good Ansible modules are **idempotent**: running them again changes nothing. A handler runs only if something has changed. With containers and ready images you need Ansible less often.
#pit
Plan and apply with time in between :: The world has changed since. Use the saved plan. Terraform refuses it if the state is newer.
Apply from laptops :: Different versions, no history, too many rights.
Secrets in the plan output :: A pull request can be read by many. Mark values as sensitive and limit who may read.
`terraform destroy` with the wrong environment :: Separate accounts and rights, not only names.
#iq
How do you use Terraform in CI/CD? :: The plan runs in the pull request and is reviewed. After the merge, the saved plan is applied with a role that only CI has.
What is drift and how do you handle it? :: Reality differs from the code. I find it with regular plans, and then either change the code or restore the state. Then I look for the reason.
What happens if `apply` fails halfway? :: The resources created so far stay and are in the state. I fix the cause and run it again. There's no automatic rollback.
Terraform vs Ansible? :: Terraform creates infrastructure and knows its state. Ansible configures machines over SSH. They're often used together.
What does idempotent mean? :: Running it several times has the same result as running it once.
Mutable vs immutable infrastructure? :: Mutable servers are changed in place, and over time each is different. Immutable ones are replaced by a new image, so all are the same and going back is easy.
#take
- Review the plan, not only the code.
- Apply only through CI.
- Look for drift every night.
- Terraform creates, Ansible configures.
#check
A nightly plan with -detailed-exitcode returns 2. What does it mean? || An error || No changes || *There are differences between code and reality || The lock is held :: 0 means no changes, and 1 an error.
An apply stops after 5 of 8 resources. What now? || Delete everything || Restore the state || *Fix the cause and run apply again || Create the rest by hand :: The five are in the state, and Terraform continues with the others.
#cards
Difference between code and reality :: Drift
Same result when run again :: Idempotent
Ansible task that runs only after a change :: Handler

@@ tf-trouble | Terraform problems: what would you do?
#why
"Apply wants to delete the database. What now?" Whoever answers this calmly has used Terraform for real.
#model
Before every answer: **stop, read the plan, secure the state**. Terraform does only what the plan says, so nothing is lost until you type yes.
#body
**1. The plan wants to replace the production database.**

?> Don't apply. Find the line with "forces replacement". Was an attribute changed that can't be changed in place (name, encryption, subnet group)? Undo it, or plan a real move with a snapshot. If a resource was only renamed, a `moved` block is missing. `prevent_destroy` should have stopped it.

**2. "Error acquiring the state lock".**

?> Another run is active, or one was aborted. The message says who and since when. Ask first. Only when you're sure that nothing is running: `terraform force-unlock ID`.

**3. Somebody changed a security group by hand, and Terraform wants to change it back.**

?> Find out why it was changed. If it was right, put it into the code, so the plan shows nothing. If it was wrong, apply. `terraform plan -refresh-only` shows only the differences in reality.

**4. "Resource already exists" during apply.**

?> It was created outside Terraform, or the state was lost. Bring it in with an `import` block and adjust the code until the plan is empty. Don't delete it without knowing who uses it.

**5. The state file is damaged or was deleted.**

?> Take an older version from the bucket, because versioning is on. Then `plan -refresh-only` shows what has happened since. Without a backup, only importing everything again remains.

**6. The plan takes 15 minutes.**

?> The state is too large: every resource is asked for. Split it by life and team. In the short term, `-refresh=false` helps if you know that nothing has changed, and more parallelism, as long as the cloud doesn't limit you.

**7. "Cycle" error between two security groups.**

?> Each refers to the other. Create both groups without rules and the rules as separate resources.

**8. The plan shows a change each time, although nothing changed.**

?> The provider or the cloud writes the value in another form: order in a list, JSON spacing, upper case. Use `jsonencode` or the policy data source, sort lists, or, if nothing else helps, `ignore_changes` for exactly this attribute.

**9. A provider update breaks the pipeline.**

?> Go back to the old `.terraform.lock.hcl`. Then do the update in its own pull request, with the upgrade guide, first in staging.
#pit
`state rm` as a quick solution :: Terraform forgets the resource, but it still runs and costs money.
`-auto-approve` from your own computer :: Nobody reads the plan.
Working on the state without a copy :: `terraform state pull > backup.tfstate` takes a second.
#iq
The plan wants to delete something important. What do you do? :: Don't apply. I look for the reason: renamed, forced replacement, or removed from the code. Then `moved`, a change of the code or a planned migration.
What do you do about a state lock? :: See who holds it and whether the run is still active. Only then `force-unlock`.
How do you restore a lost state? :: From the versions in the bucket, then check with a refresh-only plan. The last resort is importing.
Why does a plan show changes again and again? :: The provider returns the value in another form than the code. I write it the same way or ignore exactly this attribute.
How do you split a large state? :: Create a new state, move resources with `removed` and `import` blocks, and check that both plans are empty.
#take
- Nothing happens without apply.
- Back up the state before you touch it.
- An empty plan is the goal after every repair.
- `force-unlock` only after asking.
#check
You renamed a module, and the plan wants to delete and recreate 12 resources. What do you add? || prevent_destroy || *moved blocks || depends_on || -target :: The state is then only renamed.
#cards
Show only what changed in reality :: `terraform plan -refresh-only`
Copy of the state before a repair :: `terraform state pull > backup.tfstate`
Break a cycle between security groups :: Rules as separate resources
