@@ rt-basics | Routing tables, longest prefix match and static routes | viz=netlpm
#why
Before OSPF or BGP, interviewers check that you know how a router picks a route: "Two routes match, which wins?", "What is administrative distance?", "What is a floating static route?". Most routing bugs come down to these rules.
#model
A routing table is a **set of signposts**. A sign for "10.1.2.0/24" is more precise than one for "10.0.0.0/8", so a driver follows the **most specific** sign that matches. If two signs are equally specific but come from different sources, the router trusts the **more believable source** (administrative distance).
#body
### How a route gets into the table

| Source | Code (Cisco) | Administrative distance |
|---|---|---|
| Directly connected | C | 0 |
| Static route | S | 1 |
| eBGP | B | 20 |
| EIGRP (internal) | D | 90 |
| OSPF | O | 110 |
| IS-IS | i | 115 |
| RIP | R | 120 |
| EIGRP (external) | D EX | 170 |
| iBGP | B | 200 |
| Unusable | | 255 |

### The three decisions, in order

1. **Longest prefix match**: the most specific route that contains the destination wins, whatever its source. 10.1.2.0/24 beats 10.1.0.0/16 beats 0.0.0.0/0 for 10.1.2.7.
2. **Administrative distance**: only when the **same prefix** comes from two sources. Lower AD is installed.
3. **Metric**: only when the same prefix comes from the **same protocol**. Lower cost wins. Equal metrics are used together (**ECMP**).

### Static routes

```
ip route 10.20.0.0 255.255.0.0 192.168.1.2          ! next hop
ip route 0.0.0.0 0.0.0.0 203.0.113.1                ! default route
ip route 0.0.0.0 0.0.0.0 198.51.100.1 250           ! floating static: backup
ip route 10.99.0.0 255.255.0.0 Null0                ! discard (for a summary)
```

- A **default route** (0.0.0.0/0, "gateway of last resort") catches everything else.
- A **floating static** has a higher AD than the dynamic route, so it appears only when that route disappears, for example a backup internet link.
- Pointing a static route out an Ethernet interface without a next hop makes the router ARP for every destination. Give the next hop.
- Static routes don't notice a failure beyond the next hop. Use **IP SLA tracking** or BFD to withdraw them.

### Recursive lookup

A route whose next hop isn't directly connected needs a second lookup to find how to reach the next hop. BGP depends on this.

### Static or dynamic

| | Static | Dynamic (OSPF, BGP…) |
|---|---|---|
| Effort | Every route by hand | Learns automatically |
| Reacts to failure | No, unless tracked | Yes |
| CPU and bandwidth | None | Some |
| Good for | Stub sites, defaults, small networks | Anything with redundancy or growth |

### Distance vector and link state

- **Distance vector** (RIP, EIGRP is "advanced distance vector"): routers tell neighbours their best distances. Simple, but slow to converge and prone to loops (split horizon, route poisoning help). RIP's maximum is 15 hops.
- **Link state** (OSPF, IS-IS): every router floods the state of its links, builds the full map and runs **Dijkstra (SPF)**. Fast, loop-free, more memory.
- **Path vector** (BGP): routes carry the list of autonomous systems they crossed, which prevents loops between organisations.

### Reading the table

