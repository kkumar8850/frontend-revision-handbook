@@ sw-vlan | VLANs, trunks and inter-VLAN routing
#why
VLANs are in every network engineer interview, from "what is a VLAN?" to "why can't PCs in VLAN 10 reach VLAN 20?" and "what is the native VLAN?". Campus design, Wi-Fi and data centers all build on them.
#model
A VLAN turns one physical switch into **several separate switches**. Floors of an airport share the same cabling, but staff, shops, check-in desks and guest Wi-Fi each live in their own VLAN and can't hear each other's broadcasts. A **trunk** is a corridor that carries all of them, each with a coloured label (the 802.1Q tag).
#body
### Why VLANs

- **Smaller broadcast domains**: ARP and DHCP broadcasts stay inside the VLAN.
- **Security and policy**: guest traffic is separated from payment terminals, and traffic between VLANs passes a router or firewall where it can be filtered.
- **Flexibility**: a user's VLAN follows the port configuration, not the floor.

### Access and trunk ports

| Port type | Carries | Tagging | Typical device |
|---|---|---|---|
| **Access** | One data VLAN (plus an optional voice VLAN) | Untagged | PCs, printers, cameras |
| **Trunk** | Many VLANs | 802.1Q tags, except the native VLAN | Switch to switch, switch to router, switch to AP or hypervisor |

```
interface Gi1/0/10
 switchport mode access
 switchport access vlan 10
 switchport voice vlan 110
!
interface Gi1/0/48
 switchport mode trunk
 switchport trunk allowed vlan 10,20,110
 switchport trunk native vlan 999
```

### The 802.1Q tag

A 4-byte tag inserted after the source MAC: TPID 0x8100, 3 bits of priority (CoS, used for QoS), 1 bit DEI, and a **12-bit VLAN ID**, so VLANs 1 to 4094 are usable (0 and 4095 are reserved).

### The native VLAN

Frames in the **native VLAN** cross a trunk **untagged**. Both ends must agree, or traffic leaks between VLANs and CDP reports a "native VLAN mismatch". Best practice: set the native VLAN to an **unused** VLAN, don't use VLAN 1 for users, and tag the native VLAN where the platform allows it.

### DTP and VTP

- **DTP** (Cisco) negotiates trunks automatically. Turn it off on user ports (`switchport nonegotiate`, `switchport mode access`) or an attacker can form a trunk and reach every VLAN (switch spoofing).
- **VTP** (Cisco) copies the VLAN list between switches. A switch with a higher revision number can wipe VLANs across the network. Many teams use VTP transparent mode or VTPv3 with a primary server.

### Inter-VLAN routing

VLANs are separate networks, so traffic between them needs layer 3.

| Method | How | When |
|---|---|---|
| **Router on a stick** | One trunk to a router with subinterfaces (`Gi0/0.10`, `encapsulation dot1Q 10`) | Small sites, labs |
| **Layer 3 switch with SVIs** | `interface vlan 10` with an IP, `ip routing` on | Standard in campus networks: fast, in hardware |
| **Firewall as gateway** | VLAN interfaces on the firewall | When every inter-VLAN flow must be inspected |

### Private VLANs

Inside one VLAN, private VLANs stop hosts talking to each other while all can reach the gateway: **promiscuous** ports (the gateway), **isolated** ports (talk only to promiscuous) and **community** ports (talk to their community and promiscuous). Used for hotel rooms, shared hosting and DMZs.

### Commands to know

