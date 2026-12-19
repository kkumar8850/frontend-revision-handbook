@@ aw-iam | Accounts, regions and IAM
#why
AWS interviews begin with IAM, because every mistake there opens everything else. "Role or user?" has a clear answer.
#model
A **user** is a person with their own key. A **role** is a uniform that hangs in the cupboard: whoever may wear it has its rights for a while, and then gives it back.
#body
### Where things run

- A **region** is a place such as Mumbai (`ap-south-1`). Data stays there unless you copy it.
- An **availability zone** is one or more separate data centres in the region. Use at least two, better three.
- **Edge locations** are for CloudFront and DNS.

### IAM in four words

| Term | Meaning |
|---|---|
| **User** | A fixed identity with long-lived keys. Avoid it |
| **Role** | Rights for a limited time, for people, services or other accounts |
| **Policy** | JSON that says what's allowed |
| **Group** | Several users with the same policies |

```
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:GetObject", "s3:PutObject"],
    "Resource": "arn:aws:s3:::shop-invoices/${aws:PrincipalTag/team}/*",
    "Condition": { "Bool": { "aws:SecureTransport": "true" } }
  }]
}
```

### How AWS decides

1. Everything is **forbidden** by default.
2. An **Allow** opens it.
3. An explicit **Deny** always wins, no matter where it stands.

Above that are **service control policies** for whole accounts and **permission boundaries** for single roles. They only set the maximum and never give rights.

### Two policies on one role

The **trust policy** says **who** may take the role. The **permission policy** says **what** it may do.

### Good practice

- People sign in through **IAM Identity Center** with MFA.
- EC2, Lambda and pods use **roles**. No keys in files.
- One account for each environment. An account is the strongest border in AWS.
- The **root user** gets MFA and is then not used.
#pit
Access keys on an EC2 server :: Use an instance profile, which means a role for the server. The credentials then renew themselves.
`"Action": "*", "Resource": "*"` :: It works at once and is a disaster later. Start small and use Access Analyzer to see what's needed.
Forgotten Resource of an S3 policy :: The bucket is `arn:aws:s3:::name`, its objects are `arn:aws:s3:::name/*`. Listing and reading need different ones.
Looking for a missing Allow when there's a Deny :: The message says which policy refuses.
#iq
IAM user vs role? :: A user has long-lived credentials. A role has no password and gives out short-lived credentials to whoever may take it. Services should always use roles.
How does AWS evaluate permissions? :: Default deny, then an explicit Deny wins over every Allow, and without an Allow it's refused. Service control policies and boundaries limit the maximum.
Trust policy vs permission policy? :: The trust policy names who may assume the role. The permission policy names the allowed actions.
How does one account get access to another? :: The other account creates a role that trusts the first one. From there you call `sts:AssumeRole` and get temporary credentials.
Region vs availability zone? :: A region is a geographic area. It has several zones with separate power and network, close enough for fast connections.
How do you give an app on EC2 access to S3? :: With an IAM role attached as an instance profile. The SDK finds the credentials by itself.
#take
- Roles instead of users.
- An explicit Deny always wins.
- Trust says who, permissions say what.
- One account per environment.
#check
A policy allows s3:*, and another one denies s3:DeleteObject. Can the role delete? || Yes || *No || Only with MFA || Only its own files :: Deny always wins.
An app on EC2 needs to read a bucket. What's right? || An access key in .env || A public bucket || *A role as instance profile || The root user :: The credentials are short-lived and renew themselves.
#cards
Maximum rights for a whole account :: Service control policy
Temporary credentials come from :: AWS STS
Sign-in for people :: IAM Identity Center with MFA

@@ aw-vpc | VPC: subnets, gateways and security groups | viz=awsvpc
#why
"Draw a VPC for a web app" is the most common AWS whiteboard task. The same five building blocks solve it every time.
#model
A VPC is a **fenced estate**. Public subnets have a gate to the street. Private ones don't. Whoever lives there can send a messenger out (NAT), but nobody can walk in from outside.
#body
### The standard picture

| Subnet | Contains | Default route |
|---|---|---|
| **Public** | Load balancer, NAT gateway | Internet gateway |
| **Private** | App servers, containers | NAT gateway |
| **Data** | Databases | None |

Each of them exists in **two or three zones**.

A subnet is public only because its **route table** sends `0.0.0.0/0` to an **internet gateway**. There's no switch called "public".

### Security group or network ACL?

