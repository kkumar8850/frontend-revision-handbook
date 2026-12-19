@@ ir-complexity | Big-O for frontend engineers
#why
Many companies still include a data structures round for frontend roles, usually at easy to medium level. You'll nearly always be asked "what's the complexity, and can you improve it?", so this is the cheapest set of marks in the interview.
#model
Big-O describes how the work grows when the **guest list** grows. Shaking one hand at the door is O(1). Greeting every guest is O(n). Making every guest shake hands with every other guest is O(n²), and that's the party that never ends.
#body
| Complexity | Name | 1,000 items, roughly | Example |
|---|---|---|---|
| O(1) | Constant | 1 | `map.get(key)`, `arr[i]` |
| O(log n) | Logarithmic | 10 | Binary search |
| O(n) | Linear | 1,000 | `find`, `includes`, one loop |
| O(n log n) | Linearithmic | 10,000 | Sorting |
| O(n²) | Quadratic | 1,000,000 | Nested loops |
| O(2ⁿ) | Exponential | Far too many | Naive recursion over all subsets |

Keep the fastest-growing part and drop constants: `3n + 10` is O(n).

### Costs hidden in JavaScript

| Operation | Cost |
|---|---|
| `push`, `pop` | O(1) on average |
| `shift`, `unshift`, `splice` | O(n), because items move |
| `includes`, `indexOf` on an array | O(n) |
| `Set.has`, `Map.get` | O(1) on average |
| `slice`, spread `[...a]`, `concat` | O(n) |
| `sort` | O(n log n) |

These two look harmless and are quadratic:

```
// spread inside reduce copies everything at every step
items.reduce((acc, x) => ({ ...acc, [x.id]: x }), {});      // O(n²)
Object.fromEntries(items.map(x => [x.id, x]));              // O(n)

// includes inside filter
selected.filter(id => allowed.includes(id));                // O(n·m)
const ok = new Set(allowed);
selected.filter(id => ok.has(id));                          // O(n + m)
```

### Space counts too

A `Map` that remembers every item is O(n) extra memory. Recursion uses stack space equal to its depth. Saying "I'm trading memory for speed" is usually the sentence the interviewer is waiting for.

### Where this matters in real frontend work

Joining two API lists by id, filtering a table on every keystroke, finding differences between selections, and any work done during a React render. For 20 items, though, choose the readable version.
#pit
Ignoring built-in methods :: `indexOf` inside a loop is a hidden second loop.
Optimising tiny lists :: O(n²) on 10 items doesn't matter. Say so, and keep the code simple.
Using shift as a queue :: Each call can be O(n). Keep a head index instead.
Forgetting the sort :: If you sort first, the whole solution is at least O(n log n).
#iq
What's the complexity of filter with includes inside, and how do you improve it? :: O(n·m), because `includes` scans the second array for every item. Put the second array in a Set first, and the total becomes O(n + m) for O(m) extra memory.
When would you use a Map instead of an object? :: For dynamic keys, non-string keys, frequent adding and removing, or when you need `size` and insertion order for every key. An object suits fixed, known fields.
Is O(n) always better than O(n²)? :: For large inputs, yes. For small ones the constants matter and simpler code can win. I'd mention expected sizes before optimising.
What's the complexity of a recursive Fibonacci, and the fix? :: The naive version is exponential, because it solves the same subproblems again and again. Remembering results, or a loop with two variables, makes it O(n).
#take
- Keep the fastest-growing term and drop constants.
- `includes`, `indexOf`, `shift` and spread are all O(n).
- A Set or Map often turns O(n²) into O(n).
- Mention space as well as time.
- For small lists, readability wins.
#check
reduce with { ...acc, [x.id]: x } over n items is… || O(n) || O(n log n) || *O(n²) || O(1) :: Every step copies the whole accumulator.
Which is O(1) on average? || arr.includes(x) || arr.shift() || *set.has(x) || [...arr] :: A Set looks the value up by hash.
#cards
Cost of `array.includes` :: O(n)
Fix for `includes` inside a loop :: Build a Set first
Cost of sorting :: O(n log n)
Recursion's hidden cost :: Stack space equal to its depth
#play Feel the difference
const n = 20000;
const a = Array.from({ length: n }, (_, i) => i);
const b = Array.from({ length: n }, (_, i) => i * 2);

let t = performance.now();
const slow = a.filter(x => b.includes(x)).length;
console.log('includes:', slow, 'matches in', Math.round(performance.now() - t), 'ms');

t = performance.now();
const set = new Set(b);
const fast = a.filter(x => set.has(x)).length;
console.log('Set:     ', fast, 'matches in', Math.round(performance.now() - t), 'ms');
// Try n = 40000: the first time grows about 4x, the second about 2x.

@@ ir-patterns | Coding patterns: hash map, two pointers, sliding window, stack | viz=slidingwindow
#why
Most easy and medium array and string questions use one of about five patterns. Recognising the pattern from the wording is faster and more reliable than memorising hundreds of solutions.
#model
Patterns are **tools in a belt**. "Have I seen this before?" calls for the hash map. "Longest or shortest stretch" calls for the sliding window. "Sorted" calls for two pointers or binary search. "Matching pairs or undo" calls for a stack.
#body
| The question says… | Try |
|---|---|
| Pair that adds up, duplicates, counts, grouping | Hash map or Set |
| Sorted array, pair, palindrome, remove in place | Two pointers |
| Longest or shortest substring or subarray | Sliding window |
| Matching brackets, undo, next greater item | Stack |
| Sorted and fast, or "minimum value that works" | Binary search |

