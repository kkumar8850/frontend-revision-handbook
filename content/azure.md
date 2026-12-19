@@ az-core | Azure structure, Entra ID and RBAC
#why
Many Indian and European companies run on Azure. The first questions are about the hierarchy, and about how an app signs in without a password.
#model
Azure is a **company building**. The tenant is the company, subscriptions are the floors with their own bill, resource groups are the rooms, and resources are the furniture.
#body
### The hierarchy

| Level | Purpose |
|---|---|
| **Tenant** (Entra ID) | Users, groups and apps of the organisation |
| **Management group** | Rules for many subscriptions |
| **Subscription** | Border for bills and limits |
| **Resource group** | Things with the same life: created and deleted together |
| **Resource** | A database, a network, a virtual machine |

Permissions and policies are **inherited** from top to bottom.

### Coming from AWS

| AWS | Azure |
|---|---|
| Account | Subscription |
| IAM role for a service | **Managed identity** |
| IAM policy | Role assignment (RBAC) |
| Service control policy | Azure Policy |
| VPC, security group | VNet, NSG |
| EC2, Auto Scaling group | Virtual machine, VM scale set |
| EKS, Fargate, Lambda | AKS, Container Apps, Functions |
| S3 | Blob Storage |
| CloudWatch, CloudTrail | Azure Monitor, Activity Log |
| CloudFormation | Bicep, ARM templates |

### RBAC

A role assignment has three parts: **who** (user, group, identity), **what** (role) and **where** (scope).

```
az role assignment create \
  --assignee "$PRINCIPAL_ID" \
  --role "Storage Blob Data Reader" \
  --scope "$STORAGE_ACCOUNT_ID"
```

- **Owner**: everything, including giving permissions
- **Contributor**: everything, except giving permissions
- **Reader**: only look

Contributor on a storage account may manage it. To read the files with your own sign-in, you need a **data role** such as `Storage Blob Data Reader`.

### Managed identity

An identity for a resource, without a password. Azure renews the credentials.

| Type | Lives | Use |
|---|---|---|
| **System-assigned** | With its resource | One app, simple |
| **User-assigned** | On its own | Several apps, or permissions that must exist before |

GitHub and other systems outside use **workload identity federation**: they show their own token, and no secret is stored.

### Azure Policy

RBAC says **who** may do something. Policy says **what** is allowed at all: only certain regions, required tags, no public addresses. Effects include `Deny`, `Audit` and `DeployIfNotExists`.
#pit
App registration with a secret for an app in Azure :: The secret expires on a Sunday. Use a managed identity.
Everything in one resource group :: You can't delete or protect parts of it. Group by life, such as app, data and network.
Owner for everyone "for now" :: Give Contributor on one resource group, and use Privileged Identity Management for admin rights on demand.
Deleting a resource group :: Everything in it is gone. A **lock** (`CanNotDelete`) protects important ones.
#iq
What is the hierarchy in Azure? :: Tenant, management groups, subscriptions, resource groups and resources. Permissions and policies are inherited downwards.
What is a managed identity? :: An identity in Entra ID for an Azure resource. Azure manages its credentials, so the app needs no secret.
System-assigned vs user-assigned identity? :: System-assigned belongs to one resource and is deleted with it. User-assigned is independent and can be used by several.
RBAC vs Azure Policy? :: RBAC controls who may do which actions. Policy controls which properties resources may have, whoever creates them.
What is a resource group? :: A container for resources with the same life cycle. Deleting it deletes everything inside. It's also a scope for permissions.
Owner vs Contributor? :: Both can manage all resources. Only the Owner can give permissions to others.
#take
- Tenant, subscription, group, resource.
- Who, what, where.
- Managed identity instead of secrets.
- Policy limits what's possible.
#check
A Contributor on a storage account can't read blobs with their own sign-in. Why? || A bug || *Reading data needs a data role || The firewall is off || The subscription is full :: For example Storage Blob Data Reader.
Nobody should be able to create resources outside India. What do you use? || RBAC || A resource group || *Azure Policy || A lock :: It denies other regions for everyone.
#cards
Identity without a password for an app in Azure :: Managed identity
Protect a resource from being deleted :: A `CanNotDelete` lock
Azure's name for an AWS account :: Subscription (roughly)

