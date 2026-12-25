@@ wn-acl | ACLs and firewalls: stateless, stateful and next-generation
#why
Every network design needs to decide what may talk to what, so interviewers ask about ACL types, where to place them, the implicit deny, stateful firewalls and zones. A typical task: "write an ACL that lets only the web servers be reached on 443".
#model
An ACL is a **guest list read from top to bottom**: the bouncer stops at the first line that matches and does what it says. If nobody on the list matches, the answer is **no** (the implicit deny). A stateful firewall is a bouncer with a **memory**: once you went out, you may come back in through the same door.
#body
### Cisco ACL types

| Type | Numbers | Matches | Place it |
|---|---|---|---|
| **Standard** | 1–99, 1300–1999 | Source IP only | Close to the **destination** |
| **Extended** | 100–199, 2000–2699 | Protocol, source and destination IP, ports, flags | Close to the **source** |
| **Named** | Any name | Either kind, easier to edit by line number | Same rules |

Rules of the road:
- Processed **top-down, first match wins**.
- **Implicit deny any** at the end: an ACL with only deny lines blocks everything.
- **One ACL per interface, per direction, per protocol** (in or out, IPv4 or IPv6).
- Wildcard masks: 0 must match, 1 doesn't matter. `host 10.1.1.5` = `10.1.1.5 0.0.0.0`; `any` = `0.0.0.0 255.255.255.255`.

```
ip access-list extended WEB-IN
 10 permit tcp any host 192.0.2.10 eq 443
 20 permit tcp any host 192.0.2.10 eq 80
 30 permit icmp any any echo-reply
 40 deny   ip any any log
interface Gi0/1
 ip access-group WEB-IN in
```

### Stateless and stateful

| | Stateless ACL | Stateful firewall |
|---|---|---|
| Remembers connections | No | Yes, a **state table** (5-tuple, TCP flags, timers) |
| Return traffic | Needs its own rule, or `established` (checks ACK/RST only) | Allowed automatically for sessions started inside |
| Typical device | Router, switch, cloud NACL | ASA, FortiGate, Palo Alto, cloud security group |

### Zones

Firewalls group interfaces into **zones** with trust levels: inside, outside, **DMZ**. Default: high to low allowed, low to high denied unless a policy permits it. Public-facing servers go in the DMZ, so a compromise there doesn't reach the inside network.

### Next-generation firewalls (NGFW)

Add to stateful inspection:
- **Application identification** (App-ID): allows "Microsoft Teams" instead of "UDP 3478 to 3481".
- **User identity** from Active Directory or 802.1X.
- **IPS**, URL filtering, malware sandboxing, **TLS decryption** (with privacy and certificate care).

### Rule design and the order of work

- Specific rules first, broad rules last, deny and log at the end.
- Least privilege: source, destination, port, and only what's needed.
- Document each rule's owner and ticket. Review and remove unused rules (hit counters).
- On a firewall the path is usually: NAT lookup → routing → security policy → inspection. Know your vendor's order when NAT and rules interact.

### Control plane protection

