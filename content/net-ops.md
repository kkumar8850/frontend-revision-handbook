@@ op-trouble | Troubleshooting methodology and show commands
#why
"Users say the network is slow" and "a site is down" are the questions that separate network engineers. Interviewers want a method, layer by layer, with the exact commands you'd run and what each output tells you.
#model
Troubleshooting is **detective work with a checklist**. You don't accuse the first suspect; you collect facts, narrow the scene (which users, since when, what changed), test one theory at a time and write down what you did.
#body
### A method that works

1. **Define the problem**: who is affected, what exactly fails, since when, always or sometimes?
2. **Gather facts**: what **changed** (most outages follow a change), logs, monitoring, a working comparison.
3. **Narrow it down**: one user or many, one VLAN, one site, one application?
4. **Test layer by layer**: bottom-up for "no connectivity", top-down for "one app is slow", or **divide and conquer** from the middle (ping the gateway first).
5. **Fix one thing**, verify, and roll back if it didn't help.
6. **Document** the cause and the fix; add monitoring so it's caught sooner next time.

### Commands by layer (Cisco IOS style)

| Layer | Command | Look for |
|---|---|---|
| 1 | `show interfaces Gi1/0/10` | up/down, CRC and input errors, collisions, speed/duplex |
| 1 | `show interfaces status` | notconnect, err-disabled, VLAN, duplex |
| 1 | `show interfaces transceiver` | Optic receive power (dBm) for fibre |
| 2 | `show mac address-table address <mac>` | Which port and VLAN the MAC is on |
| 2 | `show vlan brief`, `show interfaces trunk` | Port in the right VLAN, VLAN allowed on trunks |
| 2 | `show spanning-tree vlan 10` | Root, port roles, blocked ports |
| 2 | `show etherchannel summary` | Members bundled (P) or suspended (s) |
| 3 | `show ip interface brief` | IPs, up/up |
| 3 | `show ip route <dest>` | Which route is used |
| 3 | `show ip arp`, `show ip ospf neighbor`, `show ip bgp summary` | ARP entries, neighbours Full/Established |
| 4–7 | `show access-lists` (hit counts), `show ip nat translations`, firewall packet tracer | Filtering and NAT |
| Any | `show logging`, `show processes cpu sorted` | Recent events, CPU load |

From a host: `ipconfig /all` or `ip addr`, `ping`, `traceroute`/`tracert`, `nslookup`/`dig`, `arp -a`, `curl -v`.

### Classic symptoms and causes

| Symptom | Likely cause |
|---|---|
| Interface up/down (line protocol down) | Layer 2 issue: encapsulation, keepalives, a dead far side |
| CRC errors rising | Bad cable, dirty fibre, bad optic, interference |
| Late collisions, slow transfers | **Duplex mismatch** (one side auto, one forced) |
| err-disabled port | BPDU Guard, port security, UDLD, link flapping |
| 169.254.x.x on clients | DHCP not reached: relay, VLAN, server pool |
| Ping by IP works, by name doesn't | DNS |
| Works for small packets, hangs for large | MTU, often over VPN or tunnels |
| One direction works | Asymmetric routing, missing return route, stateful firewall drops |
| Intermittent drops every few minutes | Flapping link, routing neighbour resets, STP topology changes, duplicate IP |

### "The network is slow"

Measure before guessing: is it everyone or one app? Check **interface utilisation and drops** (`show interfaces` output drops, queue drops), **errors**, **latency along the path** (`traceroute`, MTR), **DNS response time**, the **Wi-Fi** (signal, channel utilisation, retries) and the **server or SaaS** itself. Often the network is fine and the application isn't; showing that with data is part of the job.

### Change control