| | Security group | Network ACL |
|---|---|---|
| Belongs to | A network interface (server, database) | A subnet |
| Remembers connections | **Yes**: the answer is allowed automatically | **No**: you must allow the answer too |
| Rules | Only allow | Allow and deny, by number |
| Use | Always | Rarely, as a second fence |

Let security groups refer to **each other** instead of addresses:

- `sg-alb` accepts 443 from everywhere
- `sg-app` accepts 3000 only from `sg-alb`
- `sg-db` accepts 5432 only from `sg-app`

### Connecting without the internet

| Need | Solution |
|---|---|
| Private servers to S3 | **Gateway endpoint**, free of charge |
| Private servers to other AWS services | Interface endpoint (PrivateLink) |
| Two VPCs | Peering. It isn't passed on to a third one |
| Many VPCs and an office | Transit Gateway |
| One server for debugging | **Session Manager** instead of SSH and a bastion |
#pit
Databases in a public subnet "for testing" :: They're found within minutes. Use private subnets and Session Manager port forwarding.
All traffic to S3 through the NAT gateway :: You pay for every gigabyte. The gateway endpoint is free.
One NAT gateway for three zones :: If its zone fails, all private servers lose the way out. It's cheaper, but decide it on purpose.
A /24 for the whole VPC :: Pods and load balancers use many addresses. Plan large, such as a /16, without overlap with other networks.
#iq
Public vs private subnet? :: The route table makes the difference. A public subnet has a route to an internet gateway, a private one at most to a NAT gateway.
Security group vs network ACL? :: A security group belongs to a resource, remembers connections and only allows. A network ACL belongs to a subnet, doesn't remember and can also deny.
How does a server in a private subnet reach the internet? :: Through a NAT gateway in a public subnet. Connections from outside aren't possible that way.
A server can't be reached. What do you check? :: Route table, internet gateway or load balancer, security group, network ACL, and whether the app listens. VPC Flow Logs show accepted and rejected connections.
What is a VPC endpoint? :: A private way to AWS services without the internet. S3 and DynamoDB have free gateway endpoints, the others use interface endpoints.
VPC peering vs Transit Gateway? :: Peering connects exactly two VPCs. A Transit Gateway is a hub for many VPCs and on-premises networks.
#take
- The route makes a subnet public.
- Only the load balancer is public.
- Security groups refer to each other.
- Gateway endpoint for S3.
#check
What makes a subnet public? || Its name || A public IP || *A route to an internet gateway || An open security group :: Without the route, a public address doesn't help.
A network ACL allows incoming port 443, but connections hang. What's missing? || A security group || *An outgoing rule for the answers || A NAT gateway || DNS :: Network ACLs don't remember connections, so allow the high ports outwards.
#cards
Free private way to S3 :: Gateway endpoint
Log of accepted and rejected connections :: VPC Flow Logs
Shell on a server without open ports :: Session Manager

@@ aw-compute | EC2, containers and Lambda
#why
"Where would you run this app?" has at least four right answers on AWS. Interviewers want your reasons: effort, cost, start time and traffic.
#model
**EC2** is renting a kitchen. **Fargate** is a food truck: you only bring the recipe. **Lambda** is a cook who appears when an order comes and leaves afterwards.
#body
| Service | You take care of | Good for |
|---|---|---|
| **EC2** | Operating system, updates, scaling | Special software, full control |
| **ECS on Fargate** | The container | Most web apps and APIs |
| **EKS** | Kubernetes objects, upgrades | Teams that already use Kubernetes |
| **Lambda** | Only the code | Events, irregular load, small APIs |

### EC2 and Auto Scaling

An **Auto Scaling group** keeps a number of servers in several zones, replaces broken ones and scales with a target, for example 60% CPU. The **launch template** says what a server looks like. New versions come as a new image (AMI), not by changing a running server.

| Price model | For |
|---|---|
| On-demand | Short or unknown use |
| Savings Plans, Reserved | Steady base load, 1 or 3 years |
| **Spot** | Up to 90% cheaper, but with a two-minute notice. Good for batch work and CI |

Graviton (ARM) servers often give more for the same money.

### Load balancers

- **ALB**: HTTP, routes by host and path, ends TLS.
- **NLB**: TCP and UDP, very fast, fixed addresses.

### Lambda

- Runs for at most **15 minutes** and gets CPU in proportion to its memory.
- **Cold start**: the first call must load the environment. Small packages help, and provisioned concurrency or SnapStart help more.
- Each instance handles one request at a time by default. 1,000 requests at once need up to 1,000 instances, and as many database connections. Use **RDS Proxy**.
- Code outside the handler runs once for each instance. Open connections there.

