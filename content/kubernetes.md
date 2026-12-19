@@ k8-arch | How Kubernetes works | viz=k8apply
#why
"What happens when you run `kubectl apply`?" is the most common Kubernetes question. It shows whether you know the parts and the idea that connects them.
#model
Kubernetes is a **thermostat**. You set 21 degrees, and it measures and corrects all day. You never say "heat for ten minutes". You describe the **desired state**, and controllers work on it.
#body
### The parts

| Control plane | Job |
|---|---|
| **API server** | The only door. Everything goes through it |
| **etcd** | The database with the desired and current state |
| **Scheduler** | Chooses a node for each new pod |
| **Controller manager** | Runs the controllers that compare and correct |

| On each node | Job |
|---|---|
| **kubelet** | Starts the containers of its pods and reports back |
| **Container runtime** | containerd or CRI-O |
| **kube-proxy** or a CNI such as Cilium | Makes Services reachable |

### What happens after apply

1. `kubectl` sends the file to the **API server**. It checks who you are, whether you may do this, and whether the object is valid.
2. The Deployment is saved in **etcd**.
3. The Deployment controller creates a ReplicaSet, and that creates the **pods**.
4. The **scheduler** chooses a node for each pod.
5. The **kubelet** on that node pulls the image and starts the containers.
6. When the readiness probe succeeds, the pod gets **traffic** from the Service.

The parts don't call each other. Each one **watches the API server** and does its part. That's why the system repairs itself after a failure.

### What if…

- …a **node** dies? After about five minutes its pods are replaced on other nodes.
- …the **control plane** is down? Running apps keep running. But nothing is repaired or changed.
- …**etcd** is lost without a backup? The cluster forgets everything. Back it up, and use three or five members.
#pit
Changing things by hand with `kubectl edit` :: The next apply overwrites it. Change the files in Git.
Kubernetes for one small app :: It costs a lot of time to run. A managed container service may be enough.
Two or four etcd members :: A majority must agree. Four tolerate one failure, the same as three.
Thinking the scheduler starts containers :: It only writes down the node. The kubelet does the work.
#iq
What happens when you run `kubectl apply`? :: The API server checks and stores the object. Controllers create ReplicaSet and pods, the scheduler picks nodes, the kubelets start the containers, and ready pods get traffic.
What is a controller? :: A loop that compares the desired state with the real one and corrects the difference.
What is etcd? :: A distributed key-value store with the whole state of the cluster. It needs a majority of its members to write.
What happens to apps when the control plane fails? :: They go on running, and existing Services keep working. New pods, scaling and repairs wait.
Declarative vs imperative? :: Declarative describes the result, and the system finds the way. Imperative gives commands one after another. Kubernetes is built for the first.
What does the kubelet do? :: It watches for pods assigned to its node, starts them through the container runtime, runs the probes and reports the status.
#take
- You describe, controllers correct.
- Everything goes through the API server.
- The scheduler chooses, the kubelet starts.
- Apps survive a failure of the control plane.
#check
Which part decides on which node a pod runs? || kubelet || etcd || *The scheduler || The API server :: The kubelet then starts it.
You delete a pod of a Deployment. What happens? || The app has one pod less forever || *A new pod is created || The Deployment is deleted || The node restarts :: The ReplicaSet restores the desired number.
#cards
Database of the cluster :: etcd
Agent on each node :: kubelet
Loop of compare and correct :: Reconciliation
#play Build a reconcile loop
// The heart of Kubernetes: compare desired and actual, then correct.
const desired = { web: { image: 'web:1', replicas: 3 } };
let pods = [], nextId = 1;

function reconcile() {
  for (const [app, want] of Object.entries(desired)) {
    const mine = pods.filter(p => p.app === app);
    const old = mine.filter(p => p.image !== want.image);
    const good = mine.length - old.length;
    if (good < want.replicas) {
      const pod = { name: `${app}-${nextId++}`, app, image: want.image };
      pods.push(pod);
      return `create ${pod.name} (${pod.image})`;
    }
    const extra = old[0] ?? (good > want.replicas ? mine.at(-1) : null);
    if (extra) {
      pods = pods.filter(p => p !== extra);
      return `delete ${extra.name} (${extra.image})`;
    }
  }
  return null;
}
function settle(reason) {
  console.log('## ' + reason);
  for (let step; (step = reconcile()); ) console.log('  ', step);
  console.log('   now:', pods.map(p => p.name).join(', ') || 'nothing');
}

