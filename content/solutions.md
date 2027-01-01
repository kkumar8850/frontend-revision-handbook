<!-- More ways to solve the DSA problems, in the order they are shown. solutions_build.js reads this file.
"= name | time | space" is the solution that is already in problems.js. "+ name | time | space | flag" is another one.
A * before a name marks the one to aim for, when that isn't the "=" one. The flags say what happens in the large test:
slow (takes too long), deep (too many nested calls) and rule (breaks a rule that a test checks). slow-py or rule-js: only in that language. tests/solutions.test.js runs every version. -->
## two-sum
+ Two loops | O(n²) | O(1) | slow
Try every pair. It needs no extra memory and is a fair first sentence in an interview, as long as you say why you move on.
```js
function twoSum(nums, target) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) return [i, j];
    }
  }
}
```
```py
def two_sum(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
```
+ Sort, then two pointers | O(n log n) | O(n)
Sort the indexes by value and close in from both ends. The extra space is only for the original indexes. When the input is already sorted, this becomes O(n) time and O(1) space, which is the follow-up question.
```js
function twoSum(nums, target) {
  const order = nums.map((_, i) => i).sort((a, b) => nums[a] - nums[b]);
  let l = 0, r = nums.length - 1;
  while (l < r) {
    const sum = nums[order[l]] + nums[order[r]];
    if (sum === target) return [order[l], order[r]].sort((a, b) => a - b);
    if (sum < target) l++;
    else r--;
  }
}
```
```py
def two_sum(nums, target):
    order = sorted(range(len(nums)), key=lambda i: nums[i])
    l, r = 0, len(nums) - 1
    while l < r:
        total = nums[order[l]] + nums[order[r]]
        if total == target:
            return sorted([order[l], order[r]])
        if total < target:
            l += 1
        else:
            r -= 1
```
= Hash map in one pass | O(n) | O(n)
## valid-parentheses
+ Remove pairs until none are left | O(n²) | O(n)
Each round deletes the innermost pairs. It's easy to explain, but a deeply nested string needs n / 2 rounds, and each one copies the string.
```js
function isValid(s) {
  let before;
  do {
    before = s;
    s = s.replace('()', '').replace('[]', '').replace('{}', '');
  } while (s !== before);
  return s === '';
}
```
```py
def is_valid(s):
    before = None
    while s != before:
        before = s
        s = s.replace("()", "").replace("[]", "").replace("{}", "")
    return s == ""
```
= Stack | O(n) | O(n)
## longest-substring
+ Restart at every position | O(n · a) | O(a)
From each start, extend until a character repeats. Here a is the number of different characters, because no run can be longer than that. With a large alphabet this comes close to O(n²).
```js
function lengthOfLongestSubstring(s) {
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    const seen = new Set();
    for (let j = i; j < s.length && !seen.has(s[j]); j++) seen.add(s[j]);
    best = Math.max(best, seen.size);
  }
  return best;
}
```
```py
def length_of_longest_substring(s):
    best = 0
    for i in range(len(s)):
        seen = set()
        for j in range(i, len(s)):
            if s[j] in seen:
                break
            seen.add(s[j])
        best = max(best, len(seen))
    return best
```
+ Window with a set | O(n) | O(a)
On a repeat, move the left edge one step at a time and remove what leaves the window. Each character enters and leaves once. This is the general sliding window pattern, so it's the easier one to remember.
```js
function lengthOfLongestSubstring(s) {
  const inside = new Set();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    while (inside.has(s[right])) inside.delete(s[left++]);
    inside.add(s[right]);
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```
```py
def length_of_longest_substring(s):
    inside = set()
    left = best = 0
    for right, ch in enumerate(s):
        while ch in inside:
            inside.remove(s[left])
            left += 1
        inside.add(ch)
        best = max(best, right - left + 1)
    return best
```
= Window that jumps, with a map | O(n) | O(a)
## max-subarray
+ Every start, running sum | O(n²) | O(1) | slow
Fix the start and keep adding. Already better than three loops, which would add up every run from scratch in O(n³).
```js
function maxSubArray(nums) {
  let best = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    let sum = 0;
    for (let j = i; j < nums.length; j++) {
      sum += nums[j];
      best = Math.max(best, sum);
    }
  }
  return best;
}
```
```py
def max_sub_array(nums):
    best = float("-inf")
    for i in range(len(nums)):
        total = 0
        for j in range(i, len(nums)):
            total += nums[j]
            best = max(best, total)
    return best
```
+ Divide and conquer | O(n log n) | O(log n)
The best run is in the left half, in the right half, or crosses the middle. Slower than Kadane, but interviewers ask for it as a follow-up.
```js
function maxSubArray(nums) {
  const solve = (lo, hi) => {
    if (lo === hi) return nums[lo];
    const mid = (lo + hi) >> 1;
    let left = -Infinity, right = -Infinity;
    for (let i = mid, sum = 0; i >= lo; i--) left = Math.max(left, sum += nums[i]);
    for (let i = mid + 1, sum = 0; i <= hi; i++) right = Math.max(right, sum += nums[i]);
    return Math.max(left + right, solve(lo, mid), solve(mid + 1, hi));
  };
  return solve(0, nums.length - 1);
}
```
```py
from itertools import accumulate

def max_sub_array(nums):
    def solve(lo, hi):
        if lo == hi:
            return nums[lo]
        mid = (lo + hi) // 2
        left = max(accumulate(nums[i] for i in range(mid, lo - 1, -1)))
        right = max(accumulate(nums[i] for i in range(mid + 1, hi + 1)))
        return max(left + right, solve(lo, mid), solve(mid + 1, hi))
    return solve(0, len(nums) - 1)
```
= Kadane's algorithm | O(n) | O(1)
## py-palindrome
+ Clean the text and reverse it | O(n) | O(n)
Two lines and hard to get wrong. It copies the text, which is what the two pointers avoid.
```js
function isPalindrome(s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  return clean === [...clean].reverse().join('');
}
```
```py
def is_palindrome(s):
    clean = [c.lower() for c in s if c.isalnum()]
    return clean == clean[::-1]
```
= Two pointers | O(n) | O(1)
## py-group-anagrams
+ Compare with every group | O(n² · k log k) | O(n · k)
For each word, look for a group whose first word is an anagram. It works without a map, and shows what the map saves you.
```js
function groupAnagrams(words) {
  const same = (a, b) => [...a].sort().join('') === [...b].sort().join('');
  const groups = [];
  for (const word of words) {
    const group = groups.find(g => same(g[0], word));
    if (group) group.push(word);
    else groups.push([word]);
  }
  return groups;
}
```
```py
def group_anagrams(words):
    groups = []
    for word in words:
        for group in groups:
            if sorted(group[0]) == sorted(word):
                group.append(word)
                break
        else:
            groups.append([word])
    return groups
```
= Sorted letters as the key | O(n · k log k) | O(n · k)
+ *Letter counts as the key | O(n · k) | O(n · k)
Counting 26 letters replaces the sort. For short words the sorted key is often just as fast, so mention this one when the words can be long.
```js
function groupAnagrams(words) {
  const groups = new Map();
  for (const word of words) {
    const count = new Array(26).fill(0);
    for (const ch of word) count[ch.charCodeAt(0) - 97]++;
    const key = count.join(',');         // the comma keeps 1,11 and 11,1 apart
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return [...groups.values()];
}
```
```py
from collections import defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for word in words:
        count = [0] * 26
        for ch in word:
            count[ord(ch) - ord("a")] += 1
        groups[tuple(count)].append(word)
    return list(groups.values())
```
## py-top-k
= Count, then take the largest | O(n log n) | O(n)
+ *Bucket sort by count | O(n) | O(n)
A value appears at most n times, so a list of n + 1 buckets can hold the values by count. Reading the buckets from the back gives the most frequent first, with no sorting at all.
```js
function topKFrequent(nums, k) {
  const count = new Map();
  for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1);
  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [value, times] of count) buckets[times].push(value);
  const out = [];
  for (let times = nums.length; out.length < k; times--) out.push(...buckets[times]);
  return out.slice(0, k);
}
```
```py
from collections import Counter

def top_k_frequent(nums, k):
    buckets = [[] for _ in range(len(nums) + 1)]
    for value, times in Counter(nums).items():
        buckets[times].append(value)
    out = []
    for times in range(len(nums), 0, -1):
        out.extend(buckets[times])
        if len(out) >= k:
            break
    return out[:k]
```
## contains-duplicate
+ Compare every pair | O(n²) | O(1) | slow
No extra memory, but far too slow for a large array.
```js
function hasDuplicate(nums) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] === nums[j]) return true;
    }
  }
  return false;
}
```
```py
def has_duplicate(nums):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False
```
+ Sort and compare neighbours | O(n log n) | O(n)
After sorting, equal values stand next to each other. The O(n) is for the copy. If you may change the input, sorting it in place needs less memory than a set.
```js
function hasDuplicate(nums) {
  const sorted = [...nums].sort((a, b) => a - b);
  return sorted.some((x, i) => i > 0 && x === sorted[i - 1]);
}
```
```py
def has_duplicate(nums):
    ordered = sorted(nums)
    return any(a == b for a, b in zip(ordered, ordered[1:]))
```
= Set of seen values | O(n) | O(n)
## buy-sell-stock
+ Every pair of days | O(n²) | O(1) | slow
Buy on each day and try every later day to sell.
```js
function maxProfit(prices) {
  let best = 0;
  for (let i = 0; i < prices.length; i++) {
    for (let j = i + 1; j < prices.length; j++) best = Math.max(best, prices[j] - prices[i]);
  }
  return best;
}
```
```py
def max_profit(prices):
    best = 0
    for i in range(len(prices)):
        for j in range(i + 1, len(prices)):
            best = max(best, prices[j] - prices[i])
    return best
```
+ Kadane on the daily changes | O(n) | O(1)
The profit of a trade is the sum of the daily changes between the two days. So the best trade is the largest sum of neighbouring changes, the same problem as Maximum subarray.
```js
function maxProfit(prices) {
  let here = 0, best = 0;
  for (let i = 1; i < prices.length; i++) {
    here = Math.max(0, here + prices[i] - prices[i - 1]);
    best = Math.max(best, here);
  }
  return best;
}
```
```py
def max_profit(prices):
    here = best = 0
    for i in range(1, len(prices)):
        here = max(0, here + prices[i] - prices[i - 1])
        best = max(best, here)
    return best
```
= Remember the lowest price | O(n) | O(1)
## move-zeroes
+ Copy, then write back | O(n) | O(n)
Collect the non-zero values and fill the rest with zeroes. Clear, but it uses a second array, which the question usually forbids.
```js
function moveZeroes(nums) {
  const kept = nums.filter(x => x !== 0);
  for (let i = 0; i < nums.length; i++) nums[i] = i < kept.length ? kept[i] : 0;
}
```
```py
def move_zeroes(nums):
    kept = [x for x in nums if x != 0]
    nums[:] = kept + [0] * (len(nums) - len(kept))
```
= Read and write pointers | O(n) | O(1)
## rotate-array
+ One step at a time | O(n · k) | O(1)
Take the last item off and put it in front, k times. Every step moves the whole array.
```js
function rotate(nums, k) {
  if (nums.length === 0) return;
  for (let step = 0; step < k % nums.length; step++) nums.unshift(nums.pop());
}
```
```py
def rotate(nums, k):
    if not nums:
        return
    for _ in range(k % len(nums)):
        nums.insert(0, nums.pop())
```
+ Second array | O(n) | O(n)
Item i ends up at (i + k) % n. The easiest version to get right, and a good start before you save the memory.
```js
function rotate(nums, k) {
  const old = [...nums], n = nums.length;
  for (let i = 0; i < n; i++) nums[(i + k) % n] = old[i];
}
```
```py
def rotate(nums, k):
    old, n = nums[:], len(nums)
    for i in range(n):
        nums[(i + k) % n] = old[i]
```
= Reverse three times | O(n) | O(1)
## product-except-self
+ Multiply all the others | O(n²) | O(1) | slow
For each position, multiply everything else. The space doesn't count the result.
```js
function productExceptSelf(nums) {
  return nums.map((_, i) => {
    let product = 1;
    for (let j = 0; j < nums.length; j++) if (j !== i) product *= nums[j];
    return product + 0;                  // turns -0 into 0
  });
}
```
```py
def product_except_self(nums):
    out = []
    for i in range(len(nums)):
        product = 1
        for j in range(len(nums)):
            if j != i:
                product *= nums[j]
        out.append(product)
    return out
```
+ Prefix and suffix arrays | O(n) | O(n)
Keep the product of everything to the left and of everything to the right. The answer is the two multiplied. Write this one first, then notice that one running number can replace each array.
```js
function productExceptSelf(nums) {
  const n = nums.length;
  const left = new Array(n).fill(1), right = new Array(n).fill(1);
  for (let i = 1; i < n; i++) left[i] = left[i - 1] * nums[i - 1];
  for (let i = n - 2; i >= 0; i--) right[i] = right[i + 1] * nums[i + 1];
  return nums.map((_, i) => left[i] * right[i] + 0);
}
```
```py
def product_except_self(nums):
    n = len(nums)
    left, right = [1] * n, [1] * n
    for i in range(1, n):
        left[i] = left[i - 1] * nums[i - 1]
    for i in range(n - 2, -1, -1):
        right[i] = right[i + 1] * nums[i + 1]
    return [l * r for l, r in zip(left, right)]
```
= Two passes over the result | O(n) | O(1)
## subarray-sum-k
+ Every start, running sum | O(n²) | O(1) | slow
Fix the start and add one item at a time. Don't stop when the sum reaches k: with zeroes or negative numbers, a longer run can match again.
```js
function subarraySum(nums, k) {
  let count = 0;
  for (let i = 0; i < nums.length; i++) {
    let sum = 0;
    for (let j = i; j < nums.length; j++) {
      sum += nums[j];
      if (sum === k) count++;
    }
  }
  return count;
}
```
```py
def subarray_sum(nums, k):
    count = 0
    for i in range(len(nums)):
        total = 0
        for j in range(i, len(nums)):
            total += nums[j]
            if total == k:
                count += 1
    return count
```
= Prefix sums in a map | O(n) | O(n)
## min-subarray-len
+ Every start, running sum | O(n²) | O(1) | slow
From each start, add items until the target is reached.
```js
function minSubarrayLen(target, nums) {
  let best = Infinity;
  for (let i = 0; i < nums.length; i++) {
    let sum = 0;
    for (let j = i; j < nums.length; j++) {
      sum += nums[j];
      if (sum >= target) { best = Math.min(best, j - i + 1); break; }
    }
  }
  return best === Infinity ? 0 : best;
}
```
```py
def min_subarray_len(target, nums):
    best = float("inf")
    for i in range(len(nums)):
        total = 0
        for j in range(i, len(nums)):
            total += nums[j]
            if total >= target:
                best = min(best, j - i + 1)
                break
    return 0 if best == float("inf") else best
```
+ Prefix sums and binary search | O(n log n) | O(n)
All values are positive, so the prefix sums only go up and can be searched. Interviewers ask for this O(n log n) version as a follow-up.
```js
function minSubarrayLen(target, nums) {
  const pre = [0];
  for (const x of nums) pre.push(pre[pre.length - 1] + x);
  let best = Infinity;
  for (let i = 0; i < nums.length; i++) {
    let lo = i + 1, hi = pre.length;     // first end with pre[end] - pre[i] >= target
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (pre[mid] - pre[i] >= target) hi = mid;
      else lo = mid + 1;
    }
    if (lo < pre.length) best = Math.min(best, lo - i);
  }
  return best === Infinity ? 0 : best;
}
```
```py
from bisect import bisect_left
from itertools import accumulate

def min_subarray_len(target, nums):
    pre = [0, *accumulate(nums)]
    best = float("inf")
    for i in range(len(nums)):
        end = bisect_left(pre, pre[i] + target)
        if end < len(pre):
            best = min(best, end - i)
    return 0 if best == float("inf") else best
```
= Sliding window | O(n) | O(1)
## container-water
+ Every pair of walls | O(n²) | O(1) | slow
Work out the area for every two walls and keep the largest.
```js
function maxArea(heights) {
  let best = 0;
  for (let i = 0; i < heights.length; i++) {
    for (let j = i + 1; j < heights.length; j++) {
      best = Math.max(best, (j - i) * Math.min(heights[i], heights[j]));
    }
  }
  return best;
}
```
```py
def max_area(heights):
    best = 0
    for i in range(len(heights)):
        for j in range(i + 1, len(heights)):
            best = max(best, (j - i) * min(heights[i], heights[j]))
    return best
```
= Two pointers | O(n) | O(1)
## three-sum
+ Three loops | O(n³) | O(1) | slow
Sorted input and the three skips keep duplicates out. The space doesn't count the sorted copy or the result.
```js
function threeSum(nums) {
  const a = [...nums].sort((x, y) => x - y), n = a.length, out = [];
  for (let i = 0; i < n; i++) {
    if (i > 0 && a[i] === a[i - 1]) continue;
    for (let j = i + 1; j < n; j++) {
      if (j > i + 1 && a[j] === a[j - 1]) continue;
      for (let k = j + 1; k < n; k++) {
        if (k > j + 1 && a[k] === a[k - 1]) continue;
        if (a[i] + a[j] + a[k] === 0) out.push([a[i], a[j], a[k]]);
      }
    }
  }
  return out;
}
```
```py
def three_sum(nums):
    a, out = sorted(nums), []
    n = len(a)
    for i in range(n):
        if i > 0 and a[i] == a[i - 1]:
            continue
        for j in range(i + 1, n):
            if j > i + 1 and a[j] == a[j - 1]:
                continue
            for k in range(j + 1, n):
                if k > j + 1 and a[k] == a[k - 1]:
                    continue
                if a[i] + a[j] + a[k] == 0:
                    out.append([a[i], a[j], a[k]])
    return out
```
+ Two sum with a set, for each number | O(n²) | O(n)
Fix one number, then solve Two sum for the rest. The same speed class as two pointers, but it needs a set and more care with duplicates.
```js
function threeSum(nums) {
  const a = [...nums].sort((x, y) => x - y), out = [];
  for (let i = 0; i < a.length && a[i] <= 0; i++) {
    if (i > 0 && a[i] === a[i - 1]) continue;
    const seen = new Set(), used = new Set();
    for (let j = i + 1; j < a.length; j++) {
      const need = -a[i] - a[j];
      if (seen.has(need) && !used.has(a[j])) {
        out.push([a[i], need, a[j]]);
        used.add(a[j]);
      }
      seen.add(a[j]);
    }
  }
  return out;
}
```
```py
def three_sum(nums):
    a, out = sorted(nums), []
    for i, x in enumerate(a):
        if x > 0:
            break
        if i > 0 and x == a[i - 1]:
            continue
        seen, used = set(), set()
        for y in a[i + 1:]:
            need = -x - y
            if need in seen and y not in used:
                out.append([x, need, y])
                used.add(y)
            seen.add(y)
    return out
```
= Sort and two pointers | O(n²) | O(n)
## merge-intervals
+ Absorb every overlap | O(n²) | O(n)
Take the intervals in any order. Each new one swallows all earlier ones it touches. It needs no sorting up front, but compares each interval with all the others.
```js
function merge(intervals) {
  let out = [];
  for (let [start, end] of intervals) {
    const apart = [];
    for (const [s, e] of out) {
      if (e < start || s > end) apart.push([s, e]);
      else { start = Math.min(start, s); end = Math.max(end, e); }
    }
    out = [...apart, [start, end]];
  }
  return out.sort((a, b) => a[0] - b[0]);
}
```
```py
def merge(intervals):
    out = []
    for start, end in intervals:
        apart = []
        for s, e in out:
            if e < start or s > end:
                apart.append([s, e])
            else:
                start, end = min(start, s), max(end, e)
        out = apart + [[start, end]]
    return sorted(out)
```
= Sort, then sweep | O(n log n) | O(n)
## binary-search
+ Linear scan | O(n) | O(1) | rule
Works on unsorted input too, and for a handful of items it's as fast as anything. It ignores that the array is sorted.
```js
function binarySearch(nums, target) {
  for (let i = 0; i < nums.length; i++) if (nums[i] === target) return i;
  return -1;
}
```
```py
def binary_search(nums, target):
    for i, x in enumerate(nums):
        if x == target:
            return i
    return -1
```
+ Recursive | O(log n) | O(log n)
The same halving, written as a function that calls itself. The space is the call stack. Pass the borders along, because slicing the array would make it O(n).
```js
function binarySearch(nums, target, lo = 0, hi = nums.length - 1) {
  if (lo > hi) return -1;
  const mid = (lo + hi) >> 1;
  if (nums[mid] === target) return mid;
  return nums[mid] < target
    ? binarySearch(nums, target, mid + 1, hi)
    : binarySearch(nums, target, lo, mid - 1);
}
```
```py
def binary_search(nums, target, lo=0, hi=None):
    if hi is None:
        hi = len(nums) - 1
    if lo > hi:
        return -1
    mid = (lo + hi) // 2
    if nums[mid] == target:
        return mid
    if nums[mid] < target:
        return binary_search(nums, target, mid + 1, hi)
    return binary_search(nums, target, lo, mid - 1)
```
= Loop | O(log n) | O(1)
## py-merge-sorted
+ Join and sort | O((n + m) log(n + m)) | O(n + m) | rule
One line, and fine in real code. In an interview it hides the point, because it doesn't use that both lists are sorted.
```js
function mergeSorted(a, b) {
  return [...a, ...b].sort((x, y) => x - y);
}
```
```py
def merge_sorted(a, b):
    return sorted(a + b)
```
= Two pointers | O(n + m) | O(n + m)
## first-last-position
+ Scan once | O(n) | O(1) | rule-js
Remember the first and the latest match. Correct, but the question asks for O(log n).
```js
function searchRange(nums, target) {
  let first = -1, last = -1;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] !== target) continue;
    if (first === -1) first = i;
    last = i;
  }
  return [first, last];
}
```
```py
def search_range(nums, target):
    first = last = -1
    for i, x in enumerate(nums):
        if x == target:
            if first == -1:
                first = i
            last = i
    return [first, last]
```
= Two binary searches | O(log n) | O(1)
## search-rotated
+ Linear scan | O(n) | O(1)
It ignores that the array is almost sorted. Name it, then improve it.
```js
function searchRotated(nums, target) {
  return nums.indexOf(target);
}
```
```py
def search_rotated(nums, target):
    for i, x in enumerate(nums):
        if x == target:
            return i
    return -1
```
+ Find the smallest item first | O(log n) | O(1)
One binary search finds where the array was cut. A second, normal one treats it as sorted and shifts every index. Two simple searches are easier to get right than one with many cases.
```js
function searchRotated(nums, target) {
  const n = nums.length;
  let lo = 0, hi = n - 1;
  while (lo < hi) {                      // index of the smallest item
    const mid = (lo + hi) >> 1;
    if (nums[mid] > nums[hi]) lo = mid + 1;
    else hi = mid;
  }
  const cut = lo;
  lo = 0;
  hi = n - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1, real = (mid + cut) % n;
    if (nums[real] === target) return real;
    if (nums[real] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
```
```py
def search_rotated(nums, target):
    n = len(nums)
    lo, hi = 0, n - 1
    while lo < hi:                       # index of the smallest item
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    cut = lo
    lo, hi = 0, n - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        real = (mid + cut) % n
        if nums[real] == target:
            return real
        if nums[real] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
```
= One search, find the sorted half | O(log n) | O(1)
## min-reading-speed
+ Try every speed | O(n · m) | O(1) | slow
Start at 1 and stop at the first speed that is fast enough. m is the largest pile, which can be a billion.
```js
function minSpeed(piles, hours) {
  for (let speed = 1; ; speed++) {
    let total = 0;
    for (const p of piles) total += Math.ceil(p / speed);
    if (total <= hours) return speed;
  }
}
```
```py
def min_speed(piles, hours):
    speed = 1
    while sum((p + speed - 1) // speed for p in piles) > hours:
        speed += 1
    return speed
```
= Binary search on the answer | O(n log m) | O(1)
## merge-sort
= Top down, recursive | O(n log n) | O(n)
+ Bottom up, with loops | O(n log n) | O(n)
Merge runs of length 1, then 2, then 4. The same work without recursion, and the way to sort data that doesn't fit in memory.
```js
function mergeSort(nums) {
  let from = [...nums], to = new Array(nums.length);
  const n = nums.length;
  for (let size = 1; size < n; size *= 2) {
    for (let lo = 0; lo < n; lo += 2 * size) {
      const mid = Math.min(lo + size, n), hi = Math.min(lo + 2 * size, n);
      let i = lo, j = mid;
      for (let k = lo; k < hi; k++) {
        if (i < mid && (j >= hi || from[i] <= from[j])) to[k] = from[i++];
        else to[k] = from[j++];
      }
    }
    [from, to] = [to, from];
  }
  return from;
}
```
```py
def merge_sort(nums):
    src, dst = list(nums), [None] * len(nums)
    n, size = len(nums), 1
    while size < n:
        for lo in range(0, n, 2 * size):
            mid, hi = min(lo + size, n), min(lo + 2 * size, n)
            i, j = lo, mid
            for k in range(lo, hi):
                if i < mid and (j >= hi or src[i] <= src[j]):
                    dst[k] = src[i]
                    i += 1
                else:
                    dst[k] = src[j]
                    j += 1
        src, dst = dst, src
        size *= 2
    return src
```
## kth-largest
+ Sort | O(n log n) | O(n)
Sort a copy and pick. For most real code this is the right answer, because it's short and the library sort is fast.
```js
function kthLargest(nums, k) {
  return [...nums].sort((a, b) => b - a)[k - 1];
}
```
```py
def kth_largest(nums, k):
    return sorted(nums, reverse=True)[k - 1]
```
+ Min-heap of size k | O(n log k) | O(k)
Keep the k largest values seen so far. The smallest of them is on top, and it's the answer at the end. Use it when data keeps arriving or doesn't fit in memory. JavaScript has no heap, so you write a small one.
```js
function kthLargest(nums, k) {
  const heap = [];
  const swap = (i, j) => { [heap[i], heap[j]] = [heap[j], heap[i]]; };
  const up = i => {
    while (i > 0 && heap[(i - 1) >> 1] > heap[i]) { swap(i, (i - 1) >> 1); i = (i - 1) >> 1; }
  };
  const down = i => {
    while (true) {
      let small = i;
      for (const child of [2 * i + 1, 2 * i + 2]) if (heap[child] < heap[small]) small = child;
      if (small === i) return;
      swap(i, small);
      i = small;
    }
  };
  for (const x of nums) {
    if (heap.length < k) { heap.push(x); up(heap.length - 1); }
    else if (x > heap[0]) { heap[0] = x; down(0); }
  }
  return heap[0];
}
```
```py
import heapq

def kth_largest(nums, k):
    heap = []
    for x in nums:
        if len(heap) < k:
            heapq.heappush(heap, x)
        elif x > heap[0]:
            heapq.heapreplace(heap, x)
    return heap[0]
```
= Quickselect | O(n) on average | O(n)
## sort-colors
+ Count, then write | O(n) | O(1)
Count the 0s, 1s and 2s, then fill the array. Two passes. It works because the values carry nothing else. With objects to sort by colour, you need the swaps.
```js
function sortColors(nums) {
  const count = [0, 0, 0];
  for (const x of nums) count[x]++;
  let i = 0;
  for (let color = 0; color < 3; color++) {
    for (let n = 0; n < count[color]; n++) nums[i++] = color;
  }
}
```
```py
def sort_colors(nums):
    count = [0, 0, 0]
    for x in nums:
        count[x] += 1
    i = 0
    for color in range(3):
        for _ in range(count[color]):
            nums[i] = color
            i += 1
```
= Three pointers, one pass | O(n) | O(1)
## climb-stairs
+ Plain recursion | O(2ⁿ) | O(n) | slow
The rule written down directly. It works out the same steps again and again, which is what to point out next.
```js
function climbStairs(n) {
  if (n <= 1) return 1;
  return climbStairs(n - 1) + climbStairs(n - 2);
}
```
```py
def climb_stairs(n):
    if n <= 1:
        return 1
    return climb_stairs(n - 1) + climb_stairs(n - 2)
```
+ Recursion with memory | O(n) | O(n)
The same rule, but each step is worked out once and remembered. From here, the loop is a small change.
```js
function climbStairs(n, memo = new Map()) {
  if (n <= 1) return 1;
  if (!memo.has(n)) memo.set(n, climbStairs(n - 1, memo) + climbStairs(n - 2, memo));
  return memo.get(n);
}
```
```py
from functools import lru_cache

@lru_cache(maxsize=None)
def climb_stairs(n):
    if n <= 1:
        return 1
    return climb_stairs(n - 1) + climb_stairs(n - 2)
```
= Two variables | O(n) | O(1)
## reverse-list
+ Stack of nodes | O(n) | O(n)
Put every node on a stack and link them again as they come off. Easy to draw, but it uses memory that the arrows make unnecessary.
```js
function reverseList(head) {
  const stack = [];
  for (let node = head; node; node = node.next) stack.push(node);
  const dummy = new ListNode(0);
  let tail = dummy;
  while (stack.length) { tail.next = stack.pop(); tail = tail.next; }
  tail.next = null;
  return dummy.next;
}
```
```py
def reverse_list(head):
    stack = []
    while head:
        stack.append(head)
        head = head.next
    dummy = tail = ListNode()
    while stack:
        tail.next = stack.pop()
        tail = tail.next
    tail.next = None
    return dummy.next
```
+ Recursive | O(n) | O(n) | deep
Reverse the rest, then hang this node on its end. Interviewers like to ask for it. The call stack grows with the list, so a very long list fails.
```js
function reverseList(head) {
  if (!head || !head.next) return head;
  const first = reverseList(head.next);
  head.next.next = head;
  head.next = null;
  return first;
}
```
```py
def reverse_list(head):
    if head is None or head.next is None:
        return head
    first = reverse_list(head.next)
    head.next.next = head
    head.next = None
    return first
```
= Three pointers | O(n) | O(1)
## merge-two-lists
+ Recursive | O(n + m) | O(n + m) | deep
The smaller head comes first, followed by the merge of everything else. Short and clear, but one call for each node.
```js
function mergeTwoLists(list1, list2) {
  if (!list1 || !list2) return list1 ?? list2;
  if (list1.val <= list2.val) {
    list1.next = mergeTwoLists(list1.next, list2);
    return list1;
  }
  list2.next = mergeTwoLists(list1, list2.next);
  return list2;
}
```
```py
def merge_two_lists(list1, list2):
    if list1 is None or list2 is None:
        return list1 or list2
    if list1.val <= list2.val:
        list1.next = merge_two_lists(list1.next, list2)
        return list1
    list2.next = merge_two_lists(list1, list2.next)
    return list2
```
= Dummy node and a loop | O(n + m) | O(1)
## linked-list-cycle
+ Set of visited nodes | O(n) | O(n)
The first node you meet twice proves the loop, and it's also where the loop starts. Store the nodes, not their values.
```js
function hasCycle(head) {
  const seen = new Set();
  for (let node = head; node; node = node.next) {
    if (seen.has(node)) return true;
    seen.add(node);
  }
  return false;
}
```
```py
def has_cycle(head):
    seen = set()
    while head:
        if head in seen:
            return True
        seen.add(head)
        head = head.next
    return False
```
= Slow and fast pointers | O(n) | O(1)
## remove-nth-from-end
+ Nodes in an array | O(n) | O(n)
With all nodes in an array, the one before the target is a simple index.
```js
function removeNthFromEnd(head, n) {
  const nodes = [new ListNode(0, head)];
  for (let node = head; node; node = node.next) nodes.push(node);
  const before = nodes[nodes.length - n - 1];
  before.next = before.next.next;
  return nodes[0].next;
}
```
```py
def remove_nth_from_end(head, n):
    nodes = [ListNode(0, head)]
    while head:
        nodes.append(head)
        head = head.next
    before = nodes[-n - 1]
    before.next = before.next.next
    return nodes[0].next
```
+ Count first | O(n) | O(1)
Walk once for the length, then again to the node before the target. The same cost as one pass with two pointers, and easier to explain.
```js
function removeNthFromEnd(head, n) {
  let length = 0;
  for (let node = head; node; node = node.next) length++;
  const dummy = new ListNode(0, head);
  let before = dummy;
  for (let i = 0; i < length - n; i++) before = before.next;
  before.next = before.next.next;
  return dummy.next;
}
```
```py
def remove_nth_from_end(head, n):
    length, node = 0, head
    while node:
        length += 1
        node = node.next
    dummy = before = ListNode(0, head)
    for _ in range(length - n):
        before = before.next
    before.next = before.next.next
    return dummy.next
```
= Two pointers, n apart | O(n) | O(1)
## middle-of-list
+ Nodes in an array | O(n) | O(n)
Copy the nodes and take the one in the middle.
```js
function middleNode(head) {
  const nodes = [];
  for (let node = head; node; node = node.next) nodes.push(node);
  return nodes[nodes.length >> 1] ?? null;
}
```
```py
def middle_node(head):
    nodes = []
    while head:
        nodes.append(head)
        head = head.next
    return nodes[len(nodes) // 2] if nodes else None
```
+ Count, then walk half | O(n) | O(1)
Two passes and no extra memory. It does the same number of steps as the slow and fast pointers.
```js
function middleNode(head) {
  let n = 0;
  for (let node = head; node; node = node.next) n++;
  let node = head;
  for (let i = 0; i < n >> 1; i++) node = node.next;
  return node;
}
```
```py
def middle_node(head):
    n, node = 0, head
    while node:
        n += 1
        node = node.next
    node = head
    for _ in range(n // 2):
        node = node.next
    return node
```
= Slow and fast pointers | O(n) | O(1)
## next-greater-element
+ Scan to the right | O(n²) | O(1) | slow
For each item, walk right until something larger appears. A falling array makes every walk go to the end.
```js
function nextGreater(nums) {
  return nums.map((x, i) => {
    for (let j = i + 1; j < nums.length; j++) if (nums[j] > x) return nums[j];
    return -1;
  });
}
```
```py
def next_greater(nums):
    out = []
    for i, x in enumerate(nums):
        answer = -1
        for j in range(i + 1, len(nums)):
            if nums[j] > x:
                answer = nums[j]
                break
        out.append(answer)
    return out
```
+ Stack, from the right | O(n) | O(n)
Go backwards and keep the values that can still be an answer. Whatever is smaller than the current item is hidden by it, so it goes. Some people find this direction easier.
```js
function nextGreater(nums) {
  const ans = new Array(nums.length).fill(-1), stack = [];
  for (let i = nums.length - 1; i >= 0; i--) {
    while (stack.length && stack[stack.length - 1] <= nums[i]) stack.pop();
    if (stack.length) ans[i] = stack[stack.length - 1];
    stack.push(nums[i]);
  }
  return ans;
}
```
```py
def next_greater(nums):
    ans, stack = [-1] * len(nums), []
    for i in range(len(nums) - 1, -1, -1):
        while stack and stack[-1] <= nums[i]:
            stack.pop()
        if stack:
            ans[i] = stack[-1]
        stack.append(nums[i])
    return ans
```
= Stack of waiting indexes | O(n) | O(n)
## daily-temperatures
+ Scan ahead | O(n²) | O(1) | slow
For each day, look ahead until a warmer one. A long stretch without a warmer day makes it slow.
```js
function dailyTemperatures(temperatures) {
  return temperatures.map((t, i) => {
    for (let j = i + 1; j < temperatures.length; j++) if (temperatures[j] > t) return j - i;
    return 0;
  });
}
```
```py
def daily_temperatures(temperatures):
    out = []
    for i, t in enumerate(temperatures):
        wait = 0
        for j in range(i + 1, len(temperatures)):
            if temperatures[j] > t:
                wait = j - i
                break
        out.append(wait)
    return out
```
= Stack of waiting days | O(n) | O(n)
+ Jump along the answers | O(n) | O(1)
Go from the last day to the first. If tomorrow isn't warmer, jump to the day that is warmer than tomorrow, which you already know. It needs no memory besides the result. Offer it when asked to save space.
```js
function dailyTemperatures(temperatures) {
  const n = temperatures.length, ans = new Array(n).fill(0);
  let hottest = -Infinity;
  for (let i = n - 1; i >= 0; i--) {
    const t = temperatures[i];
    if (t >= hottest) { hottest = t; continue; }   // no warmer day follows
    let wait = 1;
    while (temperatures[i + wait] <= t) wait += ans[i + wait];
    ans[i] = wait;
  }
  return ans;
}
```
```py
def daily_temperatures(temperatures):
    n = len(temperatures)
    ans, hottest = [0] * n, float("-inf")
    for i in range(n - 1, -1, -1):
        t = temperatures[i]
        if t >= hottest:                 # no warmer day follows
            hottest = t
            continue
        wait = 1
        while temperatures[i + wait] <= t:
            wait += ans[i + wait]
        ans[i] = wait
    return ans
```
## eval-rpn
+ Recursive, from the end | O(n) | O(n) | deep
The last token is the final operation. Its right side comes just before it, and then its left side. This shows that the expression is a tree, but long input nests too deep.
```js
function evalRPN(tokens) {
  let i = tokens.length - 1;
  const next = () => {
    const t = tokens[i--];
    if (!['+', '-', '*', '/'].includes(t)) return Number(t);
    const b = next(), a = next();        // the right side is read first
    if (t === '+') return a + b;
    if (t === '-') return a - b;
    if (t === '*') return a * b;
    return Math.trunc(a / b);
  };
  return next();
}
```
```py
def eval_rpn(tokens):
    i = len(tokens)

    def read():
        nonlocal i
        i -= 1
        t = tokens[i]
        if t not in ("+", "-", "*", "/"):
            return int(t)
        b, a = read(), read()            # the right side is read first
        if t == "+":
            return a + b
        if t == "-":
            return a - b
        if t == "*":
            return a * b
        return int(a / b)

    return read()
```
= Stack | O(n) | O(n)
## largest-rectangle
+ Every start, lowest bar so far | O(n²) | O(1) | slow
Fix the left edge, move the right edge and remember the lowest bar between them.
```js
function largestRectangleArea(heights) {
  let best = 0;
  for (let i = 0; i < heights.length; i++) {
    let low = Infinity;
    for (let j = i; j < heights.length; j++) {
      low = Math.min(low, heights[j]);
      best = Math.max(best, low * (j - i + 1));
    }
  }
  return best;
}
```
```py
def largest_rectangle_area(heights):
    best = 0
    for i in range(len(heights)):
        low = heights[i]
        for j in range(i, len(heights)):
            low = min(low, heights[j])
            best = max(best, low * (j - i + 1))
    return best
```
+ Nearest lower bar on each side | O(n) | O(n)
Two easy passes with the stack from Next greater element: one for the nearest lower bar on the left, one for the right. Then every bar knows its width. Longer than one pass, but each part is simple, so it's safer under pressure.
```js
function largestRectangleArea(heights) {
  const n = heights.length, left = new Array(n).fill(-1), right = new Array(n).fill(n);
  let stack = [];
  for (let i = 0; i < n; i++) {
    while (stack.length && heights[stack[stack.length - 1]] >= heights[i]) stack.pop();
    if (stack.length) left[i] = stack[stack.length - 1];
    stack.push(i);
  }
  stack = [];
  for (let i = n - 1; i >= 0; i--) {
    while (stack.length && heights[stack[stack.length - 1]] >= heights[i]) stack.pop();
    if (stack.length) right[i] = stack[stack.length - 1];
    stack.push(i);
  }
  let best = 0;
  for (let i = 0; i < n; i++) best = Math.max(best, heights[i] * (right[i] - left[i] - 1));
  return best;
}
```
```py
def largest_rectangle_area(heights):
    n = len(heights)
    left, right = [-1] * n, [n] * n
    stack = []
    for i in range(n):
        while stack and heights[stack[-1]] >= heights[i]:
            stack.pop()
        if stack:
            left[i] = stack[-1]
        stack.append(i)
    stack = []
    for i in range(n - 1, -1, -1):
        while stack and heights[stack[-1]] >= heights[i]:
            stack.pop()
        if stack:
            right[i] = stack[-1]
        stack.append(i)
    return max((h * (r - l - 1) for h, l, r in zip(heights, left, right)), default=0)
```
= One pass with a stack | O(n) | O(n)
## sliding-window-max
+ Look at every window | O(n · k) | O(1) | slow
Find the maximum of each window from scratch. The space doesn't count the result.
```js
function maxSlidingWindow(nums, k) {
  const out = [];
  for (let i = 0; i + k <= nums.length; i++) {
    let best = nums[i];
    for (let j = i + 1; j < i + k; j++) best = Math.max(best, nums[j]);
    out.push(best);
  }
  return out;
}
```
```py
def max_sliding_window(nums, k):
    return [max(nums[i:i + k]) for i in range(len(nums) - k + 1)]
```
+ Blocks of k | O(n) | O(n)
Cut the array into blocks of k. Every window is the end of one block plus the start of the next. So its maximum is the larger of a running maximum from the right and one from the left. No deque, only two arrays.
```js
function maxSlidingWindow(nums, k) {
  const n = nums.length, left = [...nums], right = [...nums];
  for (let i = 1; i < n; i++) if (i % k) left[i] = Math.max(left[i], left[i - 1]);
  for (let i = n - 2; i >= 0; i--) if ((i + 1) % k) right[i] = Math.max(right[i], right[i + 1]);
  const out = [];
  for (let i = 0; i + k <= n; i++) out.push(Math.max(right[i], left[i + k - 1]));
  return out;
}
```
```py
def max_sliding_window(nums, k):
    n = len(nums)
    left, right = nums[:], nums[:]
    for i in range(1, n):
        if i % k:
            left[i] = max(left[i], left[i - 1])
    for i in range(n - 2, -1, -1):
        if (i + 1) % k:
            right[i] = max(right[i], right[i + 1])
    return [max(right[i], left[i + k - 1]) for i in range(n - k + 1)]
```
= Deque of indexes | O(n) | O(k)
## max-depth
= Recursive DFS | O(n) | O(h)
+ Level by level | O(n) | O(w)
Count the levels of a BFS. w is the widest level. It can't overflow the call stack on a very tall tree, but a wide tree needs a large queue.
```js
function maxDepth(root) {
  let level = root ? [root] : [], depth = 0;
  while (level.length) {
    depth++;
    level = level.flatMap(node => [node.left, node.right]).filter(Boolean);
  }
  return depth;
}
```
```py
def max_depth(root):
    level, depth = [root] if root else [], 0
    while level:
        depth += 1
        level = [child for node in level for child in (node.left, node.right) if child]
    return depth
```
## invert-tree
= Recursive DFS | O(n) | O(h)
+ Loop with your own stack | O(n) | O(h)
Take a node, swap its children, put them on the stack. The order doesn't matter, and a tall tree can't overflow the call stack.
```js
function invertTree(root) {
  const stack = root ? [root] : [];
  while (stack.length) {
    const node = stack.pop();
    [node.left, node.right] = [node.right, node.left];
    if (node.left) stack.push(node.left);
    if (node.right) stack.push(node.right);
  }
  return root;
}
```
```py
def invert_tree(root):
    stack = [root] if root else []
    while stack:
        node = stack.pop()
        node.left, node.right = node.right, node.left
        if node.left:
            stack.append(node.left)
        if node.right:
            stack.append(node.right)
    return root
```
## level-order
+ DFS that knows its depth | O(n) | O(h)
Walk the tree in preorder and add each value to the list of its level. Left is visited before right, so every list is in order. It saves memory on a wide tree and uses more on a tall one.
```js
function levelOrder(root) {
  const levels = [];
  const walk = (node, depth) => {
    if (!node) return;
    (levels[depth] ??= []).push(node.val);
    walk(node.left, depth + 1);
    walk(node.right, depth + 1);
  };
  walk(root, 0);
  return levels;
}
```
```py
def level_order(root):
    levels = []

    def walk(node, depth):
        if node is None:
            return
        if depth == len(levels):
            levels.append([])
        levels[depth].append(node.val)
        walk(node.left, depth + 1)
        walk(node.right, depth + 1)

    walk(root, 0)
    return levels
```
= BFS | O(n) | O(w)
## validate-bst
+ Inorder walk, with a loop | O(n) | O(h)
Inorder visits a valid tree in rising order, so each value must be larger than the one before. You only remember one value, and the loop also answers the follow-up "without recursion".
```js
function isValidBST(root) {
  const stack = [];
  let node = root, before = -Infinity;
  while (node || stack.length) {
    while (node) { stack.push(node); node = node.left; }
    node = stack.pop();
    if (node.val <= before) return false;
    before = node.val;
    node = node.right;
  }
  return true;
}
```
```py
def is_valid_bst(root):
    stack, node, before = [], root, float("-inf")
    while node or stack:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        if node.val <= before:
            return False
        before = node.val
        node = node.right
    return True
```
= Range for every node | O(n) | O(h)
## diameter-tree
+ Measure both sides at every node | O(n²) | O(h)
A separate height function, called at each node. On a balanced tree it's O(n log n), but on a chain every height is worked out again and again.
```js
function diameterOfBinaryTree(root) {
  const height = node => (node ? 1 + Math.max(height(node.left), height(node.right)) : 0);
  if (!root) return 0;
  return Math.max(
    height(root.left) + height(root.right),
    diameterOfBinaryTree(root.left),
    diameterOfBinaryTree(root.right));
}
```
```py
def diameter_of_binary_tree(root):
    def height(node):
        return 1 + max(height(node.left), height(node.right)) if node else 0

    if root is None:
        return 0
    return max(
        height(root.left) + height(root.right),
        diameter_of_binary_tree(root.left),
        diameter_of_binary_tree(root.right))
```
= One pass that returns the height | O(n) | O(h)
## lowest-common-ancestor
+ Compare the two paths | O(n) | O(h)
Find the path from the root to each value. The last node they share is the answer. Two searches instead of one, but easy to explain.
```js
function lowestCommonAncestor(root, p, q) {
  const path = (node, value) => {        // from the node down to the value
    if (!node) return null;
    if (node.val === value) return [node];
    const rest = path(node.left, value) ?? path(node.right, value);
    return rest && (rest.push(node), rest);
  };
  const a = path(root, p).reverse(), b = path(root, q).reverse();
  let i = 0;
  while (a[i + 1] && a[i + 1] === b[i + 1]) i++;
  return a[i].val;
}
```
```py
def lowest_common_ancestor(root, p, q):
    def path(node, value):               # from the value up to the node
        if node is None:
            return None
        if node.val == value:
            return [node]
        rest = path(node.left, value) or path(node.right, value)
        if rest:
            rest.append(node)
        return rest

    answer = root
    for a, b in zip(reversed(path(root, p)), reversed(path(root, q))):
        if a is not b:
            break
        answer = a
    return answer.val
```
= One DFS | O(n) | O(h)
## num-islands
+ Recursive DFS | O(r · c) | O(r · c)
The shortest version, and the one most people write. A large grid that is all land nests one call for each cell and can overflow the call stack.
```js
function numIslands(grid) {
  const sink = (r, c) => {
    if (grid[r]?.[c] !== '1') return;
    grid[r][c] = '0';
    sink(r + 1, c);
    sink(r - 1, c);
    sink(r, c + 1);
    sink(r, c - 1);
  };
  let islands = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === '1') { islands++; sink(r, c); }
    }
  }
  return islands;
}
```
```py
def num_islands(grid):
    rows, cols = len(grid), len(grid[0])

    def sink(r, c):
        if not (0 <= r < rows and 0 <= c < cols) or grid[r][c] != "1":
            return
        grid[r][c] = "0"
        sink(r + 1, c)
        sink(r - 1, c)
        sink(r, c + 1)
        sink(r, c - 1)

    islands = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                islands += 1
                sink(r, c)
    return islands
```
= DFS with your own stack | O(r · c) | O(r · c)
+ Union-find | O(r · c) | O(r · c)
Count every land cell as an island and subtract one for each join with a neighbour. It leaves the grid unchanged, and it's the one to use when land is added over time.
```js
function numIslands(grid) {
  const R = grid.length, C = grid[0].length;
  const parent = Array.from({ length: R * C }, (_, i) => i);
  const find = x => {
    while (parent[x] !== x) x = parent[x] = parent[parent[x]];
    return x;
  };
  let islands = 0;
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (grid[r][c] !== '1') continue;
      islands++;
      for (const [nr, nc] of [[r - 1, c], [r, c - 1]]) {   // the ones already seen
        if (grid[nr]?.[nc] !== '1') continue;
        const a = find(r * C + c), b = find(nr * C + nc);
        if (a !== b) { parent[a] = b; islands--; }
      }
    }
  }
  return islands;
}
```
```py
def num_islands(grid):
    rows, cols = len(grid), len(grid[0])
    parent = list(range(rows * cols))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    islands = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] != "1":
                continue
            islands += 1
            for nr, nc in ((r - 1, c), (r, c - 1)):   # the ones already seen
                if nr < 0 or nc < 0 or grid[nr][nc] != "1":
                    continue
                a, b = find(r * cols + c), find(nr * cols + nc)
                if a != b:
                    parent[a] = b
                    islands -= 1
    return islands
```
## flood-fill
+ Recursive DFS | O(r · c) | O(r · c)
Paint the pixel, then call yourself for the four neighbours. Good enough for small images, but a large region of one colour can overflow the call stack.
```js
function floodFill(image, sr, sc, color) {
  const old = image[sr][sc];
  if (old === color) return image;
  const paint = (r, c) => {
    if (image[r]?.[c] !== old) return;
    image[r][c] = color;
    paint(r + 1, c);
    paint(r - 1, c);
    paint(r, c + 1);
    paint(r, c - 1);
  };
  paint(sr, sc);
  return image;
}
```
```py
def flood_fill(image, sr, sc, color):
    old = image[sr][sc]
    if old == color:
        return image

    def paint(r, c):
        if not (0 <= r < len(image) and 0 <= c < len(image[0])) or image[r][c] != old:
            return
        image[r][c] = color
        paint(r + 1, c)
        paint(r - 1, c)
        paint(r, c + 1)
        paint(r, c - 1)

    paint(sr, sc)
    return image
```
= DFS with your own stack | O(r · c) | O(r · c)
## rotting-oranges
+ Scan the grid every minute | O((r · c)²) | O(r · c) | slow
Each minute, look at the whole grid and collect the oranges that turn. Change them after the scan, or one minute would run through the whole grid.
```js
function orangesRotting(grid) {
  const R = grid.length, C = grid[0].length;
  for (let minutes = 0; ; minutes++) {
    const turn = [];
    let fresh = 0;
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        if (grid[r][c] !== 1) continue;
        fresh++;
        if ([[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]].some(([a, b]) => grid[a]?.[b] === 2)) turn.push([r, c]);
      }
    }
    if (fresh === 0) return minutes;
    if (turn.length === 0) return -1;
    for (const [r, c] of turn) grid[r][c] = 2;
  }
}
```
```py
def oranges_rotting(grid):
    rows, cols = len(grid), len(grid[0])
    minutes = 0
    while True:
        fresh, turn = 0, []
        for r in range(rows):
            for c in range(cols):
                if grid[r][c] != 1:
                    continue
                fresh += 1
                for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 2:
                        turn.append((r, c))
                        break
        if fresh == 0:
            return minutes
        if not turn:
            return -1
        for r, c in turn:
            grid[r][c] = 2
        minutes += 1
```
= BFS from all rotten oranges | O(r · c) | O(r · c)
## course-schedule
+ DFS with three states | O(V + E) | O(V + E) | deep
Mark a course as "on the path" when you enter it and "done" when you leave. Meeting a course that is on the path means a cycle. As fast as Kahn, but a long chain nests too deep.
```js
function canFinish(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => []);
  for (const [course, before] of prerequisites) adj[before].push(course);
  const state = new Array(numCourses).fill(0);   // 0 new, 1 on the path, 2 done
  const ok = course => {
    if (state[course]) return state[course] === 2;
    state[course] = 1;
    if (!adj[course].every(ok)) return false;
    state[course] = 2;
    return true;
  };
  return adj.every((_, course) => ok(course));
}
```
```py
def can_finish(num_courses, prerequisites):
    adj = [[] for _ in range(num_courses)]
    for course, before in prerequisites:
        adj[before].append(course)
    state = [0] * num_courses            # 0 new, 1 on the path, 2 done

    def ok(course):
        if state[course]:
            return state[course] == 2
        state[course] = 1
        if not all(ok(after) for after in adj[course]):
            return False
        state[course] = 2
        return True

    return all(ok(course) for course in range(num_courses))
```
= Kahn's algorithm | O(V + E) | O(V + E)
## network-delay
+ Bellman-Ford | O(V · E) | O(V) | slow
Go over every edge until nothing gets better, at most V − 1 times. The shortest code, and the only one of the three that allows negative times.
```js
function networkDelayTime(times, n, k) {
  const dist = new Array(n + 1).fill(Infinity);
  dist[k] = 0;
  for (let changed = true; changed;) {
    changed = false;
    for (const [u, v, w] of times) {
      if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; changed = true; }
    }
  }
  let worst = 0;
  for (let i = 1; i <= n; i++) worst = Math.max(worst, dist[i]);
  return worst === Infinity ? -1 : worst;
}
```
```py
def network_delay_time(times, n, k):
    dist = [float("inf")] * (n + 1)
    dist[k] = 0
    changed = True
    while changed:
        changed = False
        for u, v, w in times:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                changed = True
    worst = max(dist[1:])
    return -1 if worst == float("inf") else worst
```
+ Dijkstra without a heap | O(V²) | O(V + E)
Find the closest unfinished node with a loop. In JavaScript this saves you from writing a heap, and on a dense graph, where E is close to V², it's even the faster one.
```js
function networkDelayTime(times, n, k) {
  const adj = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of times) adj[u].push([v, w]);
  const dist = new Array(n + 1).fill(Infinity), done = new Array(n + 1).fill(false);
  dist[k] = 0;
  let worst = 0;
  for (let round = 0; round < n; round++) {
    let u = 0;                           // dist[0] stays Infinity
    for (let i = 1; i <= n; i++) if (!done[i] && dist[i] < dist[u]) u = i;
    if (u === 0) return -1;              // the rest can't be reached
    done[u] = true;
    worst = dist[u];
    for (const [v, w] of adj[u]) dist[v] = Math.min(dist[v], dist[u] + w);
  }
  return worst;
}
```
```py
def network_delay_time(times, n, k):
    adj = {i: [] for i in range(1, n + 1)}
    for u, v, w in times:
        adj[u].append((v, w))
    dist = {i: float("inf") for i in range(1, n + 1)}   # only the unfinished nodes
    dist[k] = 0
    worst = 0
    while dist:
        u = min(dist, key=dist.get)
        worst = dist.pop(u)
        if worst == float("inf"):
            return -1                    # the rest can't be reached
        for v, w in adj[u]:
            if v in dist and worst + w < dist[v]:
                dist[v] = worst + w
    return worst
```
= Dijkstra with a heap | O((V + E) log V) | O(V + E)
## count-components
+ Walk from every new node | O(V + E) | O(V + E)
Build the neighbour lists, then start a search at each node you haven't seen. Every start is one component. Just as fast when all edges are known, and easier to remember.
```js
function countComponents(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a); }
  const seen = new Array(n).fill(false);
  let count = 0;
  for (let start = 0; start < n; start++) {
    if (seen[start]) continue;
    count++;
    seen[start] = true;
    const stack = [start];
    while (stack.length) {
      for (const next of adj[stack.pop()]) {
        if (!seen[next]) { seen[next] = true; stack.push(next); }
      }
    }
  }
  return count;
}
```
```py
def count_components(n, edges):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    seen = [False] * n
    count = 0
    for start in range(n):
        if seen[start]:
            continue
        count += 1
        seen[start] = True
        stack = [start]
        while stack:
            for after in adj[stack.pop()]:
                if not seen[after]:
                    seen[after] = True
                    stack.append(after)
    return count
```
= Union-find | O(V + E) in practice | O(V)
## house-robber
+ Plain recursion | O(2ⁿ) | O(n) | slow
For each house: skip it, or take it and jump over the next one. Write this first, because the rule in it is the whole solution.
```js
function rob(nums, i = 0) {
  if (i >= nums.length) return 0;
  return Math.max(rob(nums, i + 1), nums[i] + rob(nums, i + 2));
}
```
```py
def rob(nums, i=0):
    if i >= len(nums):
        return 0
    return max(rob(nums, i + 1), nums[i] + rob(nums, i + 2))
```
+ Table | O(n) | O(n)
best[i] is the most you can take from the first i houses. Each entry looks back at two others. Keep the table when you must also say which houses to rob.
```js
function rob(nums) {
  const best = [0, nums[0] ?? 0];
  for (let i = 2; i <= nums.length; i++) {
    best[i] = Math.max(best[i - 1], best[i - 2] + nums[i - 1]);
  }
  return best[nums.length];
}
```
```py
def rob(nums):
    best = [0] * (len(nums) + 1)
    for i, x in enumerate(nums, 1):
        best[i] = max(best[i - 1], x + (best[i - 2] if i > 1 else 0))
    return best[-1]
```
= Two variables | O(n) | O(1)
## coin-change
+ Plain recursion | exponential | O(amount) | slow
Try each coin as the last one and solve the smaller amount. The same amounts come up again and again.
```js
function coinChange(coins, amount) {
  const fewest = left => {
    if (left === 0) return 0;
    let best = Infinity;
    for (const c of coins) if (c <= left) best = Math.min(best, 1 + fewest(left - c));
    return best;
  };
  const answer = fewest(amount);
  return answer === Infinity ? -1 : answer;
}
```
```py
def coin_change(coins, amount):
    def fewest(left):
        if left == 0:
            return 0
        return min((1 + fewest(left - c) for c in coins if c <= left), default=float("inf"))

    answer = fewest(amount)
    return -1 if answer == float("inf") else answer
```
+ BFS over amounts | O(amount · k) | O(amount)
Every amount is a node and every coin is a step. The first time a BFS reaches the amount, it used the fewest coins. It can stop early, and it shows that "fewest steps" means BFS.
```js
function coinChange(coins, amount) {
  const seen = new Set([0]);
  let level = [0];
  for (let count = 0; level.length; count++) {
    const next = [];
    for (const sum of level) {
      if (sum === amount) return count;
      for (const c of coins) {
        if (sum + c <= amount && !seen.has(sum + c)) { seen.add(sum + c); next.push(sum + c); }
      }
    }
    level = next;
  }
  return -1;
}
```
```py
def coin_change(coins, amount):
    seen, level, count = {0}, [0], 0
    while level:
        after = []
        for total in level:
            if total == amount:
                return count
            for c in coins:
                if total + c <= amount and total + c not in seen:
                    seen.add(total + c)
                    after.append(total + c)
        level, count = after, count + 1
    return -1
```
= Table over amounts | O(amount · k) | O(amount)
## unique-paths
+ Plain recursion | O(2ᵐ⁺ⁿ) | O(m + n) | slow
The number of paths to a cell is the sum of the cell above and the cell to the left. Without memory, it walks every single path.
```js
function uniquePaths(m, n) {
  if (m === 1 || n === 1) return 1;
  return uniquePaths(m - 1, n) + uniquePaths(m, n - 1);
}
```
```py
def unique_paths(m, n):
    if m == 1 or n == 1:
        return 1
    return unique_paths(m - 1, n) + unique_paths(m, n - 1)
```
= One row of the table | O(m · n) | O(n)
+ Formula | O(min(m, n)) | O(1)
Every path has m − 1 moves down among m + n − 2 moves, so count the ways to choose them. The fastest, but it stops working when some cells are blocked. The table doesn't, so know both.
```js
function uniquePaths(m, n) {
  const moves = m + n - 2, down = Math.min(m, n) - 1;
  let ways = 1;
  for (let i = 1; i <= down; i++) ways = ways * (moves - down + i) / i;   // always a whole number
  return ways;
}
```
```py
from math import comb

def unique_paths(m, n):
    return comb(m + n - 2, m - 1)
```
## longest-common-subsequence
+ Plain recursion | O(2ᵐ⁺ⁿ) | O(m + n) | slow
If the first characters match, use both. If not, drop one of them and take the better result.
```js
function longestCommonSubsequence(text1, text2, i = 0, j = 0) {
  if (i === text1.length || j === text2.length) return 0;
  if (text1[i] === text2[j]) return 1 + longestCommonSubsequence(text1, text2, i + 1, j + 1);
  return Math.max(
    longestCommonSubsequence(text1, text2, i + 1, j),
    longestCommonSubsequence(text1, text2, i, j + 1));
}
```
```py
def longest_common_subsequence(text1, text2, i=0, j=0):
    if i == len(text1) or j == len(text2):
        return 0
    if text1[i] == text2[j]:
        return 1 + longest_common_subsequence(text1, text2, i + 1, j + 1)
    return max(
        longest_common_subsequence(text1, text2, i + 1, j),
        longest_common_subsequence(text1, text2, i, j + 1))
```
+ Full table | O(m · n) | O(m · n)
One cell for each pair of prefixes. It takes more memory than two rows, but you need it to rebuild the subsequence itself by walking back from the corner.
```js
function longestCommonSubsequence(text1, text2) {
  const m = text1.length, n = text2.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = text1[i - 1] === text2[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[m][n];
}
```
```py
def longest_common_subsequence(text1, text2):
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]
```
= Two rows | O(m · n) | O(n)
## longest-increasing-subsequence
+ Look back at every smaller item | O(n²) | O(n) | slow-py
lis[i] is the longest run that ends at i: one more than the best earlier run with a smaller end. Most people should write this first. It's also easier to change when the question changes.
```js
function lengthOfLIS(nums) {
  const lis = new Array(nums.length).fill(1);
  let best = 0;
  for (let i = 0; i < nums.length; i++) {
    for (let j = 0; j < i; j++) if (nums[j] < nums[i]) lis[i] = Math.max(lis[i], lis[j] + 1);
    best = Math.max(best, lis[i]);
  }
  return best;
}
```
```py
def length_of_lis(nums):
    lis = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                lis[i] = max(lis[i], lis[j] + 1)
    return max(lis, default=0)
```
= Smallest ends and binary search | O(n log n) | O(n)
## partition-equal-subset
+ Plain recursion | O(2ⁿ) | O(n) | slow
Each number is either in the first half or not. This tries every subset.
```js
function canPartition(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2) return false;
  const reach = (i, left) => {
    if (left === 0) return true;
    if (left < 0 || i === nums.length) return false;
    return reach(i + 1, left - nums[i]) || reach(i + 1, left);
  };
  return reach(0, total / 2);
}
```
```py
def can_partition(nums):
    total = sum(nums)
    if total % 2:
        return False

    def reach(i, left):
        if left == 0:
            return True
        if left < 0 or i == len(nums):
            return False
        return reach(i + 1, left - nums[i]) or reach(i + 1, left)

    return reach(0, total // 2)
```
+ Set of reachable sums | O(n · sum) | O(sum)
Start with {0} and add each number to every sum so far. The same idea as the table without fixing its size, and it stays small when there are few different sums.
```js
function canPartition(nums) {
  const total = nums.reduce((a, b) => a + b, 0), half = total / 2;
  if (total % 2) return false;
  const sums = new Set([0]);
  for (const x of nums) {
    for (const s of [...sums]) if (s + x <= half) sums.add(s + x);
    if (sums.has(half)) return true;
  }
  return sums.has(half);
}
```
```py
def can_partition(nums):
    half, odd = divmod(sum(nums), 2)
    if odd:
        return False
    sums = {0}
    for x in nums:
        sums |= {s + x for s in sums if s + x <= half}
        if half in sums:
            return True
    return half in sums
```
= Table of sums | O(n · sum) | O(sum)
## word-break
+ Plain recursion | O(2ⁿ) | O(n) | slow
Cut off a word that fits and solve the rest. The same rest is checked again for every way to reach it.
```js
function wordBreak(s, wordDict) {
  if (s === '') return true;
  return wordDict.some(w => s.startsWith(w) && wordBreak(s.slice(w.length), wordDict));
}
```
```py
def word_break(s, word_dict):
    if s == "":
        return True
    return any(s.startswith(w) and word_break(s[len(w):], word_dict) for w in word_dict)
```
+ Recursion with memory | O(n · d · L) | O(n)
Remember the answer for each starting position. d is the number of words and L the length of the longest one. A two-line change from plain recursion, which makes it a good step to show.
```js
function wordBreak(s, wordDict) {
  const memo = new Map([[s.length, true]]);
  const from = i => {
    if (!memo.has(i)) memo.set(i, wordDict.some(w => s.startsWith(w, i) && from(i + w.length)));
    return memo.get(i);
  };
  return from(0);
}
```
```py
from functools import lru_cache

def word_break(s, word_dict):
    @lru_cache(maxsize=None)
    def from_index(i):
        if i == len(s):
            return True
        return any(s.startswith(w, i) and from_index(i + len(w)) for w in word_dict)

    return from_index(0)
```
= Table over positions | O(n · L²) | O(n)
## subsets
+ Grow the list, number by number | O(n · 2ⁿ) | O(1)
Start with the empty subset. For each number, copy everything you have and add the number to the copies. No recursion, and easy to get right. The space doesn't count the result.
```js
function subsets(nums) {
  let out = [[]];
  for (const x of nums) out = [...out, ...out.map(s => [...s, x])];
  return out;
}
```
```py
def subsets(nums):
    out = [[]]
    for x in nums:
        out += [s + [x] for s in out]
    return out
```
+ Count in binary | O(n · 2ⁿ) | O(1)
Each number from 0 to 2ⁿ − 1 is one subset: bit i says whether item i is in it. Handy when a later step needs the subset as a single number. In JavaScript it only works up to about 30 items, which is far more than you can list anyway.
```js
function subsets(nums) {
  const out = [];
  for (let mask = 0; mask < 1 << nums.length; mask++) {
    out.push(nums.filter((_, i) => mask & (1 << i)));
  }
  return out;
}
```
```py
def subsets(nums):
    n = len(nums)
    return [[nums[i] for i in range(n) if mask >> i & 1] for mask in range(1 << n)]
```
= Backtracking | O(n · 2ⁿ) | O(n)
## permutations
+ Insert into every gap | O(n · n!) | O(n · n!)
Take all orders of the numbers so far and put the next number into every gap. Easy to picture, but it builds all the shorter lists on the way.
```js
function permute(nums) {
  let out = [[]];
  for (const x of nums) {
    out = out.flatMap(p => Array.from({ length: p.length + 1 }, (_, i) => [...p.slice(0, i), x, ...p.slice(i)]));
  }
  return out;
}
```
```py
def permute(nums):
    out = [[]]
    for x in nums:
        out = [p[:i] + [x] + p[i:] for p in out for i in range(len(p) + 1)]
    return out
```
= Backtracking with used flags | O(n · n!) | O(n)
+ Swap in place | O(n · n!) | O(n)
Everything before index i is fixed. Swap each remaining number into place i, solve the rest, and swap back. It needs no flags and no path, only the call stack. The results come in a less natural order, and skipping duplicates is harder.
```js
function permute(nums) {
  const a = [...nums], out = [];
  const go = i => {
    if (i === a.length) { out.push([...a]); return; }
    for (let j = i; j < a.length; j++) {
      [a[i], a[j]] = [a[j], a[i]];
      go(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
  };
  go(0);
  return out;
}
```
```py
def permute(nums):
    a, out = nums[:], []

    def go(i):
        if i == len(a):
            out.append(a[:])
            return
        for j in range(i, len(a)):
            a[i], a[j] = a[j], a[i]
            go(i + 1)
            a[i], a[j] = a[j], a[i]

    go(0)
    return out
```
## combination-sum
+ Every order, then remove duplicates | O(kᵗ) | O(t) | slow
Try all numbers at every step, sort each result and drop the ones you've seen. It builds [2, 3] and [3, 2] and throws one away, which is the waste to point out. Here t is the target and k the number of candidates.
```js
function combinationSum(candidates, target) {
  const seen = new Set(), out = [];
  const go = (path, left) => {
    if (left === 0) {
      const sorted = [...path].sort((a, b) => a - b), key = sorted.join();
      if (!seen.has(key)) { seen.add(key); out.push(sorted); }
      return;
    }
    for (const x of candidates) if (x <= left) go([...path, x], left - x);
  };
  go([], target);
  return out;
}
```
```py
def combination_sum(candidates, target):
    found = set()

    def go(path, left):
        if left == 0:
            found.add(tuple(sorted(path)))
            return
        for x in candidates:
            if x <= left:
                go(path + [x], left - x)

    go([], target)
    return [list(c) for c in found]
```
= Backtracking that only moves forward | exponential | O(t / m)
+ Table of combinations | exponential | O(size of all lists)
Keep the list of combinations for every amount up to the target, and add one candidate after the other. It avoids recursion but stores the combinations of all smaller amounts too. Replace the lists with counts, and it becomes the fast answer to "how many combinations are there?".
```js
function combinationSum(candidates, target) {
  const ways = Array.from({ length: target + 1 }, () => []);
  ways[0].push([]);
  for (const x of candidates) {
    for (let sum = x; sum <= target; sum++) {
      for (const c of ways[sum - x]) ways[sum].push([...c, x]);
    }
  }
  return ways[target];
}
```
```py
def combination_sum(candidates, target):
    ways = [[] for _ in range(target + 1)]
    ways[0].append([])
    for x in candidates:
        for total in range(x, target + 1):
            ways[total] += [c + [x] for c in ways[total - x]]
    return ways[target]
```
## generate-parentheses
+ Build everything, keep the valid ones | O(n · 4ⁿ) | O(n) | slow
Write all strings of 2n brackets and check each one. For n = 12 that's 16 million strings for 208,012 results.
```js
function generateParenthesis(n) {
  const out = [];
  const valid = s => {
    let open = 0;
    for (const ch of s) if ((open += ch === '(' ? 1 : -1) < 0) return false;
    return open === 0;
  };
  const go = s => {
    if (s.length === 2 * n) { if (valid(s)) out.push(s); return; }
    go(s + '(');
    go(s + ')');
  };
  go('');
  return out;
}
```
```py
from itertools import product

def generate_parenthesis(n):
    def valid(s):
        opened = 0
        for ch in s:
            opened += 1 if ch == "(" else -1
            if opened < 0:
                return False
        return opened == 0

    return ["".join(s) for s in product("()", repeat=2 * n) if valid(s)]
```
= Backtracking, only valid strings | O(4ⁿ / √n) | O(n)
+ Split at the first pair | O(4ⁿ / √n) | O(4ⁿ / √n)
Every string is "(" + inside + ")" + rest. Give the inside i pairs and the rest n − 1 − i, and combine all answers. It shows where the Catalan numbers come from, but it keeps all the smaller results in memory.
```js
function generateParenthesis(n) {
  const all = [['']];
  for (let k = 1; k <= n; k++) {
    all[k] = [];
    for (let i = 0; i < k; i++) {
      for (const inside of all[i]) for (const rest of all[k - 1 - i]) all[k].push(`(${inside})${rest}`);
    }
  }
  return all[n];
}
```
```py
def generate_parenthesis(n):
    all_ = [[""]]
    for k in range(1, n + 1):
        all_.append([f"({inside}){rest}"
                     for i in range(k)
                     for inside in all_[i]
                     for rest in all_[k - 1 - i]])
    return all_[n]
```
## word-search
+ Used cells in a set | O(r · c · 3ᴸ) | O(L)
The same search, but the board stays unchanged. Use it when you may not write to the input. Building a key for every cell makes it a little slower.
```js
function exist(board, word) {
  const used = new Set(), C = board[0].length;
  const go = (r, c, i) => {
    if (board[r]?.[c] !== word[i] || used.has(r * C + c)) return false;
    if (i === word.length - 1) return true;
    used.add(r * C + c);
    const found = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dr, dc]) => go(r + dr, c + dc, i + 1));
    used.delete(r * C + c);
    return found;
  };
  return board.some((row, r) => row.some((_, c) => go(r, c, 0)));
}
```
```py
def exist(board, word):
    rows, cols, used = len(board), len(board[0]), set()

    def go(r, c, i):
        if not (0 <= r < rows and 0 <= c < cols) or board[r][c] != word[i] or (r, c) in used:
            return False
        if i == len(word) - 1:
            return True
        used.add((r, c))
        found = any(go(r + dr, c + dc, i + 1) for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        used.remove((r, c))
        return found

    return any(go(r, c, 0) for r in range(rows) for c in range(cols))
```
= Mark the cells in the board | O(r · c · 3ᴸ) | O(L)
+ Check the letters first | O(r · c · 3ᴸ) | O(L + a)
Before searching, count the letters. If the board has too few of one, the answer is false at once. If the last letter is rarer than the first, search the word backwards, which means fewer starting cells. The worst case is the same, but most real inputs get much faster. Here a is the number of different letters.
```js
function exist(board, word) {
  const count = new Map();
  for (const ch of board.flat()) count.set(ch, (count.get(ch) ?? 0) + 1);
  const left = new Map(count);
  for (const ch of word) {
    if (!left.get(ch)) return false;
    left.set(ch, left.get(ch) - 1);
  }
  const w = count.get(word[0]) > count.get(word[word.length - 1]) ? [...word].reverse() : [...word];
  const go = (r, c, i) => {
    if (board[r]?.[c] !== w[i]) return false;
    if (i === w.length - 1) return true;
    board[r][c] = '#';
    const found = go(r + 1, c, i + 1) || go(r - 1, c, i + 1) || go(r, c + 1, i + 1) || go(r, c - 1, i + 1);
    board[r][c] = w[i];
    return found;
  };
  return board.some((row, r) => row.some((_, c) => go(r, c, 0)));
}
```
```py
from collections import Counter

def exist(board, word):
    rows, cols = len(board), len(board[0])
    count = Counter(ch for row in board for ch in row)
    if Counter(word) - count:
        return False
    if count[word[0]] > count[word[-1]]:
        word = word[::-1]

    def go(r, c, i):
        if not (0 <= r < rows and 0 <= c < cols) or board[r][c] != word[i]:
            return False
        if i == len(word) - 1:
            return True
        board[r][c] = "#"
        found = (go(r + 1, c, i + 1) or go(r - 1, c, i + 1)
                 or go(r, c + 1, i + 1) or go(r, c - 1, i + 1))
        board[r][c] = word[i]
        return found

    return any(go(r, c, 0) for r in range(rows) for c in range(cols))
```
## implement-trie
+ A set of words | O(1) and O(n · L) | O(n · L) | slow
A set answers `search` at once. For `startsWith` it's no help, because you have to look at every word. That's the reason the trie exists, so it's a good way to open your answer.
```js
class Trie {
  constructor() { this.words = new Set(); }
  insert(word) { this.words.add(word); }
  search(word) { return this.words.has(word); }
  startsWith(prefix) {
    for (const word of this.words) if (word.startsWith(prefix)) return true;
    return false;
  }
}
```
```py
class Trie:
    def __init__(self):
        self.words = set()

    def insert(self, word):
        self.words.add(word)

    def search(self, word):
        return word in self.words

    def starts_with(self, prefix):
        return any(word.startswith(prefix) for word in self.words)
```
+ A set of all prefixes | O(L²) to insert, O(L) to ask | O(n · L²)
Store every prefix of every word in a second set. Very little code and fast to ask. But a word of length L leaves L prefixes of up to L letters, so it needs much more memory, and it can't do more than this, such as listing all words with a prefix.
```js
class Trie {
  constructor() { this.words = new Set(); this.prefixes = new Set(); }
  insert(word) {
    this.words.add(word);
    for (let i = 1; i <= word.length; i++) this.prefixes.add(word.slice(0, i));
  }
  search(word) { return this.words.has(word); }
  startsWith(prefix) { return this.prefixes.has(prefix); }
}
```
```py
class Trie:
    def __init__(self):
        self.words, self.prefixes = set(), set()

    def insert(self, word):
        self.words.add(word)
        for i in range(1, len(word) + 1):
            self.prefixes.add(word[:i])

    def search(self, word):
        return word in self.words

    def starts_with(self, prefix):
        return prefix in self.prefixes
```
= Trie with a map in each node | O(L) | O(n · L)
## word-dictionary
+ Compare with every word | O(n · L) per search | O(n · L) | slow
Keep a list and check each word letter by letter. Correct, and fine for a few words, but every search looks at all of them.
```js
class WordDictionary {
  constructor() { this.words = []; }
  addWord(word) { this.words.push(word); }
  search(pattern) {
    return this.words.some(w => w.length === pattern.length && [...pattern].every((ch, i) => ch === '.' || ch === w[i]));
  }
}
```
```py
class WordDictionary:
    def __init__(self):
        self.words = []

    def add_word(self, word):
        self.words.append(word)

    def search(self, pattern):
        return any(len(w) == len(pattern) and all(p in (".", c) for p, c in zip(pattern, w)) for w in self.words)
```
= Trie with recursion at each dot | O(L), up to O(26ᴸ) with dots | O(n · L)
+ Trie, level by level | O(L), up to O(26ᴸ) with dots | O(n · L)
Keep a list of all nodes the pattern can be at so far, and move all of them one letter on. No recursion. It does more work than the recursive version when a match is found early, because that one stops at the first match.
```js
class WordDictionary {
  constructor() { this.root = { next: new Map(), end: false }; }
  addWord(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.next.has(ch)) node.next.set(ch, { next: new Map(), end: false });
      node = node.next.get(ch);
    }
    node.end = true;
  }
  search(pattern) {
    let nodes = [this.root];
    for (const ch of pattern) {
      const after = [];
      for (const node of nodes) {
        if (ch === '.') after.push(...node.next.values());
        else if (node.next.has(ch)) after.push(node.next.get(ch));
      }
      nodes = after;
    }
    return nodes.some(node => node.end);
  }
}
```
```py
class WordDictionary:
    def __init__(self):
        self.root = {}

    def add_word(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["end"] = True                   # a key longer than one letter can't clash

    def search(self, pattern):
        nodes = [self.root]
        for ch in pattern:
            if ch == ".":
                nodes = [child for node in nodes for key, child in node.items() if key != "end"]
            else:
                nodes = [node[ch] for node in nodes if ch in node]
        return any("end" in node for node in nodes)
```
## jump-game
+ Check every jump, from the back | O(n²) | O(n) | slow
An index is good if one of its jumps lands on a good index. This is dynamic programming, and it's correct, but it looks at every possible jump.
```js
function canJump(nums) {
  const good = new Array(nums.length).fill(false);
  good[nums.length - 1] = true;
  for (let i = nums.length - 2; i >= 0; i--) {
    for (let j = i + 1; j <= i + nums[i] && j < nums.length; j++) {
      if (good[j]) { good[i] = true; break; }
    }
  }
  return good[0];
}
```
```py
def can_jump(nums):
    n = len(nums)
    good = [False] * n
    good[-1] = True
    for i in range(n - 2, -1, -1):
        for j in range(i + 1, min(n, i + nums[i] + 1)):
            if good[j]:
                good[i] = True
                break
    return good[0]
```
+ Move the goal to the left | O(n) | O(1)
Go backwards and remember the leftmost index that is known to reach the end. If index i can jump there, i becomes the new goal. At the end, the goal has to be index 0.
```js
function canJump(nums) {
  let goal = nums.length - 1;
  for (let i = nums.length - 2; i >= 0; i--) {
    if (i + nums[i] >= goal) goal = i;
  }
  return goal === 0;
}
```
```py
def can_jump(nums):
    goal = len(nums) - 1
    for i in range(len(nums) - 2, -1, -1):
        if i + nums[i] >= goal:
            goal = i
    return goal == 0
```
= Furthest index so far | O(n) | O(1)
## gas-station
+ Try every start | O(n²) | O(1) | slow
Drive from each station until the tank is below zero or the circle is complete.
```js
function startStation(gas, cost) {
  const n = gas.length;
  for (let start = 0; start < n; start++) {
    let tank = 0, steps = 0;
    while (steps < n) {
      const i = (start + steps) % n;
      tank += gas[i] - cost[i];
      if (tank < 0) break;
      steps++;
    }
    if (steps === n) return start;
  }
  return -1;
}
```
```py
def start_station(gas, cost):
    n = len(gas)
    for start in range(n):
        tank = 0
        for step in range(n):
            i = (start + step) % n
            tank += gas[i] - cost[i]
            if tank < 0:
                break
        else:
            return start
    return -1
```
+ Start after the lowest point | O(n) | O(1)
Imagine driving from station 0 with a tank that may go below zero, and watch the level. The best start is right after the lowest point, because from there the level never falls below where it began. It's easy to explain with a drawing.
```js
function startStation(gas, cost) {
  let level = 0, lowest = 0, start = 0;
  for (let i = 0; i < gas.length; i++) {
    level += gas[i] - cost[i];
    if (level < lowest) { lowest = level; start = i + 1; }
  }
  return level < 0 ? -1 : start;
}
```
```py
def start_station(gas, cost):
    level = lowest = start = 0
    for i in range(len(gas)):
        level += gas[i] - cost[i]
        if level < lowest:
            lowest, start = level, i + 1
    return -1 if level < 0 else start
```
= Skip every start that fails | O(n) | O(1)
## merge-k-lists
+ One list after the other | O(N · k) | O(1) | slow
Merge the second list into the first, then the third, and so on. The result gets longer, and each merge walks over it again. N is the number of all nodes.
```js
function mergeKLists(lists) {
  let out = null;
  for (let b of lists) {
    const dummy = { next: null };
    let tail = dummy, a = out;
    while (a && b) {
      if (a.val <= b.val) { tail.next = a; a = a.next; }
      else { tail.next = b; b = b.next; }
      tail = tail.next;
    }
    tail.next = a || b;
    out = dummy.next;
  }
  return out;
}
```
```py
def merge_k_lists(lists):
    out = None
    for b in lists:
        dummy = tail = ListNode()
        a = out
        while a and b:
            if a.val <= b.val:
                tail.next, a = a, a.next
            else:
                tail.next, b = b, b.next
            tail = tail.next
        tail.next = a or b
        out = dummy.next
    return out
```
+ Collect everything and sort | O(N log N) | O(N)
Put all nodes into an array, sort it and link them again. Short and fast enough, but it ignores that the lists are already sorted, so expect the follow-up question.
```js
function mergeKLists(lists) {
  const nodes = [];
  for (let node of lists) for (; node; node = node.next) nodes.push(node);
  nodes.sort((a, b) => a.val - b.val);
  nodes.forEach((node, i) => { node.next = nodes[i + 1] || null; });
  return nodes[0] || null;
}
```
```py
def merge_k_lists(lists):
    nodes = []
    for node in lists:
        while node:
            nodes.append(node)
            node = node.next
    nodes.sort(key=lambda n: n.val)
    for a, b in zip(nodes, nodes[1:] + [None]):
        a.next = b
    return nodes[0] if nodes else None
```
= Merge in pairs | O(N log k) | O(k)
+ Heap with the head of each list | O(N log k) | O(k)
The next node is always the smallest of the k heads, and a heap finds it in O(log k). This version also works when the lists are too long to load, or still arriving. In Python, the index in the tuple avoids comparing two nodes when the values are equal.
```js
class Heap {
  constructor(before) { this.a = []; this.before = before; }
  get size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(x) {
    const a = this.a;
    let i = a.push(x) - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.before(a[i], a[p])) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      while (true) {
        let m = i;
        for (const c of [2 * i + 1, 2 * i + 2]) if (c < a.length && this.before(a[c], a[m])) m = c;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
}

function mergeKLists(lists) {
  const heap = new Heap((a, b) => a.val < b.val);
  for (const head of lists) if (head) heap.push(head);
  const dummy = { next: null };
  let tail = dummy;
  while (heap.size) {
    const node = heap.pop();
    tail = tail.next = node;
    if (node.next) heap.push(node.next);
  }
  return dummy.next;
}
```
```py
import heapq


def merge_k_lists(lists):
    heap = [(head.val, i, head) for i, head in enumerate(lists) if head]
    heapq.heapify(heap)
    dummy = tail = ListNode()
    while heap:
        _, i, node = heapq.heappop(heap)
        tail.next = tail = node
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next
```
## median-stream
+ Sort for each question | O(n log n) for the median | O(n) | slow
Add to a list, and sort it when someone asks. Good if the median is asked once at the end, and far too slow when it's asked after every number.
```js
class MedianFinder {
  constructor() { this.nums = []; }
  addNum(num) { this.nums.push(num); }
  findMedian() {
    const a = [...this.nums].sort((x, y) => x - y), m = a.length >> 1;
    return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
  }
}
```
```py
class MedianFinder:
    def __init__(self):
        self.nums = []

    def add_num(self, num):
        self.nums.append(num)

    def find_median(self):
        a = sorted(self.nums)
        m = len(a) // 2
        return a[m] if len(a) % 2 else (a[m - 1] + a[m]) / 2
```
+ Keep the list sorted | O(n) to add, O(1) for the median | O(n)
Binary search finds the place in O(log n), but inserting has to move everything after it. Moving memory is very fast, so this is quick up to about a hundred thousand numbers, and it's only a few lines. Say both things.
```js
class MedianFinder {
  constructor() { this.nums = []; }
  addNum(num) {
    let lo = 0, hi = this.nums.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.nums[mid] < num) lo = mid + 1;
      else hi = mid;
    }
    this.nums.splice(lo, 0, num);
  }
  findMedian() {
    const a = this.nums, m = a.length >> 1;
    return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
  }
}
```
```py
from bisect import insort


class MedianFinder:
    def __init__(self):
        self.nums = []

    def add_num(self, num):
        insort(self.nums, num)

    def find_median(self):
        a, m = self.nums, len(self.nums) // 2
        return a[m] if len(a) % 2 else (a[m - 1] + a[m]) / 2
```
= Two heaps | O(log n) to add, O(1) for the median | O(n)
## single-number
+ Count in a map | O(n) | O(n)
The direct way. It also works when the other numbers appear three times, or when several numbers are single, where plain XOR doesn't.
```js
function singleNumber(nums) {
  const count = new Map();
  for (const n of nums) count.set(n, (count.get(n) || 0) + 1);
  for (const [n, c] of count) if (c === 1) return n;
}
```
```py
from collections import Counter


def single_number(nums):
    return next(n for n, c in Counter(nums).items() if c == 1)
```
+ Sort and compare neighbours | O(n log n) | O(n)
After sorting, pairs stand next to each other. Go in steps of two, and the first pair that doesn't match starts with the answer. The copy keeps the input unchanged.
```js
function singleNumber(nums) {
  const a = [...nums].sort((x, y) => x - y);
  for (let i = 0; i < a.length; i += 2) if (a[i] !== a[i + 1]) return a[i];
}
```
```py
def single_number(nums):
    a = sorted(nums)
    for i in range(0, len(a) - 1, 2):
        if a[i] != a[i + 1]:
            return a[i]
    return a[-1]
```
= XOR everything | O(n) | O(1)
## missing-number
+ Put them in a set | O(n) | O(n)
Ask for each number from 0 to n whether it's there. Simple, and it also works when several numbers are missing.
```js
function missingNumber(nums) {
  const have = new Set(nums);
  for (let i = 0; i <= nums.length; i++) if (!have.has(i)) return i;
}
```
```py
def missing_number(nums):
    have = set(nums)
    return next(i for i in range(len(nums) + 1) if i not in have)
```
= Sum of 0 to n, minus the list | O(n) | O(1)
+ XOR of indexes and values | O(n) | O(1)
Each number that is there cancels out with its index. What stays is the missing one. It can't overflow, which is the reason to prefer it in Java or C++.
```js
function missingNumber(nums) {
  let x = nums.length;
  nums.forEach((n, i) => { x ^= i ^ n; });
  return x;
}
```
```py
def missing_number(nums):
    x = len(nums)
    for i, n in enumerate(nums):
        x ^= i ^ n
    return x
```
## count-bits
+ Count each number on its own | O(n log n) | O(1)
Cut off the last bit until nothing is left. A number up to n has about log n bits. The space doesn't count the result.
```js
function countBits(n) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    let count = 0;
    for (let x = i; x > 0; x >>= 1) count += x & 1;
    out.push(count);
  }
  return out;
}
```
```py
def count_bits(n):
    return [bin(i).count("1") for i in range(n + 1)]
```
= Half the number, plus the last bit | O(n) | O(1)
+ Without the lowest 1 bit | O(n) | O(1)
`i & (i - 1)` removes the lowest 1 bit, so i has exactly one more than that smaller number. The same trick tells you whether a number is a power of two.
```js
function countBits(n) {
  const bits = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) bits[i] = bits[i & (i - 1)] + 1;
  return bits;
}
```
```py
def count_bits(n):
    bits = [0] * (n + 1)
    for i in range(1, n + 1):
        bits[i] = bits[i & (i - 1)] + 1
    return bits
```
## min-window
+ Start from every index | O(n²) | O(k) | slow
From each start, go right until everything is covered. k is the number of different letters in t.
```js
function minWindow(s, t) {
  let best = '';
  for (let i = 0; i < s.length; i++) {
    const need = new Map();
    for (const ch of t) need.set(ch, (need.get(ch) || 0) + 1);
    let missing = t.length;
    for (let j = i; j < s.length; j++) {
      const left = need.get(s[j]);
      if (left > 0) missing--;
      if (left !== undefined) need.set(s[j], left - 1);
      if (missing === 0) {
        if (!best || j - i + 1 < best.length) best = s.slice(i, j + 1);
        break;
      }
    }
  }
  return best;
}
```
```py
from collections import Counter


def min_window(s, t):
    best = ""
    for i in range(len(s)):
        need, missing = Counter(t), len(t)
        for j in range(i, len(s)):
            if need[s[j]] > 0:
                missing -= 1
            need[s[j]] -= 1
            if missing == 0:
                if not best or j - i + 1 < len(best):
                    best = s[i:j + 1]
                break
    return best
```
= One sliding window | O(n + m) | O(k)
+ Window over the useful letters only | O(n + m) | O(n)
First keep only the positions of letters that appear in t, then slide the window over that list. It has the same Big-O, and it's faster in practice when s is long and has few useful letters.
```js
function minWindow(s, t) {
  const need = new Map();
  for (const ch of t) need.set(ch, (need.get(ch) || 0) + 1);
  const spots = [];
  for (let i = 0; i < s.length; i++) if (need.has(s[i])) spots.push(i);
  let missing = t.length, l = 0, best = null;
  for (const end of spots) {
    if (need.get(s[end]) > 0) missing--;
    need.set(s[end], need.get(s[end]) - 1);
    while (missing === 0) {
      const start = spots[l++];
      if (!best || end - start < best[1] - best[0]) best = [start, end];
      need.set(s[start], need.get(s[start]) + 1);
      if (need.get(s[start]) > 0) missing++;
    }
  }
  return best ? s.slice(best[0], best[1] + 1) : '';
}
```
```py
from collections import Counter


def min_window(s, t):
    need, missing = Counter(t), len(t)
    spots = [i for i, ch in enumerate(s) if ch in need]
    left, best = 0, None
    for end in spots:
        if need[s[end]] > 0:
            missing -= 1
        need[s[end]] -= 1
        while missing == 0:
            start = spots[left]
            left += 1
            if best is None or end - start < best[1] - best[0]:
                best = (start, end)
            need[s[start]] += 1
            if need[s[start]] > 0:
                missing += 1
    return s[best[0]:best[1] + 1] if best else ""
```
## char-replacement
+ Start from every index | O(n²) | O(1) | slow
From each start, extend while the letters to change stay within k.
```js
function characterReplacement(s, k) {
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    const count = {};
    let top = 0;
    for (let j = i; j < s.length; j++) {
      count[s[j]] = (count[s[j]] || 0) + 1;
      top = Math.max(top, count[s[j]]);
      if (j - i + 1 - top > k) break;
      best = Math.max(best, j - i + 1);
    }
  }
  return best;
}
```
```py
def character_replacement(s, k):
    best = 0
    for i in range(len(s)):
        count, top = {}, 0
        for j in range(i, len(s)):
            count[s[j]] = count.get(s[j], 0) + 1
            top = max(top, count[s[j]])
            if j - i + 1 - top > k:
                break
            best = max(best, j - i + 1)
    return best
```
+ One window for each letter | O(26 · n) | O(1)
Ask 26 easier questions: what's the longest window with at most k letters that aren't A, then B, and so on? Each one is a standard sliding window. It's slower by a constant, and much easier to prove correct, so it's a good choice if the version below confuses you.
```js
function characterReplacement(s, k) {
  let best = 0;
  for (const keep of new Set(s)) {
    let left = 0, others = 0;
    for (let right = 0; right < s.length; right++) {
      if (s[right] !== keep) others++;
      while (others > k) if (s[left++] !== keep) others--;
      best = Math.max(best, right - left + 1);
    }
  }
  return best;
}
```
```py
def character_replacement(s, k):
    best = 0
    for keep in set(s):
        left = others = 0
        for right, ch in enumerate(s):
            others += ch != keep
            while others > k:
                others -= s[left] != keep
                left += 1
            best = max(best, right - left + 1)
    return best
```
= One window that never shrinks | O(n) | O(1)
## longest-palindrome
+ Check every substring | O(n³) | O(1) | slow
There are about n²/2 substrings, and checking one costs up to n.
```js
function longestPalindrome(s) {
  let start = 0, length = 0;
  for (let i = 0; i < s.length; i++) {
    for (let j = i; j < s.length; j++) {
      let l = i, r = j;
      while (l < r && s[l] === s[r]) { l++; r--; }
      if (l >= r && j - i + 1 > length) { start = i; length = j - i + 1; }
    }
  }
  return s.slice(start, start + length);
}
```
```py
def longest_palindrome(s):
    best = ""
    for i in range(len(s)):
        for j in range(i, len(s)):
            part = s[i:j + 1]
            if part == part[::-1] and len(part) > len(best):
                best = part
    return best
```
+ Table of all substrings | O(n²) | O(n²)
A substring is a palindrome if its ends are equal and the part between them is one. Fill the table from short to long. It's the version to use when the question asks for more, such as the number of palindromes or the fewest cuts.
```js
function longestPalindrome(s) {
  const n = s.length, is = Array.from({ length: n }, () => new Uint8Array(n));
  let start = 0, length = 0;
  for (let i = n - 1; i >= 0; i--) {
    for (let j = i; j < n; j++) {
      if (s[i] === s[j] && (j - i < 2 || is[i + 1][j - 1])) {
        is[i][j] = 1;
        if (j - i + 1 > length) { start = i; length = j - i + 1; }
      }
    }
  }
  return s.slice(start, start + length);
}
```
```py
def longest_palindrome(s):
    n, start, length = len(s), 0, 0
    table = [bytearray(n) for _ in range(n)]
    for i in range(n - 1, -1, -1):
        for j in range(i, n):
            if s[i] == s[j] and (j - i < 2 or table[i + 1][j - 1]):
                table[i][j] = 1
                if j - i + 1 > length:
                    start, length = i, j - i + 1
    return s[start:start + length]
```
= Expand around each centre | O(n²) | O(1)
## rotate-image
+ Copy, then write back | O(n²) | O(n²)
The value at row r, column c goes to row c, column n − 1 − r. With a copy you can write that down directly. Good for checking the formula before you save the space.
```js
function rotateImage(matrix) {
  const n = matrix.length, old = matrix.map(row => [...row]);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) matrix[c][n - 1 - r] = old[r][c];
  }
}
```
```py
def rotate_image(matrix):
    n, old = len(matrix), [row[:] for row in matrix]
    for r in range(n):
        for c in range(n):
            matrix[c][n - 1 - r] = old[r][c]
```
= Transpose, then reverse each row | O(n²) | O(1)
+ Four cells at a time | O(n²) | O(1)
Each cell belongs to a ring of four that change places. Move the four with one temporary value. Every cell is written once and not twice, but the indexes are easy to get wrong in an interview.
```js
function rotateImage(matrix) {
  const n = matrix.length;
  for (let r = 0; r < n >> 1; r++) {
    for (let c = r; c < n - 1 - r; c++) {
      const top = matrix[r][c];
      matrix[r][c] = matrix[n - 1 - c][r];
      matrix[n - 1 - c][r] = matrix[n - 1 - r][n - 1 - c];
      matrix[n - 1 - r][n - 1 - c] = matrix[c][n - 1 - r];
      matrix[c][n - 1 - r] = top;
    }
  }
}
```
```py
def rotate_image(matrix):
    n = len(matrix)
    for r in range(n // 2):
        for c in range(r, n - 1 - r):
            top = matrix[r][c]
            matrix[r][c] = matrix[n - 1 - c][r]
            matrix[n - 1 - c][r] = matrix[n - 1 - r][n - 1 - c]
            matrix[n - 1 - r][n - 1 - c] = matrix[c][n - 1 - r]
            matrix[c][n - 1 - r] = top
```
## spiral-order
+ Walk and turn | O(rows · cols) | O(rows · cols)
Move in one direction. When the next cell is outside or already visited, turn right. There are no borders to keep straight, and the price is a second matrix of flags.
```js
function spiralOrder(matrix) {
  const rows = matrix.length, cols = matrix[0].length, out = [];
  const seen = matrix.map(row => row.map(() => false));
  const turns = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  let r = 0, c = 0, d = 0;
  while (out.length < rows * cols) {
    out.push(matrix[r][c]);
    seen[r][c] = true;
    const nr = r + turns[d][0], nc = c + turns[d][1];
    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || seen[nr][nc]) d = (d + 1) % 4;
    r += turns[d][0];
    c += turns[d][1];
  }
  return out;
}
```
```py
def spiral_order(matrix):
    rows, cols, out = len(matrix), len(matrix[0]), []
    seen = [[False] * cols for _ in range(rows)]
    r, c, dr, dc = 0, 0, 0, 1
    while len(out) < rows * cols:
        out.append(matrix[r][c])
        seen[r][c] = True
        nr, nc = r + dr, c + dc
        if not (0 <= nr < rows and 0 <= nc < cols) or seen[nr][nc]:
            dr, dc = dc, -dr                 # turn right
        r, c = r + dr, c + dc
    return out
```
+ Take the top row, turn the rest | O(rows · cols · min(rows, cols)) | O(rows · cols)
Take off the first row, rotate what's left counterclockwise, and repeat. Almost nothing can go wrong, and in Python it's three lines. It copies the rest of the matrix after each row, so mention that it's slower.
```js
function spiralOrder(matrix) {
  const out = [];
  let rest = matrix;
  while (rest.length && rest[0].length) {
    const [top, ...below] = rest;
    out.push(...top);
    rest = top.map((_, c) => below.map(row => row[c])).reverse();
  }
  return out;
}
```
```py
def spiral_order(matrix):
    out, rest = [], matrix
    while rest:
        out += rest[0]
        rest = list(zip(*rest[1:]))[::-1]
    return out
```
= Four borders | O(rows · cols) | O(1)
## insert-interval
+ Add it, sort, and merge | O(n log n) | O(n)
Put the new interval into the list and solve the merge intervals problem. It's correct and quick to write if you know that one, but it sorts a list that is already sorted.
```js
function insertInterval(intervals, added) {
  const all = [...intervals, added].sort((a, b) => a[0] - b[0]), out = [];
  for (const [start, end] of all) {
    const last = out[out.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}
```
```py
def insert_interval(intervals, added):
    out = []
    for start, end in sorted(intervals + [added]):
        if out and start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out
```
= Before, overlapping, after | O(n) | O(n)
+ Find both borders with binary search | O(log n) to find, O(n) to copy | O(n)
The list is sorted, so the first interval that ends late enough and the first one that starts too late can be found by halving. Building the result is still O(n). This pays off when you may change the list itself.
```js
function insertInterval(intervals, added) {
  const first = ok => {                      // the first index for which ok is true
    let lo = 0, hi = intervals.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (ok(intervals[mid])) hi = mid;
      else lo = mid + 1;
    }
    return lo;
  };
  const from = first(x => x[1] >= added[0]), to = first(x => x[0] > added[1]);
  const middle = from === to ? added
    : [Math.min(added[0], intervals[from][0]), Math.max(added[1], intervals[to - 1][1])];
  return [...intervals.slice(0, from), middle, ...intervals.slice(to)];
}
```
```py
def insert_interval(intervals, added):
    def first(ok):                           # the first index for which ok is true
        lo, hi = 0, len(intervals)
        while lo < hi:
            mid = (lo + hi) // 2
            if ok(intervals[mid]):
                hi = mid
            else:
                lo = mid + 1
        return lo

    start, end = added
    i, j = first(lambda x: x[1] >= start), first(lambda x: x[0] > end)
    if i < j:
        start, end = min(start, intervals[i][0]), max(end, intervals[j - 1][1])
    return intervals[:i] + [[start, end]] + intervals[j:]
```
## meeting-rooms
+ Count at every start | O(n²) | O(1) | slow
The number of running meetings only goes up when one starts. So for each start, count the meetings that are running at that moment, and take the largest count.
```js
function minRooms(meetings) {
  let best = 0;
  for (const [time] of meetings) {
    let running = 0;
    for (const [start, end] of meetings) if (start <= time && time < end) running++;
    best = Math.max(best, running);
  }
  return best;
}
```
```py
def min_rooms(meetings):
    return max((sum(s <= time < e for s, e in meetings) for time, _ in meetings), default=0)
```
+ Heap of end times | O(n log n) | O(n)
Go through the meetings by start. The heap holds the end time of every room in use, the earliest on top. If that room is free, reuse it. This is the version that also tells you which room each meeting gets.
```js
class Heap {
  constructor(before) { this.a = []; this.before = before; }
  get size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(x) {
    const a = this.a;
    let i = a.push(x) - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.before(a[i], a[p])) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      while (true) {
        let m = i;
        for (const c of [2 * i + 1, 2 * i + 2]) if (c < a.length && this.before(a[c], a[m])) m = c;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
}

function minRooms(meetings) {
  const ends = new Heap((a, b) => a < b);
  for (const [start, end] of [...meetings].sort((a, b) => a[0] - b[0])) {
    if (ends.size && ends.peek() <= start) ends.pop();
    ends.push(end);
  }
  return ends.size;
}
```
```py
import heapq


def min_rooms(meetings):
    ends = []
    for start, end in sorted(meetings):
        if ends and ends[0] <= start:
            heapq.heapreplace(ends, end)     # reuse the room
        else:
            heapq.heappush(ends, end)
    return len(ends)
```
= Sorted starts and sorted ends | O(n log n) | O(n)
+ Plus one, minus one | O(n log n) | O(n)
Turn each meeting into two events: +1 at the start and −1 at the end. Sort them, with the −1 first at the same time, and keep a running sum. The highest sum is the answer. The same idea works for passengers on a bus or calls on a server.
```js
function minRooms(meetings) {
  const events = meetings.flatMap(([start, end]) => [[start, 1], [end, -1]]);
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let now = 0, best = 0;
  for (const [, change] of events) best = Math.max(best, now += change);
  return best;
}
```
```py
def min_rooms(meetings):
    events = sorted([(s, 1) for s, _ in meetings] + [(e, -1) for _, e in meetings])
    now = best = 0
    for _, change in events:
        now += change
        best = max(best, now)
    return best
```
## min-stack
+ Search for the smallest each time | O(n) for getMin | O(1) | slow
A normal stack, and a loop for the minimum. It breaks the rule of the question, but it's the version to start from: what would save you the search?
```js
class MinStack {
  constructor() { this.items = []; }
  push(value) { this.items.push(value); }
  pop() { this.items.pop(); }
  top() { return this.items[this.items.length - 1]; }
  getMin() {
    let min = Infinity;
    for (const x of this.items) if (x < min) min = x;
    return min;
  }
}
```
```py
class MinStack:
    def __init__(self):
        self.items = []

    def push(self, value):
        self.items.append(value)

    def pop(self):
        self.items.pop()

    def top(self):
        return self.items[-1]

    def get_min(self):
        return min(self.items)
```
= Store the minimum with each value | O(1) | O(n)
+ A second stack for the minimums | O(1) | O(n)
Push to the second stack only when a value is smaller than or equal to the current minimum. It saves memory when new minimums are rare. The "or equal" matters: without it, popping one of two equal minimums loses the other.
```js
class MinStack {
  constructor() { this.items = []; this.mins = []; }
  push(value) {
    this.items.push(value);
    if (!this.mins.length || value <= this.getMin()) this.mins.push(value);
  }
  pop() {
    if (this.items.pop() === this.getMin()) this.mins.pop();
  }
  top() { return this.items[this.items.length - 1]; }
  getMin() { return this.mins[this.mins.length - 1]; }
}
```
```py
class MinStack:
    def __init__(self):
        self.items, self.mins = [], []

    def push(self, value):
        self.items.append(value)
        if not self.mins or value <= self.mins[-1]:
            self.mins.append(value)

    def pop(self):
        if self.items.pop() == self.mins[-1]:
            self.mins.pop()

    def top(self):
        return self.items[-1]

    def get_min(self):
        return self.mins[-1]
```
## edit-distance
+ Plain recursion | O(3^(m + n)) | O(m + n) | slow
Compare the last letters. If they differ, try all three steps and take the best. It's the idea behind every other version, but it solves the same pairs of prefixes again and again.
```js
function editDistance(a, b) {
  const go = (i, j) => {
    if (i === 0) return j;
    if (j === 0) return i;
    if (a[i - 1] === b[j - 1]) return go(i - 1, j - 1);
    return 1 + Math.min(go(i - 1, j), go(i, j - 1), go(i - 1, j - 1));
  };
  return go(a.length, b.length);
}
```
```py
def edit_distance(a, b):
    def go(i, j):
        if i == 0 or j == 0:
            return i + j
        if a[i - 1] == b[j - 1]:
            return go(i - 1, j - 1)
        return 1 + min(go(i - 1, j), go(i, j - 1), go(i - 1, j - 1))

    return go(len(a), len(b))
```
= Table over both prefixes | O(m · n) | O(m · n)
+ One row | O(m · n) | O(n)
Each row only needs the one above it. Keep a single row, and one variable for the old value diagonally above, because it's overwritten before you need it. You lose the way to list the steps.
```js
function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j];
      row[j] = a[i - 1] === b[j - 1] ? diagonal : 1 + Math.min(above, row[j - 1], diagonal);
      diagonal = above;
    }
  }
  return row[b.length];
}
```
```py
def edit_distance(a, b):
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        diagonal, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            above = row[j]
            row[j] = diagonal if x == y else 1 + min(above, row[j - 1], diagonal)
            diagonal = above
    return row[-1]
```
## lru-cache
+ A list in order of use | O(n) per call | O(n) | slow
Keep the keys in an array, the most recent at the end. Every call has to find its key in the list and move it, and that's the O(n) you're asked to avoid.
```js
class LRUCache {
  constructor(capacity) { this.capacity = capacity; this.items = []; }
  get(key) {
    const i = this.items.findIndex(item => item[0] === key);
    if (i < 0) return -1;
    const [item] = this.items.splice(i, 1);
    this.items.push(item);
    return item[1];
  }
  put(key, value) {
    const i = this.items.findIndex(item => item[0] === key);
    if (i >= 0) this.items.splice(i, 1);
    this.items.push([key, value]);
    if (this.items.length > this.capacity) this.items.shift();
  }
}
```
```py
class LRUCache:
    def __init__(self, capacity):
        self.capacity, self.values, self.order = capacity, {}, []

    def get(self, key):
        if key not in self.values:
            return -1
        self.order.remove(key)
        self.order.append(key)
        return self.values[key]

    def put(self, key, value):
        if key in self.values:
            self.order.remove(key)
        elif len(self.values) == self.capacity:
            del self.values[self.order.pop(0)]
        self.values[key] = value
        self.order.append(key)
```
= A map that remembers the order | O(1) | O(n)
+ Hash map and doubly linked list | O(1) | O(n)
The version interviewers usually mean: the map finds the node, and the list moves it to the newest end by changing a few links. Two dummy nodes at the ends remove every special case. Write this one if you're told not to rely on the order of the built-in map.
```js
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map();
    this.old = {};                           // dummy nodes at both ends
    this.recent = { prev: this.old };
    this.old.next = this.recent;
  }
  unlink(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }
  addRecent(node) {
    node.prev = this.recent.prev;
    node.next = this.recent;
    node.prev.next = this.recent.prev = node;
  }
  get(key) {
    const node = this.map.get(key);
    if (!node) return -1;
    this.unlink(node);
    this.addRecent(node);
    return node.value;
  }
  put(key, value) {
    if (this.map.has(key)) this.unlink(this.map.get(key));
    const node = { key, value };
    this.map.set(key, node);
    this.addRecent(node);
    if (this.map.size > this.capacity) {
      const oldest = this.old.next;
      this.unlink(oldest);
      this.map.delete(oldest.key);
    }
  }
}
```
```py
class Node:
    def __init__(self, key=None, value=None):
        self.key, self.value, self.prev, self.next = key, value, None, None


class LRUCache:
    def __init__(self, capacity):
        self.capacity, self.map = capacity, {}
        self.old, self.recent = Node(), Node()       # dummy nodes at both ends
        self.old.next, self.recent.prev = self.recent, self.old

    def unlink(self, node):
        node.prev.next, node.next.prev = node.next, node.prev

    def add_recent(self, node):
        last = self.recent.prev
        node.prev, node.next = last, self.recent
        last.next = self.recent.prev = node

    def get(self, key):
        if key not in self.map:
            return -1
        node = self.map[key]
        self.unlink(node)
        self.add_recent(node)
        return node.value

    def put(self, key, value):
        if key in self.map:
            self.unlink(self.map[key])
        node = self.map[key] = Node(key, value)
        self.add_recent(node)
        if len(self.map) > self.capacity:
            oldest = self.old.next
            self.unlink(oldest)
            del self.map[oldest.key]
```
