@@ al-approach | How to solve a DSA problem in an interview
#why
Two people can write the same code and get different results. The interviewer is grading how you get there: the questions you ask, the plan you explain and how you check your work. A fixed set of steps also gives you something to do when your mind goes blank.
#model
Treat it like **giving directions to a driver**. First agree where you're going, then describe the slow road you know, then look for a shortcut, and only then start driving. Someone who drives off at once usually has to turn around.
#body
### The steps, for a 45-minute round

| Step | Time | What you do |
|---|---|---|
| Understand | 3 to 5 min | Repeat the problem, ask questions, agree on an example |
| Brute force | 3 min | Say the simple solution and its complexity |
| Improve | 5 to 10 min | Find the repeated work and the pattern that removes it |
| Code | 15 min | Write it cleanly, and talk while you do |
| Check | 5 min | Trace one example and two edge cases, then state the complexity |

### Questions worth asking

- How large can the input be? This tells you the complexity you need.
- Can it be empty? Can it hold duplicates, negative numbers or zeros?
- Is it sorted?
- May I change the input, or do I need a copy?
- What should I return when there's no answer?

### Let the input size guide you

These are rough limits for about one second of work:

| Largest n | Complexity that usually passes |
|---|---|
| 20 | O(2ⁿ) |
| 500 | O(n³) |
| 5,000 | O(n²) |
| 1,000,000 | O(n log n) or O(n) |
| Far larger | O(log n) or O(1) |

If the interviewer says "up to a million items", two nested loops are already ruled out.

### Example: does an array contain a duplicate?

**Brute force.** Compare every pair. That's O(n²) time and O(1) space. For each item we search the rest of the array again, and that search is the repeated work.

**Improve.** Remember what we've seen in a Set. Each check becomes O(1) on average.

```
function hasDuplicate(nums) {
  const seen = new Set();
  for (const x of nums) {
    if (seen.has(x)) return true;
    seen.add(x);
  }
  return false;
}                                   // O(n) time, O(n) space
```

**Alternative.** If memory matters, sort first and compare neighbours. That's O(n log n) time.

**Check.** `[]` gives false, `[1]` gives false, `[1, 1]` gives true.

### When you're stuck

Work through a small example by hand and watch what you do. Then ask yourself: would sorting help? Would a hash map help? Can I solve it for a smaller input first? Say these thoughts aloud, because interviewers can only give a hint when they know where you are.
#pit
Coding straight away :: You may solve a different problem. Two minutes of questions save fifteen minutes of rewriting.
Staying silent :: The interviewer can't give marks for thoughts you don't say.
Saying "it works" without a test :: Trace one real example line by line. Most off-by-one mistakes show up here.
Waiting for the perfect solution :: A working O(n²) solution is worth more than an unfinished O(n) one. Offer it, then improve it.
#iq
What do you do in the first five minutes of a coding round? :: I repeat the problem in my own words, ask about size, empty input, duplicates and ordering, and agree on one example with its expected output. Then I state the brute-force solution and its complexity before I write any code.
Why start with the brute force if you know it's slow? :: It proves that I understand the problem, gives a working fallback, and shows which work is repeated. That repeated work usually points to the better solution.
How does the input size help you choose an algorithm? :: It sets the complexity I can afford. Around a million items needs O(n) or O(n log n). A few thousand allows O(n²). With 20 items or fewer, trying every combination may be fine.
You're stuck after ten minutes. What do you say? :: I say what I've tried and why it fails, then go back to a small example by hand. I ask whether sorting or a hash map would remove the repeated work. If I'm still stuck, I offer to code the brute force first.
How do you test your code without running it? :: I trace a normal example and write down the variables at each step. Then I try the edges: empty input, one item, all items equal, and the answer at the very start or end.
#take
- Ask about size, order, duplicates and empty input first.
- Say the brute force and its complexity before you improve it.
- The input size tells you which complexity you need.
- Talk while you code, then trace an example.
#check
The input can hold 1,000,000 items. Which solution is too slow? || O(n) || O(n log n) || *O(n²) || O(log n) :: A million squared is a trillion steps.
What should come right after you understand the problem? || Writing the final code || *Stating the brute force and its complexity || Asking for a hint || Optimising memory :: It gives you a baseline and shows the repeated work.
#cards
First thing to do in a coding round :: Repeat the problem and ask about the input
Complexity needed for n = 1,000,000 :: O(n) or O(n log n)
Four edge cases to try :: Empty, one item, all equal, answer at the edge
What to look for in a brute force :: The work that's repeated
#play Compare the two solutions
function slow(nums) {
  let steps = 0;
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j < nums.length; j++) { steps++; if (nums[i] === nums[j]) return { found: true, steps }; }
  return { found: false, steps };
}
function fast(nums) {
  let steps = 0; const seen = new Set();
  for (const x of nums) { steps++; if (seen.has(x)) return { found: true, steps }; seen.add(x); }
  return { found: false, steps };
}
for (const n of [10, 100, 1000]) {
  const a = Array.from({ length: n }, (_, i) => i);   // no duplicates: the worst case
  console.log(n, 'items   slow:', slow(a).steps, 'steps   fast:', fast(a).steps, 'steps');
}

