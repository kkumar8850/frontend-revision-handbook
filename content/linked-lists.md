@@ ll-basics | Linked lists: traversal, dummy nodes and reversal | viz=llreverse
#why
Linked list questions test one skill: changing pointers without losing part of the list. Reversing a list is one of the most asked easy questions, and the same moves come back in merging, reordering and the LRU cache.
#model
A linked list is a **treasure hunt**. Each clue tells you where the next one is hidden. You can't jump to the fifth clue: you have to follow the first four. But adding a clue in the middle only means rewriting one note.
#body
### A node and a list

```
class ListNode {
  constructor(val, next = null) {
    this.val = val;
    this.next = next;
  }
}
const head = new ListNode(1, new ListNode(2, new ListNode(3)));   // 1 → 2 → 3 → null
```

The list is just a reference to the first node, the **head**. The last node points to `null`. A **doubly linked** list also keeps `prev` in each node, so you can walk backwards and remove a node you already hold in O(1).

### Array or list?

| Operation | Array | Singly linked list |
|---|---|---|
| Read the item at index i | O(1) | O(n) |
| Insert or delete at the front | O(n) | O(1) |
| Insert or delete after a node you hold | O(n) | O(1) |
| Search for a value | O(n) | O(n) |
| Extra memory per item | None | One pointer (two if doubly linked) |

Arrays also keep their items next to each other in memory, which makes them faster to scan in practice. A list wins when you often add and remove in the middle and already hold the node, as in an LRU cache.

### Traversal

```
function toArray(head) {
  const out = [];
  for (let node = head; node !== null; node = node.next) out.push(node.val);
  return out;
}
```

Before you write `node.next.next`, ask two questions: can `node` be null, and what happens at the last node?

### The dummy node

Deleting the head is a special case, because no node comes before it whose `next` you could change. A **dummy** (or sentinel) node in front of the head removes that case:

```
function removeValue(head, x) {
  const dummy = new ListNode(0, head);
  let prev = dummy;
  while (prev.next) {
    if (prev.next.val === x) prev.next = prev.next.next;   // unlink, and don't move on
    else prev = prev.next;
  }
  return dummy.next;                                      // the head may have changed
}
```

Use a dummy whenever the head can change: deleting, inserting at the front, merging, splitting into parts. Return `dummy.next`, never the old `head`.

Inserting after a node you hold takes two lines, in this order:

```
newNode.next = node.next;   // first hold on to the rest
node.next = newNode;        // then link the new node in
```

Swap the two lines and the rest of the list is lost.

### Reverse a list: prev, cur and next

Walk along the list and turn every arrow round. Three pointers are enough:

```
function reverseList(head) {
  let prev = null, cur = head;
  while (cur) {
    const next = cur.next;    // 1. save the rest
    cur.next = prev;          // 2. flip the arrow
    prev = cur;               // 3. move both on
    cur = next;
  }
  return prev;                // the old tail is the new head
}                             // O(n) time, O(1) space
```

The same in Python, where one assignment does the saving for you:

```
def reverse_list(head):
    prev, cur = None, head
    while cur:
        cur.next, prev, cur = prev, cur, cur.next
    return prev
```

Python works out the whole right side first, so the old values are safe. The targets on the left are then assigned from left to right, so `cur.next` has to come before `cur` changes. Writing `prev, cur, cur.next = cur, cur.next, prev` would set `next` on the wrong node.

### Recursive reversal

```
function reverseRec(head) {
  if (!head || !head.next) return head;   // empty, or one node
  const newHead = reverseRec(head.next);  // reverse the rest first
  head.next.next = head;                  // the node after me points back to me
  head.next = null;
  return newHead;
}
```

It's short, but every node waits on the call stack, so it uses O(n) space. With 100,000 nodes it can overflow the stack in JavaScript, and Python stops at about 1,000 calls by default. Write the loop, and mention the recursive version as an alternative.

### Reverse part of a list

Reverse the nodes from position `left` to `right` (counting from 1) in one pass. Walk to the node before the range, then move each following node to the front of the range:

```
function reverseBetween(head, left, right) {
  const dummy = new ListNode(0, head);
  let before = dummy;
  for (let i = 1; i < left; i++) before = before.next;
  const first = before.next;               // ends up last in the range
  for (let i = 0; i < right - left; i++) {
    const moved = first.next;
    first.next = moved.next;
    moved.next = before.next;
    before.next = moved;
  }
  return dummy.next;
}
```

With `1 → 2 → 3 → 4 → 5`, left 2 and right 4, the 3 moves to the front of the range, then the 4: `1 → 4 → 3 → 2 → 5`. The dummy covers `left = 1`, where the head itself changes. Reversing in groups of k repeats the same move for each group.

### Draw before you code

Most linked list bugs are a lost node or a cycle made by accident. Draw three or four boxes. For every line of code, rub out one arrow and draw the new one. Then try the empty list, one node and two nodes. Interviewers like to see this, and it's faster than debugging.
#pit
Changing cur.next before saving it :: The rest of the list can't be reached any more. Save `next = cur.next` first, then flip.
Returning head after a change at the front :: The old head may be deleted or now at the end. Use a dummy and return `dummy.next`, or return `prev` after a reversal.
Reading node.next.next without a check :: It throws on the last node or on null. Check `node && node.next` first.
Recursing over a long list :: Each node takes a stack frame, so 100,000 nodes can overflow the stack. A loop needs O(1) space.
#iq
How do you reverse a singly linked list? :: I walk the list with three pointers. For each node I save `next`, point the node back at `prev`, then move `prev` and `cur` one step on. When `cur` is null, `prev` is the new head. It's O(n) time and O(1) space.
What does a dummy node do? :: It's an extra node in front of the head, so the head has a node before it like every other node. Deleting or inserting at the front then needs no special case, and I return `dummy.next` at the end. It costs one node, so O(1) space.
When would you choose a linked list over an array? :: When I often insert or remove in the middle and already hold the node, because that's O(1) instead of shifting everything in O(n). If I need to read by index or scan quickly, I'd choose an array: O(1) by index, and its items sit together in memory.
Is the recursive reversal as good as the loop? :: It's O(n) time like the loop, but it keeps one stack frame per node, so it uses O(n) space and can overflow on a long list. I'd write the loop in an interview and mention the recursive version as an alternative.
How do you reverse only the nodes from position left to right? :: I use a dummy, walk to the node before the range, and then move each following node to the front of the range, `right - left` times. That's one pass, O(n) time and O(1) space, and the dummy covers a range that starts at the head.
Why does removing a node in O(1) need a doubly linked list? :: To unlink a node I have to change the node before it. In a singly linked list I'd walk from the head to find it, which is O(n). With a `prev` pointer I already have it, so removing a node I hold is O(1).
#take
- Save the next node before you change any pointer.
- Use a dummy whenever the head can change, and return `dummy.next`.
- Reversal is prev, cur and next: O(n) time, O(1) space.
- Draw the arrows and test the empty list, one node and two nodes.
#check
In the reversal loop, what has to happen first in each step? || cur.next = prev || prev = cur || *Save next = cur.next || cur = cur.next :: Once cur.next has changed, the rest of the list can no longer be reached.
Why put a dummy node before the head? || It makes the list faster || *So changes at the head need no special case || To mark the end of the list || Traversal needs it :: The head then has a node before it like every other node.
#cards
Reverse a linked list :: prev, cur, next: save, flip, move on. O(n) time, O(1) space
The head can change :: Add a dummy and return `dummy.next`
Space of the recursive reversal :: O(n), one stack frame per node
Read item i of a linked list :: O(n): walk from the head
Remove a node you hold in O(1) :: Needs a doubly linked list, so the node before is known
#play Build, reverse and print a list
class ListNode { constructor(val, next = null) { this.val = val; this.next = next; } }
const fromArray = a => a.reduceRight((next, v) => new ListNode(v, next), null);
const show = h => { const out = []; for (let n = h; n; n = n.next) out.push(n.val); return out.concat('null').join(' → '); };

