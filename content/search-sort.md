@@ al-bsearch | Binary search and its boundaries | viz=binsearch
#why
Everyone knows the idea of binary search, and many people still get the code wrong under pressure. The versions with "first" and "last" position are asked more often than the plain one, because they show whether you control the boundaries.
#model
You're looking for a word in a **paper dictionary**. You open it in the middle, see that your word comes later, and ignore the whole first half. After twenty such steps you've handled a million words.
#body
### Find an exact value

```
function binarySearch(a, x) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] === x) return mid;
    if (a[mid] < x) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
```

The range `lo` to `hi` holds everything that could still be the answer, both ends included. That's why the loop runs while `lo <= hi`, and why both updates skip `mid`: it has already been checked.

### Find a boundary

Think of a row of **no, no, no, yes, yes**. You want the first yes. This one template covers most variations:

```
function firstTrue(n, test) {               // the first i in 0..n where test(i) is true
  let lo = 0, hi = n;                       // n means "none"
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (test(mid)) hi = mid;                // mid could be the answer, so keep it
    else lo = mid + 1;                      // mid isn't, so skip it
  }
  return lo;
}
```

| You want | Use |
|---|---|
| First item >= x (lower bound) | `firstTrue(n, i => a[i] >= x)` |
| First item > x (upper bound) | `firstTrue(n, i => a[i] > x)` |
| Last item equal to x | Upper bound minus 1, if that item is x |
| How many times x appears | Upper bound minus lower bound |
| Where to insert x | Lower bound |

Python has both in the standard library:

```
from bisect import bisect_left, bisect_right

count = bisect_right(a, x) - bisect_left(a, x)
```

### The middle and large numbers

In Java or C++, `(lo + hi) / 2` can overflow with very large indexes, so people write `lo + (hi - lo) / 2`. Python integers don't overflow, and JavaScript arrays are too short for `lo + hi` to be a problem with `>> 1`, except close to the maximum length. Mention it if you're asked.
#pit
Mixing the two templates :: `lo <= hi` goes with `hi = mid - 1`. `lo < hi` goes with `hi = mid`. Mixing them can loop for ever.
Stopping at the first match for "first position" :: Any match may have equal items before it. Keep searching on the left.
Scanning sideways from a match :: With many equal items that's O(n). Use two boundary searches.
Searching an unsorted array :: Halving is only safe if the order tells you which side to drop.
#iq
What does binary search need to work? :: A way to decide, from the middle, which half can't hold the answer. A sorted array gives that. More generally, any condition that changes only once from false to true works.
How do you find the first and last position of a value? :: Two boundary searches. The lower bound gives the first item that isn't smaller. The upper bound gives the first item that's larger, and the last position is one before it. If the lower bound isn't the value, it's missing. Both are O(log n).
Why lo <= hi in one version and lo < hi in another? :: It depends on what the range means. With both ends included, a range of one item still has to be checked, so I use lo <= hi. When I'm closing in on a boundary, lo and hi meet at the answer, so I stop when they're equal.
How many steps does binary search need for a million items? :: About 20, because 2 to the power of 20 is a bit more than a million. For a billion items it's about 30.
When is a hash map better than binary search? :: For many exact lookups, a hash map gives O(1) on average and needs no sorted data. Binary search is better when memory is limited, the data is already sorted, or I need the nearest value, a range or a count.
#take
- Decide what lo and hi mean, and keep to it.
- Learn one exact template and one boundary template.
- First and last position are two boundary searches.
- The array doesn't have to be sorted: one switch from no to yes is enough.
#check
In the boundary template, test(mid) is true. What's next? || lo = mid + 1 || hi = mid - 1 || *hi = mid || return mid :: mid could be the first yes, so it stays in the range.
How many times does x appear in a sorted array, in O(log n)? || Count from the first match || *Upper bound minus lower bound || Use a loop || hi minus lo + 1 after one search :: Two boundary searches give both ends.
#cards
Lower bound :: First item >= x
Upper bound :: First item > x
Steps for a million items :: About 20
What binary search really needs :: A condition that switches once from false to true
#play Boundaries
function firstTrue(n, test) {
  let lo = 0, hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (test(mid)) hi = mid; else lo = mid + 1;
  }
  return lo;
}
const a = [1, 3, 3, 3, 7, 9, 9, 12];
for (const x of [3, 9, 5, 13]) {
  const lower = firstTrue(a.length, i => a[i] >= x);
  const upper = firstTrue(a.length, i => a[i] > x);
  console.log(`x=${x}  lower bound ${lower}  upper bound ${upper}  appears ${upper - lower} times`);
}

