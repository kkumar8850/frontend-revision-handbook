@@ al-hash | Hash maps and sets: count, group and find pairs | viz=hashcount
#why
The hash map is the most useful tool in a coding round. It removes the inner loop from "find the other one", "is there a duplicate?" and "group these", and turns O(n²) into O(n).
#model
A hash map is a **cloakroom**. You hand over a coat and get a number. Later, the number takes you straight to the hook, without looking at every coat. Checking whether something is there costs the same with ten coats or ten thousand.
#body
Three uses cover most questions.

### 1. Have I seen it?

Two sum asks for two numbers that add up to a target. For each number, the partner is already known: `target - x`. So the question becomes "have I seen the partner?"

```
const seen = new Map();                     // value -> index
for (let i = 0; i < nums.length; i++) {
  const need = target - nums[i];
  if (seen.has(need)) return [seen.get(need), i];
  seen.set(nums[i], i);                     // store after the check
}
```

### 2. How many?

```
function firstUnique(s) {
  const count = new Map();
  for (const c of s) count.set(c, (count.get(c) ?? 0) + 1);
  for (const c of s) if (count.get(c) === 1) return c;
  return null;
}
```

Python has `Counter` for this:

```
from collections import Counter

def first_unique(s):
    count = Counter(s)
    return next((c for c in s if count[c] == 1), None)
```

### 3. Which ones belong together?

Find a **key** that is the same for everything in a group. Anagrams have the same letters, so their sorted letters are the key:

```
const groups = new Map();
for (const w of words) {
  const key = [...w].sort().join('');
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(w);
}
return [...groups.values()];
```

Choosing the key is the real work in grouping questions. Slopes of lines, remainders and letter counts are all used as keys.

### Longest run without sorting

Given `[100, 4, 200, 1, 3, 2]`, find the longest run of consecutive numbers in O(n). Put everything in a Set, and start counting only at the beginning of a run, where `x - 1` is missing:

```
function longestRun(nums) {
  const set = new Set(nums);
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) continue;           // not the start of a run
    let end = x;
    while (set.has(end + 1)) end++;
    best = Math.max(best, end - x + 1);
  }
  return best;
}                                           // each number is visited at most twice: O(n)
```
#pit
Storing before checking :: In two sum, an item could then pair with itself. Check first, then store.
Using an array as a Map key in JavaScript :: Arrays are compared by identity, so `[1,2]` never matches another `[1,2]`. Join it into a string. In Python, use a tuple.
Forgetting the default value :: `undefined + 1` is NaN. Use `?? 0`, or `defaultdict(int)` in Python.
Leaving out the memory cost :: The map takes O(n) space. Say so.
#iq
How do you solve two sum in one pass? :: I go through the array and look for `target - x` in a hash map of the values I've already seen. If it's there, I return both indexes. If not, I store the current value with its index. It's O(n) time and O(n) space.
How do you group anagrams, and what's the complexity? :: I use a key that all anagrams share. Sorted letters cost O(k log k) for each word of length k. A count of 26 letters as the key brings that down to O(k), so the total is O(n·k).
How do you find the longest consecutive run in O(n)? :: I put the numbers in a set and only start counting from numbers whose predecessor is missing. Each number then belongs to one run and is visited at most twice, so the total is O(n), although there's a loop inside a loop.
When would you sort instead of using a hash map? :: When memory is limited, when the input is already sorted, or when I need the order in the answer. Sorting costs O(n log n) time but can need little extra space.
How do you find the items that two arrays have in common? :: I put the smaller array in a set and go through the other one, keeping what's in the set. That's O(n + m) time. If the result should keep duplicates, I use a map of counts and reduce the count at each match.
#take
- Ask "have I seen what I need?" and store as you go.
- Counting takes one pass, and using the counts takes another.
- For grouping, find a key that all members share.
- A hash map trades O(n) memory for speed.
#check
In two sum, why check the map before storing the item? || It's faster || *So an item can't pair with itself || Maps need it || To keep the order :: With target 6, a single 3 would otherwise find itself.
Which key groups "eat", "tea" and "ate"? || Their length || Their first letter || *Their sorted letters || Their hash code :: Anagrams have the same letters, so the sorted form is the same.
#cards
Pair that adds up to a target :: Look for `target - x` in a map
Key for grouping anagrams :: Sorted letters, or 26 letter counts
Start of a consecutive run :: `x - 1` isn't in the set
Array as a Map key in JavaScript :: Join it into a string first
#play Group with your own key
function groupBy(items, keyOf) {
  const groups = new Map();
  for (const x of items) {
    const k = keyOf(x);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(x);
  }
  return groups;
}
console.log(groupBy(['eat', 'tea', 'tan', 'ate', 'nat', 'bat'], w => [...w].sort().join('')));
console.log(groupBy([1, 2, 3, 4, 5, 6, 7], n => n % 3));
// Try: group words by their first letter, or by their length.