Protect the device itself: ACLs on VTY lines (`access-class` for SSH), control plane policing (CoPP), management only from a dedicated network.
#pit
An ACL with only deny statements :: The implicit deny blocks everything else too. End with `permit ip any any` if you only meant to block a few things.
Standard ACL near the source :: It only sees the source address, so it blocks that source from every destination. Put standard ACLs near the destination.
Forgetting return traffic on a stateless ACL :: Replies arrive on an inbound ACL too. Allow them, or use a stateful firewall.
Wrong direction :: "In" means traffic entering the interface from the wire. Draw the flow before applying the ACL.
#iq
What is an access control list? :: An ordered list of permit and deny rules that filters traffic by fields such as source and destination address, protocol and port. It's read top-down and the first match decides.
What is the difference between a standard and an extended ACL? :: A standard ACL matches only the source IP and is placed near the destination. An extended ACL matches protocol, source, destination and ports and is placed near the source.
What is the implicit deny? :: The invisible deny-all rule at the end of every ACL. Traffic that matches no line is dropped.
How many ACLs can you apply to an interface? :: One per interface, per direction and per protocol: for example one inbound and one outbound IPv4 ACL, and the same again for IPv6.
What is the difference between a stateless and a stateful firewall? :: A stateless filter judges each packet alone and needs rules for return traffic. A stateful firewall tracks connections in a state table and lets replies to permitted sessions back in automatically.
What is a DMZ? :: A separate network zone for servers reachable from the internet, such as web or mail servers. A firewall limits what the DMZ can reach inside, so a compromised server doesn't expose the internal network.
What does a next-generation firewall add? :: Application awareness, user identity, intrusion prevention, URL filtering, malware analysis and TLS inspection on top of stateful packet filtering.
Write an ACL that allows only HTTPS to server 192.0.2.10. :: An extended ACL with permit tcp any host 192.0.2.10 eq 443, followed by deny ip any any log, applied inbound on the interface where the traffic arrives.
What does the established keyword do in an ACL? :: It matches TCP packets with the ACK or RST flag set, which allows return traffic for sessions started from the other side, but it doesn't track state like a firewall.
#take
- Top-down, first match, implicit deny.
- Standard near destination, extended near source.
- One ACL per interface, direction and protocol.
- Stateful firewalls remember sessions.
- DMZ for anything public.
#check
An ACL has `deny ip host 10.1.1.5 any` and nothing else. What does it do? || Blocks 10.1.1.5 only || *Blocks all traffic || Allows all traffic || Nothing until a permit is added :: The implicit deny drops everything that isn't matched.
Where should an extended ACL usually be placed? || Close to the destination || *Close to the source || On the core only || On every interface :: It can match the destination, so drop unwanted traffic early.
Which wildcard matches exactly one host? || 255.255.255.255 || *0.0.0.0 || 0.0.0.255 || 255.0.0.0 :: All bits must match.
#cards
ACL processing order :: Top-down, first match wins
Last line of every ACL :: Implicit deny any
Apply an ACL to SSH access :: `access-class` on the VTY lines
Zone for public servers :: DMZ

@@ wn-vpn | VPNs: IPsec site-to-site, remote access and GRE
#why
Every company with branches or remote staff runs VPNs, and they break in interesting ways. Interviewers ask about IPsec phases, IKEv1 versus IKEv2, ESP versus AH, tunnel versus transport mode, NAT traversal, and why a tunnel is up but traffic doesn't pass.
#model
A VPN is an **armoured van on a public road**. The road is the internet; the van hides and seals what's inside. Before driving, both sides agree on the locks and swap keys (IKE phase 1), then decide what cargo goes in the van and how it's sealed (phase 2).
#body
### Kinds of VPN

| Kind | Connects | Typical tech |
|---|---|---|
| **Site-to-site** | Two networks, router to router or firewall to firewall | IPsec, often with GRE or VTI |
| **Remote access** | One user to the company | SSL/TLS VPN (AnyConnect, GlobalProtect), IPsec IKEv2, WireGuard |
| **Hub-and-spoke with dynamic tunnels** | Many branches | DMVPN (mGRE + NHRP + IPsec), SD-WAN |

### IPsec building blocks

| Part | Job |
|---|---|
| **IKE** (UDP 500) | Authenticates peers and agrees keys |
| **ESP** (IP protocol 50) | Encrypts and authenticates the payload. Used almost always |
| **AH** (IP protocol 51) | Authenticates only, no encryption, breaks with NAT. Rare |
| **NAT-T** (UDP 4500) | Wraps ESP in UDP so it passes NAT |

### The two phases