```
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';

const s3 = new S3Client();             // once per instance

export async function handler(event) {  // for every call
  const { bucket, object } = event.detail;
  const file = await s3.send(new GetObjectCommand({ Bucket: bucket.name, Key: object.key }));
  return { size: file.ContentLength };
}
```
#pit
Lambda for a job that runs an hour :: It stops after 15 minutes. Use Fargate, AWS Batch or Step Functions.
Kubernetes because everyone has it :: ECS is much less work if you need nothing special.
State on the server's disk :: Auto Scaling can remove any server at any time. Store data outside.
Health check type "EC2" behind a load balancer :: A server with a dead app counts as healthy. Use the load balancer's check.
#iq
EC2 vs Lambda? :: EC2 gives full control and fits steady load and long work. Lambda needs no servers and is paid by use, but has limits for time and cold starts.
ECS vs EKS? :: ECS is AWS's own, simple container platform. EKS is managed Kubernetes: more possibilities and tools, more knowledge and work.
What is Fargate? :: A way to run containers for ECS or EKS without servers of your own. You pay for CPU and memory of each task.
ALB vs NLB? :: ALB understands HTTP and routes by path or host. NLB forwards TCP and UDP with very low delay and has fixed addresses.
How do you reduce Lambda cold starts? :: Small package, few dependencies, enough memory, and for critical functions provisioned concurrency or SnapStart.
How do you save money on EC2? :: Find the right size first, then Savings Plans for the base load, Spot for work that can be interrupted, Graviton, and switch off test environments at night.
#take
- Fargate is a good starting point.
- Lambda for events, at most 15 minutes.
- Servers are replaceable.
- Spot for work that can stop.
#check
An image job takes 40 minutes and runs twice a day. Which fits? || Lambda || *A Fargate task || An EC2 server that runs all day || CloudFront :: Lambda ends after 15 minutes, and a server would mostly wait.
500 Lambda instances overload the database with connections. What helps? || More memory || A larger package || *RDS Proxy || A cold start :: It shares a small number of connections.
#cards
Containers without servers :: Fargate
Servers with up to 90% discount :: Spot
Time limit of Lambda :: 15 minutes

@@ aw-storage | S3, EBS and EFS
#why
S3 appears in every AWS project. Interviewers ask about access, cost and what happens when somebody deletes something.
#model
**S3** is a warehouse with numbered boxes. **EBS** is a hard disk in one computer. **EFS** is a shared folder for many.
#body
| | S3 | EBS | EFS |
|---|---|---|---|
| Type | Objects over HTTP | Block device | Network file system |
| Used by | Anyone with permission | One server, in one zone | Many servers, several zones |
| Size | Unlimited | Fixed, can grow | Grows by itself |
| Good for | Files, backups, websites, data | Databases, operating system | Shared files |

**Instance store** is a very fast disk inside the server. Its data is lost when the server stops.

### S3 storage classes

| Class | For |
|---|---|
| Standard | Used often |
| **Intelligent-Tiering** | You don't know. AWS moves it |
| Standard-IA | Rarely, but quickly when needed |
| Glacier (three types) | Archive, from milliseconds to hours |

A **lifecycle rule** moves or deletes objects automatically. Include **incomplete uploads** and old versions, because they also cost money.

### Who may read it?

New buckets are private, and **Block Public Access** is on. Leave it on, even for websites: **CloudFront** gets access with Origin Access Control, and the bucket stays private.

For user uploads, use a **presigned URL**:

```
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const url = await getSignedUrl(
  new S3Client(),
  new PutObjectCommand({ Bucket: 'shop-uploads', Key: 'users/42/photo.jpg', ContentType: 'image/jpeg' }),
  { expiresIn: 300 },
);
```

The browser uploads directly to S3. Your server only gives permission, for five minutes.

### Protection against loss

- **Versioning**: deleting only adds a marker, and you can bring the object back.
- **Object Lock**: nobody can delete it before a date. That helps against ransomware.
- **Replication** to another region or account.