@@ al-twoptr | Two pointers | viz=twoptr
#why
Two pointers replace a nested loop with a single pass and need no extra memory. They come up in sorted arrays, palindromes, containers of water and three sum, which are all interview regulars.
#model
Two people **search a bookshelf from both ends**. The prices rise from left to right. If the two books they hold cost too much together, the person on the right steps left. If they cost too little, the person on the left steps right. They never need to go back.
#body
### From both ends: a pair in a sorted array

```
function pairSum(a, target) {               // a is sorted
  let l = 0, r = a.length - 1;
  while (l < r) {
    const sum = a[l] + a[r];
    if (sum === target) return [l, r];
    if (sum < target) l++;                  // need more
    else r--;                               // need less
  }
  return null;
}                                           // O(n) time, O(1) space
```

**Why is it safe to drop an item?** If `a[l] + a[r]` is too small, then `a[l]` with anything smaller than `a[r]` is too small as well. So `a[l]` can't be in any answer that's left. Interviewers like to hear this sentence.

### Three sum

Sort, fix one number, and run the pair search on the rest. That's O(n²), compared with O(n³) for three loops. Skip equal neighbours so you don't return the same triple twice.

```
a.sort((x, y) => x - y);
for (let i = 0; i < a.length - 2; i++) {
  if (i > 0 && a[i] === a[i - 1]) continue;       // same first number
  let l = i + 1, r = a.length - 1;
  while (l < r) {
    const s = a[i] + a[l] + a[r];
    if (s < 0) l++;
    else if (s > 0) r--;
    else {
      out.push([a[i], a[l], a[r]]);
      l++; r--;
      while (l < r && a[l] === a[l - 1]) l++;     // same second number
    }
  }
}
```

### Container with most water

Two walls hold `width × the shorter wall`. Start with the widest pair, and always move the **shorter** wall. Moving the taller one can only lose: the width shrinks, and the shorter wall still limits the height.

### In the same direction: slow and fast

One pointer reads and the other writes. This is how you filter an array in place, and how you find a cycle in a linked list. The in-place lesson uses it a lot.

### How to recognise it

- The input is sorted, or sorting doesn't hurt.
- You need a pair or triple, or compare both ends.
- "In place" or "O(1) extra space" is in the question.
#pit
Using it on an unsorted array :: The reason for dropping an item no longer holds. Sort first, or use a hash map.
Writing l <= r for pairs :: An item would pair with itself. Pairs need `l < r`.
Sorting when the indexes matter :: Sorting changes the positions. For the original two sum, use a hash map.
Default sort in JavaScript :: `[10, 9, 1].sort()` compares as text and gives 1, 10, 9. Pass `(a, b) => a - b`.
#iq
Why does the two-pointer pair search work on a sorted array? :: If the sum is too small, the left item is too small with every remaining partner, because the right one is the largest left. So it can be dropped safely. The same holds in reverse for a sum that's too large. Each step removes one item, which gives O(n).
How do you solve three sum without duplicates? :: I sort, fix each number in turn, and run two pointers on the rest. I skip a fixed number that equals the one before it, and after a match I move past equal values. That's O(n²) time.
In container with most water, why move the shorter wall? :: The shorter wall limits the height. If I move the taller one, the width gets smaller and the height can't grow past the shorter wall, so the area can only fall. Moving the shorter wall is the only way to do better.
Two pointers or a hash map for two sum? :: If the array is sorted, two pointers, because they use O(1) space. If it isn't sorted and I need the original indexes, a hash map with O(n) time and space.
How do you check for a palindrome that ignores punctuation? :: One pointer at each end. Skip characters that aren't letters or digits, compare the lower-case characters, and move both inwards. It's O(n) time and O(1) extra space.
#take
- Sorted input and a pair suggest two pointers from both ends.
- Be ready to explain why an item can be dropped.
- Three sum is one loop plus a pair search: O(n²).
- Move the pointer that limits you.
#check
The sum of a sorted pair is too large. You should… || Move the left pointer right || *Move the right pointer left || Move both || Start again :: Only a smaller right value lowers the sum.
What's the complexity of three sum with sorting and two pointers? || O(n) || O(n log n) || *O(n²) || O(n³) :: A pair search of O(n) for each of the n numbers.
#cards
Pair in a sorted array, sum too small :: Move the left pointer right
Extra space of two pointers :: O(1)
Three sum :: Sort, fix one, two pointers on the rest
Container with most water: which wall moves? :: The shorter one
#play Watch the pointers move
function pairSum(a, target) {
  let l = 0, r = a.length - 1;
  while (l < r) {
    const sum = a[l] + a[r];
    console.log(`l=${l} (${a[l]})  r=${r} (${a[r]})  sum ${sum}`, sum === target ? 'found' : sum < target ? 'too small, l moves' : 'too large, r moves');
    if (sum === target) return [l, r];
    if (sum < target) l++; else r--;
  }
  return null;
}
console.log(pairSum([1, 3, 4, 6, 8, 11], 10));
// Try a target that doesn't exist, such as 13.