function reverseList(head) {
  let prev = null, cur = head;
  while (cur) {
    const next = cur.next;
    cur.next = prev;
    console.log(`flipped ${cur.val}. Reversed part: ${show(cur)}   still to do: ${show(next)}`);
    prev = cur;
    cur = next;
  }
  return prev;
}
const list = fromArray([1, 2, 3, 4]);
console.log('before:', show(list));
console.log('after: ', show(reverseList(list)));
// Try: reverse null (an empty list) and a list of one node.

@@ ll-fastslow | Fast and slow pointers: middle, cycles and nth from end | viz=floyd
#why
Two pointers that move at different speeds solve a whole family of list questions in one pass with O(1) memory: the middle, a cycle, the nth node from the end. Floyd's cycle detection is a classic, and interviewers often ask why it works.
#model
Two **runners on a track**, one twice as fast as the other. On a straight road, when the fast one reaches the finish, the slow one is halfway. On a circular track, the fast runner always catches up with the slow one from behind.
#body
### The middle of a list

```
function middleNode(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}
```

With 5 nodes, slow stops on the 3rd. With 6 nodes, it stops on the 4th, the **second** of the two middles. To get the first middle of an even list, start `fast` at `head.next` instead.

### Is there a cycle?

The last node may point back into the list, so a plain walk never ends. One answer is a Set of the nodes you've visited: O(n) time and O(n) memory. Floyd's algorithm needs only O(1) memory:

```
function hasCycle(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;        // compare nodes, not values
  }
  return false;                            // fast reached the end
}
```

**Why must they meet?** Once both are inside the loop, the fast pointer gains one node on the slow one at every step. The gap between them shrinks by exactly one each time, so it can't jump past zero: it reaches zero, and they stand on the same node. That happens before the slow pointer finishes one lap, so the whole run is O(n).

### Where does the cycle start?

After they meet, put one pointer back at the head. Move both one node at a time. They meet again at the first node of the cycle:

```
function cycleStart(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      let p = head;
      while (p !== slow) { p = p.next; slow = slow.next; }
      return p;
    }
  }
  return null;
}
```

Why it works: let `a` be the distance from the head to the start of the cycle, `b` the distance from the start to the meeting point, and `c` the length of the cycle. Slow walked `a + b` nodes and fast walked twice as many. The extra distance fast covered is whole laps, so `a + b = k·c` for some whole number k. That means `a = k·c - b`: walking `a` steps on from the meeting point ends exactly at the start of the cycle, which is where a pointer from the head arrives after `a` steps too.

### The nth node from the end

To remove the 2nd node from the end, give the fast pointer a head start of n nodes. When it stands on the last node, the slow one stands just before the target:

```
function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head);
  let fast = dummy, slow = dummy;
  for (let i = 0; i < n; i++) fast = fast.next;   // a gap of n nodes
  while (fast.next) { fast = fast.next; slow = slow.next; }
  slow.next = slow.next.next;                     // unlink the target
  return dummy.next;
}
```

The dummy matters when n equals the length: the head itself goes, and `slow` never leaves the dummy. It's one pass, while "count the nodes, then walk to position length − n" takes two. Both are O(n), but interviewers usually ask for the one-pass version.

### Palindrome linked list

Is `1 → 2 → 2 → 1` the same backwards? With O(1) extra space:

1. Find the middle with slow and fast.
2. Reverse the second half.
3. Compare the first half with the reversed second half, node by node.
4. Reverse the second half back, if the caller still needs the list.

```
function isPalindrome(head) {
  let slow = head, fast = head;
  while (fast && fast.next) { slow = slow.next; fast = fast.next.next; }
  let prev = null;                                   // reverse from the middle on
  while (slow) { const next = slow.next; slow.next = prev; prev = slow; slow = next; }
  for (let a = head, b = prev; b; a = a.next, b = b.next) {
    if (a.val !== b.val) return false;
  }
  return true;
}
```

Copying the values into an array and checking it from both ends is simpler and also O(n) time, but it needs O(n) space. Mention both, and say which one you're writing.

### Where do two lists meet?

