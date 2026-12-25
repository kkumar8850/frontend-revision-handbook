@@ dn-campus | Campus network design: core, distribution, access and the wiring plan | viz=netcampus
#why
Designing the network for a new building, an airport terminal or a shopping mall is what senior network engineers are hired for. Interviewers give a scenario and listen for the hierarchy, redundancy, VLAN and IP plan, Wi-Fi and security, and for the questions you ask before drawing anything.
#model
A campus network is a **city's road system**. Access switches are the **side streets** to every door, distribution switches are the **main roads** of each district, and the core is the **motorway** between districts. Side streets never connect to each other directly; everything goes up to the main road.
#body
### Ask before you draw

| Question | Why it matters |
|---|---|
| How many users and devices, now and in five years? | Port counts, IP plan, AP count |
| What runs on it: POS, CCTV, voice, flight displays, building systems? | Separate VLANs, PoE, QoS, compliance (PCI DSS for card payments) |
| Where are the wiring closets and the main equipment room? | Copper reaches **100 m**; beyond that you need fibre and another closet |
| How much downtime is acceptable? | Single or dual uplinks, redundant power, two cores |
| Internet, WAN and cloud needs? | Number of ISPs, SD-WAN, firewalls |
| Who operates it, and on what budget? | Vendor, management tools, complexity |

### The three-tier model

| Layer | Job | Typical features |
|---|---|---|
| **Access** | Connects users, phones, APs, cameras | PoE, 802.1X, port security, DHCP snooping, QoS marking, PortFast/BPDU Guard |
| **Distribution** | Aggregates a building or floor group, **boundary between layer 2 and layer 3** | Inter-VLAN routing (SVIs), FHRP, ACLs, route summarisation |
| **Core** | Fast transport between distribution blocks, data center and WAN edge | Only routing, high speed, no policy, fully redundant |

For smaller sites, a **collapsed core** merges core and distribution into one redundant pair.

### Layer 2 or layer 3 to the access

| Design | How | Trade-off |
|---|---|---|
| **L2 access, L3 at distribution** | VLANs end at the distribution pair, STP and FHRP between them | Classic, VLANs can span a closet. STP blocks one uplink unless you use MLAG/stacking |
| **Routed access** | Access switches route; point-to-point L3 links with OSPF to the distribution | No STP on uplinks, fast convergence, both uplinks active (ECMP). VLANs stay inside one closet |
| **Fabric (SD-Access, EVPN campus)** | Overlay with VXLAN, policy by group | Mobility and segmentation at scale, more complex |

### Physical layout

- **MDF** (main distribution frame): the main equipment room with the core, internet edge and servers.
- **IDF** (intermediate distribution frames): wiring closets on each floor or zone, within 90 m of permanent cable from every outlet (100 m total with patch cords).
- Fibre between IDFs and MDF: single-mode for long runs (km), multimode OM4 for shorter ones inside a building. Two uplinks per IDF, ideally via **diverse paths**.
- Power: UPS in every closet, dual power supplies in core and distribution, PoE budget for APs, phones and cameras.

### A VLAN and IP plan that reads like a map

Use a scheme where the address tells you where and what, for example **10.site.vlan.0/24**, or blocks per building:

| VLAN | Purpose | Subnet (Terminal 1) |
|---|---|---|
| 10 | Staff | 10.11.10.0/23 |
| 20 | Voice | 10.11.20.0/24 |
| 30 | Wi-Fi guests (internet only) | 10.11.32.0/21 |
| 40 | CCTV | 10.11.40.0/23 |
| 50 | POS terminals (PCI zone) | 10.11.50.0/24 |
| 60 | Building systems and IoT | 10.11.60.0/24 |
| 99 | Network management | 10.11.99.0/24 |

Summarise each site to one block (here 10.11.0.0/16) towards the core.

### Redundancy without surprises

Two uplinks from every access switch, two distribution switches, two cores, two internet links from two providers, firewalls as an HA pair, dual power. Test failover before go-live. Every redundant path should be **active** where possible (MLAG or routed access) rather than blocked.

### Example: a shopping mall