@@ al-window | Sliding window
#why
"Longest substring", "smallest subarray", "best sum of k days": when a question asks about a stretch of neighbours, a sliding window usually takes it from O(n²) to O(n). It's one of the most common medium questions.
#model
Picture a **window frame that slides over a row of houses**. When it moves one house to the right, one house comes in and one goes out. You update your notes for those two and never look at the whole view again.
#body
### Fixed size

The best sum of k neighbours. Add the new item, and take away the one that left:

```
function bestSum(a, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += a[i];
  let best = sum;
  for (let i = k; i < a.length; i++) {
    sum += a[i] - a[i - k];
    best = Math.max(best, sum);
  }
  return best;
}                                           // assumes 1 <= k <= a.length
```

### Variable size: longest

Grow on the right. While the window breaks the rule, shrink it on the left. Then record the length.

```
let left = 0, best = 0;
for (let right = 0; right < a.length; right++) {
  add(a[right]);
  while (!valid()) remove(a[left++]);
  best = Math.max(best, right - left + 1);  // the window is valid here
}
```

### Variable size: shortest

Here you record **while** the window is valid, and shrink to look for a smaller one. The smallest subarray with a sum of at least `target`, for positive numbers:

```
function minLength(target, a) {
  let left = 0, sum = 0, best = Infinity;
  for (let right = 0; right < a.length; right++) {
    sum += a[right];
    while (sum >= target) {
      best = Math.min(best, right - left + 1);
      sum -= a[left++];
    }
  }
  return best === Infinity ? 0 : best;
}
```

The same in Python:

```
def min_length(target, a):
    left = total = 0
    best = float("inf")
    for right, x in enumerate(a):
        total += x
        while total >= target:
            best = min(best, right - left + 1)
            total -= a[left]
            left += 1
    return 0 if best == float("inf") else best
```

### What the window remembers

| Question | Keep |
|---|---|
| Sum of a stretch | A number |
| No repeated characters | A set, or a map to the last index |
| At most k different values | A map of counts |
| Contains all letters of a word | A map of what's still missing |

### When it doesn't work