- **Phase 1 (IKE SA)**: agree encryption, hash, Diffie-Hellman group, authentication (pre-shared key or certificates) and lifetime. Builds a secure channel for phase 2. IKEv1 has main mode (6 messages) and aggressive mode (3, weaker).
- **Phase 2 (IPsec SA, "quick mode")**: agree the transform set for user traffic and which traffic is protected (**proxy IDs / traffic selectors / crypto ACL**). One SA per direction. **PFS** runs a fresh Diffie-Hellman for each phase 2.

**IKEv2** does it in fewer messages, has built-in NAT-T, dead peer detection, EAP for remote users and is more robust. Use it where both ends support it.

### Tunnel and transport mode

| Mode | Protects | Use |
|---|---|---|
| **Tunnel** | The whole original packet, with a new outer IP header | Site-to-site |
| **Transport** | Only the payload; the original IP header stays | Host to host, and GRE over IPsec |

### Policy-based and route-based

- **Policy-based** (crypto map with an ACL): traffic matching the ACL is encrypted. Simple, but every new subnet means editing ACLs on both sides, which must mirror each other.
- **Route-based** (VTI, tunnel interfaces): the tunnel is an interface, so routing (static, OSPF, BGP) decides what goes in it. Scales better and supports dynamic routing.

**GRE** carries any protocol, including multicast and routing protocols, but doesn't encrypt. **GRE over IPsec** combines both.

### Troubleshooting checklist

1. Phase 1 down: IKE blocked (UDP 500/4500), PSK or certificate mismatch, proposal mismatch, wrong peer address.
2. Phase 1 up, phase 2 down: transform set or **proxy ID mismatch** (the two sides describe different subnets), PFS on one side only.
3. Both up, no traffic: missing route into the tunnel, **NAT translating traffic that should go into the tunnel** (add a NAT exemption), an ACL or security policy blocking it, or asymmetric routing.
4. Works for small packets only: **MTU/MSS** problem, since IPsec adds 50 to 70 bytes. Lower the tunnel MTU (for example 1400) and clamp TCP MSS (`ip tcp adjust-mss 1360`).

### Remote access today

SSL/TLS VPNs run over TCP or UDP 443 and pass almost any firewall. **Split tunnelling** sends only company traffic through the VPN; full tunnelling sends everything. Many companies are moving to **ZTNA** (zero trust network access), which grants access per application after checking user and device, instead of placing users on the network.
#pit
NAT before the tunnel :: The router translates the source and the traffic no longer matches the crypto ACL. Exempt VPN traffic from NAT.
Mismatched proxy IDs :: Phase 1 comes up, phase 2 fails. Both sides must describe the same local and remote subnets, mirrored.
Ignoring MTU :: Pings work, file transfers and web pages hang. Lower the tunnel MTU and clamp the TCP MSS.
Using aggressive mode with a pre-shared key :: It exposes a hash of the key to offline attacks. Use main mode or IKEv2 with certificates.
#iq
What are the two phases of IPsec? :: Phase 1 authenticates the peers and builds a secure IKE channel by agreeing encryption, hash, Diffie-Hellman group and authentication. Phase 2 uses that channel to agree the IPsec security associations that protect user traffic.
What is the difference between ESP and AH? :: ESP encrypts and authenticates the payload. AH only authenticates, including the IP header, so it breaks with NAT and offers no confidentiality. ESP is used almost everywhere.
What is the difference between tunnel mode and transport mode? :: Tunnel mode encrypts the whole original packet and adds a new IP header, used between gateways. Transport mode protects only the payload and keeps the original header, used between hosts or with GRE.
What ports and protocols does IPsec use? :: IKE on UDP 500, ESP as IP protocol 50, AH as IP protocol 51, and UDP 4500 for NAT traversal.
What is the difference between IKEv1 and IKEv2? :: IKEv2 needs fewer messages, has NAT traversal and dead peer detection built in, supports EAP for remote users and is more reliable. IKEv1 has main and aggressive modes and is older.
Why would a VPN tunnel be up but pass no traffic? :: Common causes are NAT translating traffic that should be exempt, a missing route into the tunnel, proxy IDs that don't match, a firewall policy blocking the flow or an MTU problem.
What is the difference between policy-based and route-based VPNs? :: Policy-based VPNs encrypt traffic that matches an ACL. Route-based VPNs use a tunnel interface and let routing decide, which supports dynamic routing and scales better.
What is GRE and why combine it with IPsec? :: GRE is a tunnel that carries any protocol, including multicast and routing protocols, but doesn't encrypt. IPsec adds encryption, so GRE over IPsec gives both.
What is DMVPN? :: Dynamic multipoint VPN: branches connect to a hub over multipoint GRE with IPsec, and NHRP lets them build direct spoke-to-spoke tunnels on demand.
What is split tunnelling? :: A remote-access VPN setting that sends only company traffic through the tunnel and lets other traffic go straight to the internet. It saves bandwidth but puts more trust in the user's connection.
#take
- IKE UDP 500, ESP 50, NAT-T 4500.
- Phase 1 channel, phase 2 traffic.
- Proxy IDs must mirror.
- NAT exemption for VPN traffic.
- Clamp the MSS.
#check
Phase 1 is up, phase 2 fails. Most likely? || Wrong pre-shared key || UDP 500 blocked || *Mismatched proxy IDs or transform sets || DNS failure :: A wrong key or blocked IKE would stop phase 1.
Which protocol number is ESP? || 47 || *50 || 51 || 89 :: 47 is GRE, 51 is AH, 89 is OSPF.
Pings through the tunnel work but web pages hang. What do you check? || The PSK || *MTU and TCP MSS || The DH group || OSPF timers :: Large packets plus IPsec overhead exceed the path MTU.
#cards
IKE port :: UDP 500
NAT traversal port :: UDP 4500
GRE IP protocol number :: 47
Clamp TCP MSS on Cisco :: `ip tcp adjust-mss`