@@ al-bsanswer | Binary search on rotated arrays and on the answer | viz=answersearch
#why
These are the two binary search questions that separate candidates. The first hides the sorted order. The second has no array to search at all. Both become short once you know what to look for.
#model
Searching on the answer is like **finding the right water pressure**. Too low, and the garden isn't watered in time. Above a certain level, it always is. You turn the tap to the middle, check, and halve the range.
#body
### Rotated sorted array

`[4,5,6,7,0,1,2]` was sorted, and then rotated. Cut it anywhere, and **at least one half is still sorted**. Find that half, check whether the target lies inside it, and choose a side.

```
function searchRotated(a, x) {              // no duplicates
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] === x) return mid;
    if (a[lo] <= a[mid]) {                  // the left half is sorted
      if (a[lo] <= x && x < a[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {                                // the right half is sorted
      if (a[mid] < x && x <= a[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}
```

With duplicates, `a[lo] === a[mid] === a[hi]` tells you nothing, and you can only drop one item from each end. The worst case becomes O(n).

### Search on the answer

You have piles of pages, `[3, 6, 7, 11]`, and 8 hours. Each hour you read from one pile, at most `s` pages. What's the smallest `s` that finishes in time?

- At speed 1 it takes 27 hours. Too slow.
- At speed 11 it takes 4 hours. Fine.
- If some speed works, every higher speed works too.

So the speeds form a row of no, no, no, yes, yes, and you want the first yes:

```
function minSpeed(piles, hours) {
  const fits = s => piles.reduce((t, p) => t + Math.ceil(p / s), 0) <= hours;
  let lo = 1, hi = Math.max(...piles);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (fits(mid)) hi = mid; else lo = mid + 1;
  }
  return lo;                                // 4 for this example
}
```

That's O(n log m), where m is the largest pile.

### How to recognise it

- "The **smallest** speed, capacity or time that works", or "the **largest** distance that's still possible".
- Checking one candidate is easy, but finding the best directly is hard.
- If a value works, all larger (or all smaller) values work too.