@@ al-complexity | Finding the complexity of real code
#why
"What's the time complexity?" comes after almost every solution you write. Reading it off a table isn't enough. You need to look at your own loops and calls, and explain where the number comes from.
#model
Count **how many times the busiest line runs**. Picture a lap counter next to that line. Everything else is small change.
#body
### Three rules

1. Work that happens one after another is **added**: O(n) + O(n) is O(n).
2. Work inside other work is **multiplied**: a loop of m inside a loop of n is O(n·m).
3. Keep the largest part, and drop constants.

### Loops

```
for (let i = 0; i < n; i++) { }             // n times: O(n)
for (let i = 0; i < n; i += 2) { }          // n / 2 times: still O(n)
for (let i = 1; i < n; i *= 2) { }          // doubles: O(log n)

for (let i = 0; i < n; i++)
  for (let j = i + 1; j < n; j++) { }       // n(n-1)/2 times: O(n²)

for (let i = 0; i < n; i++)
  for (let j = 1; j < n; j *= 2) { }        // n times log n: O(n log n)
```

### A loop inside a loop isn't always O(n²)

```
let left = 0;
for (let right = 0; right < n; right++) {
  while (tooBig()) left++;                  // left only ever moves forward
}
```

`left` moves at most n times over the **whole** run, not n times for each `right`. The total is at most 2n steps, so it's O(n). Every sliding window relies on this.

### Amortized cost

An array that runs out of room is copied to a larger one. That single `push` costs O(n), but it happens rarely, because the room usually grows by a constant factor. Spread over all the pushes, each one is O(1). This average over a series of operations is called **amortized**.

### Recursion

Multiply the number of calls by the work in each call.

| Shape | Calls | Example | Total |
|---|---|---|---|
| One call on n - 1 | n | Factorial | O(n) |
| One call on n / 2 | log n | Binary search | O(log n) |
| Two calls on n / 2, plus O(n) work | log n levels of n work | Merge sort | O(n log n) |
| Two calls on n - 1 | about 2ⁿ | All subsets | O(2ⁿ) |

### Space

Count the extra memory that grows with the input: new arrays, maps, and the **call stack**. A recursion that goes n levels deep uses O(n) space, even if it creates no arrays. Interviewers normally leave out the space for the answer itself, but say which one you mean.

### Best, average and worst case