@@ az-net | Azure networking
#why
"NSG or firewall?", "service endpoint or private endpoint?" and since 2026 also "why can't my new VM reach the internet?"
#model
A VNet is your **own estate**, and an NSG is the list at each gate. A private endpoint is a **side door to a shop** that opens directly into your garden.
#body
### Basics

A **VNet** belongs to one region. Its subnets stretch over **all zones** of the region. That's different from AWS, where a subnet belongs to one zone.

### Network security group (NSG)

Rules with a **priority**: the lowest number is checked first, and the first match decides. An NSG can allow **and** deny, remembers connections, and belongs to a subnet or a network card. If both have one, both must allow the traffic.

At the end there are default rules: traffic inside the VNet is allowed, and everything else from outside is denied.

With **application security groups** you write "web may talk to db" instead of addresses.

### The way out

Since 31 March 2026, subnets in newly created VNets are **private by default**. Virtual machines there have no way to the internet until you add one:

- **NAT Gateway**: the recommended way
- Outbound rules of a Standard Load Balancer
- A public address on the machine itself

Older networks keep their old behaviour.

### Reaching Azure services privately

| | Service endpoint | **Private endpoint** |
|---|---|---|
| Address of the service | Stays public | A private address in your VNet |
| From your office (VPN) | No | Yes |
| Other customers' accounts | Reachable, unless you limit it | Only this one resource |
| Price | Free | Per hour and gigabyte |

A private endpoint needs **private DNS**, so that `shop.blob.core.windows.net` leads to the private address. If it doesn't work, DNS is nearly always the reason.

### Four load balancers

| | Level | Reach |
|---|---|---|
| **Load Balancer** | 4 (TCP, UDP) | Region |
| **Application Gateway** | 7 (HTTP), with WAF | Region |
| **Front Door** | 7, with CDN and WAF | Global |
| **Traffic Manager** | DNS only | Global |

### Connecting networks

- **Peering** connects two VNets. It's **not transitive**: A–B and B–C don't make A–C.
- **Hub and spoke**: shared things such as the firewall and VPN are in the hub, and apps are in the spokes.
- To your own data centre: **VPN Gateway**, or **ExpressRoute** over a private line.
- **Bastion** opens RDP and SSH through the browser, without public addresses.
#pit
NSG on the subnet and on the card :: Traffic must pass both. One is often forgotten when searching for an error.
A private endpoint without private DNS :: The name still leads to the public address.
Public access stays on :: The private endpoint doesn't close the front door. Turn public access off.
Overlapping address ranges :: Peering isn't possible then.
#iq
How does an NSG work? :: It has rules with priorities, and the lowest number that matches decides. It remembers connections and belongs to a subnet or network card.
NSG vs Azure Firewall? :: An NSG filters by address and port, close to the resource. Azure Firewall is a central service that also knows domain names, has threat detection and logs everything.
Service endpoint vs private endpoint? :: A service endpoint keeps the public address but uses Azure's network. A private endpoint gives the service a private address in your VNet, also usable from your office.
Application Gateway vs Front Door? :: Application Gateway works in one region. Front Door is global, near the users, and can spread over several regions.
Is VNet peering transitive? :: No. You need direct peering, or a hub with a firewall or gateway that forwards.
A VM in a new VNet can't download updates. Why? :: New VNets have private subnets. Without a NAT Gateway or another explicit way there's no outgoing internet access.
#take
- A subnet covers all zones.
- The lowest priority number wins.
- New VNets need an explicit way out.
- Private endpoints need private DNS.
#check
An NSG has rule 100 "deny 443" and rule 200 "allow 443". What happens? || Allowed || *Denied || Both apply || An error :: 100 is checked first, and the first match decides.
From a VM, a storage account with a private endpoint still resolves to a public address. What's missing? || An NSG rule || *The private DNS zone link || A NAT gateway || A peering :: The name must lead to the private address.
#cards
Global HTTP entry with CDN and WAF :: Azure Front Door
SSH without a public address :: Azure Bastion
Recommended way out for private subnets :: NAT Gateway