S3 is built for eleven nines of **durability**. That doesn't protect you from your own `delete`.
#pit
Uploads through your own server :: It costs memory, time and money. Use presigned URLs.
Versioning without a lifecycle rule :: Old versions stay forever and cost more each month.
An EBS disk and a server in different zones :: They can't be connected. Make a snapshot and create a disk in the right zone.
Glacier for files that are needed daily :: Reading costs extra and can take hours.
#iq
S3 vs EBS vs EFS? :: S3 stores objects over HTTP for everyone with permission. EBS is a disk for one server. EFS is a file system that many servers share.
How do you secure an S3 bucket? :: Block Public Access on, small IAM and bucket policies, encryption, only HTTPS, versioning, and access logs through CloudTrail.
What is a presigned URL? :: A link with a signature that allows one action on one object for a short time. It's used for direct uploads and private downloads.
How do you bring back a deleted object? :: With versioning, by deleting the delete marker. Without versioning or a backup it's lost.
How do you reduce S3 costs? :: Lifecycle rules, Intelligent-Tiering, cleaning up old versions and incomplete uploads, and CloudFront in front of public files.
Is S3 strongly consistent? :: Yes. After a successful write or delete, every read sees the new state.
#take
- Objects, disk or shared folder.
- Buckets stay private, CloudFront is in front.
- Presigned URLs for uploads.
- Versioning together with lifecycle rules.
#check
Ten servers must read and write the same files as a normal folder. Which service? || EBS || *EFS || Instance store || Glacier :: An EBS disk belongs to one server.
How does a public website use a private bucket? || It can't || With an access key in the browser || *Through CloudFront with Origin Access Control || By turning off Block Public Access :: Only CloudFront may read the bucket.
#cards
Upload directly from the browser :: Presigned URL
Fast disk that loses its data at stop :: Instance store
Move old objects automatically :: Lifecycle rule

@@ aw-data | Databases, queues and events
#why
"RDS or DynamoDB?" and "SQS or SNS?" are asked in pairs. You win with one clear difference and one example for each.
#model
**SQS** is a letterbox: one person takes out each letter. **SNS** is a loudspeaker: everyone hears it. **EventBridge** is a post office that sorts by content.
#body
### Databases

| | RDS / Aurora | DynamoDB |
|---|---|---|
| Model | Tables with relations, SQL | Key and document |
| Queries | Any, also ones you think of later | Only those you planned |
| Scaling | Larger server, read replicas | Nearly unlimited |
| Good for | Most business apps | Very high load, simple access by key |

**Multi-AZ or read replica?**

- **Multi-AZ** is for **failure**: a copy in another zone that's always up to date and takes over by itself.
- A **read replica** is for **speed**: it takes read queries and can be slightly behind.

**DynamoDB** spreads data by the **partition key**. If everyone uses the same key, one partition gets too hot. A good key has many different values, such as the customer number.

### Messages

| Service | Who gets a message | Example |
|---|---|---|
| **SQS** | One consumer, then it's deleted | Create invoices |
| **SNS** | All subscribers at once | "Order created" to three services |
| **EventBridge** | Whoever's rule matches | Events from AWS and other systems |
| **Kinesis**, MSK (Kafka) | Many, in order, can be read again | Clicks, sensor data |

Often you combine them: SNS sends to **several SQS queues**. Each service then has its own queue and works at its own speed.

### SQS in detail

- **Visibility timeout**: while one consumer works on a message, it's hidden from the others. If the work takes longer, a second one gets it. Set it longer than the work takes.
- **Dead-letter queue**: after several failures the message goes there. Set an alarm on it.
- A standard queue delivers **at least once** and not always in order. **FIFO** queues keep the order in each group.
- Scale the workers by the **age of the oldest message**, not by CPU.
#pit
A read replica as protection against failure :: It can be behind, and you must promote it yourself. Use Multi-AZ.
`Scan` in DynamoDB :: It reads the whole table. Plan keys and indexes for your queries.
A worker that can't handle a message twice :: It will happen. Make the work repeatable.
A dead-letter queue without an alarm :: Orders lie there for weeks, and nobody knows.
#iq
RDS vs DynamoDB? :: RDS for relations, transactions and free queries. DynamoDB for very high load with a few known access patterns by key.
Multi-AZ vs read replica? :: Multi-AZ is for availability, is updated synchronously and takes over automatically. Read replicas are for more reads and are updated with a delay.
SQS vs SNS? :: SQS is a queue that consumers pull from, and one of them handles each message. SNS pushes each message to all subscribers.
What is the visibility timeout? :: The time during which a received message is hidden from other consumers. If it isn't deleted in that time, it appears again.
What is a dead-letter queue? :: A queue for messages that failed several times. They don't block the others, and you can look at them.
Standard vs FIFO queue? :: Standard has nearly unlimited throughput, with possible duplicates and changed order. FIFO keeps the order in each message group and removes duplicates, with lower throughput.
#take
- Multi-AZ for failure, replica for reading.
- SQS for one, SNS for all.
- Visibility timeout longer than the work.
- An alarm on the dead-letter queue.
#check
Some orders are processed twice. The work takes 45 seconds, and the visibility timeout is 30. Why? || SQS is broken || *The message becomes visible again during the work || The queue is FIFO || The dead-letter queue is full :: Raise the timeout, and make the work repeatable.
"Order created" must reach mail, stock and statistics independently. What fits? || One SQS queue for all || *SNS with one SQS queue for each || A read replica || Lambda calls in a row :: Each service gets every message and works at its own speed.
#cards
Automatic takeover in another zone :: Multi-AZ
Failed messages go to the :: Dead-letter queue
Reads the whole DynamoDB table :: `Scan`