settle('apply: 3 replicas');
pods.splice(1, 1);
settle('a pod crashed');
desired.web.image = 'web:2';
settle('new image');
desired.web.replicas = 1;
settle('scale to 1');

@@ k8-work | Pods, Deployments and other workloads
#why
"Deployment or StatefulSet?" is asked in nearly every interview. The choice depends on one question: are the pods interchangeable?
#model
Pods of a Deployment are **cattle**: one is like the other. Pods of a StatefulSet are **numbered seats**: seat 0 is always seat 0, with its own locker.
#body
```
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders
spec:
  replicas: 3
  selector:
    matchLabels: { app: orders }
  template:
    metadata:
      labels: { app: orders }
    spec:
      containers:
        - name: api
          image: registry.example.com/orders:1.4.2
          ports: [{ containerPort: 3000 }]
          envFrom: [{ configMapRef: { name: orders } }]
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 256Mi }
```

A **pod** is the smallest unit: one or more containers that share a network and volumes. You rarely create pods yourself. A Deployment creates a ReplicaSet, and the ReplicaSet keeps the number of pods.

**Labels** connect things. The selector finds the pods by label, and so does a Service.

### Which one?

| Workload | For | Special |
|---|---|---|
| **Deployment** | Web apps, APIs | Pods are interchangeable |
| **StatefulSet** | Databases, Kafka | Fixed names, own volume, ordered start |
| **DaemonSet** | Log and monitoring agents | One pod on each node |
| **Job** | A migration, an import | Runs until it succeeds |
| **CronJob** | Nightly work | A Job on a schedule |

### More than one container

- An **init container** runs and finishes **before** the app, for example to wait or to prepare files.
- A **sidecar** runs **next to** the app, for example a proxy or log collector. It's an init container with `restartPolicy: Always`. It starts first and stops last.
#pit
Labels of selector and template don't match :: The API server refuses the Deployment. With a Service there's no error: it simply finds no pods.
A database in a Deployment with several replicas :: All pods want the same volume. Use a StatefulSet, an operator or a managed database.
A CronJob that overlaps :: Set `concurrencyPolicy: Forbid`.
Two apps in one pod "because they belong together" :: They can only be scaled and released together.
#iq
What is a pod? :: The smallest unit in Kubernetes: one or more containers with the same network address and shared volumes, always on the same node.
Deployment vs StatefulSet? :: A Deployment has interchangeable pods. A StatefulSet gives each pod a fixed name and its own volume, and starts them in order.
Deployment vs ReplicaSet? :: The ReplicaSet keeps the number of pods. The Deployment manages ReplicaSets, so that updates and rollbacks are possible.
What is a DaemonSet for? :: One pod on each node, for agents that collect logs or metrics or provide the network.
Init container vs sidecar? :: An init container must finish before the app starts. A sidecar runs the whole time next to the app.
Why put two containers in one pod? :: Only if they must run on the same node and share files or localhost, such as an app and its proxy.
#take
- Pods are temporary.
- Deployment for stateless, StatefulSet for state.
- DaemonSet: one per node.
- Labels are the glue.
#check
Every node needs a log collector. Which workload? || Deployment || StatefulSet || *DaemonSet || CronJob :: New nodes get one automatically.
Pod kafka-1 is replaced. What does it keep in a StatefulSet? || Its IP address || *Its name and its volume || Its node || Nothing :: The address can change, the DNS name stays.
#cards
One pod on every node :: DaemonSet
Runs to the end once :: Job
Fixed names and volumes :: StatefulSet

@@ k8-net | Services, DNS and the Gateway API
#why
"How does traffic reach my pod?" goes through four layers. And since ingress-nginx was retired in March 2026, "Ingress or Gateway API?" has become a current question.
#model
Pods are **taxis**: they come and go, and their number plates change. A Service is the **phone number of the taxi company**. It stays the same, and someone always answers.
#body
### Services

Each pod has its own IP address, but it changes with every restart. A Service has a **fixed** address and name and sends traffic to all **ready** pods with the right labels.

```
apiVersion: v1
kind: Service
metadata:
  name: orders
spec:
  selector: { app: orders }
  ports:
    - port: 80
      targetPort: 3000
```

Other pods reach it at `http://orders`, or from another namespace at `http://orders.shop.svc.cluster.local`.