Shipping packages within d days, splitting an array into k parts with the smallest largest sum, and placing routers as far apart as possible are all the same question.
#pit
Using < instead of <= for the sorted half :: With two items, lo and mid are the same index. `a[lo] <= a[mid]` handles that.
Starting the range too narrow :: The answer must lie between lo and hi. Work out both limits, and say why.
Forgetting to check that the condition switches once :: If a larger value can fail again, binary search gives wrong answers.
Spreading a huge array into Math.max :: Very long arrays can go over the argument limit. Use a loop for those.
#iq
How do you search in a rotated sorted array in O(log n)? :: At each step at least one half is sorted. I compare a[lo] with a[mid] to find which one, check whether the target lies within that half's limits, and continue there or in the other half.
What does "binary search on the answer" mean? :: Instead of searching an array, I search the range of possible answers. It works when I can test one candidate quickly and the results switch only once from "doesn't work" to "works". Then I find the first value that works.
How do you find the smallest ship capacity that delivers everything in d days? :: The capacity lies between the heaviest package and the total weight. For a candidate, I load in order and count the days. If it fits, I try smaller, otherwise larger. That's O(n log(total)).
What changes in a rotated array when there are duplicates? :: If the values at lo, mid and hi are equal, I can't tell which half is sorted, so I can only move both ends in by one. The worst case becomes O(n), for example when almost all items are equal.
How do you find the smallest item in a rotated array? :: I compare a[mid] with a[hi]. If a[mid] is larger, the smallest is to the right, so lo = mid + 1. Otherwise it's at mid or to the left, so hi = mid. They meet at the smallest item.
#take
- In a rotated array, one half is always sorted.
- "Smallest value that works" suggests a search on the answer.
- Write the check first, then the usual boundary template.
- Say the lower and upper limit of the answer.
#check
a = [6,7,0,1,2,4,5], mid points at 1. Which half is sorted? || The left || *The right || Both || Neither :: 1, 2, 4, 5 rises, while 6, 7, 0, 1 doesn't.
Which question fits a search on the answer? || Find all pairs with sum k || *The smallest capacity that ships in d days || Reverse a string || Group anagrams :: A capacity is easy to check, and larger ones always work too.
#cards
Rotated array: what's always true? :: At least one half is sorted
"Smallest value that works" :: Binary search on the answer
Condition for searching on the answer :: It switches once from no to yes
Smallest item in a rotated array :: Compare `a[mid]` with `a[hi]`
#play Smallest capacity to ship in d days
function minCapacity(weights, days) {
  const daysFor = cap => {
    let d = 1, load = 0;
    for (const w of weights) { if (load + w > cap) { d++; load = 0; } load += w; }
    return d;
  };
  let lo = Math.max(...weights), hi = weights.reduce((a, b) => a + b, 0);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2), d = daysFor(mid);
    console.log(`capacity ${mid}: ${d} days`, d <= days ? 'works, try smaller' : 'too slow, go larger');
    if (d <= days) hi = mid; else lo = mid + 1;
  }
  return lo;
}
console.log('answer:', minCapacity([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5));

@@ al-merge | Merge sort | viz=mergesort
#why
Merge sort is the clearest example of divide and conquer, and it's the sort you're most likely to be asked to write. Its merge step is also a question of its own: merging two sorted arrays or lists.
#model
Two people each hold a **sorted pile of exam papers**. To make one sorted pile, you only ever compare the top two papers and take the smaller one. To get those two sorted piles, you ask two people to do the same thing with half the papers each.
#body
### The merge step

```
function merge(a, b) {
  const out = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) out.push(a[i++]);     // <= keeps equal items in order
    else out.push(b[j++]);
  }
  while (i < a.length) out.push(a[i++]);
  while (j < b.length) out.push(b[j++]);
  return out;
}                                           // O(n + m)
```

### The whole sort

```
function mergeSort(a) {
  if (a.length <= 1) return a;              // base case
  const mid = a.length >> 1;
  return merge(mergeSort(a.slice(0, mid)), mergeSort(a.slice(mid)));
}
```

In Python:

```
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]
```

### Why O(n log n)?

Halving n items down to single ones takes log₂ n levels. On each level, all the merges together touch n items. So the total is n × log n, whatever the input looks like: best, average and worst case are the same.

### What it's good for

- **Stable:** equal items keep their order, thanks to `<=`.
- **Predictable:** there's no bad input.
- **Linked lists:** merging needs no index access.
- **Data larger than memory:** sort pieces, write them to disk, then merge them. This is called external sorting.

The price is O(n) extra memory for arrays.

### Questions built on it

Counting inversions (pairs in the wrong order) is merge sort with one extra line: when an item from the right goes first, it jumps over everything that's left in the left half. Merging k sorted lists uses a heap to pick the smallest top item, for O(n log k).
#pit
Using < in the merge :: Equal items from the right would go first, and the sort is no longer stable.
Forgetting the leftovers :: When one side is empty, the rest of the other side still has to be added.
Using shift() to take the first item :: Each call can cost O(n). Use indexes.
Splitting off an empty half :: With `mid = 0` for two items, the recursion never ends. `length >> 1` is right.
#iq
Explain merge sort and its complexity. :: It splits the array in halves until each piece has one item, then merges sorted pieces by taking the smaller front item. There are log n levels and each costs O(n), so it's O(n log n) in every case. It needs O(n) extra space for arrays.
What makes a sort stable, and why does it matter? :: Equal items keep their original order. It matters when you sort by several things in turn, such as by name and then by department: a stable second sort keeps the names in order within each department.
How do you merge two sorted arrays when the first has free space at its end? :: I fill it from the back. I compare the last real items of both, write the larger one at the last free place, and move backwards. Nothing that's still needed gets overwritten, so it's O(n + m) time and O(1) space.
How do you sort a file that doesn't fit into memory? :: External merge sort. I read pieces that fit, sort each one and write it to disk. Then I merge the pieces, reading a small part of each at a time and using a heap to find the smallest item.
How do you count inversions in O(n log n)? :: With merge sort. When I take an item from the right half before the left half is empty, it forms an inversion with every item still waiting on the left, so I add that number to the count.
#take
- Split, sort the halves, merge.
- log n levels with n work each: O(n log n), always.
- `<=` in the merge makes it stable.
- It needs O(n) extra memory for arrays.
#check
Why does the merge use <= and not <? || It's faster || *Equal items keep their order || It avoids an endless loop || It saves memory :: Taking the left item first keeps the sort stable.
Worst case of merge sort? || O(n) || *O(n log n) || O(n²) || O(log n) :: The splitting doesn't depend on the values.
#cards
Merge sort: time and space :: O(n log n) and O(n)
Stable sort :: Equal items keep their original order
Merging two sorted arrays :: O(n + m), comparing the front items
Sorting data larger than memory :: External merge sort
#play Merge sort, level by level
function merge(a, b) {
  const out = []; let i = 0, j = 0;
  while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);
  return [...out, ...a.slice(i), ...b.slice(j)];
}
function mergeSort(a, depth = 0) {
  if (a.length <= 1) return a;
  const mid = a.length >> 1;
  const L = mergeSort(a.slice(0, mid), depth + 1), R = mergeSort(a.slice(mid), depth + 1), m = merge(L, R);
  console.log('  '.repeat(depth) + `[${L}] + [${R}] -> [${m}]`);
  return m;
}
mergeSort([5, 2, 8, 1, 9, 3, 7]);