`show ip route`, `show ip route 10.1.2.7` (which route is used for this address), `show ip cef 10.1.2.7` (what the hardware will do), `traceroute`.
#pit
Thinking a lower AD beats a longer prefix :: Longest match is checked first. AD only compares routes for the same prefix.
Floating static with the same AD :: It has to be higher than the dynamic route's AD, or it replaces the primary route.
Static routes to a dead next hop :: The route stays because the local interface is up. Track the next hop with IP SLA or BFD.
Forgetting the return route :: Routing is per direction. The far side needs a route back, or replies are dropped.
#iq
How does a router choose a route? :: First by longest prefix match, the most specific route containing the destination. If the same prefix comes from several sources, the lowest administrative distance wins. Within one protocol, the lowest metric wins, and equal metrics can be load-balanced.
What is administrative distance? :: A number that rates how trustworthy a route source is, used when the same prefix is learned from different sources. Connected is 0, static 1, eBGP 20, OSPF 110 and RIP 120, and lower wins.
What are the default administrative distances of common protocols? :: Connected 0, static 1, eBGP 20, internal EIGRP 90, OSPF 110, IS-IS 115, RIP 120, external EIGRP 170 and iBGP 200.
What is a floating static route? :: A static route with an administrative distance higher than the dynamic route it backs up. It enters the table only when the primary route disappears.
What is a default route? :: The route 0.0.0.0/0, used when no more specific route matches. It's usually configured towards the internet or a core router.
Which route is used for 10.1.2.7 if the table has 10.0.0.0/8, 10.1.0.0/16 and 10.1.2.0/24? :: The /24, because longest prefix match prefers the most specific route that contains the address.
What is the difference between distance vector and link state routing? :: Distance vector routers share their best distances with neighbours and know little of the topology. Link state routers flood the state of every link, build a full map and calculate paths with Dijkstra, converging faster and without loops.
What is ECMP? :: Equal-cost multipath: installing several routes with the same best metric and spreading flows across them, usually by hashing so each flow stays on one path.
Why route to Null0? :: To discard traffic for a summary route's unused parts, which prevents routing loops when a more specific route is missing.
#take
- Longest prefix first.
- AD only for the same prefix.
- Metric only within one protocol.
- Floating static: higher AD.
- Routing is one way: check the return.
#check
Routes in the table: 10.0.0.0/8 via OSPF and 10.5.5.0/24 via RIP. Which is used for 10.5.5.9? || OSPF, because AD 110 < 120 || *RIP, because /24 is more specific || Both, with ECMP || Neither :: Longest prefix match comes before administrative distance.
A static route and an OSPF route for the same prefix. Which is installed by default? || *The static route || The OSPF route || Both || The one learned first :: Static has AD 1, OSPF 110.
What AD would make a static route a backup for an OSPF route? || 1 || 90 || 110 || *130 :: It must be higher than 110.
#cards
AD of OSPF :: 110
AD of eBGP :: 20
AD of a static route :: 1
Show the route used for one address :: `show ip route <address>`
#play Longest prefix match lookup
const toInt = ip => ip.split('.').reduce((n, p) => n * 256 + Number(p), 0) >>> 0;
const AD = { connected: 0, static: 1, ebgp: 20, eigrp: 90, ospf: 110, rip: 120, ibgp: 200 };

const table = [
  { prefix: '0.0.0.0/0', via: '203.0.113.1', src: 'static' },
  { prefix: '10.0.0.0/8', via: '192.168.1.2', src: 'ospf', metric: 20 },
  { prefix: '10.1.0.0/16', via: '192.168.1.3', src: 'ospf', metric: 30 },
  { prefix: '10.1.2.0/24', via: '192.168.1.4', src: 'rip', metric: 2 },
  { prefix: '10.1.2.0/24', via: '192.168.1.5', src: 'ospf', metric: 40 },
];

function lookup(ip) {
  const matches = table.filter(r => {
    const [net, len] = r.prefix.split('/'), mask = len == 0 ? 0 : (~0 << (32 - len)) >>> 0;
    return ((toInt(ip) & mask) >>> 0) === ((toInt(net) & mask) >>> 0);
  });
  const longest = Math.max(...matches.map(r => +r.prefix.split('/')[1]));
  const best = matches.filter(r => +r.prefix.split('/')[1] === longest)
    .sort((a, b) => AD[a.src] - AD[b.src] || (a.metric || 0) - (b.metric || 0))[0];
  return `${ip} -> ${best.prefix} via ${best.via} (${best.src}, AD ${AD[best.src]})`;
}

for (const ip of ['10.1.2.7', '10.1.9.9', '10.200.0.1', '8.8.8.8']) console.log(lookup(ip));
// 10.1.2.7: both /24s match; OSPF wins on administrative distance (110 < 120).

@@ rt-ospf | OSPF: neighbours, areas, DR/BDR and LSAs
#why
OSPF is the most common interior routing protocol in enterprises, so it's in almost every network engineer interview: neighbour states, what must match to form an adjacency, why areas exist, DR/BDR, and "the neighbour is stuck in EXSTART, why?".
#model
Every OSPF router keeps the **same map of the town** (the link-state database). When a road closes, the news is shouted to everyone in the district, and each router redraws its own shortest routes with Dijkstra. **Areas** are districts: inside a district everyone knows every street; between districts they only share summaries.
#body
### Basics

- Link-state protocol, IP protocol **89**, hellos to multicast **224.0.0.5** (all OSPF routers), DR/BDR use **224.0.0.6**.
- Metric is **cost** = reference bandwidth / interface bandwidth. The default reference is 100 Mbit/s, so 100 Mbit/s, 1 Gbit/s and 10 Gbit/s all cost 1. Raise it on every router: `auto-cost reference-bandwidth 100000`.
- **Router ID**: set by hand, else the highest loopback IP, else the highest active interface IP.

### Neighbour states