| Type | Reachable from |
|---|---|
| **ClusterIP** | Inside the cluster (default) |
| **NodePort** | A port on each node |
| **LoadBalancer** | Outside, with a load balancer from the cloud |
| **Headless** (`clusterIP: None`) | DNS gives the addresses of the pods, for StatefulSets |

### HTTP from outside

A load balancer for each app is expensive. One shared entry that routes by host and path is better. **Ingress** was the first standard for that. The **Gateway API** is its successor:

```
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: orders
spec:
  parentRefs: [{ name: public }]
  hostnames: ["shop.example.com"]
  rules:
    - matches: [{ path: { type: PathPrefix, value: /api/orders } }]
      backendRefs:
        - { name: orders, port: 80, weight: 90 }
        - { name: orders-canary, port: 80, weight: 10 }
```

The platform team owns the `Gateway` (address, TLS), and each app team owns its `HTTPRoute`. Splitting traffic by weight is part of the standard.

The Ingress API still works and isn't being removed. But the popular controller **ingress-nginx** gets no more security fixes. Move to the Gateway API or to another maintained controller.

### Network policies

By default every pod can talk to every other pod. A policy that selects a pod allows only what's listed. The network plugin must support it.

```
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-only-from-orders
spec:
  podSelector: { matchLabels: { app: db } }
  policyTypes: [Ingress]
  ingress:
    - from: [{ podSelector: { matchLabels: { app: orders } } }]
      ports: [{ port: 5432 }]
```
#pit
`port` and `targetPort` mixed up :: `port` belongs to the Service, `targetPort` to the container.
A Service without endpoints :: The labels don't match, or no pod is ready. `kubectl get endpointslices` shows it.
An Ingress or HTTPRoute without a controller :: The object exists, but nobody acts on it.
A policy for outgoing traffic that forgets DNS :: Names no longer resolve. Allow port 53.
#iq
Why do you need a Service? :: Pods and their addresses change. A Service gives a stable name and spreads the traffic over the ready pods.
ClusterIP vs NodePort vs LoadBalancer? :: Inside the cluster, on a port of every node, and from outside through a cloud load balancer. Each one builds on the one before.
Ingress vs Gateway API? :: Both route HTTP from outside. The Gateway API separates the roles of platform and app teams, supports more protocols, and has weights and header rules in the standard instead of in annotations.
What is a headless Service? :: A Service without its own address. DNS returns the addresses of the pods, so a client can reach one certain pod.
How does one pod find another? :: Through DNS. CoreDNS resolves `service.namespace.svc.cluster.local` to the address of the Service.
What does a NetworkPolicy do? :: It limits which pods may talk to each other. As soon as a policy selects a pod, everything that isn't allowed is blocked.
#take
- Services give pods a fixed name.
- Only ready pods get traffic.
- Gateway API for new HTTP entries.
- Without policies, everyone can talk to everyone.
#check
A Service exists, but requests fail. kubectl get endpointslices shows no addresses. Why? || DNS is down || *No ready pod matches the selector || The port is in use || The namespace is full :: Compare the labels and check the readiness probes.
A Service has port 80 and targetPort 3000. Where must the app listen? || 80 || *3000 || Both || A NodePort :: targetPort is the container's port.
#cards
Default Service type :: ClusterIP
Successor of Ingress :: Gateway API
Address of service x in namespace y :: `x.y.svc.cluster.local`

@@ k8-config | Configuration, Secrets and storage
#why
"Are Kubernetes Secrets secure?" is a favourite trap. "Where does the data of a database pod live?" follows right after.
#model
A ConfigMap is a **notice board**, a Secret is a **closed envelope**. Closed, not locked: anyone who may open it can read it.
#body
### ConfigMap and Secret

Both are key-value stores that you give to a pod as **variables** or as **files**.

```
apiVersion: v1
kind: Pod
metadata: { name: demo }
spec:
  containers:
    - name: app
      image: registry.example.com/demo:1.0
      env:
        - name: DB_PASSWORD
          valueFrom: { secretKeyRef: { name: db, key: password } }
      volumeMounts:
        - { name: config, mountPath: /etc/app, readOnly: true }
  volumes:
    - name: config
      configMap: { name: app-config }
```

| | As a variable | As a file |
|---|---|---|
| After a change | Old value until the pod restarts | Updated after a short time |
| Seen by | Child processes, sometimes logs | Only whoever reads the file |

### How safe is a Secret?