### Hash map: two sum

```
function twoSum(nums, target) {
  const seen = new Map();                       // value -> index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return null;
}                                               // O(n) time, O(n) space
```

### Two pointers: palindrome

```
function isPalindrome(s) {
  const t = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  let l = 0, r = t.length - 1;
  while (l < r) if (t[l++] !== t[r--]) return false;
  return true;
}
```

### Sliding window: longest substring without repeats

```
function longestUnique(s) {
  const last = new Map();                       // character -> last index
  let start = 0, best = 0;
  for (let end = 0; end < s.length; end++) {
    if (last.has(s[end]) && last.get(s[end]) >= start) start = last.get(s[end]) + 1;
    last.set(s[end], end);
    best = Math.max(best, end - start + 1);
  }
  return best;
}                                               // each character is visited once: O(n)
```

### Stack: valid brackets

```
function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const c of s) {
    if (c in pairs) { if (stack.pop() !== pairs[c]) return false; }
    else stack.push(c);
  }
  return stack.length === 0;
}
```

### Binary search

```
function search(a, x) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] === x) return mid;
    if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}
```

### How to work through a question aloud

1. Repeat the problem, and ask about input size, empty input and duplicates.
2. Work through a small example by hand.
3. Say the brute-force solution and its complexity.
4. Name the repeated work and the pattern that removes it.
5. Write the code, then trace it with your example and an edge case.
#pit
Coding in silence :: The interviewer grades your reasoning. Say what you're thinking, including dead ends.
Skipping the brute force :: Stating it first gives you a working fallback and a baseline to improve.
Off-by-one errors in windows :: Decide whether `end` is included, then keep to it. The length is `end - start + 1` when it is.
Moving the window start backwards :: In the no-repeats problem, check that the last index is inside the current window.
#iq
How do you recognise a sliding window problem? :: It asks for the longest, shortest or count of a **contiguous** stretch that satisfies a condition. You extend the right edge, and move the left edge when the condition breaks, so each item enters and leaves once.
Why does two pointers need a sorted array for pair sums? :: The order tells you which pointer to move. If the sum is too small, only moving the left pointer can increase it. Without sorting, use a hash map.
What do you do when you're stuck? :: Say so calmly, go back to a small example, describe the brute force, and look for work that's repeated. Asking a precise question is better than five minutes of silence.
Find the first non-repeating character. :: Count every character with a Map in one pass, then go through the string again and return the first character whose count is 1. O(n) time.
#take
- Match the wording of the question to a pattern.
- A hash map removes the inner loop of a pair search.
- Sliding windows need a contiguous range.
- Stacks handle nesting and matching.
- Brute force first, then improve it aloud.
#check
"Longest contiguous run with at most two distinct values" suggests… || Stack || Binary search || *Sliding window || Recursion :: It asks for the longest contiguous stretch that meets a condition.
Two sum on an unsorted array is best solved with… || Nested loops || *A hash map || A stack || Two pointers directly :: It's O(n) and needs no sorting.
#cards
Longest contiguous stretch :: Sliding window
Matching brackets :: Stack
Pair in a sorted array :: Two pointers
First step after understanding the problem :: State the brute force and its complexity
#play Practice here
function longestUnique(s) {
  const last = new Map();
  let start = 0, best = 0;
  for (let end = 0; end < s.length; end++) {
    if (last.has(s[end]) && last.get(s[end]) >= start) start = last.get(s[end]) + 1;
    last.set(s[end], end);
    best = Math.max(best, end - start + 1);
  }
  return best;
}
for (const s of ['abcabcbb', 'bbbbb', 'pwwkew', 'abba', '']) console.log(JSON.stringify(s), longestUnique(s));

// Your turn: return the first character that appears only once.
function firstUnique(s) {
  // write it here
}
console.log(firstUnique('swiss'), '(expected w)');

@@ ir-trees | Trees and recursion: DOM, menus and nested data
#why
Frontend data is full of trees: the DOM, nested comments, file explorers, menus, JSON. That makes tree questions the most relevant algorithm questions for frontend interviews, and the most likely ones.
#model
Recursion on a tree is **delegating in a family**. Each person deals with themselves, then asks every child to do the same. You only need to know what one person does and when to stop.
#body
### Depth-first and breadth-first

```
// Depth first: go all the way down one branch. Uses the call stack.
function walk(node, visit, depth = 0) {
  visit(node, depth);
  for (const child of node.children ?? []) walk(child, visit, depth + 1);
}

// Breadth first: level by level. Uses a queue.
function bfs(root, visit) {
  const queue = [root];
  for (let i = 0; i < queue.length; i++) {     // an index, because shift() is O(n)
    visit(queue[i]);
    queue.push(...(queue[i].children ?? []));
  }
}
```

Use depth-first for "find", "total size" and paths. Use breadth-first for "closest to the root" and "by level".

### Flat list to tree

It's one of the most asked questions, because APIs often send `parentId`.

```
function buildTree(rows) {
  const byId = new Map(rows.map(r => [r.id, { ...r, children: [] }]));
  const roots = [];
  for (const node of byId.values()) {
    const parent = byId.get(node.parentId);
    (parent ? parent.children : roots).push(node);
  }
  return roots;
}                                              // O(n), whatever order the rows arrive in
```

