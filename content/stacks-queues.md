@@ sk-stack | Stacks: brackets, min stack and expression evaluation
#why
Stacks solve every question about nesting: brackets, expressions, file paths and encoded strings. Valid parentheses is one of the most asked easy questions, and min stack and reverse Polish notation are common follow-ups. They test whether you can spot "the last thing I opened is the first thing I close".
#model
A stack is a **pile of plates**. You put a plate on top and you take one from the top. You never pull a plate out of the middle. Whatever went on last comes off first: last in, first out (LIFO).
#body
### A stack in JavaScript and Python

You don't need a class. An array is a stack if you only use its end:

```
const stack = [];
stack.push(1);                       // add on top: O(1)
stack.push(2);
const top = stack[stack.length - 1]; // look at the top: 2
stack.pop();                         // take the top away: O(1)
stack.length === 0;                  // is it empty?
```

In Python, a `list` with `append`, `pop` and `stack[-1]` does the same. Both ends you use are at the back, so nothing has to move.

### Valid parentheses

Every closing bracket must match the **most recent** opening bracket that is still open. That's exactly what the top of a stack holds. A map from closing to opening bracket keeps the code short:

```
function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const c of s) {
    if (c in pairs) {
      if (stack.pop() !== pairs[c]) return false;   // wrong type, or nothing open
    } else stack.push(c);
  }
  return stack.length === 0;                        // something left open?
}
```

`pop()` on an empty array returns `undefined`, which never equals a bracket, so `")("` fails at once. In Python, check `if not stack` before you pop, because popping an empty list raises an error. The last line catches `"(("`. It's O(n) time and O(n) space.

### Min stack

Design a stack that also returns its smallest item in O(1). One variable for the minimum isn't enough: when you pop the minimum, you'd need the one before it. So store, next to every item, the minimum **at the time it was pushed**:

```
class MinStack {
  #s = [];                                  // [value, smallest so far]
  push(x) {
    const min = this.#s.length ? Math.min(x, this.getMin()) : x;
    this.#s.push([x, min]);
  }
  pop() { return this.#s.pop()[0]; }
  top() { return this.#s[this.#s.length - 1][0]; }
  getMin() { return this.#s[this.#s.length - 1][1]; }
}
```

A popular variant uses a second stack that only receives a value when it's smaller than or equal to the current minimum. That saves memory when the minimum rarely changes. The "or equal" matters: with duplicates of the minimum, popping one must not lose the other.

### Evaluate reverse Polish notation

In reverse Polish notation the operator comes after its two operands: `["2", "1", "+", "3", "*"]` means (2 + 1) × 3 = 9. Numbers go on the stack. An operator pops two, works them out and pushes the result:

```
function evalRPN(tokens) {
  const stack = [];
  for (const t of tokens) {
    if (t === '+' || t === '-' || t === '*' || t === '/') {
      const b = stack.pop(), a = stack.pop();       // b was pushed last
      stack.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b));
    } else stack.push(Number(t));
  }
  return stack.pop();
}
```

Two details catch people. First, the order: the top is the **right** operand, so `["3", "5", "-"]` is 3 − 5 = −2. Second, division truncates toward zero, so −7 / 2 is −3. JavaScript's `Math.trunc` does that. Python's `//` rounds down instead and gives −4, so write `int(a / b)` in Python. And `"-11"` is a number, not an operator: compare the whole token, not its first character.

### Decode string

`"3[a2[c]]"` becomes `"accaccacc"`. Brackets nest, so a stack remembers the unfinished outer part while you build the inner one:

```
function decodeString(s) {
  const counts = [], outer = [];
  let cur = '', k = 0;
  for (const c of s) {
    if (c >= '0' && c <= '9') k = k * 10 + Number(c);   // counts can have several digits
    else if (c === '[') { counts.push(k); outer.push(cur); k = 0; cur = ''; }
    else if (c === ']') cur = outer.pop() + cur.repeat(counts.pop());
    else cur += c;
  }
  return cur;
}
```

At `[` you save what you had and start fresh. At `]` you repeat the inner part and glue it to the saved outer part. Walk through it on `"3[a2[c]]"`: the inner `2[c]` becomes `cc`, then `a` + `cc` is repeated three times.

### A calculator with brackets