The window relies on a promise: growing pushes the rule one way, and shrinking pushes it the other way. With **negative numbers**, adding an item can lower the sum, so the promise breaks. Use prefix sums with a hash map there.
#pit
Using a window for sums with negative numbers :: Growing no longer means a larger sum. Use prefix sums.
Recording at the wrong moment :: For the longest, record after the shrinking. For the shortest, record inside it.
Using if instead of while to shrink :: One step may not be enough to make the window valid again.
Keeping zero counts in a map :: `map.size` then counts values that have left. Delete a key when its count reaches 0.
#iq
Why is a sliding window O(n)? :: Every item enters the window once and leaves at most once, so the two pointers make at most 2n moves together, even though one loop sits inside the other.
What's the difference between finding the longest and the shortest window? :: For the longest, I shrink until the window is valid and then record it. For the shortest, I record while it's valid and keep shrinking to find a smaller one.
Why doesn't a sliding window work for a target sum with negative numbers? :: It needs the sum to grow when the window grows. With negative numbers the sum can fall, so I can't tell which end to move. Prefix sums with a hash map solve it in O(n).
How do you find the longest substring with at most k different characters? :: I keep a map of counts for the window. When it has more than k keys, I move the left edge, reduce that count and delete the key at zero. Then I record the length. It's O(n) time and O(k) space.
How do you find the best sum of k neighbours? :: I add up the first k items, then slide: add the new item and subtract the one that leaves. Each step is O(1), so the total is O(n), not O(n·k).
#take
- A stretch of neighbours suggests a window.
- Longest: record after shrinking. Shortest: record while shrinking.
- Update for the item that enters and the one that leaves, nothing else.
- Sum windows need non-negative numbers.
#check
Smallest subarray with a sum of at least S, all numbers positive. When do you record? || Before adding the new item || *Inside the loop that shrinks the window || Only at the end || After the window becomes invalid :: Each valid window is a candidate while you shrink it.
Which input breaks a sum-based sliding window? || Duplicates || *Negative numbers || A sorted array || Large numbers :: Growing the window may then lower the sum.
#cards
Longest or shortest stretch of neighbours :: Sliding window
Longest window: when to record :: After shrinking it back to valid
Shortest window: when to record :: While it's valid, before each shrink
Target sum with negative numbers :: Prefix sums and a hash map
#play At most k different characters
function longestK(s, k) {
  const count = new Map();
  let left = 0, best = '';
  for (let right = 0; right < s.length; right++) {
    count.set(s[right], (count.get(s[right]) ?? 0) + 1);
    while (count.size > k) {
      const c = s[left++];
      if (count.get(c) === 1) count.delete(c); else count.set(c, count.get(c) - 1);
    }
    if (right - left + 1 > best.length) best = s.slice(left, right + 1);
  }
  return best;
}
console.log(longestK('eceba', 2));      // 'ece'
console.log(longestK('aabacbebebe', 3)); // 'cbebebe'

@@ al-prefix | Prefix sums | viz=prefix
#why
When the same array is asked for many range sums, or for a subarray with an exact sum, prefix sums give the answer without adding everything up again. The combination with a hash map is a favourite "medium" question.
#model
Prefix sums are **the kilometre signs on a road**. To know the distance between two towns, you don't measure the road again. You subtract one sign from the other.
#body
### Build once, then subtract

Let `pre[i]` be the sum of the first `i` items, with `pre[0] = 0`.

```
const pre = [0];
for (const x of a) pre.push(pre[pre.length - 1] + x);

const range = (l, r) => pre[r + 1] - pre[l];      // sum of a[l] to a[r], both included
```

Building costs O(n). After that, every range costs O(1). The extra 0 at the start removes a special case for ranges that begin at index 0.

In Python, `itertools.accumulate(a, initial=0)` builds the same list.

### How many subarrays add up to k?

A subarray sum is the difference of two prefix sums. So at each position, count how many earlier prefix sums equal `now - k`:

```
function countSubarrays(a, k) {
  const seen = new Map([[0, 1]]);           // the empty prefix
  let sum = 0, count = 0;
  for (const x of a) {
    sum += x;
    count += seen.get(sum - k) ?? 0;
    seen.set(sum, (seen.get(sum) ?? 0) + 1);
  }
  return count;
}                                           // O(n), and negative numbers are fine
```

This is two sum again, on prefix sums instead of items.

### Product of everything except itself

Without division: multiply everything to the left of `i` by everything to the right of it. One pass from each side is enough.

```
function productExceptSelf(a) {
  const out = new Array(a.length).fill(1);
  let left = 1, right = 1;
  for (let i = 0; i < a.length; i++) { out[i] = left; left *= a[i]; }
  for (let i = a.length - 1; i >= 0; i--) { out[i] *= right; right *= a[i]; }
  return out;
}
```

### Many range updates

