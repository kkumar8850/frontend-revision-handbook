@@ ds-shift | Security in the whole process
#why
"What does shift left mean?" is the opening question. What follows is "developers ignore the scanner. What do you do?", and that's the interesting one.
#model
Security at the end is a **building inspection after the furniture is in**. Finding a wrong wall then is expensive. DevSecOps looks at the drawing, at the bricks and at the finished house.
#body
### One check for each phase

| Phase | Check | Finds |
|---|---|---|
| Design | **Threat modelling** | Wrong ideas |
| Writing code | Editor plugin, pre-commit | Secrets, simple mistakes |
| Pull request | **SAST**, **SCA**, secret scan, IaC scan | Unsafe code, packages, configuration |
| Build | Image scan, SBOM, signature | Holes in the image |
| Staging | **DAST** | Problems of the running app |
| Production | Runtime detection, penetration test, bug bounty | What everyone missed |

### What the abbreviations mean

- **SAST** reads your source code. It finds injection patterns early, with false alarms.
- **SCA** compares your dependencies with known holes.
- **DAST** attacks the running app from outside. It finds missing headers or login problems, but doesn't know the line of code.
- **IAST** watches from inside while tests run.

### Threat modelling in an hour

1. What are we building? Draw the parts and the data flows.
2. What can go wrong? **STRIDE** helps: spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege.
3. What do we do about it?
4. Was it good enough?

### 2,000 findings: what now?

Nobody fixes 2,000 things. Sort by **risk**, not by the CVSS number alone:

1. Is it being attacked **right now**? CISA's KEV list knows.
2. How likely is an attack? The **EPSS** value estimates it.
3. Can the hole be reached in **your** app, from the internet?
4. Is there a fix?

Then block only **new** serious findings in pull requests, and reduce the old ones step by step. Every exception has an owner and an end date.

### Winning over the developers

Fast checks, few false alarms, the solution in the comment, and a **security champion** in each team. If a scan takes 20 minutes and is mostly wrong, it gets switched off.
#pit
Blocking everything from day one :: The team finds a way around it. Start by reporting, then block.
"The scanner is green, so we're secure" :: No scanner understands that user A may read the invoices of user B.
CVSS 9.8 in a tool that only runs in tests :: Less urgent than a 7.5 on your login page.
Security as a separate department at the end :: It becomes a bottleneck and gets skipped under pressure.
#iq
What is DevSecOps? :: Security is part of development and operations from the start. Checks run automatically, and the team is responsible, with support from specialists.
What does "shift left" mean? :: Finding problems earlier, when they're cheaper to fix: in the design, the editor and the pull request.
SAST vs DAST vs SCA? :: SAST reads your code, DAST tests the running app, and SCA checks the dependencies. They find different things, so you use several.
How do you prioritise vulnerabilities? :: By active exploitation, likelihood, reachability in our system and the value of the data, and not only by CVSS.
What is threat modelling? :: A structured conversation about what can go wrong in a design, before it's built. STRIDE is a common checklist.
Developers ignore the scan results. What do you do? :: Reduce false alarms, show findings in the pull request with a solution, block only new serious ones, and work with champions in the teams.
#take
- One suitable check for each phase.
- Risk, not number.
- Report first, then block.
- Scanners don't understand permissions.
#check
Which tool finds a known hole in a library you use? || SAST || DAST || *SCA || Threat modelling :: It compares your versions with databases.
A finding has CVSS 9.8 but can't be reached. Another has 7.5, and it's being exploited on your public API. Which first? || The 9.8 || *The 7.5 || Both next quarter || Neither :: Real risk counts.
#cards
Likelihood that a hole is exploited :: EPSS
Checklist for threat modelling :: STRIDE
Scans the running app from outside :: DAST

@@ ds-secrets | Managing secrets
#why
"Where do your applications get their passwords from?" Every company has this problem, and few have solved it well.
#model
A good secret is like a **hotel card**, not a house key: made for you, for one door, until tomorrow. If you lose it, not much happens.
#body
### From bad to good

1. In the code
2. In a variable of the pipeline
3. Encrypted in Git (SOPS, Sealed Secrets)
4. In a central **secret store** (Vault, AWS Secrets Manager, Azure Key Vault)
5. **Dynamic**: created on request and valid for an hour
6. **No secret at all**: workload identity

Always aim for 6, and use 5 or 4 where it isn't possible.

### HashiCorp Vault

| Term | Meaning |
|---|---|
| **Auth method** | How you prove who you are: Kubernetes, OIDC, AWS |
| **Policy** | Which paths you may read |
| **Secrets engine** | Where secrets come from: stored, database, certificates |
| **Lease** | How long a secret is valid. It can be extended or revoked |
| **Seal** | After a start Vault is locked. Several keys, or a cloud key, open it |

**Dynamic database access:** the app asks Vault. Vault creates a database user for one hour and deletes it afterwards. If a password leaks, it's already worthless tomorrow, and you know which app it belonged to.

```
vault read database/creds/orders-readonly
# lease_duration  1h
# username        v-k8s-orders-9fK2
# password        …
```

**OpenBao** is the open-source fork of Vault.