@@ aw-design | Designing for availability and cost
#why
The last AWS question is open: "design a web shop that survives the failure of a zone". Start with the requirements, draw the standard, then say what you'd leave out.
#model
Plan like for a **trip in the mountains**: what can fail, how likely is it, and what does the spare part weigh? Nobody carries a second car.
#body
### The standard design

1. **Route 53** for DNS and **CloudFront** for static files, TLS and protection (WAF).
2. An **ALB** in three zones.
3. The app on **Fargate** or in an Auto Scaling group, in private subnets, without state.
4. **Aurora** or RDS with Multi-AZ, and **ElastiCache** for sessions and frequent reads.
5. **S3** for files, **SQS** with workers for slow tasks.
6. **CloudWatch** alarms, **Secrets Manager**, everything in **Terraform**.

Then go through the failures: a server, a zone, the database, a bad release. Say for each what happens.

### RPO and RTO

- **RPO**: how much **data** may we lose? Last backup one hour ago: one hour.
- **RTO**: how long may it take until we're **back**?

| Strategy | RTO | Price |
|---|---|---|
| Backup and restore | Hours | Low |
| Pilot light: only the database runs in region 2 | Tens of minutes | Medium |
| Warm standby: everything runs, but small | Minutes | High |
| Active-active in two regions | Nearly zero | Very high |

Most apps need several **zones**, not several regions. And a backup you've never restored isn't a backup.

### Cost

Usual surprises: NAT gateways and data between zones, forgotten disks and snapshots, logs without an end date, oversized databases, and test systems that run at night.

- **Tags** on everything, for team and project.
- **Budgets** with an alarm, from the first day.
- First the right size, then discounts.

### The Well-Architected Framework

Six pillars: operational excellence, security, reliability, performance, cost and sustainability. Use them as a checklist when you get stuck.
#pit
Starting to draw before asking :: Ask for users, load, budget, allowed downtime and data protection first.
Every service you know in one picture :: Each box needs a reason. Simple designs score better.
Two zones with 50% load each and no reserve :: If one fails, the other gets 100% and fails too.
Backups in the same account :: Whoever takes over the account deletes them as well. Copy them into another account.
#iq
How do you design a highly available web app on AWS? :: Load balancer and app without state in several zones, a Multi-AZ database, sessions and files stored outside, automatic scaling, health checks, and tested backups.
RPO vs RTO? :: RPO is the maximum data loss in time. RTO is the maximum time until the service runs again. Both come from the business and decide the price.
What happens if one zone fails? :: The load balancer stops sending traffic there, Auto Scaling starts new instances in the others, and the database switches to its copy. There must be enough reserve until then.
How would you move an app to AWS? :: Find out what it depends on, move it as it is or with small changes first, then improve it. Databases move with replication and a short switch. Plan the way back.
How do you keep cloud costs under control? :: Tags, budgets with alarms, right sizes, discounts for the base load, lifecycle rules and switching off what isn't used.
High availability vs disaster recovery? :: Availability covers small failures automatically, such as a server or a zone. Disaster recovery covers the large ones, such as a region or deleted data.
#take
- Ask first, then draw.
- Several zones are the standard.
- RPO is data, RTO is time.
- Test the restore.
- Every service needs a reason.
#check
Backups are made every 6 hours, and the restore takes 2 hours. What are RPO and RTO? || 2 and 6 hours || *6 and 2 hours || 8 hours each || 0 and 2 hours :: RPO is the possible data loss, RTO is the time until it works again.
Three zones must survive the failure of one. How high may the load be at most? || 33% || 50% || *About 66% || 90% :: Two zones must carry what three carried before.
#cards
Maximum data loss :: RPO
Maximum time until recovery :: RTO
Everything runs small in a second region :: Warm standby