Values are **base64**, which is a way of writing and not encryption. Protect them like this:

- Turn on **encryption at rest** for etcd.
- Use RBAC, so that only a few may read Secrets. Anyone who may create pods in the namespace can also read them.
- Keep the real values in a vault, such as AWS Secrets Manager or HashiCorp Vault. The **External Secrets Operator** copies them in.
- In Git store only encrypted ones (SOPS, Sealed Secrets).

### Storage

| Object | Meaning |
|---|---|
| **PersistentVolumeClaim** | "I need 10 GB" |
| **PersistentVolume** | The real disk |
| **StorageClass** | How disks are created automatically |

```
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: data }
spec:
  accessModes: [ReadWriteOnce]
  resources: { requests: { storage: 10Gi } }
```

**ReadWriteOnce** means one node can use it, and a cloud disk is usually like that. **ReadWriteMany** needs a network file system such as EFS.

`emptyDir` is a temporary folder. It lives as long as the pod.
#pit
Secrets in Git as base64 :: Everyone with access can decode them in a second.
A changed ConfigMap without any effect :: Variables are read at the start. Put a hash of the config into the pod's annotations, so a change causes a rollout. Helm and Kustomize can do that.
The reclaim policy `Delete` :: When you delete the claim, the disk goes too. Use `Retain` for important data.
A pod is stuck because its volume is attached elsewhere :: A ReadWriteOnce disk must first be released by the old node.
#iq
ConfigMap vs Secret? :: Both hold configuration. Secrets are for sensitive data: they can be encrypted in etcd, have their own permissions and are kept in memory on the node. They aren't encrypted by default.
Are Kubernetes Secrets encrypted? :: Not by default, only encoded with base64. You turn on encryption at rest, restrict access and ideally use an external vault.
How does an app notice a changed ConfigMap? :: Files are updated after a while, and the app must read them again. Variables only change with a new pod.
PV vs PVC? :: The claim is the request of an app. The volume is the actual storage that fulfils it.
Would you run a database in Kubernetes? :: With a good operator it works. I'd ask who takes care of backups, upgrades and failover. For most teams a managed database is cheaper in the end.
#take
- base64 isn't encryption.
- Variables change only with a restart.
- Claims ask for storage, volumes are the storage.
- Real secrets live in a vault.
#check
You change a ConfigMap that is used as environment variables. What happens in the running pods? || They restart || *Nothing until they're recreated || The variables change || They crash :: Trigger a rollout.
echo cGFzcw== | base64 -d shows "pass". What does that say about Secrets? || They're broken || *base64 only encodes, it protects nothing || The key leaked || It's a hash :: Protect access and turn on encryption at rest.
#cards
Temporary folder of a pod :: `emptyDir`
Request for storage :: PersistentVolumeClaim
Brings vault secrets into the cluster :: External Secrets Operator

@@ k8-health | Probes, rollouts and resources
#why
Most outages in Kubernetes come from three settings: probes, memory limits and the shutdown. Interviewers know that.
#model
Readiness asks **"can you take a customer now?"** Liveness asks **"are you still alive?"** If you send away everyone who's just busy, you soon have no staff left.
#body
### Three probes

| Probe | If it fails | Use |
|---|---|---|
| **readiness** | No traffic, the pod stays | Is the app ready right now? |
| **liveness** | The container is **restarted** | Only for a state it can't leave by itself |
| **startup** | Holds the other two back | Slow starters |

### A rollout without errors

```
apiVersion: apps/v1
kind: Deployment
metadata: { name: orders }
spec:
  replicas: 4
  selector: { matchLabels: { app: orders } }
  strategy:
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  template:
    metadata: { labels: { app: orders } }
    spec:
      terminationGracePeriodSeconds: 30
      containers:
        - name: api
          image: registry.example.com/orders:1.4.2
          readinessProbe: { httpGet: { path: /ready, port: 3000 }, periodSeconds: 5 }
          livenessProbe: { httpGet: { path: /live, port: 3000 }, periodSeconds: 10, failureThreshold: 6 }
          lifecycle:
            preStop: { sleep: { seconds: 5 } }
          resources:
            requests: { cpu: 200m, memory: 256Mi }
            limits: { memory: 256Mi }
```

When a pod is removed, two things happen **at the same time**: it gets SIGTERM, and it's taken out of the load balancers. That takes a moment. The short `preStop` pause makes sure that no new requests arrive while the app stops.