For an expression with `+`, `-` and brackets, such as `"1 - (2 + 3)"`, keep a running `result` and the `sign` of the next number. At `(`, push the result and the sign so far, and start a new result inside. At `)`, finish the inner result, multiply it by the saved sign and add the saved result. When `*` and `/` are allowed too, a common way is a stack of terms: push `+num` or `-num`, but for `*` or `/` replace the top with the product or quotient. The answer is the sum of the stack, because multiplication was already done first.

### Simplify a path

`"/a/./b/../../c/"` becomes `"/c"`. Split on `/`. Skip empty parts and `.`, pop for `..` (if anything is there), and push every other name:

```
function simplifyPath(path) {
  const stack = [];
  for (const part of path.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') stack.pop();       // popping an empty array is harmless here
    else stack.push(part);
  }
  return '/' + stack.join('/');
}
```

### The call stack connection

Every recursive call is pushed on the call stack and popped when it returns. So any recursion can be rewritten with your own array as the stack, which is how you avoid a stack overflow on deep input. Depth-first search, undo and redo, the browser's back button and matching HTML tags all work this way.

### How to recognise it

- Things open and close, or nest inside each other.
- The most recent item decides what happens next.
- You need to undo, or go back to the state before.
#pit
Popping an empty stack :: In Python `pop()` on an empty list raises an error, and in JavaScript it returns `undefined` quietly. Check the length first, or make sure the comparison fails safely.
Forgetting what's left at the end :: `"(("` never meets a wrong closing bracket. The stack must be empty at the end for the string to be valid.
Swapping the operands in RPN :: The first pop is the right operand. `a - b` and `a / b` need `b = pop()` first, then `a = pop()`.
Using // for RPN division in Python :: `//` rounds down, so −7 // 2 is −4. The question wants truncation toward zero: `int(a / b)`, or `Math.trunc` in JavaScript.
#iq
How do you check whether brackets are balanced? :: I push every opening bracket on a stack. For a closing bracket I pop and check that it's the matching opening one, using a map from closing to opening brackets. At the end the stack must be empty. That's O(n) time and O(n) space.
How do you design a stack that returns its minimum in O(1)? :: I store each item together with the minimum at the moment it was pushed, so the top always knows the current minimum. Popping the minimum then reveals the previous one for free. Every operation is O(1), and the extra memory is O(n). A second stack that only gets values smaller than or equal to the current minimum saves memory.
How do you evaluate reverse Polish notation? :: I push numbers on a stack. For an operator I pop the right operand first, then the left, apply the operator and push the result. Division truncates toward zero, so I use `Math.trunc`, or `int(a / b)` in Python. It's O(n) time and O(n) space.
How would you decode a string like "3[a2[c]]"? :: I keep a stack of counts and a stack of the strings built so far. At an opening bracket I push both and start a new string, and at a closing bracket I pop, repeat the inner string and append it to the outer one. Counts can have more than one digit, so I build them digit by digit. Most of the time goes into building the output string, and the stacks hold one entry per open bracket.
Why does a stack fit nesting problems? :: The innermost open thing is always the one that must be closed next, and that's the most recently opened one. A stack gives me exactly that item in O(1). The same idea is behind the call stack in recursion.
How do you turn a recursive function into an iterative one? :: I keep my own stack in an array. I push the starting state, and in a loop I pop a state, handle it and push the states it would have called. This avoids a stack overflow on deep input, and the order can be kept by pushing children in reverse.
#take
- An array or a list is a stack: push and pop at the end, both O(1).
- The top of the stack is the most recent unfinished thing.
- In RPN, the first pop is the right operand, and division truncates toward zero.
- Store the minimum with each item to get it in O(1).
#check
The input is "(]". What happens at "]"? || It's pushed || *The pop gives "(", which doesn't match "[", so return false || The stack is empty, so return true || It's skipped :: The top must be the matching opening bracket.
What does the RPN expression ["4", "13", "5", "/", "+"] give? || 3 || *6 || 4 || 17 :: 13 / 5 truncates to 2, and 4 + 2 = 6.
#cards
Stack order :: Last in, first out (LIFO)
Stack in JavaScript :: An array with `push`, `pop` and `a[a.length - 1]`
Min stack trick :: Store the minimum so far with each item
RPN: which pop is the right operand? :: The first one
Truncating division :: `Math.trunc(a / b)` in JavaScript, `int(a / b)` in Python
Decode "3[a2[c]]" :: "accaccacc", with a stack of counts and a stack of strings
#play Brackets, RPN and decode string
function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' }, stack = [];
  for (const c of s) {
    if (c in pairs) { if (stack.pop() !== pairs[c]) return false; }
    else stack.push(c);
  }
  return stack.length === 0;
}
function evalRPN(tokens) {
  const stack = [];
  for (const t of tokens) {
    if ('+-*/'.includes(t) && t.length === 1) {
      const b = stack.pop(), a = stack.pop();
      stack.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b));
    } else stack.push(Number(t));
    console.log(t.padStart(4), ' stack:', JSON.stringify(stack));
  }
  return stack.pop();
}
function decodeString(s) {
  const counts = [], outer = [];
  let cur = '', k = 0;
  for (const c of s) {
    if (c >= '0' && c <= '9') k = k * 10 + Number(c);
    else if (c === '[') { counts.push(k); outer.push(cur); k = 0; cur = ''; }
    else if (c === ']') cur = outer.pop() + cur.repeat(counts.pop());
    else cur += c;
  }
  return cur;
}
console.log(['()[]{}', '([)]', '((', '{[]}'].map(s => s + ' ' + isValid(s)).join('  '));
console.log('result:', evalRPN(['4', '13', '5', '/', '+']));
console.log('result:', evalRPN(['-7', '2', '/']));
console.log(decodeString('3[a2[c]]'), decodeString('2[ab]3[x]'), decodeString('10[z]'));
// Try: evalRPN(['3', '5', '-']) should be -2, because the first pop is the right operand.