Most incidents follow a change. Make changes in a maintenance window with a written plan, a pre-check, a rollback plan and a post-check. Keep `show running-config` backups; on Cisco, `reload in 10` before a risky remote change brings the device back if you lock yourself out.
#pit
Changing several things at once :: You won't know which change fixed it, or which one broke something else.
Skipping "what changed?" :: Most outages follow a change. Check change records and config diffs early.
Blaming the network without data :: Show utilisation, errors and latency. Often the cause is DNS, the server or the app.
Forgetting to document :: The same problem comes back and nobody remembers the fix.
#iq
How do you troubleshoot a network problem? :: Define the problem and its scope, gather facts including recent changes, narrow it down, test layer by layer or divide and conquer, fix one thing at a time and verify, then document the cause and fix.
A user can't reach a website. How do you troubleshoot? :: Check the host has a valid IP, mask, gateway and DNS, ping the gateway, ping an external IP, resolve the name with nslookup, then test the site with curl or a browser and check proxies and firewalls on the path.
What causes CRC errors on an interface? :: Physical problems such as a damaged cable, a dirty or bent fibre, a failing optic, electrical interference or a duplex mismatch.
What is a duplex mismatch and how do you spot it? :: One side runs full duplex and the other half duplex, usually because one is forced and the other auto-negotiates. Look for late collisions and CRC errors and very slow transfers.
Why would a switch port be err-disabled? :: A protection feature shut it, such as BPDU Guard, port security, UDLD, storm control or link flapping. Fix the cause, then shut and no shut the port or use errdisable recovery.
How do you troubleshoot intermittent packet loss? :: Look for interface errors and output drops, flapping links and routing neighbour resets in the logs, STP topology changes, duplicate IPs and congestion at peak times, then capture traffic at both ends if needed.
How do you troubleshoot a slow network? :: Find out who and what is slow, then measure interface utilisation, drops and errors, latency along the path with traceroute or MTR, DNS response times, Wi-Fi health and the server or SaaS itself.
What does "interface up, line protocol down" mean? :: The physical layer is up but layer 2 isn't working, for example an encapsulation or keepalive mismatch or a problem on the far side.
How do you make a risky remote change safely? :: Plan it in a maintenance window with pre-checks and a rollback, back up the configuration, and on Cisco schedule reload in a few minutes so the device restores the saved config if you lose access.
#take
- Scope, facts, changes, narrow, test, fix one thing, document.
- Layer by layer with the right show command.
- CRC errors are physical.
- Slow: measure before blaming the network.
- Changes need a rollback plan.
#check
Pinging 8.8.8.8 works, but `ping google.com` fails. Where's the problem? || The default gateway || Layer 1 || *DNS || NAT :: IP connectivity works, so name resolution is the suspect.
An interface shows rising CRC errors. First suspect? || An ACL || A routing loop || *The cable, optic or a duplex mismatch || DHCP :: CRC errors mean damaged frames, a physical-layer sign.
Which command shows OSPF neighbour states on Cisco? || `show ip route ospf` || *`show ip ospf neighbor` || `show ospf status` || `show interfaces ospf` :: Full is the healthy state.
#cards
Show port status and VLANs :: `show interfaces status`
Find which port a MAC is on :: `show mac address-table address <mac>`
Sign of a duplex mismatch :: Late collisions
Safety net for remote changes on Cisco :: `reload in 10`

@@ op-auto | Network automation, monitoring and observability
#why
Job adverts now list Python, Ansible and APIs next to CCNA, and manual-only roles are shrinking. Interviewers ask how you'd push a change to 200 switches, what SNMP, syslog and NetFlow are for, and what a source of truth is.
#model
Configuring switches one by one is **writing every letter by hand**. Automation is **mail merge**: one template, a list of devices and their values, and the same correct result everywhere. Monitoring is the **dashboard of a car**: you want to see the warning light before the engine stops.
#body
### Why automate

- **Consistency**: the same template everywhere, no typos at 2 a.m.
- **Speed**: a change to 500 devices in minutes.
- **Compliance**: check every device against the standard and report drift.
- **Safety**: dry runs, peer review in Git, automatic rollback.

### The toolbox