Two lists can share their tail: `a1 → a2 → c1 → c2` and `b1 → b2 → b3 → c1 → c2`. Find `c1`. Walk one pointer along each list, and when a pointer reaches the end, send it to the head of the **other** list:

```
function getIntersection(headA, headB) {
  let a = headA, b = headB;
  while (a !== b) {
    a = a ? a.next : headB;
    b = b ? b.next : headA;
  }
  return a;                                  // the shared node, or null
}
```

After switching, both pointers have walked the same total distance, `lenA + lenB`, so they arrive at the shared node together. If there's none, both reach `null` at the same moment and the loop stops. It's O(n + m) time and O(1) space. A Set of the nodes of one list also works, with O(n) space.

### How to recognise it

- The question says "middle", "cycle", "loop", "kth from the end" or "O(1) extra space" about a list.
- Compare **nodes** with `===` (`is` in Python), never values: two nodes can hold the same value.
#pit
Looping while fast.next only :: If `fast` itself is null, `fast.next` throws. Check `fast && fast.next`.
Comparing values to detect a cycle :: Different nodes can hold the same value. Compare the nodes themselves with `===`, or `is` in Python.
Being off by one in nth from end :: Start both pointers at a dummy and give fast exactly n steps, so slow stops just before the target.
Leaving the list changed after a palindrome check :: Reversing the second half changes the caller's list. Reverse it back, or say that you change it.
#iq
How do you detect a cycle in a linked list with O(1) memory? :: I use Floyd's algorithm: a slow pointer moves one node and a fast pointer moves two. If fast reaches the end, there's no cycle. If there's a loop, fast gains one node per step, so the two meet inside it. It's O(n) time and O(1) space.
Why must the fast and slow pointers meet if there is a cycle? :: Once both are in the cycle, the distance from fast to slow shrinks by exactly one at every step. It can't jump past zero, so it reaches zero, and that happens before slow finishes one lap. So they meet after O(n) steps.
How do you find the node where the cycle starts? :: After slow and fast meet, I move one pointer back to the head and step both one node at a time. They meet at the start of the cycle, because the distance from the head to the start equals the distance from the meeting point on to the start, plus whole laps. It's still O(n) time and O(1) space.
How do you remove the nth node from the end in one pass? :: I start two pointers at a dummy node and move the fast one n steps ahead. Then I move both until fast is on the last node, so slow is just before the target, and I unlink it. The dummy handles removing the head. It's O(n) time and O(1) space.
How do you check whether a linked list is a palindrome in O(1) space? :: I find the middle with slow and fast pointers, reverse the second half, and compare it with the first half node by node. Then I reverse it back so the caller's list is unchanged. It's O(n) time and O(1) extra space, while copying the values into an array costs O(n) space.
How do you find where two linked lists intersect? :: I walk one pointer on each list, and when a pointer reaches the end I send it to the head of the other list. Both then walk the same total distance, so they meet at the shared node, or both reach null together. It's O(n + m) time and O(1) space.
Which middle does the slow and fast loop return for an even length? :: With both pointers starting at the head and the loop running while `fast && fast.next`, slow ends on the second of the two middle nodes. If I need the first middle, I start fast at `head.next`.
#take
- Slow moves one, fast moves two: the middle and cycles in one pass, with O(1) space.
- After they meet, restart one pointer at the head to find where the cycle starts.
- A head start of n nodes finds the nth node from the end.
- Compare nodes, not values.
#check
In Floyd's algorithm, when does the loop stop without finding a cycle? || When slow reaches the end || *When fast or fast.next is null || After n steps || When slow is back at the head :: fast reaches the end first, which proves that the list ends.
To remove the nth node from the end in one pass, fast starts… || At the end || *n nodes ahead of slow || Two nodes ahead || At the middle :: When fast is on the last node, slow is just before the target.
#cards
Middle of a list :: slow takes one step, fast two. slow ends on the middle (the second middle if the length is even)
Cycle with O(1) memory :: Floyd: slow and fast meet only if there's a loop
Start of the cycle :: After they meet, move one pointer to the head and step both by one
nth node from the end :: Give fast a head start of n, both starting at a dummy
Where two lists meet :: At the end, switch each pointer to the other list's head
#play Floyd on a list with a loop
class ListNode { constructor(val, next = null) { this.val = val; this.next = next; } }
// 3 → 2 → 0 → -4, and -4 points back to 2
const nodes = [3, 2, 0, -4].map(v => new ListNode(v));
nodes.forEach((n, i) => { n.next = nodes[i + 1] ?? null; });
nodes[3].next = nodes[1];