`show vlan brief`, `show interfaces trunk`, `show interfaces Gi1/0/10 switchport`, `show mac address-table vlan 10`.
#pit
Native VLAN mismatch :: Untagged frames land in different VLANs on each side. Match the native VLAN on both ends, and use an unused one.
VLAN not allowed on the trunk :: The VLAN exists on both switches, but `switchport trunk allowed vlan` leaves it out, so its traffic stops at the trunk.
Leaving DTP on access ports :: An attacker's device can negotiate a trunk. Set ports to access mode and disable negotiation.
Expecting VLANs to talk without routing :: Each VLAN is its own subnet. Add SVIs or a router, and check the hosts' default gateway.
#iq
What is a VLAN and why use it? :: A virtual LAN splits one switched network into separate broadcast domains. It limits broadcasts, separates traffic for security and policy, and groups users by role instead of location.
What is the difference between an access port and a trunk port? :: An access port carries one VLAN untagged to an end device. A trunk carries many VLANs between switches, routers or hypervisors, marking each frame with an 802.1Q tag except in the native VLAN.
What is the native VLAN? :: The VLAN whose frames cross an 802.1Q trunk untagged. Both ends must use the same one, and it should be an unused VLAN rather than VLAN 1 to avoid leaks and VLAN hopping.
How many VLANs does 802.1Q support? :: The VLAN ID has 12 bits, so 4,096 values, of which 1 to 4094 are usable. 0 and 4095 are reserved.
What is inter-VLAN routing and how is it done? :: Routing traffic between VLANs, which are separate subnets. It's done with a router on a stick using subinterfaces on a trunk, or more commonly with SVIs on a layer 3 switch, or on a firewall when traffic must be inspected.
What is an SVI? :: A switched virtual interface: a logical layer 3 interface for a VLAN on a switch, such as interface vlan 10 with an IP address, used as that VLAN's default gateway.
What is VLAN hopping and how do you prevent it? :: An attack to reach another VLAN, by negotiating a trunk with DTP or by double-tagging frames in the native VLAN. Prevent it by disabling DTP, setting access ports statically and using an unused, tagged native VLAN.
What is the risk of VTP? :: A switch with a higher configuration revision joining the domain can overwrite or delete VLANs on every switch. Use transparent mode or VTPv3 with a defined primary server.
What are private VLANs? :: A way to isolate hosts within one VLAN: isolated ports reach only the promiscuous port, community ports reach their community and the promiscuous port. Used in hotels, hosting and DMZs.
#take
- VLAN = broadcast domain = subnet.
- Access untagged, trunk 802.1Q.
- Native VLAN: matching, unused.
- Kill DTP on user ports.
- SVIs route between VLANs.
#check
PCs in VLAN 10 on switch A can't reach VLAN 10 on switch B. Both switches have VLAN 10. First thing to check? || The SVI || *The trunk's allowed VLAN list || DNS || The DHCP pool :: If VLAN 10 isn't allowed on the trunk, its frames never cross.
How many bits does the 802.1Q VLAN ID have? || 8 || 10 || *12 || 16 :: 12 bits give IDs 1 to 4094.
Which is the standard way to route between VLANs in a campus? || A hub || *SVIs on a layer 3 switch || Static ARP entries || DTP :: SVIs route in hardware on the distribution or core switch.
#cards
Tag protocol ID of 802.1Q :: 0x8100
Show trunks on Cisco :: `show interfaces trunk`
Router on a stick uses :: Subinterfaces with `encapsulation dot1Q`
Usable VLAN IDs :: 1 to 4094

@@ sw-stp | Spanning Tree: root bridge, port roles and RSTP | viz=netstp
#why
Redundant links between switches create loops, and a layer 2 loop takes down a whole site in seconds. Interviewers ask how STP picks the root, which ports block, what PortFast and BPDU Guard do, and what you'd do during a broadcast storm.
#model
STP is a **map-maker** for a town full of extra roads. It picks a town centre (the **root bridge**), keeps the shortest road from every house to the centre, and puts barriers on the extra roads. If a road breaks, a barrier lifts.
#body
### Why loops are fatal at layer 2

Ethernet frames have **no TTL**. A broadcast in a loop circles forever and multiplies: a **broadcast storm**. MAC tables flap as the same MAC appears on different ports, CPUs hit 100% and the network stops.

### How STP builds the tree

Switches exchange **BPDUs** every 2 seconds.

1. **Elect the root bridge**: lowest **bridge ID** = priority (default 32768, in steps of 4096) + VLAN ID (with PVST) + MAC. Lowest priority wins, then lowest MAC.
2. Every other switch picks one **root port**: the lowest path cost to the root. Ties: lowest sender bridge ID, then lowest sender port ID.
3. Every segment picks one **designated port**: the side with the lowest cost to the root.
4. Every other port **blocks** (alternate or backup).

| Link speed | Short cost (802.1D) | Long cost (802.1t) |
|---|---|---|
| 10 Mbit/s | 100 | 2,000,000 |
| 100 Mbit/s | 19 | 200,000 |
| 1 Gbit/s | 4 | 20,000 |
| 10 Gbit/s | 2 | 2,000 |

### Set the root yourself

Left alone, the **oldest switch** (lowest MAC) often becomes root, perhaps an access switch in a cupboard. Make the core or distribution switches root and backup root:

```
spanning-tree vlan 10,20 priority 4096    ! root
spanning-tree vlan 10,20 priority 8192    ! secondary
```