@@ sk-mono | Monotonic stack: next greater element and largest rectangle | viz=monostack
#why
"Next greater element", "daily temperatures" and "largest rectangle in a histogram" all look like they need two nested loops. A monotonic stack solves each of them in one pass. Once you know the pattern, a whole family of medium and hard questions becomes the same ten lines.
#model
Picture people **waiting in a line for someone taller to arrive**. Each newcomer looks at the back of the line: everyone shorter than the newcomer has found their answer and leaves. The people who stay are always ordered from tallest at the front to shortest at the back. The newcomer then joins the back and waits too.
#body
### The idea

For each item you want the first item to its right that's larger. The brute force scans to the right for every item: O(n²). Instead, walk once from left to right and keep a stack of the items that are **still waiting** for their answer.

When a new item arrives, every waiting item that's smaller has just found its next greater element: it's the newcomer. Pop them and record the answer. Then push the newcomer, because it's waiting now.

```
function nextGreater(nums) {
  const ans = new Array(nums.length).fill(-1);
  const stack = [];                                  // indexes still waiting
  for (let i = 0; i < nums.length; i++) {
    while (stack.length && nums[stack[stack.length - 1]] < nums[i]) {
      ans[stack.pop()] = nums[i];                    // nums[i] is its answer
    }
    stack.push(i);
  }
  return ans;                                        // whoever is left keeps -1
}
```

### Why indexes, not values

Keep **indexes** on the stack. From an index you can read the value, but also work out a distance (daily temperatures) or a width (largest rectangle), and write the answer in the right place. With duplicate values, an index is also the only way to tell two equal items apart.

### The invariant

Look at the stack at any moment: the values it points to only go down from bottom to top (they never go up). That's why it's called **monotonic**. The `while` loop is what keeps it true: before pushing, it removes everything that would break the order. The invariant also explains why the answer is right: an item is popped by the first larger item to its right, and nothing earlier could have popped it.

| You want | Stack order (bottom to top) | Pop while the top is… |
|---|---|---|
| Next greater to the right | Decreasing | smaller than the new item |
| Next smaller to the right | Increasing | larger than the new item |
| Previous greater to the left | Decreasing | smaller than or equal to the new item; then the top is the answer |
| Previous smaller to the left | Increasing | larger than or equal to the new item; then the top is the answer |

For "previous" questions, the answer for the new item is whatever is left on top **after** the pops.

### Why it's O(n)

There's a loop inside a loop, but count the work differently. Each index is pushed exactly once and popped at most once. So all the `while` loops together run at most n times, and the whole walk is O(n) time. The stack can hold n indexes (a decreasing input pops nothing), so the space is O(n).

### Daily temperatures

For each day, how many days until a warmer one? It's next greater element, but the answer is a distance:

```
function dailyTemperatures(t) {
  const ans = new Array(t.length).fill(0), stack = [];
  for (let i = 0; i < t.length; i++) {
    while (stack.length && t[stack[stack.length - 1]] < t[i]) {
      const j = stack.pop();
      ans[j] = i - j;                      // days waited
    }
    stack.push(i);
  }
  return ans;
}
```

`[73, 74, 75, 71, 69, 72, 76, 73]` gives `[1, 1, 4, 2, 1, 1, 0, 0]`. A day that's only equal isn't warmer, so the comparison is a strict `<`.

### Stock span

The span of today's price is the number of days in a row, ending today, with a price lower than or equal to today's. That's "previous greater" in disguise: pop every day with a price `<=` today's, and the top that's left is the last higher day.

```
const span = new Array(prices.length), stack = [];
for (let i = 0; i < prices.length; i++) {
  while (stack.length && prices[stack[stack.length - 1]] <= prices[i]) stack.pop();
  span[i] = stack.length ? i - stack[stack.length - 1] : i + 1;
  stack.push(i);
}
```

### Largest rectangle in a histogram

For each bar, the widest rectangle of its height stretches left and right until a **lower** bar. So you need the previous smaller and the next smaller bar for each one. An increasing stack gives both at once: when a bar is popped, the new item is its next smaller bar, and the item now on top of the stack is its previous smaller bar.

```
function largestRectangleArea(h) {
  const stack = [];                                   // increasing heights
  let best = 0;
  for (let i = 0; i <= h.length; i++) {
    const cur = i === h.length ? 0 : h[i];            // the sentinel
    while (stack.length && h[stack[stack.length - 1]] >= cur) {
      const height = h[stack.pop()];
      const left = stack.length ? stack[stack.length - 1] : -1;
      best = Math.max(best, height * (i - left - 1)); // bars between left and i
    }
    stack.push(i);
  }
  return best;
}
```

The **sentinel** is a bar of height 0 after the end. It's lower than everything, so it pops every bar that's still waiting and you don't need a second loop afterwards. For `[2, 1, 5, 6, 2, 3]`, the 2 at index 4 pops 6 (area 6) and then 5 (width 2, area 10), which is the answer.

### Trapping rain water with a stack