Down → Init (I heard your hello) → **2-Way** (you heard mine) → ExStart (choose who leads the exchange) → Exchange (swap database summaries) → Loading (request missing LSAs) → **Full**.

On broadcast networks, routers that are neither DR nor BDR stay in **2-Way** with each other. That's normal.

### What must match for an adjacency

| Must match | Common mistake |
|---|---|
| Area ID | One side in area 0, the other in area 1 |
| Subnet and mask | Different masks on the link |
| Hello and dead timers (10/40 on broadcast) | Timers changed on one side |
| Authentication type and key | Key typed differently |
| Stub area flags | One side configured as stub |
| **MTU** | Stuck in ExStart/Exchange |
| Network type (for the right timers and DR behaviour) | Point-to-point on one side, broadcast on the other |
| Unique router IDs | Duplicate IDs after copying a configuration |

### DR and BDR

On a shared segment (Ethernet with many routers), everyone forming full adjacencies with everyone is wasteful. A **designated router** and a backup are elected: highest **interface priority** (default 1, 0 means never), then highest router ID. Others form Full adjacencies only with the DR and BDR. The election **isn't preemptive**. On point-to-point links (most router-to-router Ethernet today), set `ip ospf network point-to-point`: no DR, faster adjacency.

### Areas

- **Area 0** is the backbone. Every other area must touch it (or use a virtual link, a workaround).
- An **ABR** (area border router) sits in area 0 and another area and summarises between them.
- An **ASBR** brings in external routes (redistribution from static, BGP, another protocol).
- Areas keep LSA flooding and SPF runs local, so a flapping link in one area doesn't make every router recalculate.

### LSA types you should know

| Type | Name | From | Stays in |
|---|---|---|---|
| 1 | Router | Every router | Its area |
| 2 | Network | The DR | Its area |
| 3 | Summary | ABR | Other areas |
| 4 | ASBR summary | ABR | Tells other areas how to reach the ASBR |
| 5 | External | ASBR | Whole domain (not stub areas) |
| 7 | NSSA external | ASBR in an NSSA | Converted to type 5 by the ABR |

### Special areas

| Area | Blocks | Gets |
|---|---|---|
| Stub | Type 5 | A default route |
| Totally stubby (Cisco) | Type 3, 4 and 5 | Only a default route |
| NSSA | Type 5, but allows a local ASBR (type 7) | |

### Route types in the table

`O` intra-area, `O IA` inter-area, `O E1`/`O E2` external (E2, the default, keeps the external cost; E1 adds the internal cost). Preference: intra-area over inter-area over E1 over E2.

### Troubleshooting

`show ip ospf neighbor`, `show ip ospf interface brief`, `show ip ospf database`, `debug ip ospf adj` (carefully). Check the table above row by row.
#pit
Neighbours stuck in ExStart or Exchange :: Almost always an MTU mismatch. Match the MTU, or (as a last resort) `ip ospf mtu-ignore`.
Expecting Full with every router on a LAN :: DROTHERs stay in 2-Way with each other. Full is only with the DR and BDR.
Leaving the reference bandwidth at 100 Mbit/s :: 1 Gbit/s and 10 Gbit/s links get the same cost and OSPF can pick the slower path.
A non-backbone area not touching area 0 :: Its routes don't reach the rest. Redesign, or as a stopgap use a virtual link.
#iq
How does OSPF work? :: Each router floods link-state advertisements describing its links, all routers in an area build the same link-state database, and each runs Dijkstra's shortest path first algorithm to calculate its routes by cost.
What are the OSPF neighbour states? :: Down, Init, 2-Way, ExStart, Exchange, Loading and Full. Full means the databases are synchronised. On multi-access networks, non-DR routers stay in 2-Way with each other.
What must match for two routers to become OSPF neighbours? :: Area ID, subnet and mask, hello and dead timers, authentication, stub flags and MTU, and their router IDs must be different. Network types should match too.
Why does an OSPF adjacency get stuck in ExStart? :: Usually because the interface MTU differs between the two routers, so database description packets are rejected. Duplicate router IDs can also cause it.
What is the role of the DR and BDR? :: On a multi-access segment they reduce adjacencies and flooding: every router forms a full adjacency only with the designated and backup designated routers, which relay updates.
How is the OSPF DR elected? :: Highest interface priority wins, default 1, and priority 0 never becomes DR. Ties go to the highest router ID. The election isn't preemptive.
Why does OSPF use areas? :: To limit flooding and SPF calculations to one area, keep routing tables small with summaries and contain instability. All areas must connect to backbone area 0.
What is the difference between an ABR and an ASBR? :: An ABR connects area 0 with another area and summarises between them. An ASBR injects routes from outside OSPF, such as static or BGP routes.
What are the common OSPF LSA types? :: Type 1 router and type 2 network LSAs stay in their area, type 3 summaries are made by ABRs, type 4 points to an ASBR, type 5 carries external routes and type 7 carries externals inside an NSSA.
What is a stub area? :: An area that doesn't receive external type 5 LSAs and gets a default route instead. Totally stubby areas also block inter-area summaries, and an NSSA allows a local ASBR.
How is OSPF cost calculated? :: Reference bandwidth divided by interface bandwidth. The default reference of 100 Mbit/s makes all fast links cost 1, so it should be raised on every router.
What is the difference between E1 and E2 external routes? :: E2, the default, keeps only the external cost set at the ASBR. E1 adds the internal cost to reach the ASBR, which is better when several ASBRs advertise the same route.
#take
- Same map, Dijkstra, cost.
- Check the match list: area, mask, timers, auth, MTU.
- ExStart means MTU.
- DR/BDR on LAN, point-to-point otherwise.
- Area 0 in the middle.
#check
Two OSPF routers stay in ExStart. Most likely? || Different hello timers || *Different MTU || Same priority || Different router IDs :: Mismatched timers stop them before 2-Way; MTU stops the database exchange.
Which LSA type carries routes redistributed into OSPF? || 1 || 3 || *5 || 2 :: Type 5 from the ASBR (type 7 inside an NSSA).
A router with OSPF priority 0 on a LAN interface will… || Always be DR || *Never be DR or BDR || Use the highest router ID || Not form any neighbours :: It still forms adjacencies, but never becomes DR or BDR.
#cards
OSPF IP protocol number :: 89
All OSPF routers multicast :: 224.0.0.5
Default hello and dead timers on Ethernet :: 10 and 40 seconds
Backbone area :: Area 0