@@ wn-wan | WAN, MPLS, SD-WAN and QoS
#why
Branch offices, shops and airports connect over a WAN, and that's where bandwidth costs money and calls break up. Interviewers ask about MPLS, why companies move to SD-WAN, and how QoS keeps voice clear on a busy link.
#model
A WAN is the **road network between your buildings**. MPLS is a **private toll road** run by the carrier: reliable, with guaranteed lanes, but expensive. SD-WAN is a **smart sat-nav** that uses every road you have, including cheap internet ones, and picks the best for each trip. QoS is the **bus lane** that lets the important traffic overtake.
#body
### WAN options

| Link | Strengths | Weaknesses |
|---|---|---|
| **MPLS L3VPN** | SLA for latency and loss, QoS honoured by the carrier, private | Expensive, slow to order |
| **Metro Ethernet / L2 circuits** | Simple, looks like a LAN | Distance and cost |
| **Broadband internet** | Cheap, fast | No SLA, unpredictable |
| **4G/5G** | Quick to deploy, good backup | Variable, data costs |
| **Leased line / DIA** | Dedicated internet with an SLA | Costs more than broadband |

### MPLS in short

Routers at the edge of the carrier (PE) add a **label**; core routers (P) switch on labels instead of looking up IP addresses. With **L3VPN**, each customer has a **VRF** on the PE, and BGP carries customer routes with route distinguishers and route targets, so customers can use overlapping addresses. The customer router (CE) usually peers with the PE using BGP or static routes.

### SD-WAN

A controller-managed overlay over any mix of transports.

| Part | Job |
|---|---|
| Orchestrator / controller | Central policy, templates, zero-touch provisioning |
| Edge devices | Build encrypted tunnels (IPsec) over every link |
| Application policies | "Voice over the link with the lowest jitter, backups over broadband" |

Why companies adopt it: lower cost (broadband instead of only MPLS), faster rollout of new sites, **per-application path selection** with live link measurements (loss, latency, jitter), and direct cloud access instead of backhauling everything through headquarters. **SASE** combines SD-WAN with cloud-delivered security (secure web gateway, CASB, ZTNA, firewall as a service).