A stack can trap water too. Keep a decreasing stack of bars. When a taller bar arrives, pop the bar it beats: that's the floor of a pool. The new top is the left wall and the new bar is the right wall, so add `(min(left, right) − floor) × width` and keep popping. It's O(n) time and O(n) space. The two-pointer solution is also O(n) but needs only O(1) space, so mention both: the stack fills the water in horizontal layers, and the two pointers fill it column by column.
#pit
Pushing values instead of indexes :: You lose the distances and widths, and equal values become impossible to tell apart. Push the index and read the value from the array.
Using <= when the question says "greater" :: An equal item isn't greater. For next greater, pop while the top is strictly smaller, or equal values will answer each other.
Forgetting the bars left at the end :: In largest rectangle, the bars still on the stack never meet a lower bar. A sentinel of height 0 after the end pops them all.
Calling it O(n²) because of the inner loop :: Each index is pushed once and popped at most once, so the total work is O(n). Say this sentence in the interview.
#iq
How do you find the next greater element for every item in O(n)? :: I walk left to right with a stack of indexes that are still waiting for an answer. When a new value is larger than the value at the top, it's the answer for that index, so I pop and record it, and repeat. Then I push the new index. Each index is pushed and popped at most once, so it's O(n) time and O(n) space.
Why is a monotonic stack O(n) when it has a loop inside a loop? :: I count pushes and pops instead of loop runs. Every index is pushed exactly once and popped at most once, so all the inner loops together do at most n pops. That's O(n) in total, which is an amortised argument.
How do you solve daily temperatures? :: It's next greater element with a distance as the answer. I keep a stack of indexes with decreasing temperatures, and when a warmer day arrives I pop each cooler day and store the difference of the indexes. Days left on the stack get 0. It's O(n) time and space.
How do you find the largest rectangle in a histogram? :: For each bar, the rectangle of its height reaches until the nearest lower bar on each side. I keep an increasing stack of indexes. When a lower bar arrives I pop: the new bar is the right limit and the new top is the left limit, so the width is i − left − 1. A sentinel bar of height 0 at the end empties the stack. It's O(n) time and O(n) space.
How do you know whether the stack should be increasing or decreasing? :: For a next or previous greater element, I keep it decreasing, so a larger newcomer pops the smaller items. For a next or previous smaller element, I keep it increasing. Largest rectangle needs the nearest lower bars, so its stack is increasing.
Stack or two pointers for trapping rain water? :: Both are O(n) time. The stack fills the water in horizontal layers between walls and needs O(n) space. Two pointers move in from both ends and keep the highest wall seen on each side, which needs only O(1) space, so that's what I'd write unless I'm asked for the stack version.
How do you find the stock span for each day? :: The span counts the days in a row, ending today, with a price lower than or equal to today's. I pop every index whose price is lower than or equal to today's, and the index left on top is the last higher day, so the span is the distance to it, or i + 1 if the stack is empty. It's O(n) overall.
#take
- Keep indexes on the stack, still waiting for their answer.
- Next greater: decreasing stack. Next smaller: increasing stack.
- Each index is pushed once and popped at most once: O(n).
- Largest rectangle: an increasing stack plus a sentinel of height 0.
#check
In next greater element, the stack holds the values [8, 5, 3] (bottom to top) and 6 arrives. What happens? || Push 6 on top || *Pop 3 and 5, both get 6, then push 6 || Pop only 3 || Pop everything :: 3 and 5 are smaller than 6, but 8 isn't, so the popping stops there.
Why is the monotonic stack solution O(n)? || The stack is small || The inner loop runs once || *Each index is pushed once and popped at most once || It sorts the input first :: All inner loops together pop at most n times.
#cards
Next greater element :: Decreasing stack of indexes, pop while the top is smaller
Why push indexes? :: To get distances and widths, and to tell equal values apart
Complexity of a monotonic stack :: O(n) time, O(n) space
Largest rectangle: width of a popped bar :: i − (new top) − 1, or i if the stack is empty
Sentinel in largest rectangle :: A bar of height 0 after the end pops everything
Trapping rain water with O(1) space :: Two pointers, not a stack
#play Next greater, daily temperatures and largest rectangle
function nextGreater(nums) {
  const ans = new Array(nums.length).fill(-1), stack = [];
  for (let i = 0; i < nums.length; i++) {
    while (stack.length && nums[stack[stack.length - 1]] < nums[i]) ans[stack.pop()] = nums[i];
    stack.push(i);
    console.log(`after ${nums[i]}: waiting [${stack.map(j => nums[j])}]`);
  }
  return ans;
}
function dailyTemperatures(t) {
  const ans = new Array(t.length).fill(0), stack = [];
  for (let i = 0; i < t.length; i++) {
    while (stack.length && t[stack[stack.length - 1]] < t[i]) { const j = stack.pop(); ans[j] = i - j; }
    stack.push(i);
  }
  return ans;
}
function largestRectangleArea(h) {
  const stack = [];
  let best = 0;
  for (let i = 0; i <= h.length; i++) {
    const cur = i === h.length ? 0 : h[i];
    while (stack.length && h[stack[stack.length - 1]] >= cur) {
      const height = h[stack.pop()], left = stack.length ? stack[stack.length - 1] : -1;
      best = Math.max(best, height * (i - left - 1));
    }
    stack.push(i);
  }
  return best;
}
console.log(nextGreater([2, 1, 2, 4, 3]));
console.log(dailyTemperatures([73, 74, 75, 71, 69, 72, 76, 73]));
console.log(largestRectangleArea([2, 1, 5, 6, 2, 3]));
// Try: count the pops for a decreasing and an increasing input. Neither goes over n.

@@ sk-queue | Queues and deques: BFS, queues from stacks and window maximum | viz=deque
#why
Queues drive breadth-first search, which is behind every "shortest path in a grid" and "level order" question. Interviewers also ask you to build a queue from two stacks, and the sliding window maximum, a hard favourite, is solved with a deque. Knowing why `shift()` is slow is a small detail that shows real experience.
#model
A queue is the **line at a ticket counter**: people join at the back and leave from the front, first in, first out (FIFO). A deque is a line where people may also leave from the back, for example when they see that waiting is pointless.
#body
### FIFO, and why shift() is a trap

A queue adds at the back and removes from the front. In JavaScript, `push` and `shift` look like a queue, but `shift()` removes index 0, so every other item has to move one place: O(n) per call. A loop that empties a queue of n items with `shift()` can cost O(n²). Engines sometimes optimise it, but you can't count on that.

