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

@@ aw-edge | Route 53, CloudFront and WAF | viz=awedge
#why
"What happens between the browser and your load balancer?" and "how do you make a site fast worldwide?" lead to DNS, the CDN and protection at the edge.
#model
CloudFront is a chain of **kiosks** all over the world. The popular newspapers are already there. Only for a rare one does someone run to the printing house.
#body
### Route 53

| Routing | Sends users to |
|---|---|
| Simple | One target |
| **Weighted** | Targets by share, such as 90 to 10 |
| **Latency** | The region with the fastest answer |
| **Failover** | The second one, if the health check of the first fails |
| Geolocation | A target by country |

An **alias** record points to AWS resources, works at the root of a domain (`example.com`) and is free. A `CNAME` can't do that.

### CloudFront

1. The browser asks the nearest edge location.
2. **Hit**: the answer comes from there in a few milliseconds.
3. **Miss**: CloudFront asks the origin (S3 or load balancer), answers and keeps a copy.

Two things decide whether it helps:

- The **cache key**: what makes an answer different? If you include all cookies and headers, almost every request is a miss.
- The **lifetime**: `Cache-Control` from the origin. For files with a hash in the name one year, and for `index.html` almost nothing.

An **invalidation** deletes files early. File names with a hash are better, because nothing has to be deleted.

CloudFront also helps with answers that **can't** be cached: the connection ends near the user, and the rest goes through Amazon's network.

### Protecting the origin

Nobody should be able to go around CloudFront. S3: **Origin Access Control**. Load balancer: in a private subnet with VPC origins, or a secret header that only CloudFront sends.

### Protection

- **AWS WAF** checks HTTP: SQL injection, known attackers, rate limits by address. Begin in **count** mode to see what would be blocked.
- **Shield Standard** protects against network floods and is included.

### Small code at the edge

**CloudFront Functions** for very short things such as redirects and headers. **Lambda@Edge** for more, such as reading the body or calling other services.

Certificates for CloudFront must be in ACM in the region **us-east-1**.
#pit
Personal pages in the cache :: User A sees the data of user B. Use `private, no-store`, and don't cache paths with a login.
Forwarding all headers and cookies :: The hit rate falls to zero. Pass on only what's needed.
Invalidating everything after each release :: It's slow and loads the origin. Use hashes in the file names.
The certificate is in Mumbai :: CloudFront doesn't see it. It must be in us-east-1.
#iq
What does a CDN do? :: It keeps copies near the users, takes load off the origin and shortens the way, also for dynamic answers.
Alias vs CNAME in Route 53? :: An alias points to AWS resources, is free and works at the root of a domain. A CNAME points to any name but not at the root.
How do you raise the cache hit rate? :: A small cache key, long lifetimes for files with a hash, the same order of query parameters, and Origin Shield for many regions.
How do you move traffic from one region to another? :: With weighted routing step by step, or with failover routing and health checks. Keep the TTL low.
How do you protect an app against bots and floods? :: CloudFront in front, WAF with managed rules and rate limits, Shield, and an origin that can't be reached directly.
CloudFront vs Global Accelerator? :: CloudFront caches and understands HTTP. Global Accelerator gives fixed addresses and a fast network way for TCP and UDP, without a cache.
#take
- The cache key decides about hits.
- Hash in the name instead of invalidation.
- Close the direct way to the origin.
- WAF first counts, then blocks.
#check
The hit rate is 3%. The cache key includes all cookies. What's the effect? || Fewer misses || *Nearly every user has their own cache entry || Cookies are deleted || Nothing :: Include only what changes the answer.
Which record do you use for example.com pointing to CloudFront? || CNAME || MX || *Alias A record || TXT :: CNAMEs aren't possible at the root.
#cards
Region for CloudFront certificates :: us-east-1
Send 10% of users to a new stack :: Weighted routing
Blocks SQL injection at the edge :: AWS WAF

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

@@ aw-serverless | Serverless: API Gateway, Step Functions, events
#why
Serverless questions test whether you think about limits, retries and duplicates. "Build an image service without servers" is a typical task.
#model
Serverless is a **taxi instead of your own car**. Perfect for irregular trips. If you drive eight hours a day, buy one.
#body
### A typical chain