```
kubectl rollout status deploy/orders
kubectl rollout undo deploy/orders
```

### Requests and limits

- **Request**: what the scheduler reserves.
- **Limit**: the maximum.
- Too much **memory**: the container is killed (OOMKilled, 137).
- Too much **CPU**: it's slowed down, not killed.

Set the memory request equal to the limit. Many teams set no CPU limit, because a limit slows the app down even when the node is idle.

| Quality class | When | Evicted |
|---|---|---|
| Guaranteed | Requests equal limits for CPU and memory | Last |
| Burstable | Something is set | In between |
| BestEffort | Nothing is set | First |

Resources can be changed **without a restart** of the pod (stable for containers since 1.35). Since 1.38, requests and limits can also be set for the whole pod.
#pit
A liveness probe that checks the database :: If the database is slow, **all** pods restart, and everything gets worse. Check only the process itself.
No readiness probe :: Traffic arrives before the app has started.
No requests :: The scheduler packs the node too full, and your pod is the first one to be evicted.
`maxUnavailable: 0` with two replicas and a full cluster :: The extra pod finds no place, and the rollout waits.
#iq
Liveness vs readiness? :: A failed readiness probe only stops the traffic. A failed liveness probe restarts the container. Readiness may check dependencies that this pod needs, liveness shouldn't.
What is a startup probe for? :: For apps that start slowly. The other probes only begin once it has succeeded.
Requests vs limits? :: Requests are reserved for scheduling. Limits are the maximum. Too much memory leads to a kill, too much CPU to throttling.
How does a rolling update work? :: New pods are started and take traffic once they're ready. Then old ones are removed, step by step, within `maxSurge` and `maxUnavailable`.
How do you get a deployment without lost requests? :: Readiness probe, graceful shutdown on SIGTERM, a short `preStop` pause and enough replicas.
What does OOMKilled mean? :: The container used more memory than its limit, and the kernel stopped it. I look for a leak or set a realistic limit.
#take
- Readiness controls traffic, liveness restarts.
- No dependencies in the liveness probe.
- Memory kills, CPU slows down.
- `preStop` plus graceful shutdown.
#check
The database has a short problem, and all API pods restart. Why? || Readiness failed || *The liveness probe checks the database || The limit is too low || The scheduler moved them :: Restarting doesn't repair the database.
A pod uses more CPU than its limit. What happens? || It's killed || It's moved || *It's slowed down || Nothing :: Memory is different: there it's killed.
#cards
Go back to the last version :: `kubectl rollout undo`
Requests equal limits :: Class Guaranteed
Pause before SIGTERM :: `preStop`

@@ k8-scale | Scaling and scheduling
#why
"Traffic doubles. What happens in your cluster?" needs three levels: more pods, more nodes, and the rules that decide where pods go.
#model
More customers come: first you call more **waiters** (pods). When the restaurant is full, you open another **room** (node).
#body
### Three scalers

| Scaler | Changes | Looks at |
|---|---|---|
| **HPA** | Number of pods | CPU, memory or your own metrics |
| **VPA** | Size of pods | Past usage |
| **Cluster Autoscaler**, **Karpenter** | Number of nodes | Pods that find no place |

```
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: orders }
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: orders }
  minReplicas: 3
  maxReplicas: 20
  metrics:
    - type: Resource
      resource: { name: cpu, target: { type: Utilization, averageUtilization: 70 } }
```

The formula: desired = current × measured ÷ target. With 4 pods at 105% and a target of 70%: 4 × 105 ÷ 70 = **6**.

The percentage refers to the **request**. Without a CPU request the HPA can't calculate.

For queues, CPU is a bad signal. **KEDA** scales by the length of the queue and can go down to zero.

### Where do pods go?

| Tool | Meaning |
|---|---|
| `nodeSelector`, node affinity | "I want nodes with an SSD" |
| Taints and tolerations | The node says "keep away", unless you tolerate it |
| `topologySpreadConstraints` | Spread over zones |
| Pod anti-affinity | Not next to each other |

```
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: orders }
spec:
  minAvailable: 2
  selector: { matchLabels: { app: orders } }
```