The simple fix is a **head index**: never remove anything, just move a pointer.

```
const queue = [start];
let head = 0;
while (head < queue.length) {
  const x = queue[head++];          // O(1), nothing moves
  for (const next of neighbours(x)) queue.push(next);
}
```

The used part at the front stays in memory. For a long-running queue, cut it off now and then, or use a linked list or a circular buffer.

In Python, use `collections.deque`. Its `append`, `popleft`, `appendleft` and `pop` are all O(1). `list.pop(0)` moves every item, just like `shift()`.

```
from collections import deque

q = deque([start])
while q:
    x = q.popleft()
```

### Breadth-first search, level by level

BFS visits everything one step away, then everything two steps away, and so on. That's why it finds the **shortest path** when every step costs the same. To handle one level at a time, read the queue's size before the level starts:

```
let level = [root], depth = 0;
while (level.length) {
  const next = [];
  for (const node of level) {
    if (node.left) next.push(node.left);
    if (node.right) next.push(node.right);
  }
  level = next;
  depth++;
}
```

Swapping in a new array for each level is another way to avoid `shift()`. On a graph, mark a node as seen **when you add it** to the queue, not when you take it out, or the same node can be added many times.

### A queue from two stacks

A classic design question: build a queue using only stack operations. Push new items onto an `in` stack. To remove, take from an `out` stack, and only when `out` is empty, pour everything from `in` into it. Pouring reverses the order, so the oldest item ends up on top.

```
class MyQueue {
  #in = []; #out = [];
  push(x) { this.#in.push(x); }
  pop() { this.#move(); return this.#out.pop(); }
  peek() { this.#move(); return this.#out[this.#out.length - 1]; }
  empty() { return !this.#in.length && !this.#out.length; }
  #move() {
    if (!this.#out.length) while (this.#in.length) this.#out.push(this.#in.pop());
  }
}
```

One `pop` can cost O(n) when it pours. But each item is moved from `in` to `out` **once** in its life, so n operations cost O(n) together: **amortised O(1)** per operation. The reverse question, a stack from queues, is asked less: one of push or pop then costs O(n), depending on the version.

### A circular buffer

A fixed-size queue can live in an array of capacity `cap` that wraps around. Keep the index of the front and the number of items:

```
push(x) { this.a[(this.head + this.size) % this.cap] = x; this.size++; }   // check size < cap first
pop()   { const x = this.a[this.head]; this.head = (this.head + 1) % this.cap; this.size--; return x; }
```

Both are O(1), and no memory is wasted. Ring buffers are used for logs, audio and network packets, and "design a circular queue" is a common question.

### Sliding window maximum with a monotonic deque

Return the maximum of every window of size k. Checking each window costs O(n·k). A heap gives O(n log n). A deque gives O(n).

Keep a deque of **indexes** whose values decrease from front to back. The front is always the maximum of the current window. For each new index `i`:

1. If the front has left the window (its index is `i - k` or less), remove it from the front.
2. Remove from the back every index whose value is smaller than or equal to the new value. They can never be a maximum again: the new item is larger and will stay in the window longer.
3. Add `i` at the back.
4. Once the first window is complete, the front is the answer.

```
function maxSlidingWindow(nums, k) {
  const dq = [], out = [];                   // dq[head..] are indexes
  let head = 0;
  for (let i = 0; i < nums.length; i++) {
    if (head < dq.length && dq[head] <= i - k) head++;                    // 1
    while (dq.length > head && nums[dq[dq.length - 1]] <= nums[i]) dq.pop(); // 2
    dq.push(i);                                                           // 3
    if (i >= k - 1) out.push(nums[dq[head]]);                             // 4
  }
  return out;
}
```

In Python the same steps use `dq.popleft()`, `dq.pop()` and `dq.append(i)`. Each index enters the deque once and leaves at most once, so it's O(n) time and O(k) space. It's the monotonic stack from the previous lesson with a second exit at the front.

### Priority queues are heaps