Upload to **S3** → event → **SQS** → **Lambda** makes the thumbnail → result in **DynamoDB** → **EventBridge** tells others.

Why the queue in between? It catches peaks, retries, and moves permanent failures to a dead-letter queue.

### Three ways to call a Lambda

| Way | Example | After an error |
|---|---|---|
| **Synchronous** | API Gateway | The caller gets the error and decides |
| **Asynchronous** | S3, SNS, EventBridge | Lambda tries twice more, then a failure destination |
| **Polling** | SQS, Kinesis, DynamoDB Streams | The message comes back until it succeeds or is moved |

### SQS with Lambda

Lambda takes messages in batches. If one of ten fails, all ten come back, unless you report the failed ones:

```
export async function handler(event) {
  const batchItemFailures = [];
  for (const record of event.Records) {
    try {
      await work(JSON.parse(record.body));
    } catch (error) {
      console.error(record.messageId, error);
      batchItemFailures.push({ itemIdentifier: record.messageId });
    }
  }
  return { batchItemFailures };
}
```

Turn on `ReportBatchItemFailures` for this. The visibility timeout should be at least six times the function's timeout.

### Concurrency

- **Reserved**: this function gets at most (and surely) so many instances. It also protects a small database.
- **Provisioned**: instances are kept warm, against cold starts. It costs money all the time.

### Step Functions

A flow with several steps, waiting, branches and retries is drawn as a state machine instead of being hidden in code. **Standard** for long flows (up to a year, every step exactly once), **Express** for many short ones.

If step 3 of an order fails, you must undo steps 1 and 2: give back the money, release the stock. That's the **saga** pattern.

### HTTP API or REST API?

In API Gateway, the **HTTP API** is cheaper and faster. The **REST API** has more: API keys, usage plans, WAF, request checks. Answers must come within about 30 seconds by default, so start longer work and return 202.

### When not?

Steady high load, long calculations, special hardware, or very low delay. Compare the price for your real number of requests.
#pit
A Lambda that calls the next one and waits :: You pay for both, and errors add up. Use a queue or Step Functions.
S3 event writes into the same bucket :: It starts itself again without end. Use another bucket or a prefix.
Not expecting duplicates :: Every event can come twice. Store the event's id and skip known ones.
One huge Lambda with everything :: Slow starts and too many rights. But 200 tiny ones aren't better. Cut by task.
#iq
Synchronous vs asynchronous Lambda? :: Synchronous: the caller waits and handles errors. Asynchronous: Lambda queues the event, tries again and sends failures to a destination.
Why a queue between S3 and Lambda? :: It smooths peaks, gives control over retries and concurrency, and keeps failed messages.
What happens if one message of a batch fails? :: Without special handling the whole batch comes again. With partial batch responses only the failed ones do.
Reserved vs provisioned concurrency? :: Reserved limits and guarantees a share. Provisioned keeps instances ready against cold starts.
What are Step Functions for? :: Flows with several steps, retries, waiting and branches, with a visible state for each run.
What is the saga pattern? :: A long transaction over several services. Each step has a counter-step that undoes it if a later one fails.
#take
- Put a queue in front of the work.
- Expect every event twice.
- Report single failures in a batch.
- Limit the concurrency to protect databases.
#check
9 of 10 messages in a batch succeed, one fails, and all 10 are processed again. What's missing? || More memory || *Partial batch responses || A FIFO queue || Provisioned concurrency :: Return batchItemFailures and turn on ReportBatchItemFailures.
A function resizes images in bucket A and saves them in bucket A. What can happen? || Nothing || *An endless loop || The images get larger || A cold start :: Each saved image is a new event.
#cards
Keep Lambda instances warm :: Provisioned concurrency
Undo earlier steps after a failure :: Saga pattern
Flow with steps, waits and retries :: Step Functions
#play Retries with jitter
// 1,000 clients fail at the same moment. When do they come back?
const CLIENTS = 1000;
const rnd = (seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646)(7);

const strategies = {
  'fixed 1 s': () => 1000,
  'exponential': attempt => 1000 * 2 ** attempt,
  'exponential + full jitter': attempt => rnd() * 1000 * 2 ** attempt,
};

