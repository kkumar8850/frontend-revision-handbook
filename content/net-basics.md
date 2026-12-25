@@ nb-models | OSI and TCP/IP models, encapsulation and devices | viz=netencap
#why
"Explain the OSI model" opens most network engineer interviews, and every later answer leans on it. When you say "that's a layer 2 problem", the interviewer hears that you troubleshoot in order instead of guessing.
#model
Sending data is like posting a letter inside envelopes. Each layer puts the message in its own **envelope** with its own address on it: the application writes the letter, TCP adds the flat number (port), IP adds the street address, Ethernet adds the name of the next post office. Every hop opens only the envelope it needs.
#body
### The two models

| OSI layer | Name | TCP/IP layer | What it adds | Examples |
|---|---|---|---|---|
| 7 | Application | Application | The data itself | HTTP, DNS, SSH, SNMP |
| 6 | Presentation | Application | Format, encoding, encryption | TLS (often placed here), JPEG |
| 5 | Session | Application | Opening and closing conversations | RPC, NetBIOS sessions |
| 4 | Transport | Transport | Ports, reliability | TCP, UDP |
| 3 | Network | Internet | IP addresses, routing | IPv4, IPv6, ICMP, OSPF |
| 2 | Data link | Link | MAC addresses, frames on one link | Ethernet, 802.1Q, Wi-Fi, ARP |
| 1 | Physical | Link | Bits on copper, fibre or radio | Cables, optics, signals |

OSI has seven layers and is the vocabulary everyone uses. TCP/IP has four and is what actually runs. When someone says "layer 3 switch" or "L7 load balancer", they mean the OSI numbers.

### Encapsulation and PDUs

On the way down each layer adds a header. On the way up each layer removes its own.

| Layer | Unit (PDU) | Header holds |
|---|---|---|
| 4 | **Segment** (TCP) or datagram (UDP) | Source and destination port, sequence numbers |
| 3 | **Packet** | Source and destination IP, TTL, protocol |
| 2 | **Frame** | Source and destination MAC, EtherType, and a trailer with the FCS checksum |
| 1 | **Bits** | Signals on the wire |

A useful rule: **IP addresses stay the same end to end** (unless NAT changes them), while **MAC addresses change at every router**, because a frame only lives on one link.

### Which device works at which layer

| Device | Layer | Decides by |
|---|---|---|
| Hub (old) | 1 | Nothing. It repeats bits out of every port |
| Switch | 2 | Destination MAC, using its MAC address table |
| Router | 3 | Destination IP, using its routing table |
| Layer 3 switch | 2 and 3 | Switches inside a VLAN, routes between VLANs in hardware |
| Firewall | 3 to 7 | Addresses, ports, connection state, and for next-generation firewalls the application |
| Load balancer | 4 or 7 | Ports and connections, or HTTP content |

### Collision and broadcast domains

- Every **switch port** is its own collision domain. With full duplex, collisions no longer happen at all.
- A **broadcast domain** is everything that receives a broadcast such as an ARP request. A switch forwards broadcasts out of all ports in the VLAN. **Routers and VLANs stop broadcasts.**

### Troubleshooting bottom-up