### The first secret

To get secrets, you must prove who you are. Doesn't that need a secret? The platform helps: Kubernetes, AWS or GitHub sign a token for the workload, and Vault checks the signature. Nothing has to be stored.

### Rotation without downtime

1. Create the second password or user.
2. The apps switch to it.
3. Check that nobody uses the old one.
4. Delete the old one.

It only works if **two** are valid at the same time. And the app must notice the new value, through a file, a restart or a fresh request.

### How secrets get lost

In Git, in logs, in error reports, in image layers, in `env` outputs of CI, in chat messages, in Terraform state. Scan all of these, not only the code.
#pit
One password for all services :: You don't know who leaked it, and changing it breaks everything.
Environment variables are seen as safe :: Child processes, crash reports and debugging pages show them. A file or a direct request is better.
Vault without a backup and an unseal plan :: If it's down, no app starts. It's now your most important system.
Rotation by hand once a year :: Nobody remembers how. Automate it and do it often.
#iq
How do you manage secrets? :: Best with workload identity, without any secret. Otherwise a central store with permissions, logs and rotation. Nothing in code or images.
What are dynamic secrets? :: They're created for one app on request and expire by themselves. A leak does little harm and can be traced.
How does a pod sign in to Vault? :: With its service account token. Vault checks it with Kubernetes and returns a short-lived Vault token with fitting rights.
How do you rotate a password without downtime? :: With two valid versions at the same time: create the new one, switch the apps, then delete the old one.
What does sealed mean in Vault? :: The data is encrypted, and Vault doesn't have the key in memory yet. Several key holders or a cloud key service open it.
A secret has leaked. What are your steps? :: Replace it, check logs for misuse, find out how it got out, and close this way, for example with a scan.
#take
- No secret is the best secret.
- Short life, one owner.
- Rotation needs two valid versions.
- Scan logs and images too.
#check
What's the advantage of a dynamic database password? || It's longer || *It expires by itself and belongs to one app || It's stored in Git || It never changes :: A leaked one is soon worthless.
How can an app sign in to Vault without storing a secret first? || With a default password || *With a token signed by its platform || By IP address only || It can't :: For example a Kubernetes service account token.
#cards
How long a Vault secret is valid :: The lease
Encrypt secrets for Git :: SOPS
Safe order for rotation :: Create, switch, check, delete

@@ ds-policy | Policy as code and runtime security
#why
Rules in a wiki don't stop anyone. Interviewers ask how you enforce "no public buckets", and how you notice an attack that's already running.
#model
Policy as code is a **turnstile**: without a valid ticket you can't get through, and nobody has to argue. Runtime security is the **camera** behind it, for those who climbed over.
#body
### Checks at three points

| Where | Example | Tool |
|---|---|---|
| In the pull request | Terraform opens port 22 to everyone | Checkov, Trivy, Conftest |
| At the entrance of the cluster | Image without a signature | Kyverno, Gatekeeper |
| In the cloud account | Someone creates a public bucket by hand | SCP, Azure Policy, AWS Config |

You need all three. The first gives fast feedback, and the others can't be bypassed.

### A rule in Kubernetes, without extra tools

```
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata: { name: no-latest-tag }
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - { apiGroups: [apps], apiVersions: [v1], operations: [CREATE, UPDATE], resources: [deployments] }
  validations:
    - expression: "object.spec.template.spec.containers.all(c, !c.image.endsWith(':latest') && c.image.contains(':'))"
      message: "Use a fixed image version, not latest."
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata: { name: no-latest-tag }
spec:
  policyName: no-latest-tag
  validationActions: [Deny]
```

Start with `Warn` or `Audit`, look at what would be refused, and switch to `Deny` later.

### What happens at runtime?

**Falco**, Tetragon and similar tools watch system calls with **eBPF** and report unusual things:

- a shell starts in a web server container
- a process reads `/etc/shadow`
- a pod connects to an unknown address

Because containers do the same thing every day, deviations are easy to see.

### An attack is running. What now?

1. **Isolate, don't delete**: a network policy that blocks everything, and take the pod out of the Service by changing its label.
2. **Save evidence**: logs, a snapshot of the disk, the list of processes.
3. **Replace all secrets** that the pod could read.
4. Find the way in, close it, and start from a clean image.
5. Inform the right people. Data protection laws set deadlines, for example 72 hours in the GDPR.

### Zero trust