A hash map lookup is O(1) on average and O(n) in the worst case, when many keys collide. Quick sort is O(n log n) on average and O(n²) at worst. If you give one number, name the case.
#pit
Counting nested loops only :: `for` with `includes` inside is also two loops. Look inside the methods you call.
Calling every nested loop O(n²) :: If the inner pointer never goes back, the total is O(n).
Using one n for two inputs :: Two arrays of different sizes give O(n + m) or O(n·m).
Forgetting the call stack :: Recursion of depth n needs O(n) space.
#iq
Why is a sliding window O(n), although it has a loop inside a loop? :: Both pointers only move forward. The right one moves n times and the left one at most n times over the whole run, so there are at most 2n moves in total.
What does amortized O(1) mean? :: The average cost over a series of operations is constant, even if a single one is expensive. Pushing to a dynamic array is the usual example: a rare copy costs O(n), but it's paid for by the many cheap pushes before it.
What's the complexity of a loop where i doubles each time? :: O(log n), because i reaches n after about log₂ n doublings. The same idea makes binary search O(log n), since each step halves what's left.
How do you find the complexity of a recursive function? :: I multiply the number of calls by the work per call, usually by drawing the call tree. Merge sort has log n levels with n work on each, so it's O(n log n). Its space is the depth of the stack plus any arrays it creates.
Is O(2n) different from O(n)? :: No. Big-O drops constant factors, because it describes growth. In practice the factor still affects the real running time, so it can matter when two solutions have the same complexity.
#take
- Add steps that follow each other, multiply steps that are nested.
- Doubling or halving gives O(log n).
- Two pointers that only move forward are O(n) together.
- Count the call stack as space.
- Name the case: average or worst.
#check
for (let i = 1; i < n; i *= 3) runs… || n / 3 times || *About log n times || n times || 3n times :: Multiplying by a constant reaches n in a logarithmic number of steps.
A function loops over array a, then over array b. The time is… || O(a·b) || *O(a + b) || O(a²) || O(log a) :: The loops follow each other, so they add.
Extra space of a recursion that's n levels deep? || O(1) || O(log n) || *O(n) || O(n²) :: Each waiting call keeps a frame on the stack.
#cards
Steps one after another :: Add them
Steps inside each other :: Multiply them
Loop variable doubles :: O(log n)
Amortized cost :: The average over a series of operations
Merge sort's levels and work :: log n levels, n work on each
#play Count the steps yourself
const count = {
  'one loop': n => { let c = 0; for (let i = 0; i < n; i++) c++; return c; },
  'doubling': n => { let c = 0; for (let i = 1; i < n; i *= 2) c++; return c; },
  'all pairs': n => { let c = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) c++; return c; },
  'loop with doubling inside': n => { let c = 0; for (let i = 0; i < n; i++) for (let j = 1; j < n; j *= 2) c++; return c; },
};
for (const name in count)
  console.log(name.padEnd(26), [16, 32, 64, 128].map(n => count[name](n)).join('   '));
// Each column doubles n. What happens to each row?

@@ al-recursion | Recursion: base case, call stack and memoization | viz=recursion
#why
Trees, graphs, backtracking, merge sort and dynamic programming are all easier to write with recursion. If you can explain the base case and what happens on the call stack, a large part of the harder questions opens up.
#model
Recursion is a **stack of sticky notes**. Each call writes "waiting for a smaller answer" on a note and puts it on top. The base case is the first note you can answer without asking anyone. Then you take the notes off one by one, filling in the answers.
#body
Every recursive function needs three things:

1. A **base case** that returns without calling itself.
2. A **smaller problem** on each call, so that it reaches the base case.
3. A way to **combine** the smaller answer into yours.

```
function sum(nums, i = 0) {
  if (i === nums.length) return 0;          // base case
  return nums[i] + sum(nums, i + 1);        // smaller problem, then combine
}
```

### Trust the smaller call

Don't follow every call in your head. Assume that `sum(nums, i + 1)` is right, and check only that your own line is right. This is how people write recursive code quickly.

### Repeated work, and memoization

You climb stairs 1 or 2 steps at a time. How many ways are there to reach step n? The last move came from step n - 1 or step n - 2:

```
function ways(n) {
  if (n <= 1) return 1;
  return ways(n - 1) + ways(n - 2);         // exponential: the same n again and again
}
```

Remember each answer, and every n is solved only once:

```
function ways(n, memo = new Map()) {
  if (n <= 1) return 1;
  if (memo.has(n)) return memo.get(n);
  const r = ways(n - 1, memo) + ways(n - 2, memo);
  memo.set(n, r);
  return r;
}                                           // O(n) time, O(n) space
```

In Python the same thing is one line above the function:

```
from functools import lru_cache

@lru_cache(maxsize=None)
def ways(n):
    return 1 if n <= 1 else ways(n - 1) + ways(n - 2)
```

This is **top-down dynamic programming**. The bottom-up version is a loop that keeps the last two values, with O(1) space.

### Stack overflow

Every waiting call uses stack space. JavaScript engines usually stop after roughly ten thousand calls, and the exact number depends on the engine and the function. Python stops at 1,000 by default. If the input can be deep, use a loop, or keep your own stack in an array. Don't rely on tail calls: neither Python nor most JavaScript engines optimise them.
#pit
Missing or unreachable base case :: `if (n === 0)` never stops when n starts negative or skips over 0. Check it with the smallest inputs.
Forgetting to return the recursive call :: The answer is worked out and then lost. The function returns `undefined` or `None`.
Sharing one mutable list :: In backtracking, copy the current path before you save it, or every saved result ends up the same.
Using a list as a default argument in Python :: It's created once and shared between calls. Use `None` and create it inside.
#iq
What are the parts of a recursive function? :: A base case that returns directly, a call on a smaller problem that moves towards the base case, and a step that combines the smaller result with the current one.
What happens on the call stack during recursion? :: Each call adds a frame with its own variables and waits for the call it made. When the base case returns, the frames are removed in reverse order. So a depth of n uses O(n) stack space.
What's memoization, and when does it help? :: It stores the result for each input, so repeated calls return at once. It helps when the same subproblems come up again, as in Fibonacci or climbing stairs, where it turns exponential time into O(n). It doesn't help if every call has a new input.
How do you turn recursion into a loop? :: Simple cases become a loop with a variable for the running result. For branching ones, such as a tree walk, I keep my own stack in an array: push the work that's left, and pop until it's empty.
What's the difference between memoization and bottom-up dynamic programming? :: Memoization starts from the full problem and caches what it needs on the way down. Bottom-up fills in answers from the smallest case in a loop. Bottom-up has no stack risk and can often keep only the last few values.
#take
- Base case, smaller problem, combine.
- Trust the smaller call, and check only your own line.
- Depth of recursion is stack space.
- Repeated subproblems call for memoization.
- Deep input needs a loop or your own stack.
#check
What happens without a base case? || It returns 0 || *The call stack overflows || It runs once || It returns null :: The function keeps calling itself until the stack is full.
Memoization helps most when… || Every input is different || *The same subproblems repeat || The input is sorted || There's no recursion :: Stored answers are only useful if they're asked for again.
Naive climbing stairs is slow because… || It uses too much memory || Addition is slow || *It solves the same step many times || It has no base case :: ways(n - 2) is needed by both ways(n) and ways(n - 1), and so on.
#cards
Three parts of recursion :: Base case, smaller problem, combine
Space used by recursion of depth n :: O(n) stack frames
Memoization :: Store each result and reuse it
Default recursion limit in Python :: 1,000
#play See the repeated work
let calls = 0;
function slow(n) { calls++; return n <= 1 ? 1 : slow(n - 1) + slow(n - 2); }
function fast(n, memo = new Map()) {
  calls++;
  if (n <= 1) return 1;
  if (memo.has(n)) return memo.get(n);
  const r = fast(n - 1, memo) + fast(n - 2, memo);
  memo.set(n, r);
  return r;
}
for (const n of [5, 15, 25]) {
  calls = 0; const a = slow(n), c1 = calls;
  calls = 0; fast(n);
  console.log(`n = ${n}: ${a} ways.  without memo: ${c1} calls,  with memo: ${calls} calls`);
}