A **PodDisruptionBudget** protects against **planned** interruptions, such as draining a node for an upgrade. It doesn't help when a node crashes.
#pit
HPA and VPA both on CPU for the same app :: They work against each other.
`replicas` in the file while an HPA is active :: Each apply resets the number. Leave `replicas` out.
All pods on one node :: If the node fails, the app is down. Spread them.
`minAvailable` as large as the number of replicas :: No node can ever be drained, and the upgrade hangs.
#iq
How does the HPA work? :: It regularly compares a metric with its target and changes the number of pods in proportion. It scales up quickly and waits a few minutes before it scales down.
HPA vs VPA vs Cluster Autoscaler? :: More pods, larger pods, more nodes. HPA and the node autoscaler work together: new pods find no place, so a new node is added.
Taints and tolerations vs affinity? :: A taint keeps pods away from a node. A toleration allows one to go there, but doesn't send it there. Affinity is the wish of the pod.
A pod is Pending. Why? :: Usually not enough free CPU or memory for its requests, a taint, an affinity rule that can't be met, or a volume in another zone. `kubectl describe pod` gives the reason.
What is a PodDisruptionBudget? :: A minimum of pods that must stay available during planned work such as a node upgrade.
How do you survive the failure of a zone? :: Nodes in three zones, pods spread with topology constraints, enough reserve, and storage that's replicated across zones.
#take
- HPA needs requests.
- Pods first, nodes second.
- Taints push away, affinity attracts.
- Spread over zones.
- A budget only protects against planned work.
#check
5 pods run at 90% CPU, and the target is 60%. How many does the HPA want? || 6 || 7 || *8 || 10 :: 5 × 90 ÷ 60 = 7.5, rounded up.
A node has a taint, and your pod has the matching toleration. Where does the pod run? || Always on that node || *On any suitable node, including that one || Never there || On two nodes :: To send it there, add node affinity.
#cards
Scale by queue length :: KEDA
Protects during node upgrades :: PodDisruptionBudget
Why is a pod Pending? :: `kubectl describe pod`

@@ k8-secure | RBAC and pod security
#why
Security questions come for every senior role: who may do what in the cluster, and what can a hacked container do?
#model
RBAC is a **key cabinet**. A Role is a key ring, a RoleBinding gives the ring to a person. Nobody needs the master key for daily work.
#body
### RBAC

```
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: { name: deployer, namespace: shop }
rules:
  - apiGroups: [apps]
    resources: [deployments]
    verbs: [get, list, watch, patch]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: { name: ci-deployer, namespace: shop }
subjects:
  - { kind: ServiceAccount, name: ci, namespace: shop }
roleRef: { apiGroup: rbac.authorization.k8s.io, kind: Role, name: deployer }
```

| | One namespace | Whole cluster |
|---|---|---|
| Rights | `Role` | `ClusterRole` |
| Who gets them | `RoleBinding` | `ClusterRoleBinding` |

`kubectl auth can-i delete pods --as system:serviceaccount:shop:ci -n shop` tests it.

A **service account** is the identity of a pod. Most apps never talk to the Kubernetes API, so turn the token off with `automountServiceAccountToken: false`.

### A hardened pod

```
apiVersion: v1
kind: Pod
metadata: { name: safe }
spec:
  automountServiceAccountToken: false
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile: { type: RuntimeDefault }
  containers:
    - name: app
      image: registry.example.com/app:1.0
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities: { drop: [ALL] }
```

### Enforcing it

- **Pod Security Admission**: the label `pod-security.kubernetes.io/enforce: restricted` on a namespace refuses unsafe pods.
- **Policies**: Kyverno, OPA Gatekeeper or the built-in ValidatingAdmissionPolicy, for example "only images from our registry".
- **NetworkPolicies**: nobody gets in by default.
- **Cloud rights**: each pod has its own role in the cloud (IRSA, EKS Pod Identity or Workload Identity) instead of keys in Secrets.
#pit
`cluster-admin` for the CI :: Whoever controls a pipeline controls the cluster. Give rights for one namespace.
`verbs: ["*"]` and `resources: ["*"]` :: It includes Secrets and everything that will be added later.
A namespace as a security border :: Without RBAC, policies and quotas it's only a name.
The right to create pods :: It's powerful: with a pod you can mount every Secret of the namespace.
#iq
How does RBAC work? :: A Role lists allowed actions on resources. A binding gives it to a user, a group or a service account. There are only permissions and no "deny".
Role vs ClusterRole? :: A Role is valid in one namespace. A ClusterRole is valid for the cluster or can be reused in several namespaces with RoleBindings.
What is a service account? :: The identity of a pod towards the API server and, with the right setup, towards the cloud.
How do you harden a pod? :: Not root, no privilege escalation, read-only file system, no capabilities, seccomp, limits, and no token if it isn't needed.
How do you keep unsafe pods out? :: With Pod Security Admission in the `restricted` level and policies for the rest.
How does a pod get access to S3 without keys? :: Its service account is linked to an IAM role, through EKS Pod Identity or IRSA. The SDK gets short-lived credentials.
#take
- As few rights as possible.
- RBAC only allows.
- `restricted` as the standard for namespaces.
- Short-lived identities instead of keys.
#check
A service account may "create pods" but not "get secrets". Can it read Secrets of the namespace? || No || *Yes, through a pod that mounts them || Only as root || Only base64 :: That's why creating pods is a sensitive right.
Which object gives a Role to a user? || ServiceAccount || ClusterRole || *RoleBinding || Namespace :: The Role itself only describes the rights.
#cards
Test a permission :: `kubectl auth can-i`
Strictest pod security level :: `restricted`
Cloud rights without keys on EKS :: EKS Pod Identity or IRSA