@@ al-quick | Quick sort and quickselect | viz=partition
#why
Quick sort is the usual comparison with merge sort. Its partition step also gives you quickselect, which finds the kth largest item without sorting everything. That's a very common question.
#model
You're lining up a class by height. You pick one student and say: **shorter ones to the left, taller ones to the right**. That student is now in the right place for good. Then you do the same with each side.
#body
### Partition

Choose a **pivot**, and move everything smaller to its left:

```
function partition(a, lo, hi) {
  const r = lo + Math.floor(Math.random() * (hi - lo + 1));
  [a[r], a[hi]] = [a[hi], a[r]];            // random pivot, moved to the end
  let write = lo;
  for (let i = lo; i < hi; i++) {
    if (a[i] < a[hi]) {
      [a[i], a[write]] = [a[write], a[i]];
      write++;
    }
  }
  [a[write], a[hi]] = [a[hi], a[write]];
  return write;                             // the pivot's final place
}
```

It's the read and write pointer from the in-place lesson.

### Quick sort

```
function quickSort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return a;
  const p = partition(a, lo, hi);
  quickSort(a, lo, p - 1);
  quickSort(a, p + 1, hi);
  return a;
}
```

### Why random?

If the pivot is always the smallest or largest item, one side is empty and the other has n - 1 items. That gives n levels and O(n²). With "last item as pivot", this happens on an array that's **already sorted**, which is common in real data. A random pivot makes it very unlikely.

Many equal items cause the same problem with this partition. Splitting into three groups (smaller, equal, larger) solves it.

### Quickselect: the kth largest

After a partition you know the pivot's final position. If that's the position you want, you're done. If not, continue on **one side only**:

```
function kthLargest(a, k) {
  const want = a.length - k;                // its index in sorted order
  let lo = 0, hi = a.length - 1;
  while (true) {
    const p = partition(a, lo, hi);
    if (p === want) return a[p];
    if (p < want) lo = p + 1; else hi = p - 1;
  }
}
```

On average that's n + n/2 + n/4 + …, which is less than 2n, so O(n). The worst case is O(n²).

### Quick sort or merge sort?