@@ rt-bgp | BGP: eBGP, iBGP, attributes and best path
#why
BGP runs the internet and more and more data centers. Network engineer interviews ask what BGP is for, eBGP versus iBGP, the neighbour states, how the best path is chosen and how to influence traffic in and out. "Walk me through a BGP neighbour stuck in Active" is a favourite.
#model
OSPF is the map **inside a company's campus**. BGP is the **agreement between countries**: each autonomous system says which address blocks it can reach and through which countries the path goes. Every country decides by its own **policy**, not only the shortest route.
#body
### The basics

- A **path vector** protocol between **autonomous systems** (AS). An AS number is 16 or 32 bits; private ranges are 64512 to 65534 and 4200000000 to 4294967294.
- Runs over **TCP port 179**, so neighbours (peers) are configured by hand and need IP reachability first.
- Sends only **changes** after the first full exchange, plus keepalives (60 s) with a hold time (180 s).
- Loop prevention: a router rejects a route whose **AS_PATH** already contains its own AS.

### eBGP and iBGP

| | eBGP | iBGP |
|---|---|---|
| Between | Different ASes | Routers in the same AS |
| AD | 20 | 200 |
| TTL | 1 by default (directly connected) | Not limited, peers often on loopbacks |
| Next hop | Changed to itself | Kept as the eBGP router's address (use `next-hop-self`) |
| Re-advertising | To all peers | **Not** to other iBGP peers (split horizon) |

Because of the iBGP rule, iBGP needs a **full mesh**, or **route reflectors**, or confederations, to spread routes inside the AS.

### Neighbour states

Idle → Connect → **Active** → OpenSent → OpenConfirm → **Established**. "Active" sounds good but means the router is **still trying** to open the TCP session. Check reachability, the remote AS number, the source address (`update-source Loopback0`), eBGP multihop, ACLs or firewalls blocking TCP 179, and the password.

### Best-path selection (Cisco order, simplified)

| Step | Prefer | Set where |
|---|---|---|
| 1 | Highest **weight** (Cisco only, local to the router) | Local |
| 2 | Highest **local preference** (default 100) | Inside the AS: controls **outbound** traffic |
| 3 | Locally originated | |
| 4 | Shortest **AS_PATH** | Prepending makes a path look longer: influences **inbound** traffic |
| 5 | Lowest origin (IGP < EGP < incomplete) | |
| 6 | Lowest **MED** | Tells a neighbouring AS which entry to use (inbound) |
| 7 | eBGP over iBGP | |
| 8 | Lowest IGP cost to the next hop | |
| 9 | Oldest eBGP route, then lowest router ID | Tie-breakers |

Memory line: "**W**e **L**ove **O**ranges **AS** **O**ranges **M**ean **P**ure **R**efreshment": weight, local preference, originated, AS path, origin, MED, paths (eBGP over iBGP, IGP cost), router ID.