Filtering the whole list for each parent gives the same result in O(n²).

### Change one node without mutating

```
function updateNode(nodes, id, change) {
  return nodes.map(n =>
    n.id === id ? { ...n, ...change }
    : n.children?.length ? { ...n, children: updateNode(n.children, id, change) }
    : n
  );
}
```

In a React app, storing the tree flat (`{ byId, childIds }`) makes updates much simpler.

### Other common tasks

```
// Read a nested value by path
const get = (obj, path, fallback) =>
  path.split('.').reduce((o, k) => o?.[k], obj) ?? fallback;

// Flatten an object: { a: { b: 1 } } -> { 'a.b': 1 }
function flattenObj(obj, prefix = '') {
  return Object.entries(obj).reduce((out, [k, v]) => {
    const key = prefix ? prefix + '.' + k : k;
    return v && typeof v === 'object' && !Array.isArray(v)
      ? Object.assign(out, flattenObj(v, key))
      : Object.assign(out, { [key]: v });
  }, {});
}

// Find the matching node in an identical DOM tree
function findTwin(rootA, rootB, target) {
  const path = [];
  for (let n = target; n !== rootA; n = n.parentNode) path.push([...n.parentNode.childNodes].indexOf(n));
  return path.reduceRight((n, i) => n.childNodes[i], rootB);
}
```

### When the tree is very deep

Each recursive call uses stack space, so thousands of levels can throw "Maximum call stack size exceeded". Use your own array as a stack instead. If the data can contain cycles, keep a Set of visited nodes.
#pit
Forgetting the base case :: Without one the recursion never stops. Here the empty children list is the base case.
Mutating state in a tree update :: React doesn't see the change. Copy every node on the path to the one you change.
Building the tree in O(n²) :: `rows.filter(r => r.parentId === id)` inside recursion scans everything for each node. Use a Map.
Using childNodes and children as if they were the same :: `childNodes` includes text and comments. `children` has only elements.
#iq
Convert a flat list with parentId into a tree. :: Make a Map from id to a copy of each row with an empty children array. Go through the nodes once and push each into its parent's children, or into the roots when there's no parent. O(n) time and space, and the order of the rows doesn't matter.
DFS vs BFS? :: Depth-first follows a branch to the end and uses stack space equal to the depth. Breadth-first goes level by level and uses a queue as wide as the widest level. BFS finds the node closest to the root first.
How do you avoid a stack overflow on deep trees? :: Replace recursion with a loop and an explicit stack array. JavaScript engines mostly don't optimise tail calls, so rewriting as tail recursion doesn't help.
How would you render a deeply nested comment thread? :: A recursive component, with data stored flat by id for easy updates, a limit on visual indentation, lazy loading of deep replies, and nested lists so that screen readers announce the structure.
#take
- Handle one node, then delegate to the children.
- DFS for searching and totals, BFS for levels.
- Build a tree in O(n) with a Map.
- Copy the path when updating immutably, or store the data flat.
- Use an explicit stack for very deep data.
#check
Which structure does breadth-first search use? || A stack || *A queue || A Set || A heap :: Nodes are handled in the order they were found, level by level.
Best way to build a tree from 10,000 rows with parentId? || Filter the list for each node || Sort, then use nested loops || *Index rows by id in a Map, then link them || JSON.parse :: One pass to index and one to link gives O(n).
#cards
Flat list to tree in O(n) :: Map by id, then push each node into its parent
BFS uses a… :: Queue
Deep recursion fix :: A loop with your own stack
children vs childNodes :: Elements only, or all nodes including text
#play Flat list to tree
const rows = [
  { id: 4, parentId: 2, name: 'Button.tsx' },
  { id: 1, parentId: null, name: 'src' },
  { id: 2, parentId: 1, name: 'components' },
  { id: 3, parentId: 1, name: 'index.ts' },
];

function buildTree(rows) {
  const byId = new Map(rows.map(r => [r.id, { ...r, children: [] }]));
  const roots = [];
  for (const node of byId.values()) {
    const parent = byId.get(node.parentId);
    (parent ? parent.children : roots).push(node);
  }
  return roots;
}

const print = (nodes, depth = 0) => nodes.forEach(n => {
  console.log('. '.repeat(depth) + n.name);
  print(n.children, depth + 1);
});
print(buildTree(rows));
// Your turn: write count(nodes) that returns the total number of nodes.

@@ ir-otp | Machine coding: OTP input and star rating
#why
Small widgets are favourites in machine coding rounds because they look easy and hide many details: paste, backspace, keyboard support, accessibility. Finishing the details is what earns the score.
#model
Think of a widget as a **lift**. The happy path is pressing a floor number. People judge the lift by what happens when they press two buttons, hold the door, or use a wheelchair.
#body
### OTP input: ask before you code

How many digits? Digits only? Should it submit automatically? What happens on paste? Most of the marks are in these answers:

- Typing a digit moves focus forward.
- Backspace in an empty box goes back and clears.
- Arrow keys move between boxes.
- Pasting `482913` fills every box.
- `autocomplete="one-time-code"` lets phones suggest the code from an SMS.
- `inputmode="numeric"` opens the number keypad.
- Every box has a label, such as "Digit 1 of 6".