function cycleStart(head) {
  let slow = head, fast = head, step = 0;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    console.log(`step ${++step}: slow on ${slow.val}, fast on ${fast.val}`);
    if (slow === fast) {
      console.log('they meet, so there is a cycle');
      let p = head;
      while (p !== slow) { p = p.next; slow = slow.next; }
      return p;
    }
  }
  return null;
}
console.log('the cycle starts at', cycleStart(nodes[0]).val);
// Try: set nodes[3].next = null, so there is no cycle.

@@ ll-merge | Merging and reordering lists, and an LRU cache
#why
Merging is the linked list question that leads somewhere bigger: merge two lists, then k lists with a heap, then sort a whole list. The LRU cache, built from a hash map and a doubly linked list, is one of the most asked "design it in code" questions.
#model
Merging is **two queues at a ticket desk joining into one**. Only the two people at the front compare tickets, and the smaller number goes first. Nobody further back has to move until they reach the front.
#body
### Merge two sorted lists

```
function mergeTwoLists(a, b) {
  const dummy = new ListNode(0);
  let tail = dummy;
  while (a && b) {
    if (a.val <= b.val) { tail.next = a; a = a.next; }
    else { tail.next = b; b = b.next; }
    tail = tail.next;
  }
  tail.next = a ?? b;           // one list is used up: attach the rest of the other
  return dummy.next;
}                               // O(n + m) time, O(1) space
```

No new nodes are made: the existing nodes are linked in a new order. The dummy means the first node needs no special case. Using `<=` takes from the first list on a tie, which keeps the merge **stable**.

### Merge k sorted lists

With k lists and N nodes in total, there are three common answers:

| Approach | Time | Extra space |
|---|---|---|
| Merge them one by one into a growing result | O(N·k) | O(1) |
| A min-heap of the k front nodes | O(N log k) | O(k) |
| Merge in pairs, like merge sort | O(N log k) | O(1) with a loop |

The heap version, in Python:

```
import heapq

def merge_k_lists(lists):
    heap = [(node.val, i, node) for i, node in enumerate(lists) if node]
    heapq.heapify(heap)
    dummy = tail = ListNode(0)
    while heap:
        _, i, node = heapq.heappop(heap)
        tail.next = node
        tail = node
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next
```

The index `i` breaks ties. Python can't compare two `ListNode` objects, so without it two equal values would raise a TypeError. JavaScript has no built-in heap, so merging in pairs is often the easier choice there:

```
function mergeKLists(lists) {
  if (!lists.length) return null;
  for (let step = 1; step < lists.length; step *= 2) {
    for (let i = 0; i + step < lists.length; i += step * 2) {
      lists[i] = mergeTwoLists(lists[i], lists[i + step]);
    }
  }
  return lists[0];
}
```

Each round halves the number of lists and touches every node once, so there are log k rounds of O(N) work.

### Sort a linked list

Merge sort suits lists: finding the middle is the slow and fast walk, and merging needs no extra array.

```
function sortList(head) {
  if (!head || !head.next) return head;
  let slow = head, fast = head.next;      // slow stops on the first middle
  while (fast && fast.next) { slow = slow.next; fast = fast.next.next; }
  const right = slow.next;
  slow.next = null;                       // cut into two lists
  return mergeTwoLists(sortList(head), sortList(right));
}
```

It's O(n log n) time, and the recursion is only log n deep, so the space is O(log n). Starting `fast` at `head.next` matters: if both start at the head, a two-node list never splits and the recursion never ends. Quick sort is a poor fit for lists, because a list can't jump to a pivot by index.