Start at layer 1 and climb: is the link up (lights, `show interfaces`)? Is the MAC learned and the port in the right VLAN? Does the host have the right IP, mask and gateway? Can it ping the gateway? Is a port blocked by an ACL? Does the application answer? Each "yes" removes a layer from the search.
#pit
Putting ARP on layer 3 because it uses IP addresses :: ARP maps IP to MAC on the local link and is carried directly in Ethernet frames. Most interviewers accept "between 2 and 3", but it isn't routed.
Saying a router forwards broadcasts :: Routers stop broadcasts. That is why DHCP needs a relay when the server is in another subnet.
"MAC addresses go end to end" :: They change at every router hop. Only the IP addresses (without NAT) stay the same.
Reciting the seven names with no examples :: Interviewers want one protocol and one device per layer, and why the layering helps troubleshooting.
#iq
What are the seven layers of the OSI model? :: Physical, data link, network, transport, session, presentation and application. A common memory line from the bottom is "Please Do Not Throw Sausage Pizza Away".
What is the difference between the OSI model and the TCP/IP model? :: OSI is a seven-layer reference model used to describe networking. TCP/IP is the four-layer model the internet actually uses: link, internet, transport and application, where application covers OSI 5 to 7.
What is encapsulation in networking? :: Each layer wraps the data from the layer above in its own header: TCP adds ports, IP adds addresses, Ethernet adds MAC addresses and a checksum. The receiver removes them in reverse order.
What is the PDU at each layer? :: Bits at layer 1, frames at layer 2, packets at layer 3, and segments for TCP or datagrams for UDP at layer 4. Above that it is usually just called data.
What is the difference between a hub, a switch and a router? :: A hub repeats every bit out of every port. A switch forwards frames by destination MAC inside one network. A router forwards packets between networks by destination IP.
What is the difference between a collision domain and a broadcast domain? :: A collision domain is where frames can collide, which on a switch is one port. A broadcast domain is everything that receives a broadcast, which is one VLAN or subnet. Routers separate broadcast domains.
Which addresses change as a packet crosses a router? :: The source and destination MAC addresses are rewritten for the next link. The source and destination IP addresses stay the same unless NAT is used, and the TTL goes down by one.
At which OSI layer does a layer 3 switch work? :: At layer 2 for traffic inside a VLAN and at layer 3 for routing between VLANs, usually with switched virtual interfaces and hardware forwarding.
#take
- OSI for vocabulary, TCP/IP for what runs.
- Segment, packet, frame, bits.
- IPs stay, MACs change at every router.
- Switches split collisions, routers and VLANs split broadcasts.
- Troubleshoot from layer 1 upwards.
#check
A packet crosses two routers. Which field is the same on every link? || The source MAC || The destination MAC || *The destination IP || The TTL :: MACs are rewritten per hop and the TTL drops at each router. Without NAT the IP addresses don't change.
What stops a broadcast? || A switch || A hub || *A router || A repeater :: Switches flood broadcasts within the VLAN. Routers don't forward them.
At which layer is the frame check sequence (FCS)? || 1 || *2 || 3 || 4 :: The Ethernet trailer carries the FCS so a switch can drop damaged frames.
#cards
PDU at layer 3 :: Packet
PDU at layer 2 :: Frame
What a switch reads to forward :: The destination MAC address
What stops broadcasts :: A router, or a VLAN boundary

@@ nb-flow | How a packet travels: ARP, gateways, switching and routing | viz=netflow
#why
"Walk me through what happens when PC A pings server B in another subnet" is the classic whiteboard question for network engineers. It checks ARP, MAC tables, the default gateway, routing and the return path in one go.
#model
A host is a person in an office. If the other person is in the **same office**, you shout their name (ARP) and hand the note over. If they're in **another building**, you give the note to reception (the default gateway), and reception works out the route.
#body
### Step 1: same subnet or not?

The host ANDs its own IP and the destination IP with its subnet mask.

- **Same network**: deliver directly. ARP for the destination's MAC.
- **Different network**: send to the **default gateway**. ARP for the gateway's MAC, not the destination's.

### Step 2: ARP

1. Host A checks its **ARP cache** (`arp -a`, `ip neigh`).
2. If empty, it sends an **ARP request** as a broadcast: "Who has 10.1.1.1? Tell 10.1.1.10." Destination MAC `ff:ff:ff:ff:ff:ff`.
3. The owner answers with a **unicast ARP reply** carrying its MAC.
4. Both sides cache the answer, usually for a few minutes (Cisco routers keep it for four hours).

**Gratuitous ARP** is a host announcing its own IP and MAC without being asked. It's used after a failover (HSRP, VRRP, clusters) so switches and hosts update quickly, and it helps detect duplicate IPs.

### Step 3: the switch

A switch learns the **source MAC** of every frame and the port it came in on, and stores it in the **MAC address table** (CAM table, ageing time 300 seconds by default).

| Destination MAC | What the switch does |
|---|---|
| Known, on another port | **Forwards** out of that port only |
| Known, on the same port | **Filters** (drops) |
| Unknown unicast | **Floods** out of every port in the VLAN except the one it came in on |
| Broadcast or multicast | **Floods** (unless IGMP snooping limits multicast) |

### Step 4: the router