Shops get their own VLANs (or VRFs) so one tenant can't see another; payment terminals sit in an isolated PCI segment; guest Wi-Fi goes straight to the internet through a captive portal with client isolation; CCTV and building management live in their own segments with no internet; the mall's office staff use 802.1X. Two ISPs feed an HA firewall pair at the MDF.
#pit
Drawing before asking :: Device counts, applications, cable distances and downtime limits decide the design. Ask first.
Copper runs over 100 m :: Ethernet stops working reliably. Add an IDF or use fibre.
Stretching VLANs across the whole campus :: One loop or broadcast storm takes down every building. End VLANs at the distribution layer or route to the access.
Forgetting PoE and power budgets :: APs, phones and cameras draw power from the switch. A full switch that can't power them all fails at go-live.
#iq
What is the three-tier campus model? :: Access switches connect end devices, distribution switches aggregate them and route between VLANs with redundancy and policy, and the core moves traffic quickly between distribution blocks, the data center and the WAN.
What is a collapsed core? :: A design for smaller sites where the core and distribution layers are merged into one redundant pair of switches.
What is the difference between layer 2 access and routed access? :: With layer 2 access, VLANs end at the distribution switches, which run STP and an FHRP. With routed access, the access switches route over layer 3 uplinks, so there's no STP on uplinks and both links are used.
What questions do you ask before designing a network for a new building? :: User and device counts with growth, applications such as voice, CCTV or payments, the location of wiring closets and cable distances, uptime requirements, internet and WAN needs, the budget and who will run it.
What is the difference between an MDF and an IDF? :: The MDF is the main equipment room with the core and internet edge. IDFs are the wiring closets on each floor or zone that connect outlets and uplink to the MDF.
What is the maximum length of a copper Ethernet run? :: 100 metres in total: 90 metres of permanent cable plus up to 10 metres of patch cords.
How would you design the network for an airport terminal? :: Separate segments for staff, airlines, shops, payment terminals, flight displays, CCTV, building systems and guest Wi-Fi; a redundant core with IDFs per zone and diverse fibre; high-density Wi-Fi; PoE budgets; two ISPs with HA firewalls; and segmentation with VRFs or a firewall between zones.
How do you plan IP addresses for a large site? :: Give each site or building one summarisable block, use a pattern such as 10.site.vlan.0 so addresses show location and purpose, size subnets for growth, and reserve ranges for management and point-to-point links.
How do you separate tenants in a shopping mall network? :: Give each tenant its own VLAN, or a VRF for stronger separation, isolate payment terminals in a PCI zone, send guest Wi-Fi straight to the internet with client isolation, and control traffic between zones with a firewall.
#take
- Ask about users, apps, distances and downtime first.
- Access, distribution, core.
- L2/L3 boundary at distribution, or routed access.
- 100 m copper, fibre between closets.
- One summarisable block per site.
#check
Where does the layer 2 and layer 3 boundary usually sit in a three-tier campus? || Access || *Distribution || Core || Internet edge :: Distribution switches host the SVIs and FHRP.
An outlet is 130 m from the nearest closet. What do you do? || Use Cat6a copper || *Add an IDF closer, or use fibre || Add a hub halfway || Lower the speed to 100 Mbit/s :: Copper Ethernet is limited to 100 m.
Which design avoids STP blocking on access uplinks? || Stretched VLANs || *Routed access with ECMP || A hub at the access layer || One uplink per switch :: Layer 3 uplinks use both paths with ECMP.
#cards
Max copper Ethernet length :: 100 m
Main equipment room :: MDF
Floor wiring closet :: IDF
Small-site design merging core and distribution :: Collapsed core

@@ dn-dc | Data center networks: leaf-spine, ECMP and VXLAN EVPN | viz=netleaf
#why
Data center and cloud networking roles ask why three-tier designs gave way to leaf-spine, how traffic is spread over many paths, what VXLAN and EVPN do, and how servers connect redundantly. A whiteboard of a small leaf-spine fabric is a common task.
#model
A leaf-spine fabric is a **station where every platform has a bridge to every main concourse**. Any two platforms are always exactly **two bridges apart** (leaf, spine, leaf), and with many concourses no single one becomes a bottleneck.
#body
### Why leaf-spine