### QoS: why and how

Congestion happens where a fast LAN meets a slower WAN link. Without QoS, a large download can push voice packets into a full queue and calls break up.

| Need | Voice | Video | Data |
|---|---|---|---|
| One-way delay | < 150 ms | < 150–200 ms | Tolerant |
| Jitter | < 30 ms | < 30–50 ms | Tolerant |
| Loss | < 1% | < 0.1–1% | Retransmits |

The QoS toolkit:
1. **Classify and mark** close to the source: **DSCP** in the IP header (EF = 46 for voice, AF41 for video, CS3/AF31 for call signalling, default 0), or CoS in the 802.1Q tag on trunks.
2. **Trust boundary**: trust the IP phone's markings, re-mark what PCs send.
3. **Queue**: **LLQ** (a strict priority queue for voice, with a limit) plus **CBWFQ** (guaranteed shares for other classes).
4. **Police** (drop or re-mark above a rate) or **shape** (buffer and smooth to a rate, used towards a carrier with a lower contracted speed).
5. **Congestion avoidance**: WRED drops some TCP packets early so flows slow down before the queue fills.

QoS doesn't create bandwidth; it decides **who waits** when there isn't enough.
#pit
Marking traffic but not queuing it :: DSCP values do nothing unless a policy on the congested interface acts on them.
Policing voice too tightly :: A priority queue with too little bandwidth drops calls. Size it for the number of simultaneous calls plus overhead.
Shaping missing on a sub-rate link :: The router sends at 1 Gbit/s into a 100 Mbit/s circuit and the carrier drops the excess, ignoring your priorities. Shape to the contracted rate.
Expecting an MPLS-style SLA from broadband :: SD-WAN measures and steers, but it can't make a bad link good. Keep two diverse links for important sites.
#iq
What is MPLS? :: Multiprotocol label switching: edge routers add a label to packets and core routers forward by label instead of by IP lookup. It's used for carrier VPNs, traffic engineering and QoS.
What is an MPLS L3VPN? :: A carrier service where each customer has a VRF on the provider edge routers and BGP carries customer routes with route distinguishers and route targets, so many customers share the network with overlapping addresses.
What is SD-WAN and why do companies adopt it? :: A centrally managed overlay that builds encrypted tunnels over any mix of links and steers each application over the best path based on live loss, latency and jitter. It lowers cost, speeds up new sites and improves cloud access.
What is SASE? :: Secure access service edge: SD-WAN combined with cloud-delivered security services such as secure web gateway, CASB, ZTNA and firewall as a service.
What is QoS and why is it needed? :: Quality of service classifies, marks, queues and limits traffic so important flows such as voice get low delay and loss when a link is congested.
What are the QoS requirements for voice? :: Roughly one-way delay under 150 ms, jitter under 30 ms and loss under 1%.
Which DSCP value is used for voice? :: Expedited forwarding, EF, which is DSCP 46.
What is the difference between policing and shaping? :: Policing drops or re-marks traffic above a rate immediately. Shaping buffers the excess and sends it later, smoothing traffic to a rate, which suits links with a lower contracted speed.
What is LLQ? :: Low latency queuing: CBWFQ with a strict priority queue for voice, which is always served first but limited to its configured bandwidth so it can't starve other classes.
What is a trust boundary in QoS? :: The point from which markings are believed. Usually the switch port trusts an IP phone's markings but re-marks traffic from PCs, which could otherwise claim high priority.
#take
- MPLS: labels, VRFs, SLAs.
- SD-WAN: any link, per-app steering.
- Voice: 150 ms, 30 ms, 1%.
- Mark EF 46, queue with LLQ.
- Shape to the contracted rate.
#check
Which DSCP marking is standard for voice payload? || AF41 || CS3 || *EF (46) || 0 :: AF41 is usual for video, CS3 for signalling.
A 1 Gbit/s port connects to a 200 Mbit/s carrier circuit. What should you configure? || Policing at 1 Gbit/s || *Shaping to 200 Mbit/s with queuing inside || Nothing || A larger MTU :: Shaping makes your router the bottleneck, so your queues decide what waits.
What is the main reason companies replace MPLS-only WANs with SD-WAN? || MPLS can't carry voice || *Cheaper links with per-application path choice and central management || SD-WAN needs no encryption || BGP isn't supported on MPLS :: SD-WAN uses broadband and LTE alongside or instead of MPLS.
#cards
Voice DSCP :: EF, 46
Max one-way delay for voice :: About 150 ms
Customer separation on an MPLS PE :: VRF
SD-WAN plus cloud security :: SASE