```
function OtpInput({ length = 6, onComplete }) {
  const [digits, setDigits] = useState(() => Array(length).fill(''));
  const refs = useRef([]);

  const fill = (start, text) => {
    const clean = text.replace(/\D/g, '').slice(0, length - start);
    if (!clean) return;
    const next = [...digits];
    [...clean].forEach((d, i) => { next[start + i] = d; });
    setDigits(next);
    refs.current[Math.min(start + clean.length, length - 1)]?.focus();
    if (next.every(Boolean)) onComplete?.(next.join(''));
  };

  const onKeyDown = (e, i) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const target = digits[i] ? i : Math.max(i - 1, 0);
      setDigits(digits.map((d, j) => (j === target ? '' : d)));
      refs.current[target]?.focus();
    }
    if (e.key === 'ArrowLeft') refs.current[i - 1]?.focus();
    if (e.key === 'ArrowRight') refs.current[i + 1]?.focus();
  };

  return (
    <fieldset>
      <legend>Enter the code we sent you</legend>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={el => { refs.current[i] = el; }}
          value={d}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${i + 1} of ${length}`}
          onChange={e => fill(i, e.target.value.replace(d, ''))}
          onPaste={e => { e.preventDefault(); fill(i, e.clipboardData.getData('text')); }}
          onKeyDown={e => onKeyDown(e, i)}
          onFocus={e => e.target.select()}
        />
      ))}
    </fieldset>
  );
}
```

There's no `maxLength={1}`, because it would cut a suggested code down to one digit. Here an index as the key is fine, since the boxes never change order.

A good point to raise yourself: **one real input** styled to look like six boxes is simpler and more accessible. Offering that trade-off shows experience.

### Star rating

The accessible version is a group of radio buttons that looks like stars. Arrow keys, form submission and screen reader support come free.

```
function StarRating({ name, value, onChange, max = 5 }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <fieldset onMouseLeave={() => setHover(0)}>
      <legend>Rating</legend>
      {Array.from({ length: max }, (_, i) => i + 1).map(n => (
        <label key={n} onMouseEnter={() => setHover(n)}>
          <input type="radio" className="sr-only" name={name} value={n}
                 checked={value === n} onChange={() => onChange(n)} />
          <span aria-hidden="true">{n <= shown ? '★' : '☆'}</span>
          <span className="sr-only">{n} {n === 1 ? 'star' : 'stars'}</span>
        </label>
      ))}
    </fieldset>
  );
}
```

`shown` is derived from two pieces of state and isn't stored itself. Expect follow-ups: half stars, read-only mode, clearing the rating.
#pit
Forgetting paste :: It's the first thing the interviewer tries.
Clickable spans as stars :: No keyboard support, no name, no form value. Radio buttons solve all three.
Storing derived values :: The complete code and the visible stars can be calculated while rendering.
type="number" for codes :: It drops leading zeros, shows arrows and accepts `e`. Use text with `inputMode="numeric"`.
#iq
How would you make an OTP input accessible? :: Group the boxes in a fieldset with a legend, label each one, support paste and autofill with `one-time-code`, and announce errors. Better still, use one real input that's only styled as separate boxes.
Why build a star rating from radio buttons? :: It's a choice of one from a set, which is what radio buttons are. You get arrow keys, focus, form submission and correct announcements without extra JavaScript.
How do you manage focus across several inputs in React? :: Keep an array of refs, move focus in event handlers with `refs.current[i]?.focus()`, and select the content on focus so that typing replaces it.
What would you add with more time? :: Tests for paste and backspace, an error and resend state, a countdown, support for controlled usage, and a check with a real phone's SMS autofill.
#take
- Ask about paste, autofill and submit before coding.
- Native inputs give you accessibility for free.
- Derive what you can instead of storing it.
- Keep focus movement inside event handlers.
- Mention the simpler design, even if you build the other one.
#check
Which attribute lets a phone suggest the SMS code? || type="tel" || *autocomplete="one-time-code" || inputmode="numeric" || name="otp" :: inputmode only chooses the keyboard.
The best base for an accessible star rating is… || divs with onClick || A range slider without a label || *A radio group || Five images :: It's a single choice from a set.
#cards
SMS code autofill :: `autocomplete="one-time-code"`
Number keypad without number input problems :: `inputmode="numeric"` on a text input
Star rating semantics :: A radio group inside a fieldset
First edge case interviewers try on OTP :: Pasting the whole code
#playhtml
<fieldset id="otp"><legend>Enter the 4-digit code</legend></fieldset>
<p id="msg" role="status"></p>
#playcss
#otp{border:0;padding:0} #otp input{width:44px;height:52px;margin:8px 8px 0 0;text-align:center;font-size:22px;border:1px solid #bbb;border-radius:8px}
#otp input:focus{outline:2px solid #4f46e5;border-color:#4f46e5}
#play OTP input in plain JavaScript
const N = 4, box = document.getElementById('otp');
const inputs = Array.from({ length: N }, (_, i) => {
  const el = document.createElement('input');
  el.inputMode = 'numeric';
  el.autocomplete = i ? 'off' : 'one-time-code';
  el.setAttribute('aria-label', `Digit ${i + 1} of ${N}`);
  box.append(el);
  return el;
});

function fill(start, text) {
  const clean = text.replace(/\D/g, '').slice(0, N - start);
  inputs[start].value = '';
  [...clean].forEach((d, i) => { inputs[start + i].value = d; });
  if (clean) inputs[Math.min(start + clean.length, N - 1)].focus();
  const code = inputs.map(i => i.value).join('');
  document.getElementById('msg').textContent = code.length === N ? 'Code entered: ' + code : '';
}

inputs.forEach((el, i) => {
  el.addEventListener('input', () => fill(i, el.value));
  el.addEventListener('focus', () => el.select());
  el.addEventListener('keydown', e => {
    if (e.key === 'Backspace' && !el.value && i) { inputs[i - 1].value = ''; inputs[i - 1].focus(); }
    if (e.key === 'ArrowLeft' && i) inputs[i - 1].focus();
    if (e.key === 'ArrowRight' && i < N - 1) inputs[i + 1].focus();
  });
});
// Try it: click the first box and paste 4829

@@ ir-explorer | Machine coding: file explorer and nested comments
#why
A recursive UI is the most common medium-level machine coding task. It checks data modelling, recursion, immutable updates and keyboard support in a single question.
#model
A folder is a **box that can hold more boxes of the same kind**. So the component that draws a folder draws its contents by using itself. Write the code for one box and the whole attic is done.
#body
### Choose the data shape first

| | Nested | Flat by id |
|---|---|---|
| Shape | `{ id, name, children: [...] }` | `{ [id]: { id, name, childIds } }` |
| Rendering | Direct recursion | Recursion with a lookup |
| Adding, renaming, deleting | Copy the whole path | Change one or two entries |
| Moving | Awkward | Change two `childIds` arrays |

Nested is fine for read-only. If the task includes editing, say why you're choosing the flat shape.

```
const initial = {
  root: { id: 'root', name: 'src', type: 'folder', childIds: ['a', 'b'] },
  a:    { id: 'a', name: 'components', type: 'folder', childIds: [] },
  b:    { id: 'b', name: 'index.ts', type: 'file' },
};