@@ al-backtrack | Backtracking: subsets, permutations and search | viz=backtrack
#why
"Return all subsets", "all permutations", "can you place these pieces?" Questions that ask for every possibility, or for any arrangement that works, have one shared solution. Once you know the template, five or six famous problems differ in only two or three lines.
#model
Backtracking is **exploring a maze with a ball of thread**. At each junction you pick a path and unroll the thread. At a dead end you wind it back to the last junction and pick the next path. You never draw a second map. You only undo your last step.
#body
Every backtracking solution does three things at each step: **choose, explore, undo**.

```
function subsets(nums) {
  const out = [], path = [];
  const go = start => {
    out.push([...path]);                     // save a copy
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);                    // choose
      go(i + 1);                             // explore
      path.pop();                            // undo
    }
  };
  go(0);
  return out;
}
```

The same in Python:

```
def subsets(nums):
    out, path = [], []
    def go(start):
        out.append(path[:])
        for i in range(start, len(nums)):
            path.append(nums[i])
            go(i + 1)
            path.pop()
    go(0)
    return out
```

### Three questions before you write it

1. **What is a choice?** The next number, the next bracket, the next cell.
2. **When is a path finished?** At every step, at a fixed length, or when a sum is reached.
3. **When can you give up early?** That's pruning, and it decides how fast the solution is.

### What changes from problem to problem

| Problem | Choices at each step | Save when |
|---|---|---|
| Subsets | Items after the last one | Always |
| Permutations | Every item not used yet | The path is full |
| Combination sum | This item again, or a later one | The sum is reached |
| Parentheses | "(" or ")" if allowed | The length is 2n |
| Word search | Four neighbours | The last letter matches |

The start index is the detail people mix up. `go(i + 1)` uses each item once, `go(i)` allows it again, and starting from 0 with a "used" list gives every order.

### Duplicates in the input

With `[1, 2, 2]` the plain version returns `[1, 2]` twice. Sort first, then skip an item that equals the one before it **at the same level**:

```
if (i > start && nums[i] === nums[i - 1]) continue;
```

### How slow is it?

Count the leaves of the tree of choices. There are 2ⁿ subsets and n! permutations, and copying each one costs up to n. No algorithm can be faster than the size of its output, so say that out loud. The extra space is only the depth, O(n), when you don't count the result.