| Tool | Use |
|---|---|
| **Python** with Netmiko (SSH), NAPALM (multi-vendor, config diff and rollback), Nornir (parallel tasks) | Scripts and custom tools |
| **Ansible** (agentless, YAML playbooks, network modules for IOS, NX-OS, Junos, EOS) | Push configuration, collect facts |
| **Jinja2 templates** | Configuration from variables |
| **NETCONF** (SSH, port 830, XML) / **RESTCONF** (HTTPS, JSON or XML) with **YANG** models | Structured, transactional configuration through APIs instead of CLI text |
| **gNMI** with streaming telemetry | Push-based metrics at high frequency |
| **Git and CI pipelines** | Review, test (Batfish, lab), then deploy |
| **Source of truth** (NetBox, Nautobot) | IPs, devices, cables, VLANs as data; automation reads from it |
| Controllers (Cisco Catalyst Center, Meraki, SD-WAN managers, Terraform for cloud) | Intent-based or vendor APIs |

```yaml
- name: Set NTP and banner on all access switches
  hosts: access
  gather_facts: no
  tasks:
    - cisco.ios.ios_config:
        lines:
          - ntp server 10.0.0.1
          - ntp server 10.0.0.2
        save_when: modified
```

### Monitoring signals

| Signal | Protocol | Answers |
|---|---|---|
| **Metrics** | SNMP (UDP 161 polling, 162 traps; use **v3** for authentication and encryption), streaming telemetry | Is the link up? How busy, how many errors, CPU, temperature? |
| **Logs** | **Syslog** (UDP 514), severity 0 (emergency) to 7 (debug) | What happened and when: link flaps, neighbour changes, logins |
| **Flows** | **NetFlow**, IPFIX, sFlow | Who talks to whom, how much, which application |
| **Synthetic tests** | IP SLA, ThousandEyes-style probes | Latency, loss and jitter along paths and to SaaS |
| **Config** | Backups (Oxidized, RANCID), diff alerts | What changed? |

Alert on what users feel (loss, latency, down links) with sensible thresholds, not on every counter.

### Automation safely

Start with **read-only** tasks (facts, backups, compliance reports), then small changes in a lab, then canary devices, then the rest. Keep secrets in a vault, not in playbooks. Always have a rollback (NAPALM rollback, `configure replace`).
#pit
Automating without a source of truth :: Scripts with hard-coded IPs drift from reality. Keep devices, IPs and VLANs in NetBox or similar and template from it.
SNMP v2c with the default community :: "public" lets anyone read your network. Use SNMPv3 with authentication and privacy, and ACLs.
Pushing to every device at once :: A template bug takes everything down. Test in a lab, then canaries, then batches.
Alerting on everything :: Alert fatigue hides the real outage. Alert on symptoms users feel, and send the rest to dashboards.
#iq
Why automate network configuration? :: Automation applies the same tested change consistently and quickly across many devices, reduces typing mistakes, makes compliance checks and rollback possible, and keeps changes reviewed in Git.
What is the difference between Ansible and Python for network automation? :: Ansible is an agentless tool with declarative YAML playbooks and ready-made network modules, good for standard tasks. Python with libraries like Netmiko, NAPALM or Nornir gives full flexibility for custom logic and tools.
What are NETCONF, RESTCONF and YANG? :: YANG is a data modelling language that describes device configuration and state. NETCONF over SSH and RESTCONF over HTTPS are APIs that read and change that data in a structured, transactional way.
What is a network source of truth? :: A system such as NetBox that holds the intended state of the network as data: devices, IP addresses, VLANs, cables and circuits. Automation generates configurations from it and checks devices against it.
What is the difference between SNMP polling and traps? :: Polling is the monitoring system asking devices for values on UDP 161 at intervals. Traps are messages the device sends on its own to UDP 162 when something happens.
Why use SNMPv3? :: SNMPv1 and v2c send community strings in clear text. SNMPv3 adds authentication and encryption for each user.
What is NetFlow used for? :: Recording flows, which are source and destination addresses, ports, protocol and byte counts, to see who talks to whom, find top talkers, plan capacity and investigate security incidents.
What are the syslog severity levels? :: 0 emergency, 1 alert, 2 critical, 3 error, 4 warning, 5 notice, 6 informational and 7 debug.
How do you roll out an automated change safely? :: Test it in a lab or simulation, review it in Git, run it on a few canary devices, check the results, then deploy in batches with a rollback plan ready.
#take
- Templates plus a source of truth.
- Ansible for standard, Python for custom.
- NETCONF/RESTCONF with YANG instead of screen-scraping.
- Metrics, logs, flows, synthetic tests, config backups.
- SNMPv3, canaries, rollback.
#check
Which protocol and port do SNMP traps use? || TCP 161 || *UDP 162 || UDP 514 || TCP 830 :: Polling uses UDP 161; traps arrive on UDP 162.
Which tool is a network source of truth? || Netmiko || Wireshark || *NetBox || Syslog :: NetBox stores devices, IPs, VLANs and cables as data.
What does NetFlow tell you that SNMP interface counters don't? || Link speed || CPU load || *Which hosts and applications use the bandwidth || The device uptime :: SNMP gives totals; flows show who and what.
#cards
NETCONF port :: TCP 830
Syslog port :: UDP 514
Severity 3 in syslog :: Error
Python library for multi-vendor config diff and rollback :: NAPALM