function reducer(nodes, action) {
  switch (action.type) {
    case 'add': {
      const { parentId, node } = action;
      const parent = nodes[parentId];
      return {
        ...nodes,
        [node.id]: node,
        [parentId]: { ...parent, childIds: [...parent.childIds, node.id] },
      };
    }
    case 'rename':
      return { ...nodes, [action.id]: { ...nodes[action.id], name: action.name } };
    case 'remove': {
      const next = { ...nodes };
      const drop = id => { next[id].childIds?.forEach(drop); delete next[id]; };
      const parent = nodes[action.parentId];
      drop(action.id);
      next[action.parentId] = { ...parent, childIds: parent.childIds.filter(c => c !== action.id) };
      return next;
    }
    default: return nodes;
  }
}
```

### The recursive component

```
function Node({ id, nodes, dispatch }) {
  const [open, setOpen] = useState(false);
  const node = nodes[id];
  if (node.type === 'file') return <li>{node.name}</li>;

  return (
    <li>
      <button aria-expanded={open} onClick={() => setOpen(o => !o)}>{node.name}</button>
      {open && (
        <ul>
          {node.childIds.map(c => <Node key={c} id={c} nodes={nodes} dispatch={dispatch} />)}
        </ul>
      )}
    </li>
  );
}
```

Nested lists with real buttons are already accessible. The full `role="tree"` pattern needs arrow keys, Home and End, and a moving tabindex, so offer it as an improvement instead of adding the roles without the keyboard behaviour.

### Where should "open" live?

Local state is simplest. Lift it into a Set of open ids if you need "collapse all", to restore it after a reload, or to open the path to a search result.

### Nested comments

It's the same structure with different actions. Add: a reply box under one comment at a time (store `replyingToId` at the top), a limit on indentation (about four levels on mobile), "load more replies", and showing "deleted comment" when a removed comment still has replies.

### A plan for 60 minutes

1. 5 minutes: requirements and data shape.
2. 15 minutes: render the tree from fixed data.
3. 20 minutes: add, rename and delete.
4. 10 minutes: empty names, duplicate names, folders first, Enter and Escape in the input.
5. 10 minutes: tidy up and explain trade-offs.
#pit
ARIA tree roles without keyboard support :: It's worse than plain lists, because screen reader users are promised behaviour that doesn't exist.
Index as key :: After a delete, open state and inputs jump to the wrong row. Use ids.
Deleting a folder but not its contents :: In the flat shape, the descendants stay as orphans. Remove them too.
Passing five callbacks through every level :: Pass `dispatch`, or put it in context.
#iq
How would you model the state of a file explorer? :: Flat, as a map from id to node with child ids, plus a Set of expanded ids. Adding, renaming and moving touch one or two entries, and lookups are O(1). For a read-only tree, nested data is simpler.
How do you handle 10,000 files? :: Children render only when the folder is open, which solves most of it. Beyond that, flatten the visible rows into one list and virtualise it, and load folder contents on demand.
How would you add search? :: Match by name, collect every ancestor of each match, and show those with the path expanded. Keep the user's own open state separately, so it comes back when the search is cleared.
How would you add undo? :: Keep past and future arrays of states. Immutable updates share most of their structure, so this is cheap. For larger apps, store the reverse of each action instead.
#take
- Decide the data shape before writing a component.
- Flat by id makes editing simple.
- A recursive component handles one node and its children.
- Nested lists and buttons beat half-finished ARIA trees.
- Delete descendants as well.
#check
Best shape for an editable tree? || Nested arrays || *A map of nodes by id with child ids || One long string || A class hierarchy :: Edits touch one or two entries instead of copying a path.
What must you add if you use role="tree"? || Nothing || Only colours || *Arrow-key navigation and focus management || A table :: The role promises that behaviour to assistive technology.
#cards
Editable tree state :: Nodes by id plus `childIds`
Collapse all needs… :: Open state lifted into a Set of ids
Undo with immutable state :: Past and future arrays
Very large trees :: Flatten visible rows and virtualise
#playhtml
<ul id="tree"></ul>
<button id="add">Add a file to components</button>
#playcss
ul{list-style:none;padding-left:18px} li button{border:0;background:none;padding:4px;cursor:pointer;font-weight:600}
#play Recursive explorer in plain JavaScript
let nodes = {
  root: { id: 'root', name: 'src', type: 'folder', childIds: ['a', 'b'] },
  a: { id: 'a', name: 'components', type: 'folder', childIds: ['c'] },
  b: { id: 'b', name: 'index.ts', type: 'file' },
  c: { id: 'c', name: 'Button.tsx', type: 'file' },
};
const open = new Set(['root']);

function view(id) {
  const n = nodes[id], li = document.createElement('li');
  if (n.type === 'file') { li.textContent = n.name; return li; }
  const b = document.createElement('button');
  b.textContent = (open.has(id) ? '▾ ' : '▸ ') + n.name;
  b.setAttribute('aria-expanded', open.has(id));
  b.onclick = () => { open.has(id) ? open.delete(id) : open.add(id); render(); };
  li.append(b);
  if (open.has(id)) {
    const ul = document.createElement('ul');
    ul.append(...n.childIds.map(view));     // the component uses itself
    li.append(ul);
  }
  return li;
}
const render = () => document.getElementById('tree').replaceChildren(view('root'));

let count = 1;
document.getElementById('add').onclick = () => {
  const id = 'new' + count;
  nodes = { ...nodes,
    [id]: { id, name: `File${count++}.tsx`, type: 'file' },
    a: { ...nodes.a, childIds: [...nodes.a.childIds, id] } };
  open.add('a');
  render();
};
render();

@@ ir-vanilla | Machine coding without a framework
#why
Some companies ask for a widget in plain JavaScript to check that you understand the DOM and not just React. You need a small, reliable structure for state, rendering and events, so you don't end up with scattered DOM changes.
#model
Without a framework, you're **both the chef and the waiter**. Keep the jobs separate: the kitchen (state) decides what the meal is, and the waiter (render) only carries it out. Trouble starts when the waiter cooks at the table.
#body
### A structure that always works

```
function createStore(initial) {
  let state = initial;
  const subs = new Set();
  return {
    get: () => state,
    set(change) { state = { ...state, ...change }; subs.forEach(fn => fn(state)); },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
  };
}
```

1. State lives in one place.
2. `render(state)` turns it into DOM.
3. Events change state and never touch the DOM directly.

### Event delegation

One listener on the container handles items that don't exist yet.

```
list.addEventListener('click', e => {
  const btn = e.target.closest('[data-action]');
  if (!btn || !list.contains(btn)) return;
  const id = btn.closest('li').dataset.id;
  if (btn.dataset.action === 'delete') store.set({ todos: store.get().todos.filter(t => t.id !== id) });
});
```

### Never put user text into innerHTML

```
li.innerHTML = '<b>' + todo.text + '</b>';   // XSS if the text contains HTML
li.textContent = todo.text;                  // safe
```

### Example: toast notifications

```
function createToaster({ max = 3, duration = 4000 } = {}) {
  const region = document.createElement('div');
  region.setAttribute('role', 'status');
  region.setAttribute('aria-live', 'polite');
  document.body.append(region);

  return function toast(message) {
    const el = document.createElement('div');
    const close = document.createElement('button');
    el.textContent = message;
    close.textContent = 'Dismiss';
    el.append(close);
    region.append(el);
    while (region.children.length > max) region.firstElementChild.remove();

    let timer;
    const start = () => { timer = setTimeout(() => el.remove(), duration); };
    const stop = () => clearTimeout(timer);
    el.addEventListener('mouseenter', stop);
    el.addEventListener('mouseleave', start);
    el.addEventListener('focusin', stop);
    el.addEventListener('focusout', start);
    close.addEventListener('click', () => { stop(); el.remove(); });
    start();
  };
}
```

Details worth mentioning: the live region exists **before** the message is added, or screen readers may miss it. The timer pauses on hover and focus. The number of toasts is limited.

### What re-rendering costs

Replacing all the children loses focus, scroll position and half-typed text. For lists with inputs, update only what changed, or find elements by a `data-id` key. Explaining that this is exactly what React's reconciliation solves is a strong finish.

### Common tasks

Tabs, accordion (`details` gives you most of it), modal (use `dialog`), carousel, autocomplete, infinite scroll with `IntersectionObserver`, drag-to-reorder, countdown timer, tic-tac-toe.
#pit
State stored in the DOM :: Reading "is it open?" from a class name gets out of step quickly. Keep state in JavaScript.
A listener on every item :: New items miss out, and removed ones may leak. Delegate.
Rebuilding what the platform has :: `dialog` traps focus and closes on Escape. `details` already toggles.
Forgetting to clean up :: Timers, observers and document listeners should be removed when the widget is destroyed.
#iq
How do you structure a widget without a framework? :: One state object, a render function that derives the DOM from it, and event handlers that only change state. Expose a small API (create, update, destroy) and clean up listeners and timers in destroy.
What is event delegation and why use it? :: Putting one listener on an ancestor and using `event.target.closest()` to see what was clicked. It works for elements added later, uses less memory and makes cleanup simple.
How do you avoid losing focus when you re-render? :: Update only the nodes that changed, matched by a key, or remember the active element and selection and restore them. Frameworks do it through reconciliation.
How would you announce a toast to screen readers? :: Use a live region that's already on the page: `role="status"` for normal messages and `role="alert"` for urgent ones. Don't move focus to it, and give people enough time to read.
#take
- State in one place, and render derives the DOM.
- Delegate events from the container.
- Use `textContent` for user text.
- Use `dialog` and `details` before building your own.
- Provide cleanup for timers and listeners.
#check
Why use closest('[data-action]') in a delegated handler? || It's faster than id || *The click may land on an icon inside the button || It stops bubbling || It works without a parent :: event.target is the deepest element clicked.
A live region should be added to the page… || Together with the message || After the message || *Before any message is inserted || Only on error :: Screen readers announce changes in regions they already know.
#cards
Find the clicked button in a delegated listener :: `e.target.closest('[data-action]')`
Insert user text safely :: `textContent`
Built-in modal with focus handling :: `dialog.showModal()`
Cost of replacing all children :: Lost focus, scroll and typed text
#playhtml
<button id="go">Show a toast</button>
#playcss
.region{position:fixed;right:12px;bottom:12px;display:grid;gap:8px}.toast{background:#0f172a;color:#fff;padding:10px 14px;border-radius:8px}.toast button{margin-left:12px}
#play Toasts in plain JavaScript
function createToaster({ max = 3, duration = 3000 } = {}) {
  const region = document.createElement('div');
  region.className = 'region';
  region.setAttribute('role', 'status');
  document.body.append(region);

  return message => {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    const close = document.createElement('button');
    close.textContent = 'Dismiss';
    el.append(close);
    region.append(el);
    while (region.children.length > max) region.firstElementChild.remove();

    let timer;
    const start = () => { timer = setTimeout(() => el.remove(), duration); };
    const stop = () => clearTimeout(timer);
    el.onmouseenter = stop;
    el.onmouseleave = start;
    close.onclick = () => { stop(); el.remove(); };
    start();
  };
}
const toast = createToaster();
let n = 1;
document.getElementById('go').onclick = () => toast('Saved change ' + n++);
// Try it: click five times, then hover over a toast.

@@ ir-behaviour | Behavioural interviews with STAR
#why
Strong engineers fail these rounds because they improvise. Most companies ask the same dozen questions, and they count as much as a coding round, especially at senior level.
#model
A good answer is a **short film trailer**: where we are, what the problem is, what the hero did, and how it ended. A poor one is the director's commentary: everything, in order, with no point.
#body
### STAR

| Part | Share | What to say |
|---|---|---|
| **S**ituation | 10% | One or two sentences of context |
| **T**ask | 10% | What you were responsible for |
| **A**ction | 60% | What **you** did, and why |
| **R**esult | 20% | What changed, with a number, and what you learned |

Aim for about two minutes, then stop. The interviewer will ask for more.

### Weak and strong

> "We had performance issues, so we improved the bundle and it got a lot better."

> "Our product page took 5 seconds to show its main image on mid-range phones, and mobile bookings were falling. I owned the web app, so I profiled it and found that a chat widget and a full-size image were the main causes. I argued for loading the chat after the first interaction, which support was worried about, so we ran a two-week test. LCP dropped to 2.3 seconds, and support contacts didn't fall. I now set a performance budget at the start of every project."

The second has a decision, a disagreement, evidence and a lesson.

### Build a story bank

Prepare six to eight true stories. Most questions fit one of them:

| Story | Answers |
|---|---|
| A hard technical problem | "Most challenging project", "dug into details" |
| A disagreement | "Conflict", "convinced someone" |
| A failure | "Mistake", "what would you do differently" |
| A tight deadline | "Pressure", "trade-offs" |
| Helping someone grow | "Mentoring", "leadership" |
| Something you started | "Initiative", "ownership" |
| Critical feedback | "Feedback", "self-awareness" |

Write each as five bullet points, not a script. Say them aloud and time yourself.

### The questions people find hardest

- **"Tell me about a failure."** Choose a real one that was your responsibility, say what you changed afterwards, and don't disguise a strength ("I work too hard").
- **"Tell me about a conflict."** Describe the other person's view fairly. Focus on what you agreed and how.
- **"Why are you leaving?"** Talk about what you're moving towards. Don't criticise your current employer.
- **"Tell me about yourself."** Ninety seconds: what you do now, two relevant highlights, and why this role.

### Getting real numbers

Look through old pull requests, dashboards, release notes and performance reviews. If you don't have a figure, describe the effect honestly: "the team stopped getting that alert". Don't invent one, because follow-up questions will expose it.
#pit
Saying "we" all the time :: The interviewer is hiring you. Give the team credit, then say exactly what you did.
Five minutes of background :: Give just enough context to understand the problem.
No result :: End with what changed, even if the project was cancelled.
Memorised speeches :: They sound flat and break at the first follow-up question. Remember points, not sentences.
#iq
Tell me about a time you disagreed with a colleague. :: Structure: the decision and why it mattered, their view stated fairly, what you did to settle it (data, a prototype, a small test), the outcome, and how you worked together afterwards. It's fine if you turned out to be wrong, as long as you say what you learned.
Tell me about a mistake you made. :: Name a real mistake with consequences, say how you found it and told people, how you fixed it, and which change stops it happening again. Owning it calmly is what's being assessed.
Tell me about a time you worked to a tight deadline. :: Show how you decided what to cut, who you agreed it with, how you protected quality where it mattered, and what happened to the work you postponed.
Why do you want to work here? :: Link something specific about their product, technology or problem to something you've done and want to do more of. General praise suggests you haven't looked.
#take
- STAR, with most of the time on your actions.
- Prepare six to eight true stories.
- Say "I" for your own part.
- End with a result and a lesson.
- Two minutes, then stop.
#check
Which part of a STAR answer should be longest? || Situation || Task || *Action || Result :: What you did, and why, is what they're assessing.
The best choice for a "failure" question is… || "I'm a perfectionist" || A colleague's mistake || *A real mistake of yours and what you changed || "I can't think of one" :: They want ownership and learning.
#cards
STAR :: Situation, Task, Action, Result
Length of an answer :: About two minutes
Story bank :: Six to eight true stories in bullet points
If you have no number :: Describe the effect honestly. Don't invent one.

@@ ir-lead | Senior and lead rounds: project deep dives and leadership
#why
For senior and lead roles, the deciding conversation is often "walk me through a project you led". They're checking the size of your decisions, whether you know the trade-offs, and how other people worked better because of you.
#model
Give the interviewer a **map before the street view**. Start with the whole project in a minute, then let them choose where to zoom in. If you begin at street level, they'll never know which city they're in.
#body
### Project deep dive

Prepare one or two projects in this order:

1. **One-line summary:** what it is, who uses it, how big it is.
2. **The problem:** why it was worth doing, for users or the business.
3. **Your role:** team size and what you personally decided.
4. **Architecture:** a diagram you can draw in two minutes.
5. **Two or three hard decisions:** the options, your choice, and what it cost.
6. **Results:** numbers, adoption, incidents.
7. **What you'd do differently.**

Expect to be asked "why?" several times in a row. "Because the team already knew Redux and the deadline was six weeks" is a good answer. "It's the industry standard" isn't.

### Describing a decision

| Instead of | Say |
|---|---|
| "We used micro-frontends" | "Four teams were blocked on one release, so we split by route. We accepted some duplicated code and a full page load between areas." |
| "I chose TanStack Query" | "Most of our state was server data, and we had three hand-written caches with stale-data bugs." |

### Leadership questions

- **How do you handle technical debt?** Make the cost visible (time lost, incidents), fix it next to feature work, and reserve time for the few large items.
- **How do you help a struggling teammate?** Talk privately and early, find the cause, agree small goals, pair with them, and check in. Involve the manager if it continues.
- **How do you set standards?** Automate what you can, write short decision records, and get agreement from the people who'll live with the rule.
- **How do you estimate?** Break it down, name the unknowns, give a range, and update it when you learn more.
- **How do you push back on a product request?** Ask what problem it solves, then offer options with their cost, such as "the full version takes six weeks, this one covers most users in two".

### Architecture decision records

A one-page note with the context, the options, the decision and its consequences. They stop the same debate from coming back every six months, and they make excellent interview material.

### Questions to ask them

1. What would success in this role look like after six months?
2. How do frontend decisions get made here, and who makes them?
3. What does the path from merge to production look like?
4. What's the hardest technical problem the team has now?
5. How do product, design and engineering work together?

Their answers also tell you whether you want the job.

### Talking about pay

Ask for the range early. Research comparable roles, talk about the whole package, and take time to think before accepting. It's normal to ask for the offer in writing and a few days to consider it.
#pit
A list of technologies instead of decisions :: Anyone can list a stack. Explain why, and what you gave up.
Claiming the whole team's work :: A few detailed questions will reveal it. Be exact about your part.
No regrets :: "I wouldn't change anything" suggests you haven't looked back.
Sharing confidential details :: Describe the scale and the problem without private names, numbers or code.
#iq
Walk me through a project you're proud of. :: Start with a one-minute overview: the problem, users, scale and your role. Draw the architecture, then go deeper into two decisions with the alternatives and costs. Finish with measured results and one thing you'd change.
How do you decide between rewriting and refactoring? :: Prefer gradual replacement behind stable boundaries, because value keeps shipping and risk stays small. Choose a rewrite only if the system blocks essential changes and you can deliver it in slices. Agree in advance how you'll measure success.
How do you get a team to adopt a new practice? :: Start from a problem they already feel, try it with one or two volunteers, show the result, automate it, and write it down. Be willing to drop it if it doesn't help.
How do you balance coding with leading? :: Protect a few blocks for focused work, take tasks that aren't on the critical path, and put reviews, unblocking people and design decisions first, since they affect more than your own output.
#take
- Overview first, then let them choose where to go deeper.
- Explain decisions with their alternatives and costs.
- Be exact about your own part.
- Have something you'd do differently.
- Bring real questions of your own.
#check
The best way to open a project deep dive is… || The folder structure || *A one-minute summary of the problem, scale and your role || The hardest bug || The tech stack :: Context lets the interviewer choose where to go deeper.
An architecture decision record contains… || Only the final choice || Meeting minutes || *Context, options, decision and consequences || Test results :: The reasons are what people need later.
#cards
Structure of a decision story :: Options, choice, reason, cost
ADR :: A short record of context, options, decision and consequences
Pushing back on scope :: Offer options with their cost
A question worth asking them :: What does success look like after six months?