When the question asks **how many** ways or the **best** way, and not for the ways themselves, the same subproblems often repeat. Then dynamic programming is faster.
#pit
Saving the path without a copy :: `out.push(path)` stores the same array every time, and it's empty at the end. Save `[...path]` or `path[:]`.
Forgetting to undo :: Every change before the recursive call needs its opposite after it, also when you return early with a result.
Using i + 1 where i is needed :: It decides whether an item can be used again. Test it on an input with one item.
Checking too late :: Testing a finished path for validity works, but stopping as soon as it can't work any more saves most of the time.
#iq
What is backtracking? :: A search that builds a solution step by step. At each step I choose an option, explore everything that follows from it, and then undo the choice to try the next one. As soon as a partial solution can't work, I stop and go back.
How do the solutions for subsets, combinations and permutations differ? :: They differ in which items a step may choose. Subsets and combinations pass a start index, so each step only looks at later items and the order doesn't matter. Permutations look at every item that isn't used yet, because the order matters.
What's the time complexity of generating all subsets and all permutations? :: All subsets take O(n times 2 to the n), because there are 2 to the n of them and copying one costs up to n. All permutations take O(n times n factorial). The output alone has that size, so it can't be faster.
How do you avoid duplicate results when the input has equal items? :: Sort the input, so that equal items stand next to each other. Then, in the loop of one level, skip an item if it equals the previous one and isn't the first choice of that level. That's cheaper than collecting everything in a set.
What is pruning? Give an example. :: Pruning means giving up on a partial solution that can't work any more. In combination sum with sorted numbers, once a number is larger than what's left, all later ones are too, so the loop can stop.
When would you use dynamic programming instead of backtracking? :: When the question asks for a count or for the best value, and the same subproblems come up again. Coin change is an example. If it asks for every solution itself, each one has to be built, so backtracking is the right tool.
Why do you have to copy the current path when you save it? :: There's only one path, and the search keeps changing it. Saving the reference would fill the result with the same list, which is empty at the end. A copy keeps the path as it was at that moment.
#take
- Choose, explore, undo.
- i + 1 uses an item once, i allows it again, a used list gives every order.
- Save a copy of the path.
- Sort first to skip duplicates and to stop early.
- All solutions: backtracking. How many, or the best: think of DP.
#check
In combination sum a number may be used again. The recursive call is… || go(i + 1) || *go(i) || go(0) || go(start + 1) :: Staying at i keeps the same number available. Starting from 0 would give the same combination in every order.
How many subsets does a set of 10 items have? || 100 || 20 || *1,024 || 3,628,800 :: Each item is in or out, so 2 to the 10. The largest number is 10 factorial, the permutations.
All saved results are empty at the end. What went wrong? || The base case is missing || *The path was saved without a copy || The input wasn't sorted || The recursion is too deep :: Every entry is the same list, and the undo steps emptied it.
#cards
Backtracking in three words :: Choose, explore, undo
Number of subsets of n items :: 2ⁿ
Number of permutations of n items :: n!
Skip duplicates at one level :: Sort, then if (i > start && nums[i] === nums[i - 1]) continue
Count or best instead of all solutions :: Think of dynamic programming
#play Choose, explore, undo
// Watch the path grow and shrink. Then change go(i + 1) to go(i) and limit the length.
function subsets(nums) {
  const out = [], path = [];
  const go = (start, depth) => {
    out.push([...path]);
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);
      console.log('  '.repeat(depth) + 'choose ' + nums[i] + ' -> [' + path + ']');
      go(i + 1, depth + 1);
      path.pop();
    }
  };
  go(0, 0);
  return out;
}
const all = subsets([1, 2, 3]);
console.log(all.length + ' subsets: ' + all.map(s => '[' + s + ']').join(' '));
@@ al-structures | Choosing the right data structure
#why
Many problems become easy once the data is in the right shape. Interviewers often ask "why a Set and not an array?", and they expect an answer about the operations you need, not about taste.
#model
Think of **places in a kitchen**. A shelf in fixed order is an array. A drawer with labels is a hash map. A pile of plates is a stack. A queue at the counter is a queue. A pan where the most urgent order always floats to the top is a heap. You pick the place by how you'll need to take things out.
#body
### Costs to know

| Structure | Find by key or index | Search a value | Add | Remove |
|---|---|---|---|---|
| Array | O(1) by index | O(n) | O(1) at the end, O(n) elsewhere | O(1) at the end, O(n) elsewhere |
| Hash map or set | O(1) average | O(n) by value | O(1) average | O(1) average |
| Linked list | O(n) | O(n) | O(1) at a known node | O(1) at a known node, if doubly linked |
| Stack or queue | Only the end you use | O(n) | O(1) | O(1) |
| Heap | O(1) for the smallest | O(n) | O(log n) | O(log n) for the smallest |
| Balanced search tree | O(log n) | O(log n) | O(log n) | O(log n) |

### Choose by the question you ask most often

| You need to… | Use |
|---|---|
| Read by position | Array |
| Check "have I seen this?" | Set |
| Count or group | Hash map |
| Undo, match brackets, go back | Stack |
| Handle things in arrival order, or go level by level | Queue |
| Get the smallest or largest again and again | Heap |
| Keep things sorted while they change | Balanced tree, or a sorted array for few changes |

### What your language gives you