To add 5 to every item from `l` to `r`, a **difference array** needs two writes: `d[l] += 5` and `d[r + 1] -= 5`. After all updates, the prefix sums of `d` give the final changes. Booking and "how many people are in the room" questions use this.
#pit
Forgetting the first 0 :: Subarrays that start at index 0 are missed. Start with `pre = [0]`, or with `{0: 1}` in the map.
Storing the sum before checking it :: With k = 0, the empty subarray would be counted. Check first, then store.
Being off by one in ranges :: With `pre[0] = 0`, the sum of `l` to `r` is `pre[r + 1] - pre[l]`.
Building it for an array that keeps changing :: One change can alter every later prefix. Use a Fenwick tree or a segment tree for that.
#iq
What's a prefix sum, and when do you use it? :: It's an array where each entry holds the sum of everything before that position. I use it when I need many range sums, because each one becomes a subtraction in O(1) after O(n) preparation.
How do you count subarrays with sum k in O(n)? :: I keep a running sum and a hash map of how often each earlier sum came up, starting with 0 once. At each item I add the count of `sum - k`, then store the current sum. It works with negative numbers too.
How do you solve product except self without division? :: I store the product of everything to the left in one pass, then multiply by the product of everything to the right in a pass from the end. That's O(n) time and O(1) space besides the output. Zeros need no special case.
Why start the map with 0 seen once? :: It stands for the empty prefix. Without it, a subarray that starts at the first item and adds up to k wouldn't be counted.
What's a difference array? :: It stores the change between neighbours, so adding a value to a whole range takes two writes. The prefix sums give the final array at the end. It suits many range updates followed by one read, such as bookings.
#take
- A range sum is the difference of two prefix sums.
- Start with 0, and off-by-one problems mostly disappear.
- Exact subarray sum: prefix sum plus a hash map.
- Left pass and right pass solve "everything except me".
#check
pre = [0, 2, 5, 9]. What's the sum of a[1] to a[2]? || 5 || 9 || *7 || 4 :: pre[3] - pre[1] = 9 - 2 = 7.
Exact subarray sum with negative numbers? || Sliding window || *Prefix sums and a hash map || Two pointers || Sorting :: The window breaks with negative numbers.
#cards
Sum of a[l..r] with pre[0] = 0 :: `pre[r + 1] - pre[l]`
Count subarrays with sum k :: Look up `sum - k` among earlier prefix sums
First entry in that map :: 0, seen once
Add v to a whole range cheaply :: Difference array: `d[l] += v`, `d[r + 1] -= v`
#play Sums and counts
const a = [3, 4, -7, 1, 3, 3, 1, -4];
const pre = [0];
for (const x of a) pre.push(pre.at(-1) + x);
console.log('prefix sums:', pre);
const range = (l, r) => pre[r + 1] - pre[l];
console.log('sum of index 3 to 6:', range(3, 6));

function countSubarrays(a, k) {
  const seen = new Map([[0, 1]]);
  let sum = 0, count = 0;
  for (const x of a) {
    sum += x;
    count += seen.get(sum - k) ?? 0;
    seen.set(sum, (seen.get(sum) ?? 0) + 1);
  }
  return count;
}
console.log('subarrays with sum 7:', countSubarrays(a, 7));

@@ al-inplace | Changing an array in place | viz=inplace
#why
"Do it in place, with O(1) extra space" is a common follow-up. It tests whether you can keep track of what's finished, what's waiting and what can be overwritten.
#model
You're **tidying a bookshelf without a table**. One hand points at the next free place on the tidy side. The other hand goes along the shelf looking for books worth keeping. The tidy part grows from the left.
#body
### Read and write pointers

Move all zeros to the end and keep the order of the rest:

```
function moveZeroes(a) {
  let write = 0;
  for (let read = 0; read < a.length; read++) {
    if (a[read] !== 0) {
      [a[write], a[read]] = [a[read], a[write]];
      write++;
    }
  }
}
```

Everything before `write` is finished. That sentence is the **invariant**: something that's true before and after each step. If you can say your invariant, you can defend your code.

The same shape removes duplicates from a sorted array. Keep an item only if it differs from the last one you kept.

### Three groups: the Dutch national flag

Sort an array of 0s, 1s and 2s in one pass. Keep three borders:

```
let low = 0, i = 0, high = a.length - 1;
while (i <= high) {
  if (a[i] === 0) { [a[low], a[i]] = [a[i], a[low]]; low++; i++; }
  else if (a[i] === 2) { [a[high], a[i]] = [a[i], a[high]]; high--; }   // i stays
  else i++;
}
```

After a swap with `high`, `i` stays where it is, because the new item hasn't been looked at yet.

### Rotate by k: reverse three times

To rotate `[1,2,3,4,5]` right by 2, reverse everything, then each part:

```
[5,4,3,2,1]   reverse all
[4,5,3,2,1]   reverse the first k
[4,5,1,2,3]   reverse the rest
```

Use `k % n` first, because k can be larger than the array.

### Best run and best trade: keep a running best

**Maximum subarray (Kadane).** At each item, either extend the run before it or start again: `here = max(x, here + x)`. Keep the best `here`.

**Best time to buy and sell once.** Remember the lowest price so far. Each day's best profit is today's price minus that. Both take one pass and O(1) space.
#pit
Removing items while looping forwards :: `splice` moves the next item into the current index, so it's skipped, and each call is O(n). Use a write pointer.
Moving i after a swap with high :: The item that arrived hasn't been checked. Only move `high`.
Starting Kadane from 0 :: An array of negative numbers would return 0. Start from the first item.
Forgetting k % n :: Rotating an array of 3 by 5 is the same as rotating it by 2.
Changing the caller's array without asking :: In real code, that surprises people. Say that you're mutating the input.
#iq
How do you move all zeros to the end in place? :: I use a write pointer for the next non-zero position. For each non-zero item I swap it to the write position and move the pointer on. Everything before the pointer is finished and in its original order. It's O(n) time and O(1) space.
How do you sort an array of 0s, 1s and 2s in one pass? :: With three pointers. Zeros are swapped to the front, twos to the back, and ones stay in the middle. After a swap with the back I don't move on, because the new item hasn't been checked. This is the Dutch national flag algorithm.
Explain Kadane's algorithm. :: It finds the maximum subarray sum in one pass. At each item I either extend the current run or start a new one from this item, whichever is larger, and I keep the best value seen. A negative run is never worth extending. It's O(n) time and O(1) space.
How do you rotate an array by k with O(1) space? :: Take k modulo n, reverse the whole array, then reverse the first k items and the rest separately. Each item is moved a constant number of times, so it's O(n).
What's an invariant, and why mention it? :: It's a statement that stays true through every step of a loop, such as "everything before write is finished". Saying it shows why the loop is right, and helps me check the start, each step and the end.
#take
- A read pointer looks, a write pointer places.
- Say your invariant aloud.
- After a swap with the unchecked end, look at the same index again.
- Kadane: extend the run or start again.
- Reverse three times to rotate.
#check
In the Dutch flag loop, a 2 was swapped with the item at high. What moves? || Only i || *Only high || Both || Neither :: The item that came from high hasn't been checked yet.
Kadane's step for item x is… || here = here + x || *here = max(x, here + x) || here = max(0, x) || here = x :: Extend the run or start a new one at x.
#cards
Filter an array in place :: Read pointer and write pointer
Sort 0s, 1s and 2s in one pass :: Dutch national flag, three pointers
Rotate right by k in place :: Reverse all, reverse the first k, reverse the rest
Maximum subarray sum :: Kadane: `here = max(x, here + x)`
#play Three groups in one pass
function sortColors(a) {
  let low = 0, i = 0, high = a.length - 1;
  while (i <= high) {
    if (a[i] === 0) { [a[low], a[i]] = [a[i], a[low]]; low++; i++; }
    else if (a[i] === 2) { [a[high], a[i]] = [a[i], a[high]]; high--; }
    else i++;
    console.log(a.join(' '), `  low=${low} i=${i} high=${high}`);
  }
  return a;
}
sortColors([2, 0, 2, 1, 1, 0]);

@@ al-strings | String problems: characters, substrings and building
#why
String questions use the same patterns as arrays, plus a few traps of their own: strings can't be changed, building them can be slow, and one visible character isn't always one unit in memory.
#model
A string is an array of characters **behind glass**. You can look at any of them, but to change one you have to make a new string.
#body
### Build with a list, then join

```
const out = [];
for (const c of s) if (c !== ' ') out.push(c);
return out.join('');
```

In Python, adding to a string in a loop can cost O(n²), because each step may copy what's already there. `"".join(parts)` is O(n). JavaScript engines often optimise `+=`, but collecting parts and joining is a safe answer in both.

### Substring or subsequence?

| Word | Meaning | In "abcde" |
|---|---|---|
| Substring | Neighbours, in order | "bcd" |
| Subsequence | In order, gaps allowed | "ace" |

A substring question often leads to a sliding window. A subsequence question often leads to two pointers or dynamic programming.