@@ k8-helm | Helm, Kustomize and GitOps
#why
Nobody writes the same YAML five times for five environments. Interviewers ask which tool you use and how changes get into the cluster.
#model
**Helm** is a form with blanks. **Kustomize** is a transparent sheet that you put over the original. **GitOps** is a robot that keeps comparing the cluster with the book in Git.
#body
### Helm and Kustomize

| | Helm | Kustomize |
|---|---|---|
| Idea | Templates with values | A base and small changes on top |
| Good for | Apps that others install | Your own apps in several environments |
| Extras | Versions, dependencies, rollback | Built into `kubectl apply -k` |
| Weak point | Templates get hard to read | No logic |

```
helm upgrade --install orders ./chart -n shop -f values-prod.yaml --set image.tag=1.4.2 --atomic
helm history orders -n shop
helm rollback orders 12 -n shop
helm template orders ./chart -f values-prod.yaml     # only show the result
```

`--atomic` rolls back by itself if the upgrade fails.

```
# overlays/prod/kustomization.yaml
resources: [../../base]
images:
  - { name: registry.example.com/orders, newTag: 1.4.2 }
patches:
  - target: { kind: Deployment, name: orders }
    patch: |-
      - { op: replace, path: /spec/replicas, value: 6 }
```

### GitOps

1. Git holds the **whole desired state**.
2. A tool in the cluster, **Argo CD** or **Flux**, compares it with reality all the time.
3. A change is a pull request. The tool applies it after the merge.

| Push (CI runs kubectl) | Pull (GitOps) |
|---|---|
| CI needs access to the cluster | The cluster gets the changes itself |
| Changes by hand go unnoticed | **Drift** is shown or corrected |
| Rollback is another pipeline run | Rollback is `git revert` |

The build pipeline then ends with "push the image and change the tag in the config repository".
#pit
Secrets in `values.yaml` :: They end up in Git and in the release data. Use an external vault or SOPS.
The tag `latest` with GitOps :: Nothing changes in Git, so nothing is deployed.
Changes by hand with self-heal on :: Argo CD undoes them. In an emergency turn off the sync on purpose, and put the change into Git afterwards.
One chart for everything with 900 values :: Nobody understands it any more. Keep charts small.
#iq
What is Helm? :: A package manager for Kubernetes. A chart contains templates and default values. Helm fills them in, installs the result as a release and can roll it back.
Helm vs Kustomize? :: Helm fills templates and fits packages for others. Kustomize changes a base without templates and fits your own apps. Both can be used together.
What is GitOps? :: Git is the only source for the desired state, and a tool in the cluster applies it continuously. Every change has an author, a review and a history.
Push vs pull deployment? :: With push, the pipeline needs rights in the cluster. With pull, the cluster fetches the state itself, which is safer and notices drift.
How do you roll back with GitOps? :: `git revert` of the change. The tool brings the cluster back to that state.
What does `helm template` do? :: It shows the finished YAML without installing it. That's useful for reviews and checks in CI.
#take
- Helm for packages, Kustomize for variants.
- Git is the desired state.
- The cluster pulls, CI doesn't push.
- Rollback is a revert.
#check
With Argo CD and self-heal, you scale a Deployment by hand from 3 to 6. What happens? || It stays at 6 || *It goes back to 3 || Argo CD changes Git || The pods crash :: Git is the truth. Change it there.
#cards
Roll back automatically on failure :: `helm upgrade --atomic`
Apply a Kustomize folder :: `kubectl apply -k`
Difference between Git and cluster :: Drift