1. Receives the frame because the destination MAC is its own interface MAC.
2. Checks the FCS, removes the Ethernet header.
3. Lowers the **TTL** by one. At zero it drops the packet and sends ICMP "time exceeded" (that's how `traceroute` works).
4. Looks up the destination IP with **longest prefix match**.
5. ARPs for the next hop (or the final host, if directly connected), builds a **new frame** with new source and destination MACs, and sends it.

### The full ping, in one table

PC A 10.1.1.10/24 → switch → router (10.1.1.1 | 10.2.2.1) → switch → server B 10.2.2.20/24

| Link | Src MAC | Dst MAC | Src IP | Dst IP |
|---|---|---|---|---|
| A to router | A | Router port 1 | 10.1.1.10 | 10.2.2.20 |
| Router to B | Router port 2 | B | 10.1.1.10 | 10.2.2.20 |

The reply makes the same trip backwards. A wrong gateway on server B breaks the reply, not the request, which is why "one-way" problems usually live on the return path.

### Proxy ARP

A router can answer ARP requests for addresses on other networks with its own MAC. It hides a wrong subnet mask on hosts, which is why it's often turned off: it makes problems harder to see.
#pit
ARPing for a remote host :: A host only ARPs for addresses in its own subnet. For anything else it ARPs for the default gateway.
Forgetting the return path :: Ping needs a route back. A wrong default gateway on the far host gives "request timed out" even though the request arrived.
"Switches drop unknown destinations" :: They flood unknown unicast within the VLAN until the MAC is learned.
Mixing up the ARP cache and the MAC table :: Hosts and routers keep IP-to-MAC (ARP). Switches keep MAC-to-port (CAM).
#iq
What happens when a host pings a server in another subnet? :: The host sees the destination is outside its subnet, ARPs for its default gateway's MAC and sends the frame there. The router lowers the TTL, looks up the route, ARPs for the next hop and sends a new frame. The reply returns the same way, using the server's gateway.
How does ARP work? :: A host broadcasts "who has this IP?" on the local network. The owner replies by unicast with its MAC. The answer is cached in the ARP table for a while so the next packets go straight out.
What is gratuitous ARP and why is it used? :: An ARP a host sends about its own IP without being asked. It updates other devices' caches after a failover or a MAC change, and it can reveal duplicate IP addresses.
How does a switch build its MAC address table? :: It records the source MAC of each incoming frame with the port and VLAN it arrived on. Entries age out, by default after 300 seconds without traffic.
What does a switch do with a frame for an unknown MAC address? :: It floods the frame out of every port in that VLAN except the one it came in on. When the destination replies, the switch learns where it is.
What does a router change in a packet it forwards? :: It rewrites the source and destination MAC addresses for the next link, lowers the TTL by one and recalculates the IP header checksum. IP addresses stay the same unless NAT is configured.
How does traceroute work? :: It sends packets with TTL 1, 2, 3 and so on. Each router that drops a packet with TTL zero returns ICMP time exceeded, which reveals the hops on the path in order.
What is proxy ARP? :: A router answering ARP requests for addresses on other networks with its own MAC, so hosts with a wrong mask still reach them. It hides configuration mistakes, so it's often disabled.
#take
- Same subnet: ARP the host. Different subnet: ARP the gateway.
- Switches learn source MACs, flood the unknown.
- Routers rewrite MACs and lower the TTL.
- Always check the return path.
#check
A host 192.168.1.20/24 sends to 192.168.2.5. Whose MAC does it ARP for? || 192.168.2.5 || *Its default gateway || The DNS server || It broadcasts the packet itself :: The destination is in another subnet, so the frame goes to the gateway.
A switch receives a frame for a MAC it hasn't learned. It… || Drops it || Sends it to the router || *Floods it within the VLAN || Sends an ARP request :: Unknown unicast is flooded. The reply teaches the switch the port.
Pings from A to B fail, but B's logs show the requests arriving. Most likely? || A's ARP cache || *B has a wrong default gateway or no route back || The switch MAC table || DNS :: The request arrived, so the forward path works. The reply has no way home.
#cards
ARP request destination MAC :: `ff:ff:ff:ff:ff:ff` (broadcast)
Default MAC table ageing time :: 300 seconds
What traceroute relies on :: The TTL running out and ICMP time exceeded
Switch table name :: MAC address table, or CAM table

@@ nb-subnet | IPv4 subnetting, VLSM and summarisation
#why
Subnetting is the one skill almost every network engineer interview tests on the spot: "How many hosts in a /27?", "Give me four subnets from this /24", "Summarise these routes". Speed matters, so learn the shortcuts, not just the binary.
#model
A subnet mask is a **ruler** laid over the address. The left part is the street (network), the right part is the house number (host). Moving the ruler one bit right **halves** each street and doubles the number of streets.
#body
### The numbers to know by heart

| Prefix | Mask | Block size | Usable hosts |
|---|---|---|---|
| /24 | 255.255.255.0 | 256 | 254 |
| /25 | 255.255.255.128 | 128 | 126 |
| /26 | 255.255.255.192 | 64 | 62 |
| /27 | 255.255.255.224 | 32 | 30 |
| /28 | 255.255.255.240 | 16 | 14 |
| /29 | 255.255.255.248 | 8 | 6 |
| /30 | 255.255.255.252 | 4 | 2 |
| /31 | 255.255.255.254 | 2 | 2, on point-to-point links only (RFC 3021) |
| /32 | 255.255.255.255 | 1 | 1, a single host such as a loopback |

**Usable hosts = 2^host bits − 2**: one address for the network, one for the broadcast.

### The block-size shortcut

Find the **interesting octet** (where the mask isn't 255 or 0). Block size = **256 − mask value** in that octet. Subnets start at multiples of the block size.

Example: which subnet holds **172.16.45.130/26**?
- Mask in the last octet: 192, block size 256 − 192 = **64**.
- Multiples of 64: 0, 64, **128**, 192. 130 falls in 128.
- Network **172.16.45.128**, broadcast **172.16.45.191**, hosts .129 to .190.

?> Which subnet holds 10.20.37.200/21? The interesting octet is the third, mask 248, block 8. Multiples of 8: 32, 40. 37 is in 32. Network 10.20.32.0, broadcast 10.20.39.255.

### Subnet the other way: from requirements

"I need subnets for 500 hosts": 2^9 = 512, minus 2 = 510. That's **9 host bits**, so **/23**.

"I need 6 subnets from a /24": 2^3 = 8 ≥ 6, so borrow **3 bits**, giving **/27** with 30 hosts each.

### VLSM: different sizes from one block

Give each network only what it needs, **largest first**, so blocks stay aligned.

Requirement from 192.168.10.0/24: LAN A 100 hosts, LAN B 50, LAN C 20, two router links.

| Network | Needs | Prefix | Range |
|---|---|---|---|
| LAN A | 100 | /25 | 192.168.10.0 to .127 |
| LAN B | 50 | /26 | 192.168.10.128 to .191 |
| LAN C | 20 | /27 | 192.168.10.192 to .223 |
| Link 1 | 2 | /30 | 192.168.10.224 to .227 |
| Link 2 | 2 | /30 | 192.168.10.228 to .231 |

### Summarisation (supernetting)

Several routes can be advertised as one if they share leading bits. 10.1.0.0/24, 10.1.1.0/24, 10.1.2.0/24 and 10.1.3.0/24 become **10.1.0.0/22**. It shrinks routing tables and hides flaps, but summarise only blocks you really own, or you attract traffic for networks that don't exist (send it to `Null0` to avoid loops).

### Private and special ranges

| Range | Use |
|---|---|
| 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 | Private (RFC 1918) |
| 100.64.0.0/10 | Carrier-grade NAT (shared address space) |
| 127.0.0.0/8 | Loopback |
| 169.254.0.0/16 | Link-local (APIPA): the host got no DHCP answer |
| 224.0.0.0/4 | Multicast |

### Wildcard masks

ACLs and OSPF network statements use the **inverse** of the mask: 255 − each octet. /26 → mask 255.255.255.192 → wildcard **0.0.0.63**. A 0 bit means "must match", a 1 bit means "don't care".
#pit
Forgetting the −2 :: A /27 has 32 addresses but 30 usable hosts. Network and broadcast can't be given to hosts (except on /31 links).
VLSM smallest first :: Allocate the largest subnets first, or the blocks won't line up on their boundaries.
Summarising more than you own :: 10.1.0.0/16 for four /24s attracts traffic for 252 networks you don't have. Point the summary to Null0 to drop it.
Treating 169.254.x.x as a working address :: It means DHCP failed. Look at the DHCP server, the relay or the VLAN.
#iq
How many usable hosts are in a /27? :: 2⁵ = 32 addresses minus the network and broadcast addresses, so 30 usable hosts.
What subnet is 172.16.45.130/26 in? :: The block size in the last octet is 256 − 192 = 64. 130 falls between 128 and 191, so the network is 172.16.45.128 with broadcast 172.16.45.191.
Which prefix do you need for 500 hosts? :: A /23. Nine host bits give 512 addresses and 510 usable hosts, while a /24 gives only 254.
What is VLSM? :: Variable length subnet masking: splitting one block into subnets of different sizes so each network gets only what it needs. Allocate the largest first to keep boundaries aligned.
What is route summarisation? :: Advertising several contiguous networks as one shorter prefix, for example four /24s as one /22. It shrinks routing tables and hides instability, but must only cover addresses you own.
What are the private IPv4 ranges? :: 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16, defined in RFC 1918. They aren't routed on the internet and need NAT to reach it.
Why would you use a /31 on a point-to-point link? :: RFC 3021 lets a /31 use both addresses on a link between two routers, since no broadcast is needed. It saves half the addresses compared with a /30.
What is a wildcard mask? :: The inverse of a subnet mask, used in ACLs and OSPF. A 0 bit must match and a 1 bit is ignored, so a /24 is 0.0.0.255.
What does a 169.254.x.x address on a host tell you? :: The host used APIPA because it got no answer from DHCP. Check the DHCP server, the relay on the gateway and the port's VLAN.
#take
- Block size = 256 − mask octet.
- Hosts = 2^host bits − 2.
- VLSM: largest first.
- Summaries only for what you own.
- 169.254 means DHCP failed.
#check
How many usable hosts in 10.0.0.0/28? || 16 || *14 || 30 || 12 :: 2⁴ − 2 = 14.
What is the broadcast address of 192.168.5.70/27? || 192.168.5.63 || *192.168.5.95 || 192.168.5.127 || 192.168.5.79 :: Block 32: the subnet is .64 to .95.
Which single route summarises 10.4.0.0/24 to 10.4.7.0/24? || 10.4.0.0/22 || *10.4.0.0/21 || 10.4.0.0/20 || 10.4.0.0/23 :: Eight /24s need three bits: 24 − 3 = 21.
What wildcard mask matches a /22? || 0.0.0.255 || *0.0.3.255 || 255.255.252.0 || 0.0.7.255 :: 255.255.252.0 inverted is 0.0.3.255.
#cards
Usable hosts in a /26 :: 62
Mask of a /28 :: 255.255.255.240
Prefix for 1,000 hosts :: /22 (1,022 usable)
Wildcard for /27 :: 0.0.0.31
#play Subnet and VLSM drills
const toInt = ip => ip.split('.').reduce((n, p) => n * 256 + Number(p), 0);
const toIp = n => [24, 16, 8, 0].map(s => Math.floor(n / 2 ** s) % 256).join('.');

// Which subnet is an address in?
function subnet(cidr) {
  const [ip, p] = cidr.split('/'), size = 2 ** (32 - p), net = Math.floor(toInt(ip) / size) * size;
  const mask = toIp(2 ** 32 - size), wildcard = toIp(size - 1);
  return { network: toIp(net), broadcast: toIp(net + size - 1), hosts: p >= 31 ? size : size - 2, mask, wildcard };
}
console.log(subnet('172.16.45.130/26'));

// VLSM: largest first, each block aligned on its own size.
function vlsm(base, needs) {
  let next = toInt(base.split('/')[0]);
  return Object.entries(needs).sort((a, b) => b[1] - a[1]).map(([name, hosts]) => {
    const bits = Math.ceil(Math.log2(hosts + 2)), size = 2 ** bits;
    next = Math.ceil(next / size) * size;
    const row = `${name}: ${toIp(next)}/${32 - bits} (${size - 2} hosts)`;
    next += size;
    return row;
  });
}
console.log(vlsm('192.168.10.0/24', { 'LAN A': 100, 'LAN B': 50, 'LAN C': 20, 'Link 1': 2, 'Link 2': 2 }).join('\n'));

// Try your own: change the numbers and run again.

@@ nb-ipv6 | IPv6 addressing, SLAAC and dual stack
#why
IPv6 comes up more every year, above all in ISP, mobile and data center roles. Interviewers ask how an address is written, which types exist, how a host gets one without DHCP and what replaced ARP and broadcasts.
#model
IPv4 is a town where every house number is precious, so flats share one front door (NAT). IPv6 is a country so large that **every device can have its own public address**, and each street (/64) has room for more houses than IPv4 has in total.
#body
### Writing an address

128 bits, written as eight groups of four hex digits: `2001:0db8:0000:0000:0000:ff00:0042:8329`.

Two rules shorten it:
1. Drop **leading zeros** in each group: `2001:db8:0:0:0:ff00:42:8329`.
2. Replace **one** run of all-zero groups with `::`: `2001:db8::ff00:42:8329`. Only once, or the length becomes ambiguous.

A typical address is **/64**: the first 64 bits are the network (prefix), the last 64 the **interface ID**.

### Address types

| Type | Prefix | Like in IPv4 |
|---|---|---|
| Global unicast | 2000::/3 | Public address |
| Unique local | fc00::/7 (in practice fd00::/8) | Private RFC 1918 |
| Link-local | fe80::/10 | 169.254 but always present; used by routing protocols and as next hop |
| Multicast | ff00::/8 | Multicast, and it **replaces broadcast** |
| Loopback | ::1 | 127.0.0.1 |
| Unspecified | :: | 0.0.0.0 |

There is **no broadcast** in IPv6. "All nodes" is the multicast group ff02::1, "all routers" is ff02::2.

### Neighbor Discovery (NDP) replaces ARP

NDP runs over ICMPv6:

| Message | Job |
|---|---|
| Neighbor Solicitation / Advertisement | Find a neighbour's MAC (the ARP replacement), detect duplicate addresses (DAD) |
| Router Solicitation / Advertisement | Find routers and learn the prefix and flags |
| Redirect | Point a host to a better first hop |

Because NDP is ICMPv6, **blocking all ICMPv6 breaks IPv6**. Allow at least NDP and "packet too big".

### How a host gets an address

| Method | How |
|---|---|
| **SLAAC** | The router advertises the /64 prefix. The host builds the interface ID itself, from its MAC (EUI-64) or randomly (privacy addresses) |
| **Stateless DHCPv6** | SLAAC for the address, DHCPv6 for extras such as DNS servers |
| **Stateful DHCPv6** | The server hands out addresses, like DHCP in IPv4. The default gateway still comes from the router advertisement |
| Static | Configured by hand, usual for servers and routers |

The router advertisement's **M** (managed) and **O** (other) flags tell hosts which method to use. RDNSS can also carry DNS servers in the advertisement itself.

### EUI-64

Take the 48-bit MAC, put `fffe` in the middle and flip the 7th bit: MAC `00:1a:2b:3c:4d:5e` → interface ID `021a:2bff:fe3c:4d5e`.

### Living with both

- **Dual stack**: every device runs IPv4 and IPv6. The usual enterprise choice.
- **Tunnelling** (6in4, GRE): carries IPv6 across an IPv4 core.
- **NAT64 with DNS64**: IPv6-only clients reach IPv4-only servers. Common on mobile networks.

### Header changes

The IPv6 header is a fixed 40 bytes, has no checksum and **routers don't fragment**: only the sender fragments, after path MTU discovery with ICMPv6 "packet too big". TTL is called **hop limit**.
#pit
Using :: twice :: `2001::1::2` is invalid because nobody can tell how many zero groups each `::` stands for.
Blocking all ICMPv6 like ICMP :: Neighbor discovery, router advertisements and path MTU discovery stop working.
Subnetting smaller than /64 for hosts :: SLAAC needs a /64. Use /127 only on point-to-point router links.
Looking for the gateway in DHCPv6 :: The default gateway always comes from router advertisements, usually the router's link-local address.
#iq
How is an IPv6 address shortened? :: Leading zeros in each group can be dropped, and one consecutive run of zero groups can be replaced with a double colon. The double colon may appear only once.
What replaces ARP in IPv6? :: Neighbor Discovery Protocol, using ICMPv6 neighbor solicitation and advertisement messages sent to solicited-node multicast addresses instead of broadcasts.
Why is there no broadcast in IPv6? :: Multicast replaces it. Groups such as ff02::1 for all nodes reach only listeners, and solicited-node multicast lets address resolution disturb very few hosts.
What is SLAAC? :: Stateless address autoconfiguration: the host learns the /64 prefix from a router advertisement and builds its own interface ID, from its MAC or randomly, without a DHCP server.
What is a link-local address? :: An fe80::/10 address every IPv6 interface has automatically. It works only on the local link and is used by neighbor discovery, routing protocols and as the next hop.
What are the main IPv6 address types? :: Global unicast (2000::/3), unique local (fc00::/7), link-local (fe80::/10), multicast (ff00::/8), loopback ::1 and the unspecified address ::.
How does EUI-64 build an interface ID? :: It splits the 48-bit MAC in half, inserts fffe in the middle and flips the seventh bit, giving a 64-bit identifier.
What transition methods exist from IPv4 to IPv6? :: Dual stack runs both protocols. Tunnels carry IPv6 over IPv4. NAT64 with DNS64 lets IPv6-only clients reach IPv4-only servers.
Do routers fragment IPv6 packets? :: No. Only the source fragments, using path MTU discovery with ICMPv6 packet-too-big messages, so those messages must not be blocked.
#take
- 128 bits, hex, :: once.
- /64 per LAN, link-local everywhere.
- No broadcast: multicast and NDP.
- SLAAC from router adverts, gateway from RAs.
- Don't block ICMPv6.
#check
Which is a valid shortening of 2001:0db8:0000:0000:0001:0000:0000:0001? || 2001:db8::1::1 || *2001:db8::1:0:0:1 || 2001:db8:1:1 || 2001::db8:1:1 :: One run of zeros becomes ::, the other stays as 0:0.
What does a host use to find its neighbour's MAC in IPv6? || ARP || DHCPv6 || *Neighbor solicitation (NDP) || A broadcast :: NDP over ICMPv6 replaced ARP.
Which prefix is link-local? || 2000::/3 || fc00::/7 || *fe80::/10 || ff00::/8 :: Every IPv6 interface has an fe80:: address.
#cards
IPv6 loopback :: ::1
Link-local prefix :: fe80::/10
All-nodes multicast :: ff02::1
Normal LAN prefix length :: /64

@@ nb-services | DHCP, DNS, NAT and NTP
#why
Most user tickets are "no IP", "can't resolve names" or "the internet is down", and the cause is usually one of these four services. Interviewers ask for DORA, DHCP relay, PAT and how DNS resolution works, then a scenario that combines them.
#model
DHCP is the **reception desk** that hands each new arrival a badge (IP, mask, gateway, DNS). DNS is the **phone book**. NAT is the **company switchboard**: hundreds of internal extensions go out through a few external numbers. NTP is the **office clock** everyone sets their watch by.
#body
### DHCP: DORA

| Step | Message | Sent as |
|---|---|---|
| D | **Discover**: "any DHCP server?" | Broadcast from 0.0.0.0 to 255.255.255.255, UDP 68 → 67 |
| O | **Offer**: "you can have 10.1.1.50" | From the server |
| R | **Request**: "I'll take 10.1.1.50 from server X" | Broadcast, so other servers withdraw their offers |
| A | **Acknowledge**: "it's yours for 8 hours" | From the server |

The client renews at **50%** of the lease (T1) with the same server, and at **87.5%** (T2) with any server.

Options to know: 3 default gateway, 6 DNS servers, 15 domain name, 43 vendor specific (used by wireless access points to find their controller), 66/150 TFTP server (IP phones).

### DHCP relay

Discover is a broadcast and routers don't forward broadcasts. So the gateway of each client VLAN gets a **relay** (`ip helper-address 10.0.0.10` on Cisco) that turns the broadcast into a unicast to the server. The relay fills in its own interface address (giaddr), which tells the server **which pool** to use.

### DNS resolution

1. The host asks its **recursive resolver** (from DHCP option 6).
2. The resolver checks its cache. If not cached, it asks a **root** server, which points to the **TLD** servers (.com), which point to the domain's **authoritative** servers.
3. The authoritative server answers. The resolver caches it for the **TTL** and replies to the host.

DNS uses **UDP 53**, and **TCP 53** for large answers (truncated responses, DNSSEC) and zone transfers between servers.

| Record | Holds |
|---|---|
| A / AAAA | IPv4 / IPv6 address |
| CNAME | An alias for another name |
| MX | Mail server, with a preference |
| PTR | Reverse lookup: address to name |
| NS | Authoritative servers for the zone |
| SOA | Zone serial number and timers |
| TXT, SRV | Free text (SPF, verification) and service location with port |

### NAT and PAT

| Type | Mapping | Typical use |
|---|---|---|
| **Static NAT** | One private to one public, fixed | A server reachable from outside |
| **Dynamic NAT** | Private to a pool of public addresses | Rare today |
| **PAT** (NAT overload) | Many private to one public, told apart by **source port** | Every office and home router |

Cisco names: **inside local** (the host's private address), **inside global** (the public address it becomes), **outside global** (the server on the internet). `show ip nat translations` lists them.

NAT breaks protocols that put IP addresses inside the payload (FTP active mode, SIP, IPsec without NAT-T) and makes inbound connections impossible without a static mapping or port forward.

### NTP

Time matters for logs, certificates, Kerberos (it fails beyond 5 minutes of skew), and correlating events across devices. NTP uses **UDP 123** and a hierarchy of **strata**: stratum 0 is the reference clock (GPS, atomic), stratum 1 servers connect to it, and each step down adds one. Configure several sources and authenticate them.
#pit
DHCP works in one VLAN but not others :: The other VLANs' gateways need a DHCP relay (helper address), and the server needs a pool for each subnet.
DNS fails only for big answers :: TCP 53 is blocked. DNS falls back to TCP for large responses and zone transfers.
Using NAT as security :: PAT blocks unsolicited inbound connections as a side effect, but it isn't a firewall policy. Filter explicitly.
Skipping NTP on network devices :: Logs from different devices can't be correlated, and certificate checks fail when clocks drift.
#iq
What are the steps of DHCP? :: DORA: the client broadcasts a Discover, servers reply with an Offer, the client broadcasts a Request for one offer, and the chosen server sends an Acknowledge with the lease.
Why is a DHCP relay needed? :: DHCP Discover is a broadcast and routers don't forward broadcasts. A relay on the client's gateway forwards it as unicast to the server and adds its interface address so the server picks the right pool.
When does a DHCP client renew its lease? :: At 50% of the lease time it asks the original server (T1). If that fails, at 87.5% (T2) it asks any server. At expiry it must stop using the address.
How does DNS resolution work? :: The host asks a recursive resolver. If the answer isn't cached, the resolver asks a root server, then the TLD servers, then the domain's authoritative server, and caches the answer for its TTL.
Does DNS use TCP or UDP? :: Mostly UDP port 53. It uses TCP port 53 for responses too large for UDP, for DNSSEC-heavy answers and for zone transfers between servers.
What is the difference between NAT and PAT? :: NAT maps addresses one to one, statically or from a pool. PAT, or NAT overload, maps many private addresses to one public address and tells sessions apart by source port.
What are inside local and inside global addresses? :: Inside local is the private address of an internal host. Inside global is the public address it appears as on the outside after NAT.
Which protocols have trouble with NAT? :: Protocols that carry IP addresses or ports inside the payload, such as active FTP, SIP and IPsec without NAT traversal, need helpers or special handling.
Why does NTP matter on network devices? :: Accurate time lets you correlate logs across devices, keeps certificates and Kerberos working and makes incident timelines trustworthy.
What is an NTP stratum? :: The distance from a reference clock. Stratum 0 is the clock itself, stratum 1 servers are attached to it, and each server that syncs from another adds one.
#take
- DORA, relay with helper-address, renew at 50%.
- Root, TLD, authoritative, cache for the TTL.
- DNS: UDP 53, TCP for big answers.
- PAT tells sessions apart by port.
- NTP everywhere, several sources.
#check
Clients in VLAN 20 get 169.254 addresses; VLAN 10 is fine. Most likely? || DNS is down || *No DHCP relay on VLAN 20's gateway || PAT is misconfigured || NTP drift :: The broadcast never leaves VLAN 20 without a helper address.
How does PAT tell two inside hosts apart on one public IP? || By MAC address || By TTL || *By source port || By DNS name :: Each session gets its own translated source port.
Which DHCP option gives the default gateway? || 6 || *3 || 15 || 43 :: Option 3 is the router, option 6 the DNS servers.
#cards
DHCP ports :: UDP 67 (server) and 68 (client)
Cisco DHCP relay command :: `ip helper-address`
DNS reverse lookup record :: PTR
NTP port :: UDP 123