"Inside the network" is no longer a reason for trust. Every request is checked: who, from which device, for what? In practice: mTLS between services, short-lived identities, network policies, and access for people through a proxy with single sign-on instead of a VPN for everything.
#pit
Policies without an exception process :: At 3 a.m. somebody switches off everything. Plan a documented emergency way.
`failurePolicy: Fail` for your own webhook with one replica :: If the webhook is down, nothing can be deployed. Exclude system namespaces and run several replicas.
Deleting the hacked pod at once :: The evidence is gone, and the attacker comes back through the same hole.
Alarms that nobody reads :: Start with five rules that are almost always right.
#iq
What is policy as code? :: Rules are written as code, versioned, tested and enforced automatically, for example in CI and at the entrance of the cluster.
OPA Gatekeeper vs Kyverno? :: Gatekeeper uses the language Rego and fits complex rules. Kyverno writes policies in YAML and can also change or create objects. Simple checks work with the built-in ValidatingAdmissionPolicy.
What does Falco do? :: It watches system calls on the nodes and reports behaviour that doesn't fit, such as a shell in a container.
A container has been compromised. What do you do? :: Isolate it, save evidence, replace its secrets, find and close the way in, and deploy a clean version. I don't delete it first.
What is zero trust? :: No trust because of the network location. Every access is checked by identity, device and context, with as few rights as possible.
How do you introduce new policies without stopping everyone? :: First only report, fix existing violations with the teams, then block, with a documented way for exceptions.
#take
- Check in CI and at the entrance.
- Warn first, then deny.
- Isolate before you delete.
- The network isn't a reason for trust.
#check
A pod is compromised. What's the first step? || Delete the pod || Restart the node || *Isolate it and keep the evidence || Write a policy :: You need to know how the attacker got in.
Why isn't a check in CI enough? || CI is slow || *Changes can also be made without CI || CI has no scanners || YAML can't be tested :: Admission control sees every request.
#cards
Built-in policy check in Kubernetes :: ValidatingAdmissionPolicy
Watches system calls in containers :: Falco
Technology behind many runtime tools :: eBPF

@@ ds-cloud | Hardening and compliance
#why
Larger companies ask about CIS, ISO 27001 or SOC 2. You don't need to know the standards by heart. You need to show how evidence comes out of a pipeline instead of out of screenshots.
#model
An audit is a **health check with a file**. Whoever writes everything down all year only has to open the folder. Whoever doesn't spends three weeks searching.
#body
### Ten basics that cover most attacks

1. MFA for everyone, also for admins and the root user
2. Identities with few rights and a short life
3. No public databases, buckets or admin ports
4. Updates within fixed deadlines
5. Encryption in transit and at rest
6. Central logs that nobody can delete
7. Backups in another account, with tested restores
8. Separate accounts for production and test
9. Alarms for unusual sign-ins and new admin rights
10. An inventory: you can't protect what you don't know

### Which standard is what?

| Name | Is |
|---|---|
| **CIS Benchmarks** | Concrete settings for Linux, Kubernetes, AWS and so on |
| **ISO 27001** | A management system for information security |
| **SOC 2** | An audit report for customers about your controls |
| **PCI DSS** | Required for card payments |
| **GDPR**, **DPDP Act** | Data protection laws in the EU and India |

### Evidence from the process

| Question of the auditor | Automatic evidence |
|---|---|
| Who approved this change? | Pull request with review |
| What was tested? | Pipeline log |
| What exactly is running? | Image digest, SBOM, GitOps history |
| Who had access? | Logs of the identity system |
| Do restores work? | Report of the monthly restore test |

If every change goes through Git and a pipeline, most of the evidence is already there.

### Encryption in short

- **In transit**: TLS everywhere, also inside.
- **At rest**: disks, buckets and databases, with keys in **KMS**.
- **Envelope encryption**: a data key encrypts the data, and a key in KMS encrypts the data key. You can change the main key without encrypting everything again.

### Hardening a server

Remove what isn't needed, no root login by SSH, keys instead of passwords, automatic security updates, a firewall that denies by default, and a log server somewhere else. Or better: no servers of your own that anyone signs in to.
#pit
Compliance is the same as security :: You can pass an audit and still be hacked. The audit is the minimum.
Logs in the same account as the app :: An attacker with admin rights deletes them. Send them to a separate one.
Encryption with the key next to it :: Use KMS with its own permissions and logs.
Real customer data in test systems :: Use invented or masked data.
#iq
How do you secure a new cloud account? :: MFA, no use of the root user, central logs, guardrails that forbid public access and other regions, budgets, and everything as code.
What are CIS Benchmarks? :: Lists of concrete, tested settings for systems. Tools such as kube-bench or cloud security services check them automatically.
ISO 27001 vs SOC 2? :: ISO 27001 is a certificate for a management system. SOC 2 is an auditor's report on your controls, often asked for by US customers.
What is envelope encryption? :: Data is encrypted with a data key, and this key with a master key in KMS. It's fast, and the master key never leaves KMS.
How do you support an audit as a DevOps engineer? :: With processes that create evidence themselves: pull requests, pipeline logs, infrastructure as code, central access logs and tested restores.
How do you keep systems patched? :: Automatic updates or images that are rebuilt weekly, deadlines by severity, and a report on what's still open.
#take
- Basics before expensive tools.
- Git and pipelines are the evidence.
- Logs in a separate account.
- An audit is the minimum.
#check
The auditor asks who approved a change to production. What's the best evidence? || An email || *The reviewed pull request and the pipeline log || A screenshot || Memory :: It's created automatically and can't easily be changed.
Why a separate account for logs? || It's cheaper || *An attacker in the app account can't delete them || It's faster || Tags work better :: It also helps with audits.
#cards
Concrete secure settings for a system :: CIS Benchmark
A key that encrypts keys :: Envelope encryption
Standard for card payments :: PCI DSS