### Port states and RSTP

Classic 802.1D moves ports through blocking (20 s max age), listening (15 s), learning (15 s) and forwarding: **30 to 50 seconds** of outage.

**RSTP (802.1w)** converges in about a second. Port roles: root, designated, **alternate** (a ready backup path to the root), **backup**. States: discarding, learning, forwarding. It uses a proposal and agreement handshake on point-to-point links instead of timers.

| Flavour | Trees |
|---|---|
| 802.1D STP | One for all VLANs |
| PVST+ / Rapid PVST+ (Cisco) | One per VLAN: lets you load-balance VLANs over different uplinks |
| MSTP (802.1s) | VLANs mapped to a few instances: scales better, works across vendors |

### Protection features

| Feature | Where | What it does |
|---|---|---|
| **PortFast** | Access ports to hosts | Skips listening and learning so the host gets DHCP at once |
| **BPDU Guard** | PortFast ports | Error-disables the port if a BPDU arrives (someone plugged in a switch) |
| **Root Guard** | Ports facing switches that must never be root | Blocks the port if it hears a better BPDU |
| **Loop Guard** | Non-designated ports | Stops a port going forwarding if BPDUs stop arriving (one-way link) |
| **BPDU Filter** | Rarely | Stops sending and receiving BPDUs. Dangerous: can create loops |
| **Storm control** | Access ports | Drops broadcast or multicast above a threshold |

### During a storm

Find the port where MAC flapping or traffic peaks (`show interfaces counters`, logs with "MAC flap"), shut it, then find the cause: a user's mini switch, a cable looped between two wall ports, a misconfigured BPDU filter or an unidirectional fibre.
#pit
Letting STP pick the root :: The lowest MAC wins, often an old access switch. Set the priority on the core so traffic takes the intended paths.
PortFast on switch-to-switch links :: The port forwards before STP checks for a loop. Use PortFast only towards hosts, together with BPDU Guard.
BPDU Filter to "quiet" a port :: The port ignores BPDUs and can form a loop. Use BPDU Guard instead.
Thinking STP makes links active-active :: Blocked links carry nothing. For more bandwidth use EtherChannel, or a layer 3 or fabric design.
#iq
Why is Spanning Tree needed? :: Redundant switch links create layer 2 loops. Ethernet frames have no TTL, so broadcasts circle and multiply into a broadcast storm. STP blocks the extra links while keeping them as backups.
How is the root bridge elected? :: The switch with the lowest bridge ID wins: lowest priority first, default 32768, then lowest MAC address. With PVST the VLAN ID is added to the priority.
What are the STP port roles? :: The root port is each switch's best path to the root, the designated port forwards on each segment, and alternate or backup ports are blocked as standby paths.
How does STP choose a root port when costs are equal? :: It compares the lowest sender bridge ID, then the lowest sender port priority and number.
What is the difference between STP and RSTP? :: Classic STP waits on timers and takes 30 to 50 seconds to converge. RSTP uses a handshake on point-to-point links and alternate ports that are ready to take over, converging in about a second.
What is PortFast? :: A setting for host-facing ports that skips the listening and learning states, so the port forwards immediately and clients get DHCP without waiting.
What is BPDU Guard? :: A protection that error-disables a port if a BPDU arrives, so a switch plugged into a user port can't change the topology or create a loop.
What is the difference between Root Guard and Loop Guard? :: Root Guard blocks a port that hears a superior BPDU, keeping the root where you placed it. Loop Guard stops a blocked port becoming forwarding when BPDUs stop arriving, which protects against one-way links.
What is the difference between PVST+ and MSTP? :: PVST+ runs one spanning tree per VLAN, which allows per-VLAN load balancing but uses more resources. MSTP maps many VLANs to a few instances and is standard across vendors.
How do you troubleshoot a broadcast storm? :: Look for MAC flapping messages and ports with huge broadcast counters, shut the offending port to restore service, then find the cause, such as a looped cable, a rogue switch or BPDU filtering.
#take
- No TTL in Ethernet: loops are fatal.
- Lowest bridge ID is root. Set it.
- Root port per switch, designated per segment.
- RSTP: about a second.
- PortFast with BPDU Guard on host ports.
#check
Three switches have priority 32768. Their MACs end in …0A, …03 and …0F. Which is root? || …0A || *…03 || …0F || The one with the most ports :: With equal priority, the lowest MAC wins.
A user plugs a small switch into a PortFast port with BPDU Guard. What happens? || The switch joins the tree || *The port is error-disabled || The port blocks VLAN 1 only || Nothing :: A BPDU arrives on a BPDU Guard port, so the port shuts.
What is the cost of a 1 Gbit/s link in classic short STP costs? || 19 || *4 || 2 || 100 :: 1 Gbit/s is 4, 10 Gbit/s is 2.
#cards
Default bridge priority :: 32768
Priority steps :: 4096
Classic STP convergence :: 30 to 50 seconds
Command to make a switch root :: `spanning-tree vlan X root primary` or `priority 4096`