### Reorder a list

Turn `1 → 2 → 3 → 4 → 5` into `1 → 5 → 2 → 4 → 3`. It's three moves you already know:

1. Find the middle and cut the list in two: `1 → 2 → 3` and `4 → 5`.
2. Reverse the second half: `5 → 4`.
3. Weave the halves together, one node from each in turn.

```
function reorderList(head) {
  if (!head) return;
  let slow = head, fast = head;
  while (fast.next && fast.next.next) { slow = slow.next; fast = fast.next.next; }
  let second = reverseList(slow.next);
  slow.next = null;
  let first = head;
  while (second) {
    const n1 = first.next, n2 = second.next;
    first.next = second;
    second.next = n1;
    first = n1;
    second = n2;
  }
}
```

It's O(n) time and O(1) space. Putting the nodes in an array and linking them from both ends is simpler, with O(n) space.

### Add two numbers

The digits of two numbers are stored in reverse order, so `2 → 4 → 3` is 342. Add them as on paper, carrying as you go:

```
function addTwoNumbers(a, b) {
  const dummy = new ListNode(0);
  let tail = dummy, carry = 0;
  while (a || b || carry) {
    const sum = (a ? a.val : 0) + (b ? b.val : 0) + carry;
    carry = Math.floor(sum / 10);
    tail.next = new ListNode(sum % 10);
    tail = tail.next;
    a = a && a.next;
    b = b && b.next;
  }
  return dummy.next;
}
```

`carry` in the loop condition handles 5 + 5 = 10, which needs one more node at the end. Turning the lists into numbers first fails for long lists, because the numbers outgrow a JavaScript Number.

### LRU cache

An LRU (least recently used) cache holds up to `capacity` items. `get` and `put` must both be O(1), and when the cache is full, `put` removes the item that was used longest ago. Two structures share the work:

- A **hash map** from key to node finds an entry in O(1).
- A **doubly linked list** keeps the order of use: the most recent at one end, the least recent at the other. With `prev` pointers, any node can be unlinked in O(1).

```
class LRUCache {
  constructor(capacity) {
    this.cap = capacity;
    this.map = new Map();                         // key -> node
    this.oldEnd = { prev: null, next: null };     // dummy at the least recent end
    this.newEnd = { prev: this.oldEnd, next: null };  // dummy at the most recent end
    this.oldEnd.next = this.newEnd;
  }
  unlink(n) { n.prev.next = n.next; n.next.prev = n.prev; }
  addNewest(n) {
    n.prev = this.newEnd.prev; n.next = this.newEnd;
    this.newEnd.prev.next = n; this.newEnd.prev = n;
  }
  get(key) {
    const n = this.map.get(key);
    if (!n) return -1;
    this.unlink(n); this.addNewest(n);            // now the most recently used
    return n.val;
  }
  put(key, val) {
    if (this.map.has(key)) this.unlink(this.map.get(key));
    const n = { key, val };
    this.map.set(key, n);
    this.addNewest(n);
    if (this.map.size > this.cap) {
      const lru = this.oldEnd.next;                // the least recently used
      this.unlink(lru);
      this.map.delete(lru.key);
    }
  }
}
```

The two dummy nodes mean no null checks at either end. Each node keeps its key, so eviction can delete it from the map too.

### Why a Map or an OrderedDict also works

A JavaScript `Map` remembers the order in which keys were inserted. In `get`, delete the key and set it again, which moves it to the newest end. In `put`, when the cache is too big, delete the first key, `map.keys().next().value`, which is always the least recently used. The playground below does exactly this.