Old three-tier data centers were built for **north-south** traffic (users to servers). Modern applications are full of **east-west** traffic (server to server: microservices, storage, databases). Three tiers with STP gave uneven paths and blocked links.

| | Three-tier | Leaf-spine (Clos) |
|---|---|---|
| Paths between servers | Different lengths, some blocked | Always leaf → spine → leaf, all active |
| Scaling | Bigger boxes | Add leaves for ports, add spines for bandwidth |
| Protocol | Layer 2 with STP | Layer 3 routing with ECMP |

### The rules of a leaf-spine fabric

- Every **leaf** connects to **every spine**. Leaves never connect to leaves (except an MLAG pair), spines never to spines.
- Servers, firewalls, load balancers and border routers connect to leaves. **Border leaves** connect to the WAN or internet.
- Links between leaf and spine are **routed** (point-to-point, /31), running **eBGP** (each leaf its own private AS, as in RFC 7938) or OSPF/IS-IS as the underlay.
- **ECMP** spreads flows over all spines. Losing a spine removes only 1/N of the bandwidth.

### Oversubscription

Ratio of server-facing bandwidth to uplink bandwidth on a leaf. A leaf with 48 × 25 Gbit/s server ports (1,200 Gbit/s) and 6 × 100 Gbit/s uplinks (600 Gbit/s) is **2:1**. AI and storage fabrics aim for 1:1 (non-blocking); general compute often accepts 3:1.

### Underlay and overlay

- The **underlay** is the routed IP fabric between leaves and spines.
- The **overlay** gives tenants their own layer 2 segments and VRFs on top, using **VXLAN**: the original Ethernet frame is wrapped in UDP (port **4789**) and IP. A **VNI** (24 bits, about 16 million segments, versus 4,094 VLANs) identifies the segment. **VTEPs** on the leaves wrap and unwrap the frames.
- VXLAN adds about **50 bytes**, so the underlay MTU is raised (9,000 or at least 1,550).

### EVPN: the control plane

Early VXLAN flooded to learn MAC addresses. **BGP EVPN** advertises MAC and IP addresses (route type 2) and segment membership (type 3) between VTEPs, so leaves know where every host is without flooding. It enables:
- **Anycast gateway**: every leaf has the same gateway IP and MAC, so a virtual machine keeps its gateway when it moves.
- **Multi-tenancy** with VRFs and symmetric IRB routing.
- **Multihoming** (ESI) as a standard alternative to vendor MLAG.

### Connecting servers

Dual-home each server to two leaves with **LACP over MLAG/vPC or EVPN multihoming**, or use active/backup bonding. Hypervisors carry many VLANs over trunks.

### Beyond the fabric