@@ sw-redund | EtherChannel and first-hop redundancy (HSRP, VRRP)
#why
"How do you give a server or a floor redundant uplinks?" is a design question in almost every interview. The answer combines link aggregation, so both links carry traffic, with a redundant default gateway, so a failed router doesn't strand the hosts.
#model
EtherChannel ties **several ropes into one thicker rope**: STP sees one link, so nothing blocks. HSRP and VRRP are a **shared phone number** for the reception desk: two receptionists sit behind it, and if one leaves, calls go to the other without anyone dialling a new number.
#body
### EtherChannel (link aggregation)

Bundle 2 to 8 physical links into one logical **port-channel**.

| Protocol | Modes that form a bundle | Notes |
|---|---|---|
| **LACP** (802.3ad / 802.1AX) | active + active, active + passive | Standard. Use it |
| PAgP (Cisco) | desirable + desirable, desirable + auto | Cisco only |
| Static (`mode on`) | on + on | No negotiation: a miscabled link can loop or black-hole traffic |

Members must match: **speed, duplex, VLANs, trunk or access mode, native VLAN**.

```
interface range Gi1/0/49 - 50
 channel-group 1 mode active
interface Port-channel1
 switchport mode trunk
```

### Load balancing is per flow, not per packet

A hash of addresses (and optionally ports) picks the member link for each flow, so packets stay in order. One big flow uses **one** link only. With few hosts (two routers talking) the hash can put everything on one member; adding layer 4 ports to the hash (`port-channel load-balance src-dst-ip-port`) spreads it better.

### Multi-chassis link aggregation

Classic EtherChannel needs both ends on **one** switch. To survive a whole switch failure, bundle across two switches that act as one: **StackWise** and **VSS/StackWise Virtual** (Cisco), **vPC** (Nexus), **MLAG** (Arista and others). The downstream device sees one LACP partner, and STP blocks nothing.

### First-hop redundancy protocols (FHRP)

Hosts have **one** default gateway. FHRPs share a **virtual IP and virtual MAC** between two or more routers or layer 3 switches.

| Protocol | Standard | Active role | Virtual MAC | Hello / hold |
|---|---|---|---|---|
| **HSRP** v1/v2 | Cisco | One active, one standby | 0000.0c07.acXX (v1) | 3 s / 10 s |
| **VRRP** v2/v3 | Open (RFC 5798) | One master, others backup | 0000.5e00.01XX | 1 s / about 3 s |
| **GLBP** | Cisco | One virtual IP, several active forwarders | 0007.b400.XXYY | Load-shares by giving hosts different MACs |

- **Priority** (default 100, higher wins) chooses the active router.
- **Preempt** lets a higher-priority router take the role back when it recovers. HSRP preempt is off by default; VRRP's is on.
- **Object tracking** lowers the priority when the uplink fails, so a router with a dead WAN link stops being active.
- With per-VLAN FHRP, make the **STP root** and the **active gateway** the same switch for each VLAN, so traffic doesn't take an extra hop.