for (const [name, wait] of Object.entries(strategies)) {
  const perSlot = new Map();
  for (let c = 0; c < CLIENTS; c++) {
    let t = 0;
    for (let attempt = 0; attempt < 4; attempt++) {
      t += wait(attempt);
      const slot = Math.floor(t / 100);              // slots of 100 ms
      perSlot.set(slot, (perSlot.get(slot) ?? 0) + 1);
    }
  }
  const peak = Math.max(...perSlot.values());
  console.log(name.padEnd(28), 'highest peak:', String(peak).padStart(5), 'requests in 100 ms');
}
console.log('\nOnly the random part spreads the load.');

@@ aw-ops | CloudWatch, CloudTrail and security services
#why
"Who deleted this security group?" and "how do you notice that a key was stolen?" are solved with services whose names are easily mixed up.
#model
**CloudWatch** asks "how is the system?", **CloudTrail** asks "who did what?", and **Config** asks "what did it look like, and is that allowed?"
#body
### The three C's

| Service | Contains | Example |
|---|---|---|
| **CloudWatch** | Metrics, logs, alarms | CPU, errors, app logs |
| **CloudTrail** | API calls | Who deleted the bucket? |
| **Config** | State over time and rules | Since when is this port open? |

### CloudWatch in practice

- **Memory and disk of EC2 aren't included.** You need the CloudWatch agent. Interviewers love this one.
- Logs are kept **forever** by default. Set a retention for every log group.
- Combine several alarms in a **composite alarm**, so that one failure doesn't send ten messages.

```
fields @timestamp, @message
| filter level = "error"
| stats count() as errors by service, bin(5m)
| sort errors desc
```

That's a query in Logs Insights.

### Security services

| Service | Finds |
|---|---|
| **GuardDuty** | Suspicious behaviour: stolen keys, crypto mining |
| **Inspector** | Holes in servers, images and functions |
| **Macie** | Personal data in S3 |
| **IAM Access Analyzer** | What's open to the outside, and unused rights |
| **Security Hub** | Collects the results of all |

### Parameter Store or Secrets Manager?

| | Parameter Store | Secrets Manager |
|---|---|---|
| For | Configuration, simple secrets | Passwords that change |
| Automatic rotation | No | **Yes** |
| Price | Standard is free | Per secret and month |

### A key was stolen

1. Deactivate the key, and don't delete it yet.
2. **Temporary credentials** stay valid: add a policy that denies sessions older than now.
3. CloudTrail: what did the key do, in **all** regions?
4. Remove what the attacker created: users, roles, servers in other regions.
5. Replace it with a role, and turn on GuardDuty.

### Many accounts

**Organizations** groups accounts, **Control Tower** sets up a secure foundation, and CloudTrail logs of all accounts go into one **log account** where nobody can delete them.
#pit
CloudTrail only in one region :: Attackers like regions that you never use. Turn it on for all.
Logs without an end date :: After a year they cost more than the servers.
An alarm that does nothing when data is missing :: If the app is dead, no data comes. Set "missing data" to "breaching".
Deleting the stolen key and feeling finished :: The attacker probably has other ways in by now.
#iq
CloudWatch vs CloudTrail? :: CloudWatch measures how systems behave. CloudTrail records who called which AWS function.
How do you see the memory usage of EC2? :: With the CloudWatch agent. The normal metrics only contain what the host sees from outside.
Who opened port 22? :: CloudTrail, with a search for `AuthorizeSecurityGroupIngress`. Config shows how the group looked before and after.
Parameter Store vs Secrets Manager? :: Parameter Store is fine for configuration and simple secrets. Secrets Manager can rotate passwords automatically, but costs per secret.
What does GuardDuty do? :: It analyses CloudTrail, DNS and network data and reports suspicious behaviour, such as access from unusual places.
What do you do when an access key leaks? :: Deactivate it, end its sessions, check CloudTrail in all regions, remove what was created, and move to roles.
#take
- CloudWatch: how. CloudTrail: who. Config: what.
- Memory needs the agent.
- Every log group needs an end date.
- All accounts send logs to one safe place.
#check
Which service tells you who stopped an EC2 server? || CloudWatch || *CloudTrail || Inspector || Macie :: It records the call StopInstances with the user.
Which EC2 metric is missing without an agent? || CPU || Network || *Memory || Status checks :: AWS can't look inside the operating system.
#cards
Suspicious activity in the account :: GuardDuty
Password with automatic rotation :: Secrets Manager
History of a resource's configuration :: AWS Config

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