@@ az-compute | Compute, AKS and storage
#why
"Where would you run this app on Azure?" works like on AWS: name two options, and say what decides.
#model
From left to right you hand over more work: **VM** (you do everything), **AKS** (you do Kubernetes), **Container Apps** (only the container), **Functions** (only the code).
#body
| Service | You take care of | Fits |
|---|---|---|
| **Virtual machines**, scale sets | Operating system | Old or special software |
| **App Service** | Code or container | Classic web apps, with deployment slots |
| **Container Apps** | Container | Microservices, scaling to zero |
| **AKS** | Kubernetes objects | Teams with Kubernetes knowledge |
| **Functions** | Code | Events and irregular work |

### App Service slots

A **slot** is a second copy of the app with its own address. You deploy to `staging`, warm it up and **swap**. Nobody notices it, and you swap back just as fast. Mark settings that belong to one environment as **slot settings**, so they stay where they are.

### AKS

- Azure runs the **control plane**. You pay for the nodes, and in most tiers a fee for the cluster.
- **System pools** for cluster services, **user pools** for your apps.
- Pods reach Azure services with **Workload ID**: the service account is linked to a managed identity.
- Images come from **Azure Container Registry**. AKS gets the `AcrPull` role.
- Secrets come from **Key Vault**, through the Secrets Store CSI driver or External Secrets.

### Availability

| | Protects against |
|---|---|
| **Availability set** | Failure of a rack or maintenance |
| **Availability zones** | Failure of a data centre |
| **Second region** | Failure of a region |

Use zones today. Availability sets are for older designs and regions without zones.

### Storage

| Copies | Meaning |
|---|---|
| **LRS** | Three in one data centre |
| **ZRS** | Three in different zones |
| **GRS** | Also in a second region |
| **GZRS** | Zones and a second region |

Blob tiers are **hot, cool, cold and archive**. Archive must first be "rehydrated", which takes hours.

Give access with Entra ID. If you need a link, use a **user delegation SAS** with a short life. The account key opens everything, so turn it off.

### Databases

**Azure SQL** for SQL Server apps, **Database for PostgreSQL** (flexible server), and **Cosmos DB** for global, very fast access by key. In Cosmos DB, as in DynamoDB, the **partition key** decides about speed and price.
#pit
Configuration that swaps along :: Staging suddenly uses the production database. Mark it as a slot setting.
AKS for three small services :: Container Apps or App Service save a lot of work.
Account keys in the app configuration :: They give full access and are rarely changed.
A stopped VM that still costs money :: "Stopped" isn't enough. Only "stopped (deallocated)" stops the bill for compute, and disks still cost.
#iq
App Service vs Container Apps vs AKS? :: App Service for normal web apps, Container Apps for microservices without managing Kubernetes, and AKS if you need the full control of Kubernetes.
What are deployment slots? :: Copies of an App Service app with their own address. You test there and swap them with production, without downtime.
Availability set vs availability zone? :: A set spreads machines inside one data centre. Zones are separate data centres in a region.
LRS vs ZRS vs GRS? :: Copies in one data centre, in several zones, or also in another region. The choice follows from what may fail.
How do pods in AKS reach Key Vault without a secret? :: With Workload ID. The Kubernetes service account is linked to a managed identity that has permission on the vault.
What is a SAS token? :: A signed link with limited rights and time for storage. The safest form is signed with Entra ID instead of the account key.
#take
- Choose the service with the least work.
- Slots for releases without downtime.
- Zones are the standard.
- Entra ID instead of account keys.
#check
After a swap, production uses the test database. What was forgotten? || A health check || *Marking the connection as a slot setting || A second region || The NSG :: Normal settings move along with the app.
A data centre in the region fails. Which storage option keeps working without a switch? || LRS || *ZRS || GRS || Archive :: The copies are in other zones.
#cards
Swap two versions in App Service :: Deployment slots
Cloud identity for a pod in AKS :: Workload ID
Central place for secrets in Azure :: Key Vault