```
interface vlan 10
 ip address 10.10.0.2 255.255.255.0
 standby 10 ip 10.10.0.1
 standby 10 priority 110
 standby 10 preempt
 standby 10 track 1 decrement 20
```
#pit
Mismatched EtherChannel members :: One port with a different VLAN list or speed is suspended. `show etherchannel summary` shows it with the flag (s) or (I).
Expecting one flow to use both links :: Hashing sends each flow over one member. Two 10 Gbit/s links don't give one TCP flow 20 Gbit/s.
HSRP without preempt or tracking :: After a repair the old active router stays standby, and a router with a dead uplink keeps attracting traffic.
STP root on one switch, active gateway on the other :: Every packet crosses the inter-switch link for nothing. Align them per VLAN.
#iq
What is EtherChannel? :: Link aggregation that bundles several physical links into one logical port-channel, adding bandwidth and redundancy without STP blocking any member.
What is the difference between LACP and PAgP? :: LACP is the IEEE standard (802.3ad, now 802.1AX) with active and passive modes. PAgP is Cisco's own protocol with desirable and auto modes. LACP works across vendors.
How does EtherChannel load-balance traffic? :: It hashes fields such as source and destination MAC, IP or ports to pick a member link per flow. Packets of one flow stay on one link, so they stay in order.
Why might an EtherChannel use only one link? :: The hash puts all flows on the same member, for example when only two devices talk and the hash uses only IP addresses. Including layer 4 ports in the hash spreads the load.
What is the purpose of a first-hop redundancy protocol? :: To give hosts a default gateway that survives a router failure, by sharing a virtual IP and MAC between two or more routers.
What is the difference between HSRP, VRRP and GLBP? :: HSRP is Cisco's active and standby protocol. VRRP is the open standard with a master and backups. GLBP is Cisco's and lets several routers forward at once for load sharing.
What does preempt do in HSRP or VRRP? :: It lets a router with higher priority take the active role back when it comes online. HSRP needs it configured, VRRP enables it by default.
What is object tracking in an FHRP? :: Watching an interface or route and lowering the router's priority when it fails, so a router with a dead uplink hands the active role to its peer.
What is MLAG or vPC? :: Multi-chassis link aggregation: two switches present themselves as one LACP partner, so a server or switch can bundle links to both and survive a whole switch failure without STP blocking.
#take
- LACP active, members identical.
- Per-flow hashing, not per packet.
- MLAG or vPC to survive a switch.
- FHRP: virtual IP and MAC as gateway.
- Preempt, track, align with the STP root.
#check
Which EtherChannel modes form a bundle? || passive + passive || auto + auto || *active + passive || on + active :: At least one side must actively send LACP.
What's the default HSRP priority? || 0 || 50 || *100 || 255 :: Higher wins. 100 is the default.
Why add `track` to an HSRP group? || To speed up hellos || *To lower the priority when an uplink fails || To change the virtual MAC || To enable IPv6 :: The router hands over when its own path out is gone.
#cards
Open-standard FHRP :: VRRP
HSRP v1 virtual MAC prefix :: 0000.0c07.ac
Check a bundle on Cisco :: `show etherchannel summary`
Max active links in one LACP bundle :: 8

@@ sw-security | Layer 2 security: port security, DHCP snooping, DAI and 802.1X
#why
Most attacks inside a building start at layer 2: a rogue DHCP server, ARP spoofing, MAC flooding or a laptop plugged into a meeting-room port. Interviewers ask which feature stops which attack and how 802.1X decides who gets on the network.
#model
The access switch is the **front door of the building**. Port security checks how many people come through each door, DHCP snooping makes sure only the real reception hands out badges, Dynamic ARP Inspection catches people wearing someone else's name tag, and 802.1X checks ID before the door opens at all.
#body
### Attacks and the feature that stops them

| Attack | What happens | Defence |
|---|---|---|
| **MAC flooding** | Thousands of fake MACs fill the CAM table; the switch floods everything like a hub | Port security |
| **Rogue DHCP** | A fake server hands out itself as gateway or DNS | DHCP snooping |
| **ARP spoofing** | A host claims the gateway's IP, traffic flows through it | Dynamic ARP Inspection |
| **IP spoofing** | A host uses someone else's IP | IP Source Guard |
| **VLAN hopping** | DTP or double tagging reaches other VLANs | Static access ports, unused native VLAN |
| **Unknown devices** | Anyone plugs in | 802.1X / MAB with NAC |
| **STP manipulation** | A device claims to be root | BPDU Guard, Root Guard |

### Port security

Limits which and how many MACs may use a port.

```
interface Gi1/0/10
 switchport port-security
 switchport port-security maximum 2
 switchport port-security mac-address sticky
 switchport port-security violation restrict
```

| Violation mode | Drops traffic | Logs | Shuts the port |
|---|---|---|---|
| Protect | Yes | No | No |
| Restrict | Yes | Yes | No |
| Shutdown (default) | Yes | Yes | Yes, err-disabled |

Use maximum 2 or 3 where an IP phone sits between the switch and the PC.

### DHCP snooping

Ports are **untrusted** by default: DHCP server messages (Offer, Ack) arriving there are dropped. Only the uplink towards the real server is **trusted**. The switch builds a **binding table** of MAC, IP, VLAN and port, which DAI and IP Source Guard use. Option 82 (relay agent information) is added by default on Cisco and sometimes has to be disabled when the relay doesn't expect it.