```
function isSubsequence(small, big) {
  let i = 0;
  for (const c of big) if (c === small[i]) i++;
  return i === small.length;
}
```

### Is it an anagram?

Same length, then count up for one word and down for the other:

```
function isAnagram(a, b) {
  if (a.length !== b.length) return false;
  const count = new Map();
  for (const c of a) count.set(c, (count.get(c) ?? 0) + 1);
  for (const c of b) {
    if (!count.get(c)) return false;        // missing, or used up
    count.set(c, count.get(c) - 1);
  }
  return true;
}
```

This is O(n), compared with O(n log n) for sorting both.

### Longest palindromic substring

A palindrome grows from its middle. Try each middle, and also each gap between two letters for the even lengths:

```
function longestPalindrome(s) {
  let best = '';
  const grow = (l, r) => {
    while (l >= 0 && r < s.length && s[l] === s[r]) { l--; r++; }
    if (r - l - 1 > best.length) best = s.slice(l + 1, r);
  };
  for (let i = 0; i < s.length; i++) { grow(i, i); grow(i, i + 1); }
  return best;
}                                           // O(n²) time, and best is the only copy
```

There's an O(n) method called Manacher's algorithm. Naming it is enough in most interviews.

### Emoji and accents

In JavaScript, `'😀'.length` is 2, because strings are stored as UTF-16 units. `[...s]` splits by code points, so it keeps that emoji in one piece. Ask whether the input is plain lower-case letters. It usually is, and then a count array of 26 is enough.
#pit
Trying s[0] = 'x' :: JavaScript ignores it (or throws in strict mode), and Python raises an error. Work on an array of characters.
Mixing up substring and subsequence :: Ask, or show an example. They need different algorithms.
Forgetting even palindromes :: "abba" has no middle letter. Check the gaps too.
Slicing inside a loop :: Each slice is O(k). That can turn an O(n) idea into O(n²).
#iq
How do you check whether two strings are anagrams? :: If the lengths differ, they aren't. Otherwise I count the characters of the first and subtract those of the second, and stop if one is missing. That's O(n). Sorting both and comparing is shorter but O(n log n).
What's the difference between a substring and a subsequence? :: A substring is a run of neighbours. A subsequence keeps the order but can skip characters. "ace" is a subsequence of "abcde", but not a substring.
Why can building a string in a loop be slow? :: Strings are immutable, so each addition may copy everything built so far, which adds up to O(n²). I collect the parts in a list and join them once at the end, which is O(n).
How do you find the longest palindromic substring? :: I expand from every possible middle: each character, and each gap between two characters for even lengths. Each expansion is O(n), so the total is O(n²) with O(1) extra space. Manacher's algorithm does it in O(n).
Why can "length" be misleading for text with emoji? :: JavaScript counts UTF-16 units, so many emoji count as two or more. Spreading the string gives code points. Combined emoji still need Intl.Segmenter to count what the user sees.
#take
- Strings are immutable: collect parts, then join.
- Substring means neighbours, subsequence allows gaps.
- Count characters instead of sorting when you can.
- Palindromes grow from the middle, odd and even.
- Ask which characters can appear.
#check
Which is a subsequence but not a substring of "planet"? || "lan" || *"pet" || "net" || "plan" :: p, e and t appear in order, with gaps.
The best way to build a long string piece by piece in Python? || s += piece || *Collect in a list and join || Insert at index 0 || Recursion :: Joining once is O(n).
#cards
Substring :: Neighbours, in order
Subsequence :: In order, gaps allowed
Anagram check in O(n) :: Count characters up, then down
Longest palindromic substring :: Expand around every middle, including gaps
Length of one 😀 in JavaScript :: 2
#play Palindromes from the middle
function longestPalindrome(s) {
  let best = '';
  const grow = (l, r) => {
    while (l >= 0 && r < s.length && s[l] === s[r]) { l--; r++; }
    if (r - l - 1 > best.length) best = s.slice(l + 1, r);
  };
  for (let i = 0; i < s.length; i++) { grow(i, i); grow(i, i + 1); }
  return best;
}
for (const w of ['babad', 'cbbd', 'racecar', 'forgeeksskeegfor', 'xyz']) console.log(w, '->', longestPalindrome(w));
console.log('😀'.length, [...'😀'].length);