@@ aw-trouble | AWS situations: what would you do?
#why
Scenarios are the core of every AWS round for experienced people. Networks, permissions and costs come up again and again.
#model
For "it doesn't work" in AWS there are **four doors** in a row: name (DNS), way (routes), guard (security groups) and permission (IAM). Check them in this order.
#body
Name your first two checks before you open the answer.

**1. The target group shows all targets as "unhealthy", but the app runs.**

?> Does the health check use the right port and path, and does the path answer 200 without a login? Does the app's security group allow the **load balancer's** group? Does the app listen on 0.0.0.0? Is the timeout too short for a slow start?

**2. A Lambda works, but can't reach the internet since it was put into a VPC.**

?> In a VPC, a Lambda never gets a public address, not even in a public subnet. It needs a private subnet with a route to a NAT gateway. If it only talks to AWS services, VPC endpoints are cheaper.

**3. `AccessDenied` when reading from S3, although the role allows `s3:GetObject`.**

?> Other places can say no: the bucket policy, a service control policy, a permission boundary, the **KMS key** of an encrypted object, or a VPC endpoint policy. The error message often names the kind of policy. If `ListBucket` is missing, S3 even reports 403 for objects that don't exist.

**4. The RDS database has "too many connections".**

?> Count: instances times pool size. Short term, restart the app with the leak or make pools smaller. Long term RDS Proxy, smaller pools and fewer open transactions. A larger database only moves the limit.

**5. The NAT gateway costs 2,000 dollars a month.**

?> VPC Flow Logs show who talks to whom. Usually it's S3 or DynamoDB (gateway endpoints, free), ECR images (interface endpoint), or logs sent to an external service. Also check traffic between zones.

**6. An instance in the Auto Scaling group is replaced every few minutes.**

?> The activity history of the group names the reason. Mostly the health check fails before the app has started: raise the grace period or speed up the start with a ready image. Stop the process `Terminate` for a while, to look at a server in peace.

**7. Somebody accidentally deleted the CloudFormation stack of production.**

?> Databases survive only if `DeletionPolicy: Retain` or `Snapshot` was set. Restore the last snapshot and create the rest from code. Afterwards: termination protection, deletion protection for databases, and fewer rights.

**8. You can't connect to an EC2 server by SSH.**

?> Route to an internet gateway or bastion, security group for port 22 from your address, the right user name (`ec2-user`, `ubuntu`), key permissions, status checks. Best solved with Session Manager: no open port, no key, and every session is logged.
#pit
Opening a security group to 0.0.0.0/0 "to test" :: It's never closed again. Use the Reachability Analyzer, which finds the blocking part.
Only looking at the IAM policy :: Up to six kinds of policy decide together.
Solving every problem with larger servers :: The bill grows, and the cause stays.
#iq
How do you search for a connection problem in a VPC? :: DNS, routes, security groups, network ACLs, and whether the service listens. Flow Logs and the Reachability Analyzer show where it ends.
Why does a Lambda in a VPC have no internet? :: It has only private addresses. It needs a NAT gateway or VPC endpoints.
Why AccessDenied despite an Allow? :: An explicit Deny, a bucket policy, a service control policy, a boundary, or missing rights on the KMS key.
Targets are unhealthy. What do you check? :: Port, path and expected status of the health check, the security group between load balancer and app, and whether the app listens on all addresses.
How do you find expensive traffic? :: Cost Explorer by usage type, then VPC Flow Logs to find the sender, then endpoints or shorter ways.
#take
- DNS, route, security group, IAM.
- KMS is a hidden second permission.
- Flow Logs show who and how much.
- Deletion protection on everything with data.
#check
An S3 object is encrypted with a KMS key. The role has s3:GetObject, but gets AccessDenied. What's missing? || s3:ListBucket || A NAT gateway || *kms:Decrypt on the key || Versioning :: Reading needs both permissions.
#cards
Finds what blocks a network path :: Reachability Analyzer
Give a new server time before health checks count :: Health check grace period
Keep a database when the stack is deleted :: `DeletionPolicy: Retain` or `Snapshot`