### Dynamic ARP Inspection (DAI)

On untrusted ports, the switch checks every ARP packet against the DHCP snooping binding table and drops lies. Static hosts need ARP ACLs. Rate limits stop ARP floods.

### 802.1X and NAC

Three parts:

| Role | Who |
|---|---|
| **Supplicant** | The client software on the laptop |
| **Authenticator** | The switch or wireless controller |
| **Authentication server** | A RADIUS server, such as Cisco ISE, Aruba ClearPass or FreeRADIUS |

EAP runs between client and switch (EAPoL), then inside RADIUS to the server. Common methods: **EAP-TLS** (certificates on both sides, strongest), **PEAP-MSCHAPv2** (user name and password inside a TLS tunnel). The RADIUS server can answer with a **VLAN, a downloadable ACL or a security group tag**.

Devices without a supplicant (printers, cameras) use **MAB**, MAC authentication bypass: the MAC is sent to RADIUS and checked against a list, which is weaker because MACs can be copied.

### Other access-port hygiene

- Shut unused ports and put them in an unused VLAN.
- Storm control for broadcast and multicast.
- Disable CDP/LLDP towards untrusted users (they reveal model and software).
- Secure management: SSH only, AAA with TACACS+, management in its own VLAN or VRF.
#pit
Forgetting to trust the uplink for DHCP snooping :: Real DHCP Offers are dropped and every client fails. Trust only the port towards the server or relay.
Turning on DAI before DHCP snooping works :: DAI has no binding table to compare with and drops valid ARP. Hosts with static IPs need ARP ACLs.
Port security maximum 1 behind an IP phone :: The phone and the PC are two MACs. The port shuts as soon as both talk.
Relying on MAB as strong security :: MACs are easy to copy. Combine MAB with profiling and limit what such devices can reach.
#iq
What is port security? :: A switch feature that limits how many and which MAC addresses can use a port, and protects, restricts or shuts the port on a violation. It stops MAC flooding and unauthorised devices.
What are the port security violation modes? :: Protect drops traffic from extra MACs silently, restrict drops and logs it, and shutdown, the default, error-disables the port.
What is DHCP snooping? :: A feature that marks switch ports trusted or untrusted and drops DHCP server messages from untrusted ports, stopping rogue DHCP servers. It also builds a binding table of MAC, IP, VLAN and port.
How does Dynamic ARP Inspection work? :: It checks ARP packets on untrusted ports against the DHCP snooping binding table and drops any whose IP and MAC don't match, which stops ARP spoofing.
What is ARP spoofing? :: An attacker sends ARP replies claiming another host's IP, often the gateway, so victims send traffic to the attacker, who can read or change it.
What are the three roles in 802.1X? :: The supplicant on the client, the authenticator, which is the switch or wireless controller, and the authentication server, usually RADIUS.
What is the difference between EAP-TLS and PEAP? :: EAP-TLS authenticates both sides with certificates and is the strongest. PEAP builds a TLS tunnel with a server certificate and checks a user name and password inside it.
What is MAB? :: MAC authentication bypass: for devices without an 802.1X supplicant, the switch sends the device's MAC to RADIUS for approval. It's weaker because MACs can be spoofed.
What is the difference between RADIUS and TACACS+? :: RADIUS uses UDP, combines authentication and authorisation and encrypts only the password, and is used for network access. TACACS+ uses TCP 49, separates authentication, authorisation and accounting and encrypts the whole body, and is used for device administration.
#take
- Port security vs MAC flooding.
- DHCP snooping: trust only the uplink.
- DAI checks ARP against the bindings.
- 802.1X: supplicant, authenticator, RADIUS.
- Shut and park unused ports.
#check
Clients receive a gateway address that belongs to a user's laptop. Which feature prevents this? || Port security || *DHCP snooping || BPDU Guard || Storm control :: A rogue DHCP server's offers are dropped on untrusted ports.
DAI compares ARP packets with… || The MAC table || The routing table || *The DHCP snooping binding table || DNS :: That table knows which IP belongs to which MAC and port.
Which protocol do switches use to send 802.1X credentials to the server? || TACACS+ || *RADIUS || SNMP || LDAP directly :: The authenticator relays EAP inside RADIUS.
#cards
Default port security violation mode :: Shutdown
EAP between client and switch :: EAPoL
Port for TACACS+ :: TCP 49
Stops IP address spoofing on access ports :: IP Source Guard