Python's `OrderedDict` has `move_to_end(key)` and `popitem(last=False)` for the same job. Both keep their order next to a hash table, so these steps are O(1) on average. Many interviewers accept them and then ask you to build the list yourself, so know both versions.
#pit
Forgetting the rest after a merge :: When one list runs out, the other may still have nodes. End with `tail.next = a ?? b`.
Pushing nodes into a Python heap without a tie-breaker :: Equal values make Python compare two `ListNode` objects, which raises a TypeError. Push `(val, i, node)`.
Starting fast at head when splitting for merge sort :: A two-node list never splits, and the recursion never ends. Start `fast` at `head.next`.
Not storing the key in an LRU node :: On eviction you need the key to delete the entry from the map. Keep `key` in every node.
#iq
How do you merge two sorted linked lists? :: I use a dummy node and a tail pointer. While both lists have nodes, I attach the smaller front node and move on in that list. When one runs out, I attach the rest of the other. It relinks the existing nodes, so it's O(n + m) time and O(1) space.
How do you merge k sorted lists efficiently? :: I keep a min-heap of the k front nodes, pop the smallest, attach it and push its next node. Each of the N nodes costs O(log k), so it's O(N log k) time and O(k) space. Merging the lists in pairs, as merge sort does, gives the same time without a heap.
How would you sort a linked list? :: With merge sort. I find the middle with slow and fast pointers, cut the list, sort both halves and merge them. It's O(n log n) time with O(log n) stack space, and the merge needs no extra array. Quick sort is a poor fit, because a list can't reach a pivot by index.
How do you design an LRU cache with O(1) get and put? :: I combine a hash map from key to node with a doubly linked list ordered by use. `get` finds the node in the map and moves it to the most recent end. `put` adds or moves the node there, and if the cache is over capacity it removes the node at the least recent end and its key from the map. Every step is O(1).
Why is the list in an LRU cache doubly linked? :: Because I have to unlink a node from the middle whenever it's used again. With a `prev` pointer that's O(1). In a singly linked list I'd first have to find the node before it, which is O(n).
Can you use a JavaScript Map or a Python OrderedDict for an LRU cache? :: Yes. A Map keeps insertion order, so deleting and setting a key moves it to the newest end, and the first key is the oldest. OrderedDict has `move_to_end` and `popitem(last=False)`. Both give O(1) average time, but I'd be ready to build the hash map and doubly linked list myself.
How do you reorder a list as first, last, second, second last and so on? :: I find the middle, reverse the second half, and weave the two halves together one node at a time. Each step is O(n) and nothing is copied, so it's O(n) time and O(1) space.
#take
- A dummy and a tail pointer make every merge short.
- For k lists, use a heap or merge in pairs: O(N log k).
- Merge sort is the natural sort for a list: O(n log n).
- LRU cache: a hash map to find, a doubly linked list to keep the order.
#check
Merging k sorted lists with a min-heap costs… || O(N·k) || *O(N log k) || O(k log N) || O(N²) :: Each of the N nodes goes through a heap of at most k entries.
Why does an LRU cache need a hash map as well as a linked list? || To keep the order || *To find a key's node in O(1) || To save memory || To sort the keys :: The list keeps the order of use, but searching it would take O(n).
#cards
Merge two sorted lists :: Dummy and tail: attach the smaller front node, then the rest at the end
Merge k sorted lists :: A min-heap of front nodes, or merging in pairs: O(N log k)
Sort a linked list :: Merge sort: split at the middle, sort both halves, merge. O(n log n)
Reorder a list :: Find the middle, reverse the second half, weave the halves
LRU cache :: Hash map plus doubly linked list: O(1) get and put
#play An LRU cache with a Map
class LRUCache {
  constructor(capacity) { this.cap = capacity; this.map = new Map(); }
  get(key) {
    if (!this.map.has(key)) return -1;
    const v = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, v);
    return v;
  }
  put(key, val) {
    this.map.delete(key);
    this.map.set(key, val);
    if (this.map.size > this.cap) {
      const oldest = this.map.keys().next().value;
      this.map.delete(oldest);
      console.log(`full: removed ${oldest}`);
    }
  }
  order() { return [...this.map.keys()].join(', ') + '  (least recent first)'; }
}
const c = new LRUCache(2);
c.put('a', 1); c.put('b', 2);
console.log('get a:', c.get('a'), '  order:', c.order());
c.put('c', 3);
console.log('get b:', c.get('b'), '  order:', c.order());
// Try: a capacity of 3, or call get('c') before adding 'd'.