@@ k8-trouble | Kubernetes troubleshooting
#why
"A pod is in CrashLoopBackOff. What do you do?" is asked in every Kubernetes interview. A fixed order of commands makes you calm and fast.
#model
Go **from outside to inside**: what's the status, what do the events say, what did the container say before it died?
#body
### The first four commands

```
kubectl get pods -o wide
kubectl describe pod orders-7d9f      # events at the end
kubectl logs orders-7d9f --previous   # output of the crashed container
kubectl get events --sort-by=.lastTimestamp
```

### Status and usual cause

| Status | Usual cause |
|---|---|
| **Pending** | No node has enough room, a taint, or a volume in another zone |
| **ImagePullBackOff** | Wrong name or tag, or no access to the registry |
| **CrashLoopBackOff** | The app ends again and again. The waiting time grows up to five minutes |
| **CreateContainerConfigError** | A ConfigMap or Secret is missing |
| **OOMKilled** | Over the memory limit |
| **Running**, but 0/1 ready | The readiness probe fails |
| **Terminating** for a long time | A finalizer, or the node is gone |

### Say the diagnosis before you open it

**1. CrashLoopBackOff, and `logs` is empty.**

?> Look at the previous container with `--previous` and at the exit code in `describe`. 127 means a wrong command, 137 memory. With no output at all, the entrypoint is often wrong.

**2. The pod is ready, but the Service gives no answer.**

?> `kubectl get endpointslices -l kubernetes.io/service-name=orders`. If it's empty, the labels don't match. If it has addresses, check `targetPort`, and whether the app listens on `0.0.0.0`. `kubectl port-forward pod/orders-7d9f 8080:3000` tests the pod directly.

**3. After a rollout some users see 502 for a few seconds.**

?> The old pods stop before the load balancer knows it. Add a `preStop` pause and a graceful shutdown. Also check that the readiness probe is honest.

**4. All pods on one node are stuck, and the node is NotReady.**

?> `kubectl describe node` shows conditions such as DiskPressure or MemoryPressure. Or the kubelet has stopped: `journalctl -u kubelet` on the node.

**5. DNS works only sometimes.**

?> Check the CoreDNS pods and their load. Names outside the cluster are first tried with every search domain, which multiplies the queries. A dot at the end of the name, or a local DNS cache, helps.

### Tools

```
kubectl debug -it orders-7d9f --image=busybox:1.37 --target=api
kubectl run tmp --rm -it --image=busybox:1.37 -- sh
kubectl top pods --sort-by=memory
kubectl rollout history deploy/orders
```
#pit
Deleting the pod immediately :: The logs and events that explain the problem are gone too.
Looking only at `kubectl logs` :: Scheduling, image and volume problems are in the events.
Waiting too long to look :: Events are deleted after about an hour.
Repairing inside the container :: The next pod has the same problem.
#iq
How do you debug CrashLoopBackOff? :: `describe` for events and the exit code, `logs --previous` for the last words, then configuration, Secrets, probes and memory. If needed I start the image with a shell.
What causes ImagePullBackOff? :: A wrong image name or tag, a private registry without credentials, or a limit of the registry. The event has the exact message.
A Service doesn't work. How do you search? :: Pod directly with port-forward, then endpoints, labels and `targetPort`, then DNS and network policies, and finally the Gateway or Ingress.
Pod is Running but not Ready? :: The readiness probe fails. I check its path and port, and what the app needs to be ready.
How do you debug an image without a shell? :: With `kubectl debug` and a temporary container that shares the process namespace.
#take
- `describe` and its events first.
- `logs --previous` after a crash.
- Empty endpoints mean labels or readiness.
- Save the traces before you delete.
#check
Where do you see why a pod is Pending? || kubectl logs || *The events in kubectl describe pod || kubectl top || docker ps on the node :: There are no logs yet, because nothing has started.
CreateContainerConfigError: what do you check? || Memory || The registry || *Whether the ConfigMap or Secret exists || The readiness probe :: The container can't even be created.
#cards
Output of the crashed container :: `kubectl logs --previous`
Test a pod without its Service :: `kubectl port-forward`
Container for debugging in a running pod :: `kubectl debug`