@@ az-devops | Azure DevOps and Bicep
#why
Companies on Azure often use Azure DevOps for code and pipelines. If you know GitHub Actions, you only need the other words and three special features.
#model
It's the **same orchestra with other names**: workflow becomes pipeline, job stays job, and between movements there's a conductor who waits for a nod (approval).
#body
### Five parts

**Repos** (Git), **Pipelines** (CI/CD), **Boards** (planning), **Artifacts** (packages), **Test Plans**.

### A pipeline

```
trigger:
  branches: { include: [main] }

pool:
  vmImage: ubuntu-latest

variables:
  - group: orders-common
  - name: tag
    value: $(Build.BuildId)

stages:
  - stage: Build
    jobs:
      - job: Image
        steps:
          - script: npm ci && npm test
            displayName: Test
          - task: AzureCLI@2
            displayName: Build the image
            inputs:
              azureSubscription: azure-orders
              scriptType: bash
              scriptLocation: inlineScript
              inlineScript: az acr build -r shopregistry -t orders:$(tag) .

  - stage: Production
    dependsOn: Build
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: Deploy
        environment: production
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureCLI@2
                  inputs:
                    azureSubscription: azure-orders
                    scriptType: bash
                    scriptLocation: inlineScript
                    inlineScript: az containerapp update -n orders -g shop --image shopregistry.azurecr.io/orders:$(tag)
```

| Azure DevOps | GitHub Actions |
|---|---|
| Stage | Group of jobs |
| `task` | `uses` |
| Service connection | Secret or OIDC role |
| Variable group, Key Vault | Secrets and variables |
| Environment with approvals and checks | Environment with rules |
| Template (`extends`) | Reusable workflow |
| Agent | Runner |

### What interviewers ask for

- **Service connection** with workload identity federation, so no secret expires.
- **Approvals** belong to the environment, not to the YAML. Nobody can remove them in a pull request.
- **Templates** with `extends` make all teams follow the same security steps.

### Three ways to write variables

| | Filled in | Use |
|---|---|---|
| `$(x)` | Just before the task runs | Normal |
| `${{ x }}` | When the pipeline is read | Templates, parameters |
| `$[ x ]` | At the start of a job or stage | Conditions, outputs of others |

### Bicep

```
param location string = resourceGroup().location
param env string

resource store 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: 'shop${env}${uniqueString(resourceGroup().id)}'
  location: location
  sku: { name: 'Standard_ZRS' }
  kind: 'StorageV2'
  properties: {
    allowSharedKeyAccess: false
    minimumTlsVersion: 'TLS1_2'
  }
}

output id string = store.id
```

Bicep is translated into ARM templates. There's **no state file**: Azure itself is the truth. `az deployment group what-if` shows the changes first.

**Bicep or Terraform?** Bicep knows new Azure features at once and needs no state. Terraform works across clouds and is better known.
#pit
Classic release pipelines for new projects :: They're clicked together and not in Git. Use YAML.
Secret variables in pull requests from forks :: Leave them off. A stranger could print them.
The `Complete` mode in ARM and Bicep deployments :: It deletes everything in the group that isn't in the template. `Incremental` is the default.
A service connection for all projects with Owner :: One connection for each project and environment, with few rights.
#iq
What is a service connection? :: The stored access of Azure DevOps to another system, such as a subscription. The best type uses federation instead of a secret.
How do you require approval before production? :: With an environment that has an approval check. The deployment job uses this environment and waits.
Stage vs job vs step? :: Stages are large phases, jobs run on an agent, and steps run one after the other inside a job.
Bicep vs ARM vs Terraform? :: ARM is JSON, and Bicep is the readable language for it. Terraform has its own state and works for many providers.
What are variable groups? :: Variables that several pipelines share. They can be connected to Key Vault.
What are pipeline templates for? :: For reusing steps, jobs or whole pipelines. With `extends`, a central team can require certain steps.
#take
- Stages, jobs, steps.
- Approvals are part of the environment.
- Federation instead of secrets.
- Bicep has no state file.
#check
Where do you configure that a person must approve a production deployment? || In the script || In a variable || *In the environment || In the agent pool :: So it can't be removed by a change in the YAML.
What does the what-if command do? || Deploys to a test group || *Shows the changes of a Bicep deployment || Deletes unused resources || Checks prices :: It's similar to terraform plan.
#cards
Access from a pipeline to Azure :: Service connection
Readable language for ARM :: Bicep
Deployment mode that deletes what's missing :: `Complete`