| | Quick sort | Merge sort |
|---|---|---|
| Average time | O(n log n) | O(n log n) |
| Worst time | O(n²) | O(n log n) |
| Extra space | O(log n) for the stack, on average | O(n) |
| Stable | No | Yes |
| In practice | Often faster in memory | Predictable, good for lists and files |
#pit
Always using the first or last item as pivot :: Sorted input then takes O(n²). Choose at random.
Including the pivot in the recursion :: It's already in place. Use p - 1 and p + 1, or the recursion may never end.
Mixing up kth largest and its index :: The kth largest has index n - k in ascending order.
Claiming quickselect is always O(n) :: It's O(n) on average. Name the worst case as well.
#iq
How does quick sort work, and what's its worst case? :: It picks a pivot, puts smaller items to the left and larger ones to the right, and repeats on both sides. The average is O(n log n). If the pivot is always the smallest or largest item, it becomes O(n²). A random pivot makes that very unlikely.
How do you find the kth largest item? :: With quickselect: partition, compare the pivot's position with n - k, and continue on one side only. That's O(n) on average. A heap of size k gives O(n log k) and suits data that keeps arriving. Sorting is the simple fallback with O(n log n).
Why is quickselect O(n) if quick sort is O(n log n)? :: Quick sort works on both sides, so every level costs n. Quickselect continues on one side only, so the work roughly halves: n + n/2 + n/4 and so on, which adds up to less than 2n on average.
When would you prefer merge sort over quick sort? :: When I need a stable sort, a guaranteed O(n log n), or I'm sorting a linked list or data on disk. Quick sort is often faster for arrays in memory and needs less extra space.
What happens to quick sort when many items are equal? :: With a simple two-way partition, equal items all land on one side, so it can become O(n²) even with a random pivot. A three-way partition puts them in the middle, and they're never looked at again.
#take
- Partition puts the pivot in its final place.
- A random pivot protects you from sorted input.
- Quickselect follows one side: O(n) on average.
- Quick sort isn't stable, merge sort is.
#check
Quick sort with the last item as pivot is slowest on… || Random data || *Data that's already sorted || Small arrays || Data with negative numbers :: Each partition then removes only one item.
For the 2nd largest of 6 items, quickselect looks for index… || 2 || 1 || *4 || 5 :: In ascending order that's 6 - 2 = 4.
#cards
Partition :: Smaller items left, larger right, pivot in its final place
Quick sort: average and worst :: O(n log n) and O(n²)
Kth largest in O(n) on average :: Quickselect
Fix for many equal items :: Three-way partition
#play Quickselect in action
function partition(a, lo, hi) {
  const r = lo + Math.floor(Math.random() * (hi - lo + 1));
  [a[r], a[hi]] = [a[hi], a[r]];
  let write = lo;
  for (let i = lo; i < hi; i++) if (a[i] < a[hi]) { [a[i], a[write]] = [a[write], a[i]]; write++; }
  [a[write], a[hi]] = [a[hi], a[write]];
  return write;
}
function kthLargest(nums, k) {
  const a = [...nums], want = a.length - k;
  let lo = 0, hi = a.length - 1;
  while (true) {
    const p = partition(a, lo, hi);
    console.log(`pivot ${a[p]} is at index ${p}, we want ${want}:`, a.join(' '));
    if (p === want) return a[p];
    if (p < want) lo = p + 1; else hi = p - 1;
  }
}
console.log('2nd largest:', kthLargest([3, 2, 1, 5, 6, 4], 2));
// Run it again: the pivots are random, but the answer is the same.

@@ al-sorting | Sorting in practice: built-in sort, comparators and intervals
#why
You'll rarely write a sort at work, and often you don't need to in an interview either. You need to call the built-in one correctly, know what it costs, and notice when sorting makes a problem simple.
#model
Sorting is **laying out the cards on the table** before you play. It costs a moment, and then neighbours belong together: duplicates sit side by side, overlaps touch, and the smallest is at the front.
#body
### Use the built-in sort correctly

```
[10, 9, 1].sort();                          // [1, 10, 9]: compared as text!
[10, 9, 1].sort((a, b) => a - b);           // [1, 9, 10]

people.sort((a, b) => b.age - a.age || a.name.localeCompare(b.name));   // oldest first, then by name
```

`sort` changes the array. Use `toSorted`, or copy it first, to keep the original.

Python uses a key instead of a comparison:

```
people.sort(key=lambda p: (-p.age, p.name))
ordered = sorted(people, key=lambda p: p.age)     # a new list
```

Both languages have a **stable** built-in sort with O(n log n) in the worst case for the common engines. Python uses Timsort or a close relative of it, and so does V8.

### Which sort for what?

| Sort | Time | Extra space | Stable | Good for |
|---|---|---|---|---|
| Insertion | O(n²), O(n) if nearly sorted | O(1) | Yes | Small or nearly sorted arrays |
| Merge | O(n log n) | O(n) | Yes | Lists, files, stable results |
| Quick | O(n log n) average | O(log n) | No | Arrays in memory |
| Heap | O(n log n) | O(1) | No | Guaranteed time with little memory |
| Counting | O(n + k) | O(k) | Yes, with the usual version | Whole numbers in a small range k |