DCI (data center interconnect) stretches segments between sites with EVPN, but stretching layer 2 widely spreads failures; prefer routing between sites. AI training clusters add lossless Ethernet (RoCEv2 with PFC and ECN) or InfiniBand with 1:1 fabrics.
#pit
Connecting leaves to each other for extra paths :: It breaks the equal-path design and makes ECMP and failure analysis harder. Connect leaves only through spines (MLAG pairs aside).
Forgetting the MTU for VXLAN :: The overlay adds about 50 bytes. Large packets are dropped or fragmented unless the underlay MTU is raised.
Stretching layer 2 between data centers freely :: A loop or storm in one site reaches the other. Stretch only what must move, with EVPN, and route the rest.
Ignoring oversubscription :: Storage and AI workloads saturate uplinks. Size spine count and uplinks for the traffic, not only for ports.
#iq
What is a leaf-spine architecture? :: A two-tier Clos fabric where every leaf switch connects to every spine switch. Servers connect to leaves, any two servers are the same number of hops apart, and all links are used with ECMP.
Why did data centers move from three-tier to leaf-spine? :: Traffic shifted from north-south to east-west between servers. Leaf-spine gives equal, predictable paths, uses every link through routing and ECMP instead of STP, and scales by adding leaves or spines.
What is oversubscription in a data center network? :: The ratio of server-facing bandwidth to uplink bandwidth on a switch. 48 × 25 Gbit/s server ports with 6 × 100 Gbit/s uplinks is 2:1.
What is VXLAN? :: An overlay that wraps Ethernet frames in UDP on port 4789 over a routed IP network, identified by a 24-bit VNI, so layer 2 segments can span a layer 3 fabric with about 16 million segments.
What is a VTEP? :: A VXLAN tunnel endpoint, usually a leaf switch or hypervisor, that encapsulates frames into VXLAN and decapsulates them on the other side.
What does EVPN add to VXLAN? :: A BGP control plane that advertises MAC and IP addresses and segment membership between VTEPs, which removes flood-and-learn and enables anycast gateways, multi-tenancy and multihoming.
What is an anycast gateway? :: The same gateway IP and MAC configured on every leaf for a segment, so hosts always use their local leaf as gateway and keep it when they move.
Why does VXLAN need a larger MTU? :: The encapsulation adds about 50 bytes of headers. Without raising the underlay MTU, full-size frames would be dropped or fragmented.
Why is BGP used inside data centers? :: It scales to many routes and neighbours, gives fine-grained policy, works well with ECMP, and also carries EVPN routes for the overlay. Each leaf often has its own private AS.
#take
- East-west traffic made leaf-spine win.
- Every leaf to every spine, routed, ECMP.
- VXLAN UDP 4789, 24-bit VNI.
- EVPN: BGP learns MACs and IPs.
- Raise the MTU.
#check
In a leaf-spine fabric, how many hops between servers on different leaves? || It depends on the leaf || *Always leaf, spine, leaf || Through the core every time || One :: Equal paths are the point of the design.
What UDP port does VXLAN use? || 4500 || 179 || *4789 || 5246 :: IANA assigned 4789 to VXLAN.
How many segments can VXLAN identify? || 4,094 || 65,535 || *About 16 million || Unlimited :: The VNI has 24 bits.
#cards
VXLAN port :: UDP 4789
VXLAN segment ID size :: 24 bits (VNI)
Control plane for VXLAN :: BGP EVPN
Leaf to spine link addressing :: /31 point-to-point

@@ dn-case | The network design interview: from 100 hosts to 1,000
#why
Senior and big-tech network rounds include an open design question: "Design the network for 100 hosts, then scale it to 1,000" or "for a new branch office". The interviewer cares less about the final drawing than about your questions, your reasons and how you handle failure.
#model
A design round is like an **architect meeting a client**. You don't start drawing walls; you ask how many people live there, how they live and what the budget is. Then you sketch, explain each choice, and show what happens when the power or a road fails.
#body
### A structure for 45 minutes

| Step | Time | What you say |
|---|---|---|
| 1. Requirements | 5–8 min | Users and devices, growth, applications, uptime, security, budget, operations team |
| 2. High-level design | 10 min | Topology, layers, redundancy, internet and WAN |
| 3. Addressing and segmentation | 5–8 min | VLANs or VRFs, IP plan, summarisation |
| 4. Services | 5 min | DHCP, DNS, NTP, AAA, Wi-Fi, QoS |
| 5. Failure and scale | 8 min | What breaks, what happens, how you'd grow |
| 6. Operations | 5 min | Monitoring, automation, change control |

### Example: 100 hosts in one office

- **Requirements to confirm**: 100 users, about 2 devices each, voice, Wi-Fi everywhere, one floor, 99.9% uptime, internet-heavy (SaaS).
- **Design**: a **collapsed core** pair of layer 3 switches (stacked or MLAG), 4–5 access switches with PoE and dual uplinks, 8–10 Wi-Fi APs, an HA firewall pair, two ISPs.
- **Segments**: users, voice, Wi-Fi staff (802.1X), guests (internet only), printers and IoT, management.
- **Addressing**: one /16 for the site (room to grow), /23 for users and Wi-Fi, /24 for voice and others.
- **Services**: DHCP on the core or a server, DNS from the company resolver, NTP, RADIUS for 802.1X, QoS for voice.

### Then: 1,000 hosts across three floors