@@ wn-wifi | Wireless LANs: standards, channels, controllers and security
#why
Malls, airports and offices are mostly Wi-Fi now, and network engineers own it. Interviewers ask about the 802.11 standards, 2.4 versus 5 versus 6 GHz, channel planning, controllers and lightweight APs, roaming and WPA3.
#model
Wi-Fi is a **room where everyone talks over one shared channel**. Only one device speaks at a time, so adding more access points on the **same channel** makes the room louder, not faster. Good design gives each AP its own quiet corner of the spectrum.
#body
### Standards

| Standard | Name | Bands | Notable |
|---|---|---|---|
| 802.11n | Wi-Fi 4 | 2.4, 5 GHz | MIMO, 40 MHz channels |
| 802.11ac | Wi-Fi 5 | 5 GHz | 80/160 MHz, MU-MIMO downlink |
| 802.11ax | Wi-Fi 6 / 6E | 2.4, 5, **6 GHz** (6E) | **OFDMA**, BSS colouring, target wake time: better in crowds |
| 802.11be | Wi-Fi 7 | 2.4, 5, 6 GHz | 320 MHz, multi-link operation |

### Bands and channels

| Band | Non-overlapping channels | Trade-off |
|---|---|---|
| 2.4 GHz | **1, 6, 11** (20 MHz) | Longer range, crowded, Bluetooth and microwaves |
| 5 GHz | About 20–25 at 20 MHz, some need **DFS** (radar avoidance) | More capacity, shorter range |
| 6 GHz | Up to 59 at 20 MHz | Clean spectrum, WPA3 required, shortest range |

In dense places (airports, stadiums, malls) use **20 or 40 MHz** channels on 5 GHz: more channels means less co-channel interference. Wide 80/160 MHz channels suit homes and quiet offices.

### Architecture

| Model | How it works |
|---|---|
| Autonomous APs | Each AP configured on its own. Small sites |
| **Controller-based (lightweight APs)** | APs tunnel to a **WLC** with CAPWAP (UDP 5246 control, 5247 data). Central RF management, roaming, policy |
| Cloud-managed | Management in the cloud (Meraki, Mist, Aruba Central), data stays local |

An AP advertises **SSIDs**; each SSID usually maps to a VLAN (staff, guest, IoT, POS). Keep the number of SSIDs low: every SSID adds beacon overhead on every channel.

### Design basics

- Do a **site survey**: predictive (in software, from floor plans) and then on-site validation.
- Design for **capacity** (number of devices and their throughput), not only coverage. Airports and malls are capacity designs.
- Target **−67 dBm** signal for voice and real-time apps, with a signal-to-noise ratio of 25 dB or more. Plan **15–20% cell overlap** so roaming is smooth.
- Lower AP transmit power in dense areas; disable 2.4 GHz on some APs to reduce co-channel interference.
- **PoE** budgets on access switches: Wi-Fi 6/7 APs often need 802.3at (30 W) or 802.3bt.

### Roaming

The client decides when to roam. Help it with **802.11k** (neighbour reports), **802.11v** (BSS transition hints) and **802.11r** (fast transition: pre-authenticated keys so roaming takes milliseconds, important for voice).

### Security