@@ az-trouble | Azure situations: what would you do?
#why
Scenario questions show whether you know where to look. Azure has good tools for that, if you know their names.
#model
Always ask three things: **is it allowed** (identity), **can it get there** (network), and **is it running** (health)?
#body
Say your first step before you open the answer.

**1. An app in App Service gets 403 when it reads a blob.**

?> Identity first: is the managed identity on, and does it have `Storage Blob Data Reader` on this account? New role assignments can take some minutes. Then the network: does the storage firewall allow the app? The error text tells them apart: `AuthorizationPermissionMismatch` is the role, `AuthorizationFailure` is often the firewall.

**2. You can't reach a virtual machine by SSH.**

?> Network Watcher has **IP flow verify**, which names the NSG rule that blocks, and **Next hop**, which shows the route. Is the machine running, and does it have a way in (Bastion, VPN)? Is the service listening? The serial console works without a network.

**3. A new AKS deployment is in ImagePullBackOff.**

?> `kubectl describe pod` shows the exact message. "unauthorized" means that the kubelet's identity lacks `AcrPull` on the registry. "not found" means a wrong name or tag. With a private registry, check DNS and the private endpoint.

**4. The bill rose by 40% last month.**

?> Cost analysis, grouped by service, then by resource and by day. Usual reasons: Log Analytics collects too much, forgotten disks and public addresses, oversized databases, or traffic between regions. Then set budgets with alerts and require tags with Azure Policy.

**5. A colleague deleted a resource group.**

?> The **Activity Log** shows who and when. Some services keep deleted things for a while: storage with soft delete, Key Vault, SQL databases. The rest comes from your Bicep or Terraform code and the backups. Afterwards: locks on important groups and fewer Owners.

**6. Pipelines worked yesterday, and today all fail with "AADSTS7000222".**

?> The client secret of the service connection has expired. Renew it now, and then convert the connection to workload identity federation, which has no secret.

**7. An App Service app is slow only in the first minute after a deployment.**

?> It's a cold start. Deploy to a slot, warm it up and swap. Turn on **Always On** and set a health check path.

### Where to look

| Question | Tool |
|---|---|
| Who changed what? | Activity Log |
| Why is the app slow? | Application Insights |
| Search in logs | Log Analytics with KQL |
| Is Azure itself the problem? | Service Health |
| Network path and rules | Network Watcher |

```
requests
| where timestamp > ago(1h)
| summarize total = count(), failed = countif(success == false), p95 = percentile(duration, 95) by name
| order by failed desc
```
#pit
Giving Owner to make a 403 go away :: It hides the question of which permission is needed.
Looking only at your app :: Check Service Health early. Sometimes the region has a problem.
No diagnostic settings :: Many resource logs aren't kept until you turn them on. After the incident it's too late.
#iq
How do you find out who deleted a resource? :: In the Activity Log of the subscription. It keeps 90 days, so send it to Log Analytics for longer.
How do you debug an NSG problem? :: With IP flow verify in Network Watcher. It says which rule allows or blocks a connection. Flow logs show the history.
What is Application Insights? :: The part of Azure Monitor for apps: requests, errors, dependencies and traces, searchable with KQL.
How do you reduce costs in Azure? :: Cost analysis and tags, right sizes, reservations or savings plans for the base load, automatic shutdown of test machines, and less log data.
How do you protect important resources? :: Locks, few Owners, soft delete and backups, infrastructure as code, and admin rights only for a limited time.
#take
- Identity, network, health.
- The Activity Log knows who it was.
- IP flow verify for NSGs.
- Turn on logs before you need them.
#check
You want to know which NSG rule blocks port 5432. What's the fastest way? || Delete the NSG || *IP flow verify || Restart the VM || Service Health :: It names the rule.
#cards
Log of all management actions :: Activity Log
Query language of Log Analytics :: KQL
Is the region itself down? :: Azure Service Health