A priority queue hands out the most important item first, not the oldest. Despite the name, it isn't built on a queue but on a **heap**: O(log n) to add or remove the top, O(1) to look at it. Python has `heapq` (smallest first). JavaScript has none built in, so ask whether you may assume one, or write a small one.
#pit
Using shift() or pop(0) in a BFS :: Each call moves every other item, so a large BFS becomes O(n²). Use a head index or a new array per level in JavaScript, and `collections.deque` in Python.
Marking nodes as seen when they leave the queue :: The same node can then be added many times before it's processed. Mark it when you add it.
Pouring from in to out on every pop :: Only pour when `out` is empty. Pouring early mixes the order and breaks the amortised O(1).
Storing values in the window deque :: You can't tell when a value has left the window. Store indexes and compare them with `i - k`.
#iq
Why shouldn't you use array.shift() for a queue in JavaScript? :: `shift()` removes the first item and moves every other item one place, so it's O(n). In a BFS over n items that can add up to O(n²). I use a head index that moves forward, or build a new array for each level.
How do you implement a queue with two stacks? :: I push onto an in stack and pop from an out stack. When out is empty, I move everything from in to out, which reverses the order so the oldest item is on top. A single pop can be O(n), but each item is moved only once, so it's amortised O(1) per operation.
How do you find the maximum of every sliding window in O(n)? :: I keep a deque of indexes whose values decrease from front to back. For each new index, I drop the front if it has left the window, drop from the back every value that's not larger than the new one, and add the new index. The front is the window's maximum. Each index enters and leaves once, so it's O(n) time and O(k) space.
Why does BFS find the shortest path in an unweighted graph? :: The queue hands out nodes in the order of their distance from the start: all nodes one step away, then all nodes two steps away. So the first time I reach a node, I've used the fewest steps. With weighted edges this breaks, and I'd use Dijkstra's algorithm with a priority queue.
How would you design a circular queue of fixed size? :: I use an array of the given capacity, the index of the front and the number of items. A new item goes to (head + size) % capacity, and removing moves head forward with the same modulo. Both are O(1), and I check for full and empty with the size.
What's the difference between a queue, a deque and a priority queue? :: A queue removes the oldest item first. A deque can add and remove at both ends in O(1). A priority queue removes the item with the highest priority and is built on a heap, with O(log n) to add or remove.
#take
- A queue is FIFO. In JavaScript use a head index, in Python `collections.deque`.
- Two stacks make a queue with amortised O(1) operations.
- Window maximum: a decreasing deque of indexes, O(n).
- A priority queue is a heap, not a queue.
#check
Why is a queue from two stacks amortised O(1)? || Stacks are faster than arrays || *Each item moves from the in stack to the out stack only once || Pop never costs more than O(1) || The stacks are sorted :: An expensive pour pays for the many cheap pops after it.
In the sliding window maximum, a new value 7 arrives and the deque holds the values [9, 6, 4]. What's left after it's added? || [9, 6, 4, 7] || *[9, 7] || [7] || [9, 6, 7] :: 6 and 4 are smaller than 7 and can never be a maximum again. 9 stays.
#cards
Queue order :: First in, first out (FIFO)
Cost of array.shift() :: O(n): every other item moves
Python queue :: `collections.deque` with `append` and `popleft`
Queue from two stacks :: Pour in into out only when out is empty: amortised O(1)
Sliding window maximum :: Deque of indexes with decreasing values, O(n)
Priority queue :: A heap: O(log n) to add or remove the top
#play Queue from two stacks and window maximum
class MyQueue {
  #in = []; #out = []; moves = 0;
  push(x) { this.#in.push(x); }
  pop() { this.#move(); return this.#out.pop(); }
  #move() { if (!this.#out.length) while (this.#in.length) { this.#out.push(this.#in.pop()); this.moves++; } }
}
const q = new MyQueue();
[1, 2, 3].forEach(x => q.push(x));
console.log(q.pop(), q.pop());
q.push(4);
console.log(q.pop(), q.pop(), 'items moved:', q.moves);

function maxSlidingWindow(nums, k) {
  const dq = [], out = [];
  let head = 0;
  for (let i = 0; i < nums.length; i++) {
    if (head < dq.length && dq[head] <= i - k) head++;
    while (dq.length > head && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
    dq.push(i);
    if (i >= k - 1) out.push(nums[dq[head]]);
    console.log(`i=${i}  deque values [${dq.slice(head).map(j => nums[j])}]`);
  }
  return out;
}
console.log(maxSlidingWindow([1, 3, -1, -3, 5, 3, 6, 7], 3));
// Try: a decreasing input such as [9, 8, 7, 6, 5] with k = 2. The deque grows, but each index still leaves once.