| | JavaScript | Python |
|---|---|---|
| Dynamic array | `Array` | `list` |
| Hash map | `Map` | `dict`, `defaultdict`, `Counter` |
| Set | `Set` | `set` |
| Stack | `Array` with `push` and `pop` | `list` with `append` and `pop` |
| Queue | Array with a head index | `collections.deque` |
| Heap | Not built in | `heapq` (smallest first) |

JavaScript has no built-in heap. In an interview, ask whether you may assume one, or sort instead and mention the difference in cost.

### Two structures together

Harder questions often combine two. An LRU cache uses a hash map to find an entry and a linked list to keep the order. "Insert, delete and get random in O(1)" uses an array for the random pick and a hash map from value to index.
#pit
Using shift() or pop(0) as a queue :: Both move every other item, so each call can cost O(n). Use a head index in JavaScript, and `deque` in Python.
Using a plain object for any key :: JavaScript object keys become strings, so 1 and "1" are the same key. Use a `Map`.
Expecting a set in sorted order :: A hash set doesn't sort. JavaScript keeps insertion order, and Python promises no order.
Saying a hash map is always O(1) :: It's O(1) on average. Say "on average".
#iq
When would you choose an array over a hash map? :: When I read by position, need the order, or go through everything. Arrays also use less memory and are fast to scan, because the items sit next to each other. I'd choose a hash map when I look things up by key.
Why is a hash map lookup O(1) on average? :: The key's hash gives the bucket directly, so nothing is searched. If many keys land in one bucket the lookup gets slower, up to O(n) in the worst case. Good hash functions and resizing keep that rare.
What's the difference between a stack and a queue? :: A stack returns the newest item first (LIFO) and suits undo, brackets and depth-first search. A queue returns the oldest first (FIFO) and suits scheduling and breadth-first search.
When is a heap better than sorting? :: When I only need the top few items, or items keep arriving. Finding the k largest of n costs O(n log k) with a heap of size k, compared with O(n log n) for a full sort.
How would you support insert, delete and get random in O(1)? :: Keep the values in an array and a hash map from value to index. To delete, swap the item with the last one, update the moved item's index, and pop. A random index then gives a random item.
#take
- Choose by the operation you do most.
- Set for "seen before", map for counts, stack for undo, heap for the top item.
- Hash map costs are averages.
- Removing from the front of an array is O(n).
- Combine two structures when one isn't enough.
#check
You need the 10 largest of 5 million numbers as they arrive. Use… || A sorted array || *A heap of size 10 || A stack || A linked list :: Each new number costs at most O(log 10).
What's wrong with array.shift() in a large queue? || It returns the wrong item || *It can move every other item || It only works on strings || It's not allowed in strict mode :: Removing from the front is O(n).
Which structure matches "most recent first"? || Queue || Heap || *Stack || Set :: Last in, first out.
#cards
Have I seen this before? :: Set
Undo or matching pairs :: Stack
Level by level :: Queue
Smallest item again and again :: Heap
Python queue with fast ends :: `collections.deque`
Heap in JavaScript :: Not built in
#play A queue without shift()
class Queue {
  #items = []; #head = 0;
  push(x) { this.#items.push(x); }
  pop() {
    if (this.#head === this.#items.length) return undefined;
    const x = this.#items[this.#head++];
    if (this.#head > 1000 && this.#head * 2 > this.#items.length) {   // free the used part now and then
      this.#items = this.#items.slice(this.#head); this.#head = 0;
    }
    return x;
  }
  get size() { return this.#items.length - this.#head; }
}
const q = new Queue();
['first', 'second', 'third'].forEach(x => q.push(x));
console.log(q.pop(), q.pop(), 'left:', q.size);

const n = 200000, big = new Queue();
let t = performance.now();
for (let i = 0; i < n; i++) big.push(i);
while (big.size) big.pop();
console.log(n, 'items in', Math.round(performance.now() - t), 'ms');