| Mode | Use |
|---|---|
| Open + captive portal | Guest Wi-Fi with terms. Add **OWE** (Enhanced Open) for encryption without a password |
| **WPA2/WPA3-Personal** (PSK / SAE) | Small sites, IoT. SAE resists offline password guessing |
| **WPA2/WPA3-Enterprise** (802.1X) | Staff: per-user credentials or certificates via RADIUS |

Also: **client isolation** on guest networks, **rogue AP detection** (wireless IPS), and separate SSIDs and VLANs for payment terminals (PCI DSS).
#pit
Wide channels everywhere :: 80 MHz channels in a dense venue leave few channels to reuse, so APs interfere with each other.
Designing for coverage only :: Full bars but slow Wi-Fi: too many devices per AP. Design for capacity and device count.
Too many SSIDs :: Each SSID beacons on every channel and eats airtime. Use VLAN assignment from RADIUS instead.
Using channels other than 1, 6 and 11 on 2.4 GHz :: Neighbouring channels overlap and create adjacent-channel interference.
#iq
What are the non-overlapping channels in 2.4 GHz? :: Channels 1, 6 and 11 in most regions, using 20 MHz each.
What is the difference between 2.4 GHz, 5 GHz and 6 GHz Wi-Fi? :: 2.4 GHz reaches further but has only three clean channels and lots of interference. 5 GHz has many more channels and capacity with shorter range. 6 GHz, used by Wi-Fi 6E and 7, offers the most clean spectrum with the shortest range and requires WPA3.
What improvements does Wi-Fi 6 bring? :: OFDMA to serve several clients in one transmission, uplink and downlink MU-MIMO, BSS colouring to reduce interference between cells and target wake time to save battery, which helps most in crowded places.
What is a wireless LAN controller? :: A central device or service that manages lightweight access points: configuration, radio channels and power, roaming, authentication and policy. APs talk to it with CAPWAP.
What is CAPWAP? :: The protocol lightweight APs use to talk to a controller: UDP 5246 for control and 5247 for data, which can be tunnelled to the controller or switched locally.
How do you design Wi-Fi for a high-density venue like an airport? :: Survey the site, design for capacity and device counts, use many APs at lower power with 20 or 40 MHz channels on 5 and 6 GHz, limit SSIDs, plan roaming with 802.11k/v/r and size PoE and uplinks for the APs.
What signal strength do you design for voice over Wi-Fi? :: About −67 dBm or better at the client, with a signal-to-noise ratio of at least 25 dB and 15 to 20 percent cell overlap for smooth roaming.
What is the difference between WPA2 and WPA3? :: WPA3-Personal uses SAE, which resists offline password guessing and gives forward secrecy. WPA3-Enterprise adds a 192-bit mode, protected management frames are mandatory, and 6 GHz requires WPA3.
What do 802.11k, v and r do? :: 802.11k gives clients a list of neighbour APs, 802.11v lets the network suggest a better AP, and 802.11r allows fast transition with pre-established keys so roaming takes milliseconds.
#take
- 2.4 GHz: 1, 6, 11.
- Dense venues: narrow channels, many APs, low power.
- Controller plus CAPWAP, SSID to VLAN.
- −67 dBm for voice.
- WPA3 and 802.1X for staff.
#check
Which set of 2.4 GHz channels doesn't overlap? || 1, 5, 9 || *1, 6, 11 || 2, 7, 12 || 1, 4, 8 :: Each 20 MHz channel spans five channel numbers.
In a busy airport, which channel width is usually best on 5 GHz? || 160 MHz || 80 MHz || *20 or 40 MHz || It doesn't matter :: Narrow channels give more channels to reuse and less co-channel interference.
Which standard helps fast roaming for voice? || 802.11ac || 802.1Q || *802.11r || 802.3af :: Fast transition keeps keys ready on the next AP.
#cards
Wi-Fi 6 standard :: 802.11ax
CAPWAP control port :: UDP 5246
Signal target for voice :: −67 dBm
Wi-Fi security based on SAE :: WPA3-Personal