@@ op-drills | Network troubleshooting drills: read the output, find the fault
#why
Many interviews hand you output or a short story and ask "what's wrong?". These drills train the habit: read what the device tells you, name the layer, and say the next command. Try each one before you open the answer.
#model
Each drill is a **case file**. The clues are in the output; the skill is noticing the one line that doesn't fit.
#body
### Drill 1: the port that won't work

```
Switch# show interfaces status
Port      Name   Status       Vlan   Duplex  Speed Type
Gi1/0/12         err-disabled 10     auto    auto  10/100/1000BaseTX
```

?> The port was shut by a protection feature. Run `show logging` or `show errdisable recovery` to see why: often BPDU Guard (someone plugged in a switch) or port security (too many MACs). Remove the cause, then `shutdown` / `no shutdown`.

### Drill 2: VLAN 30 can't cross

```
Switch# show interfaces trunk
Port        Mode   Encapsulation  Status    Native vlan
Gi1/0/48    on     802.1q         trunking  1
Port        Vlans allowed on trunk
Gi1/0/48    10,20
```

?> VLAN 30 isn't in the allowed list. Add it with `switchport trunk allowed vlan add 30` (the word add matters, or you replace the list). Also note the native VLAN is 1, which should be changed to an unused VLAN on both ends.

### Drill 3: the OSPF neighbour

```
R1# show ip ospf neighbor
Neighbor ID   Pri  State          Dead Time  Address     Interface
2.2.2.2       1    EXSTART/DR     00:00:36   10.0.12.2   Gi0/1
```

?> Stuck in ExStart almost always means an MTU mismatch between R1 and R2's interfaces. Compare `show ip ospf interface Gi0/1` or `show interfaces` MTU on both sides and make them equal.

### Drill 4: the slow link

```
R1# show interfaces Gi0/2
  Full-duplex, 1000Mb/s
  5 minute input rate 912000000 bits/sec
  Total output drops: 184227
  0 input errors, 0 CRC
```

?> No errors, so the cabling is fine. Input near 912 Mbit/s on a 1 Gbit/s link and many output drops mean congestion. Find the top talkers with NetFlow, apply QoS so important traffic is protected, and plan more bandwidth or an EtherChannel.

### Drill 5: the BGP session

```
R1# show ip bgp summary
Neighbor     V    AS   MsgRcvd MsgSent  Up/Down  State/PfxRcd
203.0.113.2  4  64500       0       0   never    Active
```

?> Active means the TCP session on port 179 isn't up. Check that 203.0.113.2 is reachable (ping with the right source), the remote AS is correct, nothing blocks TCP 179, and the MD5 password matches. "never" means it has never come up, so a configuration mismatch is likely.

### Drill 6: users get the wrong gateway

Users on the fourth floor suddenly receive 192.168.0.1 as their default gateway, while the real gateway is 10.14.10.1.

?> A rogue DHCP server, most likely a home router someone plugged in. Find it with `show ip dhcp snooping binding` or by the server's MAC in the MAC table, shut the port, and enable DHCP snooping with only the uplink trusted.