### Influencing traffic

- **Outbound** (which exit your users take): local preference, weight.
- **Inbound** (how the world reaches you): AS path prepending, MED, more specific prefixes, communities your provider supports.

### Advertising and filtering

- `network` advertises a prefix only if it's **exactly** in the routing table. `aggregate-address` summarises.
- Filter with prefix lists, route maps and AS path filters. **Always filter** what you send to providers, or you can leak routes (a route leak), and what you accept from customers.
- **Communities** are tags (such as 65000:100 or well-known no-export) that carry policy along with a route.
- **RPKI** route origin validation checks that an AS is allowed to originate a prefix, against hijacks.

### BGP in the data center

Many large data centers run eBGP between leaf and spine switches (RFC 7938): every switch has its own private AS, BGP is simple to reason about, scales and supports ECMP. It also carries EVPN routes for VXLAN.
#pit
Reading "Active" as healthy :: It means the TCP session isn't up yet. Established is the working state.
iBGP routes not used :: The next hop is the external peer, which the internal routers can't reach. Use `next-hop-self` or advertise the link in the IGP.
iBGP without full mesh or route reflectors :: Routes learned from one iBGP peer aren't passed to another, so some routers never learn them.
No outbound filter towards a provider :: Leaking other providers' routes can send internet traffic through your network. Filter with prefix lists.
#iq
What is BGP used for? :: Exchanging routing information between autonomous systems, such as ISPs, enterprises and cloud providers, based on policy. It's also used inside large data centers and for VPN and EVPN routes.
What is the difference between eBGP and iBGP? :: eBGP runs between different autonomous systems, has AD 20 and changes the next hop. iBGP runs inside one AS, has AD 200, keeps the next hop and doesn't pass iBGP-learned routes to other iBGP peers.
Why does iBGP need a full mesh or route reflectors? :: Routes learned from an iBGP peer aren't advertised to other iBGP peers, to prevent loops inside the AS. A full mesh or route reflectors make sure every router still learns them.
What port does BGP use? :: TCP port 179. Because it uses TCP, neighbours are configured explicitly and need IP reachability before the session can form.
What are the BGP neighbour states? :: Idle, Connect, Active, OpenSent, OpenConfirm and Established. Established is working. Active means the router is still trying to set up the TCP session.
How do you troubleshoot a BGP neighbour stuck in Active? :: Check reachability to the peer address, the remote AS number, the update source, eBGP multihop when peering on loopbacks, ACLs or firewalls blocking TCP 179, and MD5 passwords.
How does BGP choose the best path? :: In order: highest weight, highest local preference, locally originated, shortest AS path, lowest origin, lowest MED, eBGP over iBGP, lowest IGP cost to the next hop, then tie-breakers such as the oldest route and lowest router ID.
How do you influence outbound traffic in BGP? :: Set a higher local preference on routes learned from the preferred exit, which applies to the whole AS, or weight on one Cisco router.
How do you influence inbound traffic in BGP? :: Prepend your AS to make a path look longer, set MED towards a neighbour with several links, advertise more specific prefixes on the preferred link, or use the provider's communities.
How does BGP prevent loops? :: Between autonomous systems, a router rejects any route whose AS path already contains its own AS number. Inside an AS, iBGP split horizon prevents loops.
What is a BGP community? :: A tag attached to routes, such as 65000:100 or the well-known no-export, used to carry policy so neighbours can act on groups of routes.
What is a route reflector? :: An iBGP router allowed to pass routes learned from one iBGP client to other clients, removing the need for a full mesh. Originator ID and cluster list prevent loops.
#take
- Path vector, TCP 179, policy first.
- eBGP AD 20, iBGP AD 200.
- Active means not up yet.
- Local preference out, prepending and MED in.
- Filter everything you send and accept.
#check
Your BGP neighbour shows "Active". This means… || The session is up and routes are flowing || *The router is still trying to establish the TCP session || The neighbour is the active route reflector || It's sending updates :: Established is the working state.
Which attribute do you raise to make users leave through ISP A? || MED || AS path length || *Local preference || Origin :: Local preference controls outbound traffic for the whole AS.
Why might iBGP routes show in the BGP table but not in the routing table? || Wrong AS number || *The next hop is unreachable || The weight is 0 || BGP is passive :: Without next-hop-self, the external next hop may be unknown inside the AS.
#cards
BGP port :: TCP 179
Default local preference :: 100
Working neighbour state :: Established
Makes a path look longer to others :: AS path prepending