| What changes | Why |
|---|---|
| A **real core** pair plus distribution per building or floor block (or a collapsed core per building, joined by a core) | Port count, fault isolation |
| An **IDF per floor**, fibre uplinks, diverse paths | 100 m copper limit, survive a cut |
| **Routed access** or MLAG uplinks | No STP blocking, faster convergence |
| Subnets per floor, summarised per building | Smaller broadcast domains, smaller tables |
| **OSPF** inside instead of static routes | Automatic failover |
| More APs, controller or cloud management, capacity planning | Device density |
| NAC (802.1X with RADIUS profiling) | Too many devices to manage by hand |
| SD-WAN if there are branches | Cost and app-aware routing |
| Monitoring with SNMP/streaming telemetry, NetFlow, syslog, config backups and automation | One engineer can't log into 60 switches |

### Talk through failure

For every box and link, say what happens if it dies: "If distribution switch A fails, access switches use their second uplink; HSRP moves the gateway in under 3 seconds; users notice a short pause." Do the same for a fibre cut, an ISP outage, a firewall failure and a power loss in one closet.

### Signals interviewers listen for

- You **ask before designing** and write down assumptions.
- You give **reasons and trade-offs** ("routed access costs flexibility of VLAN placement, but removes STP from the uplinks").
- You think about **operations and security**, not only connectivity.
- You size with **numbers**: ports, uplink bandwidth, oversubscription, PoE watts, IP space.
- You keep it **simple** for the size: no EVPN fabric for 100 hosts.
#pit
Jumping into vendors and models :: Start with requirements and topology. Vendors come last, if at all.
One of everything :: A single core switch, ISP or firewall is a single point of failure. Say where you accept that risk and why.
Overbuilding a small site :: An EVPN fabric for 100 users is hard to run. Match complexity to the size and the team.
Forgetting how it's run :: Monitoring, backups, change control and automation are part of the design, not an afterthought.
#iq
How do you approach a network design interview question? :: Clarify requirements first, then give a high-level topology, then addressing and segmentation, then services such as DHCP, DNS, AAA, Wi-Fi and QoS, then walk through failures and growth, and finish with monitoring and operations.
Design a network for 100 hosts. :: A collapsed core pair of layer 3 switches, PoE access switches with dual uplinks, Wi-Fi APs, an HA firewall pair and two ISPs, with VLANs for users, voice, staff Wi-Fi, guests, IoT and management, one summarisable address block, and DHCP, DNS, NTP, RADIUS and QoS.
How does your design change when the network grows from 100 to 1,000 hosts? :: Add a dedicated core with distribution blocks, an IDF per floor with fibre uplinks, routed access or MLAG, per-floor subnets with summarisation, OSPF instead of static routes, more APs with central management, NAC, and proper monitoring and automation.
How do you remove single points of failure in a network design? :: Duplicate critical devices and links: dual uplinks, pairs of distribution and core switches, an FHRP or anycast gateway, HA firewalls, two ISPs on diverse paths and dual power with UPS. Then test the failover.
How do you size uplinks in a design? :: Estimate peak traffic per user and device, multiply by the number behind the switch, compare with uplink capacity to get the oversubscription ratio, and add headroom for growth and failures.
What would you monitor in a new enterprise network? :: Device and link health and errors through SNMP or streaming telemetry, traffic flows with NetFlow or sFlow, logs through syslog, configuration changes and backups, Wi-Fi client experience and internet and SaaS performance.
#take
- Requirements, design, addressing, services, failure, operations.
- Numbers make a design believable.
- Say what each failure does.
- Keep it as simple as the size allows.
#check
What should you do first in a network design round? || Pick switch models || Draw the core || *Ask about requirements and state your assumptions || Write the IP plan :: The interviewer watches how you gather requirements.
For 100 users on one floor, which core design fits best? || A spine-leaf EVPN fabric || *A collapsed core pair || Three-tier with a separate core || A single switch :: A collapsed core gives redundancy without extra layers.
Growing to 1,000 hosts, which routing change is typical inside the campus? || More static routes || *OSPF between layer 3 switches || RIP || BGP to every access switch :: OSPF gives automatic failover as the number of links grows.
#cards
First step in a design interview :: Clarify requirements
Small-site core design :: Collapsed core
Routing inside a growing campus :: OSPF
What every box needs in a design answer :: Its failure story