Sorting by comparing items can't beat O(n log n) in the worst case. Counting sort is faster because it doesn't compare: it uses the value as an index.

### Intervals

Meetings, bookings and time ranges nearly always start with "sort by start".

```
function mergeIntervals(list) {
  const out = [];
  for (const [start, end] of [...list].sort((a, b) => a[0] - b[0])) {
    const last = out[out.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}
```

**Can one person attend all meetings?** Sort by start, and check that no meeting starts before the previous one ends.

**How many rooms are needed?** Sort all the starts and all the ends separately. Go through the starts: if the earliest end has passed, a room is free again. Otherwise you need one more.

**The most meetings that fit in one room?** Sort by **end**, and always take the next one that starts after the last one you took.
#pit
Sorting numbers without a comparator in JavaScript :: They're compared as text. Pass `(a, b) => a - b`.
Returning true or false from a comparator :: `(a, b) => a > b` isn't valid. Return a negative number, zero or a positive number.
Sorting the caller's array by accident :: `sort` changes it. Copy it first, or use `toSorted` or `sorted`.
Using Math.max wrongly in merged intervals :: `[1,10]` followed by `[2,3]` must stay `[1,10]`. Take the larger end.
#iq
What does [10, 9, 1].sort() return in JavaScript, and why? :: [1, 10, 9]. Without a comparator, the items are turned into strings and compared as text, and "10" comes before "9". Passing (a, b) => a - b compares them as numbers.
Which algorithm does the built-in sort use? :: Python uses Timsort, or a close relative in newer versions, and V8 uses Timsort for JavaScript arrays. It's a mix of merge sort and insertion sort that uses parts that are already in order. It's stable and O(n log n) in the worst case, and close to O(n) on nearly sorted data.
Can any sort be faster than O(n log n)? :: Not if it only compares items. Counting and radix sort can, because they use the value itself as an index. Counting sort is O(n + k), so it only makes sense when the range k is small.
How do you merge overlapping intervals? :: I sort by start, then go through once. If an interval starts before the last merged one ends, I extend that end to the larger of the two. Otherwise I add a new interval. It's O(n log n) because of the sort.
How many meeting rooms are needed? :: The largest number of meetings at the same time. I sort the starts and the ends separately. For each start, if the earliest unused end is at or before it, that room is reused, otherwise I add one. That's O(n log n).
When is insertion sort a good choice? :: For small or nearly sorted arrays. It has little overhead, needs no extra memory and is close to O(n) when only a few items are out of place. That's why real sort implementations use it for short pieces.
#take
- Pass a comparator for numbers in JavaScript.
- Built-in sorts are stable and O(n log n).
- Sort intervals by start to merge them, and by end to fit in the most.
- Counting sort beats O(n log n) for small ranges of whole numbers.
#check
To fit the most meetings into one room, sort by… || Start || Length || *End || Title :: The meeting that ends first leaves the most time for the others.
Which sort suits a million ages between 0 and 120? || Quick sort || *Counting sort || Insertion sort || Bubble sort :: The range is tiny, so it's O(n + 121).
#cards
`[10, 9, 1].sort()` in JavaScript :: [1, 10, 9], compared as text
Merge intervals: sort by :: Start
Most meetings in one room: sort by :: End
Lower limit for sorting by comparison :: O(n log n)
Counting sort :: O(n + k), for whole numbers in a small range
#play Meeting rooms
function rooms(meetings) {
  const starts = meetings.map(m => m[0]).sort((a, b) => a - b);
  const ends = meetings.map(m => m[1]).sort((a, b) => a - b);
  let used = 0, e = 0;
  for (const s of starts) {
    if (ends[e] <= s) e++;       // a room is free again
    else used++;                 // one more room
  }
  return used;
}
console.log(rooms([[9, 10], [9, 12], [10, 11], [11, 13]]));   // 2
console.log(rooms([[9, 12], [10, 13], [11, 14]]));            // 3
console.log(rooms([[9, 10], [10, 11]]));                      // 1

console.log([10, 9, 1].sort(), [10, 9, 1].sort((a, b) => a - b));