### Drill 7: pings fine, the file share hangs

A branch reaches headquarters over an IPsec VPN. Ping works and small web pages load, but copying files and some web apps hang.

?> An MTU problem: IPsec adds overhead and large packets with the DF bit are dropped while ICMP "fragmentation needed" messages are blocked. Lower the tunnel MTU (for example 1400) and set `ip tcp adjust-mss 1360` on the tunnel interface.

### Drill 8: half the users lost the internet after a change

After adding a second internet link with a floating static route, half the users lose internet access.

?> Check the administrative distance: if the backup route got the same AD as the primary, both are installed and traffic is shared across the two links, but NAT or the provider only allows return traffic on one. Give the backup a higher AD (and track the primary with IP SLA).

### Drill 9: wireless complaints in the food court

Users in a busy food court see full Wi-Fi bars but very slow speeds and drops at lunchtime.

?> A capacity and interference problem, not coverage. Check channel utilisation and client counts per AP: likely too few APs, wide 80 MHz channels, or high transmit power causing co-channel interference. Add APs at lower power, use 20/40 MHz channels on 5 and 6 GHz, and limit SSIDs.

### Drill 10: one-way traffic through the firewall

A new server in VLAN 50 can be reached from VLAN 10, but connections from the server to VLAN 10 time out. The firewall logs show the server's SYN-ACK packets dropped as "no session".

?> Asymmetric routing: requests reach the server through one path (bypassing the firewall), and replies come back through the firewall, which never saw the SYN and drops them. Fix the routing so both directions use the same path through the firewall.
#pit
Reading only the first line of output :: The useful fact is often a counter or a single word (Active, ExStart, err-disabled, drops).
Fixing the symptom only :: Re-enabling an err-disabled port without removing the cause brings the same shutdown back.
Forgetting `add` on trunk VLAN lists :: `switchport trunk allowed vlan 30` replaces the list and cuts every other VLAN.
Calling it a network problem without proof :: Use counters and captures to show where packets stop.
#iq
A switch port shows err-disabled. What do you do? :: Check the logs to see which feature disabled it, such as BPDU Guard or port security, remove the cause, then bounce the port with shutdown and no shutdown, or let errdisable recovery do it.
An interface has many output drops but no errors. What does it mean? :: The link is congested: more traffic is queued than the interface can send. Find the top talkers, apply QoS and plan more bandwidth.
How do you find and stop a rogue DHCP server? :: Find its MAC from the offers or the DHCP snooping database, locate the port with the MAC address table, shut it, then enable DHCP snooping with only the uplink to the real server trusted.
What causes asymmetric routing problems with firewalls? :: Requests and replies take different paths, so a stateful firewall sees only half of the session and drops packets that don't match a known connection. Make both directions use the same firewall.
Why might adding a backup internet route break half the traffic? :: If the backup route has the same administrative distance as the primary, both are used and traffic is split across two links, but return traffic or NAT only works on one. Give the backup a higher AD.
#take
- Name the layer from the output.
- Find the cause, not only the symptom.
- ExStart means MTU, Active means no TCP session.
- Output drops mean congestion, CRC means physical.
- Full bars and slow Wi-Fi means capacity.
#check
`switchport trunk allowed vlan 30` was typed to add VLAN 30. What happened? || VLAN 30 was added || *The allowed list now contains only VLAN 30 || Nothing, the command needs a range || VLAN 30 became the native VLAN :: Without `add`, the command replaces the list.
Full signal bars but slow, dropping Wi-Fi in a crowded area. Most likely? || Wrong SSID || *Too many clients and co-channel interference || DHCP exhaustion only || A failed controller :: It's a capacity problem, not a coverage problem.
#cards
Add a VLAN to a trunk without removing others :: `switchport trunk allowed vlan add 30`
Show which DHCP clients a switch has seen :: `show ip dhcp snooping binding`
Output drops with no errors :: Congestion
SYN-ACK dropped as "no session" :: Asymmetric routing
