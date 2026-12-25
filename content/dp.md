@@ dp-intro | From recursion to dynamic programming
#why
Dynamic programming is the topic people fear most in coding rounds, and it's asked at every level from mid-level up. The good news is that nearly every DP question follows one recipe. Once you can answer four questions about a problem, the code is usually short.
#model
DP is **a notebook kept on a long walk**. At each town you write down the cheapest way you found to get there. When you reach a new town, you don't walk the whole route again. You look up the towns you could have come from, add one step, and write the best result down.
#body
The recursion lesson showed climbing stairs: plain recursion is exponential because it solves the same step again and again, and a memo makes it O(n). Dynamic programming is that idea made into a method.

### When does DP apply?

Two properties must hold:

1. **Overlapping subproblems.** The same smaller question is asked many times. In climbing stairs, `ways(3)` is needed by both `ways(4)` and `ways(5)`. Merge sort also splits a problem, but its halves never repeat, so a memo wouldn't help there.
2. **Optimal substructure.** The best answer is built from best answers to smaller questions. The cheapest route to a town goes through the cheapest route to the town before it.

### The four questions

| Question | Climbing stairs |
|---|---|
| **State**: what does one entry mean? | `ways[i]` = number of ways to reach step i |
| **Choice**: how is it built from smaller entries? | the last move was 1 or 2 steps: `ways[i - 1] + ways[i - 2]` |
| **Base case**: which entries are known? | `ways[0] = 1`, `ways[1] = 1` |
| **Order**: which entries must come first? | small i before large i |

Write the state as one sentence before any code. Most wrong DP solutions come from a state that was never said out loud.

### A worked example: min cost climbing stairs

`cost[i]` is the price of stepping on step i. You may start on step 0 or step 1, climb 1 or 2 steps at a time, and the top is just past the last step. What's the cheapest way up?

- **State:** `dp[i]` = the cheapest cost to arrive at step i, before paying for it.
- **Choice:** you arrived from step i - 1 (and paid for it) or from step i - 2: `dp[i] = min(dp[i - 1] + cost[i - 1], dp[i - 2] + cost[i - 2])`.
- **Base case:** `dp[0] = dp[1] = 0`, because you may start on either.
- **Order:** i from 2 up to n. The answer is `dp[n]`, the top.

**Top-down** is the recursion with a memo. It starts at the question you want and only solves what it needs:

```
function minCost(cost) {
  const memo = new Map();
  const arrive = i => {
    if (i <= 1) return 0;                         // base case
    if (memo.has(i)) return memo.get(i);
    const r = Math.min(arrive(i - 1) + cost[i - 1], arrive(i - 2) + cost[i - 2]);
    memo.set(i, r);
    return r;
  };
  return arrive(cost.length);
}
```

**Bottom-up** fills a table from the base cases, in the order from the fourth question:

```
function minCost(cost) {
  const n = cost.length, dp = new Array(n + 1).fill(0);
  for (let i = 2; i <= n; i++) {
    dp[i] = Math.min(dp[i - 1] + cost[i - 1], dp[i - 2] + cost[i - 2]);
  }
  return dp[n];
}                                                 // [10, 15, 20] -> 15
```

Each entry only reads the two before it, so two variables can replace the array and the space drops to O(1).

In Python, top-down is a decorator on the recursive function:

```
from functools import cache

def min_cost(cost):
    @cache
    def arrive(i):
        if i <= 1:
            return 0
        return min(arrive(i - 1) + cost[i - 1], arrive(i - 2) + cost[i - 2])
    return arrive(len(cost))
```

### Top-down or bottom-up?

| | Top-down (memo) | Bottom-up (table) |
|---|---|---|
| Easy to write from the recursion | Yes | Needs the order worked out |
| Solves only the states it needs | Yes | Fills every state |
| Stack depth | Can overflow on deep input | No recursion |
| Saving memory | Hard | Often down to one row or two variables |

A good interview path: write the recursion, add a memo, then turn it into a loop if the interviewer asks for less space or the input is deep.

### Working out the complexity

**Time = number of states × work per state.** Space is the size of the table, unless you keep only part of it.

| Problem | States | Work per state | Time |
|---|---|---|---|
| Min cost climbing | n | O(1) | O(n) |
| Coin change | amount | O(number of coins) | O(amount × k) |
| Longest common subsequence | m × n | O(1) | O(m·n) |
| Longest increasing subsequence (simple) | n | O(n) | O(n²) |

This rule also works for top-down: each state is computed once, and every later call is an O(1) lookup.
#pit
Starting to code before defining the state :: The recurrence ends up mixing two meanings. Say "dp[i] means…" in one sentence first.
Filling the table in the wrong order :: An entry reads a neighbour that hasn't been computed yet and gets 0 or undefined. Check that every entry you read comes earlier in the loop.
Off-by-one at the top :: In min cost climbing the top is step n, one past the last index. Size the table n + 1 and return `dp[n]`.
Using top-down on very deep input :: A memo still recurses once per state. With 100,000 states the stack overflows in both JavaScript and Python. Use a loop.
#iq
What is dynamic programming? :: It's a way to solve problems whose answer is built from answers to smaller versions of the same problem, when those smaller problems repeat. I store each smaller answer once and reuse it, which usually turns exponential recursion into polynomial time.
What are overlapping subproblems and optimal substructure? :: Overlapping subproblems means the same smaller question comes up many times, so storing answers pays off. Optimal substructure means the best answer is made of best answers to smaller questions. DP needs both: without the first a memo doesn't help, and without the second the smaller answers can't be combined.
How do you approach a new DP problem? :: I answer four questions: what one state means, which choices build it from smaller states, which states are known as base cases, and in which order to compute them. Then I write the recurrence, check it on a tiny example and work out states times work per state.
What's the difference between top-down and bottom-up DP? :: Top-down is the recursion plus a memo: it starts from the full question and only solves the states it needs. Bottom-up fills a table from the base cases in a loop. Bottom-up has no stack risk and is easier to shrink to one row, while top-down is quicker to write from the recursion.
How do you find the time complexity of a DP solution? :: I multiply the number of distinct states by the work done for each one. Coin change has amount + 1 states and tries k coins for each, so it's O(amount × k). Space is the size of the table, or less if I only keep the last row.
Why doesn't memoization help merge sort? :: Its subproblems never repeat: every split is a different part of the array. A memo only pays off when the same state is asked for again, and in merge sort each one is asked once.
#take
- DP needs repeated subproblems and an answer built from best smaller answers.
- State, choice, base case, order: answer all four before coding.
- Top-down is recursion plus a memo. Bottom-up is a loop over a table.
- Time is states × work per state.
#check
Which problem has overlapping subproblems? || Binary search || Merge sort || *Counting the ways to climb n stairs || Finding the maximum of an array :: ways(n - 2) is needed by both ways(n) and ways(n - 1).
A DP has n × m states and each one loops over k options. Its time is… || O(n + m + k) || O(n·m) || *O(n·m·k) || O(2ⁿ) :: States times the work per state.
#cards
Two properties a DP problem needs :: Overlapping subproblems and optimal substructure
The four questions :: State, choice, base case, order
Top-down DP :: Recursion plus a memo
Bottom-up DP :: A loop that fills a table from the base cases
Time of a DP :: Number of states × work per state
#play Top-down and bottom-up give the same answer
let calls = 0;
function plain(cost, i = cost.length) {
  calls++;
  if (i <= 1) return 0;
  return Math.min(plain(cost, i - 1) + cost[i - 1], plain(cost, i - 2) + cost[i - 2]);
}
function bottomUp(cost) {
  let twoBack = 0, oneBack = 0;                   // dp[i - 2] and dp[i - 1]
  for (let i = 2; i <= cost.length; i++) {
    [twoBack, oneBack] = [oneBack, Math.min(oneBack + cost[i - 1], twoBack + cost[i - 2])];
  }
  return oneBack;
}
for (const cost of [[10, 15, 20], [1, 100, 1, 1, 1, 100, 1, 1, 100, 1], Array.from({ length: 25 }, (_, i) => (i * 7) % 10)]) {
  calls = 0;
  const a = plain(cost);
  console.log(`n = ${cost.length}: plain ${a} after ${calls} calls, bottom-up ${bottomUp(cost)} after ${cost.length - 1} steps`);
}

@@ dp-1d | 1D DP: house robber, coin change and decode ways | viz=dprow
#why
One-dimensional DP is the most common kind in interviews: one array, where each entry depends on a few entries before it. House robber, coin change and decode ways are asked again and again, and each one teaches a trap that shows up in harder questions.
#model
A 1D DP is **a row of boxes filled from left to right**. To fill a box you may only look at boxes that are already filled. The question is always: which earlier boxes does this one need, and how do I combine them?
#body
### Say what dp[i] means

Before any code, finish the sentence "dp[i] is…". For example: "dp[i] is the most money I can take from the first i houses". Everything else follows from that sentence. If you can't finish it, you're not ready to write the loop.

### House robber

Houses in a row hold `nums[i]`, and you can't rob two neighbours. At house i you either skip it, and keep the best so far, or take it, and add the best from two houses back:

```
best[i] = max(best[i - 1], best[i - 2] + nums[i])
```

Only the last two values are read, so two variables are enough:

```
function rob(nums) {
  let twoBack = 0, oneBack = 0;
  for (const x of nums) {
    [twoBack, oneBack] = [oneBack, Math.max(oneBack, twoBack + x)];
  }
  return oneBack;
}                                           // O(n) time, O(1) space
```

Taking every other house is a tempting greedy idea, and it's wrong: `[2, 1, 1, 2]` gives 4 by taking both ends. If the houses form a circle, the first and last are neighbours. Run the same loop twice, once without the first house and once without the last, and take the larger.

### Coin change: the fewest coins

`dp[a]` is the fewest coins that make amount a. The last coin was some c, so `dp[a] = min(dp[a - c] + 1)` over all coins that fit. Start with `dp[0] = 0` and everything else as "impossible":

```
function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}                                           // O(amount × k) time
```

### Coin change: the number of ways

Now count how many combinations make the amount. The recurrence is a sum, `ways[a] += ways[a - c]`, but **the order of the loops changes the answer**:

```
// Coins outside: each combination counted once. [1, 2], 3 -> 2 (1+1+1, 1+2)
const ways = new Array(amount + 1).fill(0);
ways[0] = 1;
for (const c of coins)
  for (let a = c; a <= amount; a++) ways[a] += ways[a - c];

// Amounts outside: every order counted. [1, 2], 3 -> 3 (1+1+1, 1+2, 2+1)
for (let a = 1; a <= amount; a++)
  for (const c of coins) if (c <= a) ways[a] += ways[a - c];
```

With coins on the outside, all the 1s are placed before any 2, so 1 + 2 and 2 + 1 can't both appear. Ask which one the question wants: "combinations" or "sequences".

### Decode ways

Letters are encoded as `'1'` to `'26'`. How many ways can a digit string be decoded? `dp[i]` is the number of ways to decode the first i characters. The last piece is one digit or two:

- one digit: allowed if `s[i - 1]` isn't `'0'`, adds `dp[i - 1]`
- two digits: allowed if `s[i - 2..i - 1]` is between 10 and 26, adds `dp[i - 2]`

```
def num_decodings(s):
    two_back, one_back = 0, 1               # dp[-1] (unused), dp[0] = 1
    for i in range(1, len(s) + 1):
        cur = one_back if s[i - 1] != "0" else 0
        if i >= 2 and 10 <= int(s[i - 2:i]) <= 26:
            cur += two_back
        two_back, one_back = one_back, cur
    return one_back
```

The zeros are the whole question. `"226"` has 3 decodings, `"10"` has 1, and `"06"`, `"100"` and `"0"` have none: a zero can only be the second digit of 10 or 20. Once `dp[i]` becomes 0 for a long string, it stays 0.

### Rolling variables

When `dp[i]` reads only the last k entries, keep k variables instead of the array. House robber and decode ways need two. Coin change can't do this, because `dp[a - c]` can reach far back. Update the variables together, with destructuring or a temporary, or the second one reads a value you just changed.
#pit
Greedy for coin change :: Taking the largest coin first fails for [1, 3, 4] and 6: it gives 4 + 1 + 1, but 3 + 3 is better. Try every coin.
Swapping the loops when counting ways :: Amounts on the outside count 1 + 2 and 2 + 1 separately. Put the coins on the outside for combinations.
Treating "0" as a letter in decode ways :: No letter is 0. A zero only works as the second digit of 10 or 20, so `"06"` has no decodings.
Updating rolling variables one by one :: `a = b; b = a + x` uses the new a. Update both at once.
#iq
How do you solve house robber? :: At each house I either skip it and keep the best so far, or take it and add the best from two houses back. That's best[i] = max(best[i - 1], best[i - 2] + nums[i]). I keep only the last two values, so it's O(n) time and O(1) space.
How do you find the fewest coins for an amount? :: I fill dp from 0 to the amount, where dp[a] is the fewest coins for a. For each amount I try every coin as the last one, so dp[a] = min(dp[a - c] + 1), with dp[0] = 0 and the rest starting as impossible. It's O(amount × k) time and O(amount) space.
Why does a greedy approach fail for coin change? :: Taking the largest coin first can block a better split. With coins 1, 3 and 4 and amount 6, greedy takes 4 + 1 + 1, while 3 + 3 uses two coins. Greedy happens to work for some coin systems, such as 1, 2, 5, 10, but not in general.
When counting ways to make change, why does the loop order matter? :: With the coins in the outer loop, each coin is added only after all smaller coins, so each combination is counted once. With the amounts outside, every order of the same coins is counted separately. I ask whether the question wants combinations or sequences.
How do you handle zeros in decode ways? :: A zero can't be decoded alone, so the one-digit step only applies when the digit isn't 0. A zero can only end a two-digit code of 10 or 20. If neither step applies, dp becomes 0, which correctly makes strings like "06" or "100" impossible.
When can you replace the DP array with a few variables? :: When each entry reads only a fixed number of earlier entries, as in house robber and decode ways, which read two. Coin change reads dp[a - c] for any coin, which can be far back, so it needs the whole array.
#take
- Finish the sentence "dp[i] is…" first.
- House robber: skip or take plus two back.
- Coin change: min over coins of dp[a - c] + 1, with Infinity as "impossible".
- Counting ways: coins outside for combinations, amounts outside for orders.
#check
coins = [1, 2], amount = 3, coins in the outer loop. How many ways are counted? || 3 || *2 || 1 || 4 :: 1+1+1 and 1+2. The order 2+1 isn't counted separately.
How many ways can "226" be decoded? || 1 || 2 || *3 || 4 :: 2 2 6, 22 6 and 2 26.
#cards
House robber recurrence :: best[i] = max(best[i - 1], best[i - 2] + nums[i])
Coin change, fewest coins :: dp[a] = min over coins of dp[a - c] + 1
Counting combinations of coins :: Coins in the outer loop, amounts inside
Decode ways, one digit :: Only if the digit isn't 0
Decode ways, two digits :: Only if the number is 10 to 26
#play Loop order and zeros
function countWays(coins, amount, coinsOutside) {
  const ways = new Array(amount + 1).fill(0);
  ways[0] = 1;
  if (coinsOutside) {
    for (const c of coins) for (let a = c; a <= amount; a++) ways[a] += ways[a - c];
  } else {
    for (let a = 1; a <= amount; a++) for (const c of coins) if (c <= a) ways[a] += ways[a - c];
  }
  return ways[amount];
}
console.log('combinations of [1, 2, 5] for 5:', countWays([1, 2, 5], 5, true));
console.log('orders of [1, 2, 5] for 5:', countWays([1, 2, 5], 5, false));

function numDecodings(s) {
  let twoBack = 0, oneBack = 1;
  for (let i = 1; i <= s.length; i++) {
    let cur = s[i - 1] !== '0' ? oneBack : 0;
    const two = Number(s.slice(i - 2, i));
    if (i >= 2 && two >= 10 && two <= 26) cur += twoBack;
    [twoBack, oneBack] = [oneBack, cur];
  }
  return oneBack;
}
for (const s of ['12', '226', '10', '06', '100', '11106']) console.log(s, '->', numDecodings(s));

@@ dp-grid | Grid and two-string DP: paths, LCS and edit distance | viz=dpgrid
#why
Grid paths, the longest common subsequence and edit distance are the classic two-dimensional DP questions. Edit distance also sits behind spell checkers and diff tools, so interviewers like to ask what each cell of the table means.
#model
A 2D DP is **a spreadsheet where each cell's formula points up and to the left**. You fill it row by row, and every formula only refers to cells that already have values. The answer ends up in the bottom-right corner.
#body
### Unique paths

A robot moves only right or down on an m × n grid. Every cell is reached from the cell above or the cell on the left, so its number of paths is the sum of theirs:

```
paths[r][c] = paths[r - 1][c] + paths[r][c - 1]
```

The first row and the first column have exactly one path each. One row of memory is enough: before the update, `row[c]` still holds the value from above, and `row[c - 1]` already holds the new value on the left.

```
function uniquePaths(m, n) {
  const row = new Array(n).fill(1);
  for (let r = 1; r < m; r++)
    for (let c = 1; c < n; c++) row[c] += row[c - 1];
  return row[n - 1];
}                                           // O(m·n) time, O(n) space
```

With obstacles, a blocked cell gets 0 paths, and the first row and column stop being all 1s after the first obstacle.

### Minimum path sum

Each cell has a cost. Find the cheapest path from the top-left to the bottom-right, moving right or down. Now the cell adds its own cost to the cheaper of its two neighbours:

```
function minPathSum(grid) {
  const rows = grid.length, cols = grid[0].length, dp = new Array(cols).fill(0);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 0 && c === 0) dp[c] = grid[0][0];
      else if (r === 0) dp[c] = dp[c - 1] + grid[r][c];         // only from the left
      else if (c === 0) dp[c] = dp[c] + grid[r][c];             // only from above
      else dp[c] = Math.min(dp[c], dp[c - 1]) + grid[r][c];
    }
  }
  return dp[cols - 1];
}                                           // [[1,3,1],[1,5,1],[4,2,1]] -> 7
```

### Two strings: add a row and a column for "empty"

For two strings `a` and `b`, let `dp[i][j]` be the answer for the first i characters of `a` and the first j characters of `b`. The table has `(m + 1) × (n + 1)` cells. Row 0 and column 0 stand for an empty prefix, and their values are known. That removes every special case for the first character.

### Longest common subsequence

Compare the last characters of the two prefixes:

- They match: they can end the common subsequence. `dp[i][j] = dp[i - 1][j - 1] + 1`.
- They differ: at least one of them isn't used. `dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])`.

```
function lcs(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[a.length][b.length];
}                                           // "abcde", "ace" -> 3
```

### Edit distance

The fewest inserts, deletes and replacements that turn `a` into `b`. `dp[i][j]` is the cost of turning the first i characters of `a` into the first j of `b`.

- Row 0: `dp[0][j] = j` (insert j characters). Column 0: `dp[i][0] = i` (delete i characters).
- The last characters match: no cost, `dp[i - 1][j - 1]`.
- They differ: `1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])`, which is delete, insert and replace.

The table for "horse" into "ros":

| | "" | r | o | s |
|---|---|---|---|---|
| "" | 0 | 1 | 2 | 3 |
| h | 1 | 1 | 2 | 3 |
| o | 2 | 2 | 1 | 2 |
| r | 3 | 2 | 2 | 2 |
| s | 4 | 3 | 3 | 2 |
| e | 5 | 4 | 4 | 3 |

The corner says 3: replace h with r, delete r, delete e. Each cell is a complete answer for two prefixes, so "ho" into "ro" costs 1.

### Reading the table back

The corner gives a number. To rebuild the actual subsequence or the list of edits, keep the full table and walk back from the corner. For LCS: on a match, take the letter and go diagonally; otherwise move to the larger of the cell above and the cell on the left.

```
let i = a.length, j = b.length, out = [];
while (i > 0 && j > 0) {
  if (a[i - 1] === b[j - 1]) { out.push(a[i - 1]); i--; j--; }
  else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
  else j--;
}
return out.reverse().join('');
```

This is the one case where you can't shrink the table to a single row: the walk needs every cell.
#pit
Forgetting the empty row and column :: Without them, the first character needs its own if branches, which are easy to get wrong. Size the table (m + 1) × (n + 1).
Mixing up string and table indexes :: Cell (i, j) compares `a[i - 1]` and `b[j - 1]`, because row 0 is the empty prefix.
Wrong base values in edit distance :: Row 0 and column 0 aren't 0: turning a prefix into an empty string costs its length.
Shrinking to one row when you need the path :: Rebuilding the answer needs the full table. Keep it, or store the choice made in each cell.
#iq
How do you count paths in a grid moving only right or down? :: Each cell is reached from above or from the left, so its count is the sum of those two, and the first row and column are 1. I fill it row by row with one array: O(m·n) time and O(n) space. The answer is also the binomial coefficient C(m + n − 2, m − 1).
Why add an extra row and column to a two-string DP table? :: They stand for the empty prefix, whose answers are known: 0 for LCS, and the prefix length for edit distance. With them, the first characters follow the same rule as all the others and need no special cases.
Explain the LCS recurrence. :: If the last characters of both prefixes match, they extend the LCS of the shorter prefixes, so it's the diagonal plus one. If not, one of them is unused, so I take the larger of dropping a character from either string. It's O(m·n) time.
What does each cell mean in edit distance? :: dp[i][j] is the fewest operations to turn the first i characters of the first string into the first j of the second. A match copies the diagonal. Otherwise it's 1 plus the smallest of the cell above (delete), the cell on the left (insert) and the diagonal (replace).
How do you rebuild the actual subsequence, not just its length? :: I keep the full table and walk back from the bottom-right corner. On a match I record the character and move diagonally, otherwise I move towards the larger neighbour. I reverse what I collected at the end. That costs O(m + n) after the table is filled.
How do you reduce the memory of LCS? :: Each row only reads the row above, so two rows are enough, or one row with a saved diagonal value. Putting the shorter string along the row gives O(min(m, n)) space. I can't then rebuild the subsequence, so I only do it when the length is all that's needed.
#take
- Grid cells combine the cell above and the cell on the left.
- Two strings: an (m + 1) × (n + 1) table with a row and column for empty.
- Match: diagonal. No match: the better neighbour.
- Keep the full table if you need to rebuild the answer.
#check
In edit distance, what is dp[3][0]? || 0 || *3 || 1 || It depends on the strings :: Turning three characters into an empty string takes three deletes.
LCS, the last characters differ. dp[i][j] is… || dp[i - 1][j - 1] + 1 || *max(dp[i - 1][j], dp[i][j - 1]) || min(dp[i - 1][j], dp[i][j - 1]) || 0 :: One of the two characters isn't used, so drop either and keep the better result.
#cards
Unique paths recurrence :: paths[r][c] = above + left
Two-string table size :: (m + 1) × (n + 1)
LCS on a match :: Diagonal + 1
Edit distance on a mismatch :: 1 + min(delete, insert, replace)
Rebuild the answer :: Walk back from the corner through the full table
#play Edit distance with the table
function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
  console.log('    ' + ['""', ...b].map(c => c.padStart(3)).join(''));
  dp.forEach((row, i) => console.log((i ? a[i - 1] : '""').padStart(4) + row.map(v => String(v).padStart(3)).join('')));
  return dp[a.length][b.length];
}
console.log('horse -> ros:', editDistance('horse', 'ros'));
console.log('intention -> execution:', editDistance('intention', 'execution'));
// Try your own pair, such as 'sunday' and 'saturday'.

@@ dp-knapsack | Knapsack: 0/1, unbounded and subset sum
#why
Knapsack is the pattern behind many questions that don't mention a bag at all: partition an array into equal halves, reach a target with plus and minus signs, make change with coins. Knowing which way to loop over the capacity, and why, is what interviewers listen for.
#model
You're **packing a small suitcase for a trip**. For each item you decide: take it or leave it. A table records, for every suitcase size up to yours, the best value you can pack with the items you've looked at so far.
#body
### 0/1 knapsack

Items have a weight and a value. The bag holds at most `W`. Each item can be taken **once**. What's the most value you can carry?

`dp[i][c]` is the best value using the first i items with capacity c. Item i is either left out or taken:

```
dp[i][c] = max(dp[i - 1][c], dp[i - 1][c - w] + v)    // the second only if w <= c
```

Items (weight, value): (1, 1), (3, 4), (4, 5), (5, 7). Capacity 7.

| Items used | c = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| none | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| + (1, 1) | 0 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| + (3, 4) | 0 | 1 | 1 | 4 | 5 | 5 | 5 | 5 |
| + (4, 5) | 0 | 1 | 1 | 4 | 5 | 6 | 6 | 9 |
| + (5, 7) | 0 | 1 | 1 | 4 | 5 | 7 | 8 | 9 |

The answer is 9: the items of weight 3 and 4. The table has n × W cells, so it's O(n·W) time.

### One row, capacity going backwards

Each row reads only the row above. Keep one row, and loop the capacity **from high to low**:

```
function knapsack01(items, W) {
  const dp = new Array(W + 1).fill(0);
  for (const [w, v] of items)
    for (let c = W; c >= w; c--)                  // backwards
      dp[c] = Math.max(dp[c], dp[c - w] + v);
  return dp[W];
}                                                 // O(n·W) time, O(W) space
```

Why backwards? `dp[c - w]` must still be the value **without** the current item. Going from high to low, smaller capacities haven't been updated yet in this round, so they still describe the previous items. Going forwards, `dp[c - w]` may already include this item, and it would be taken twice.

### Unbounded knapsack: loop forwards

If every item can be taken any number of times, that "mistake" is exactly what you want. Loop the capacity **forwards**, so an item can build on itself:

```
for (const [w, v] of items)
  for (let c = w; c <= W; c++)                    // forwards: reuse allowed
    dp[c] = Math.max(dp[c], dp[c - w] + v);
```

Coin change is unbounded knapsack: each coin can be used again.

| Each item can be used | Capacity loop |
|---|---|
| Once (0/1) | From W down to w |
| Any number of times | From w up to W |

### Subset sum and partition equal subset sum

Can some of the numbers add up to exactly `T`? Replace "best value" with "can I reach it?": `can[0] = true`, and each number sets `can[s]` if `can[s - x]` was true. It's 0/1, so loop backwards.

To split an array into two halves with equal sums, the total must be even, and some subset must add up to half of it:

```
def can_partition(nums):
    total = sum(nums)
    if total % 2:
        return False
    half = total // 2
    can = [True] + [False] * half
    for x in nums:
        for s in range(half, x - 1, -1):
            can[s] = can[s] or can[s - x]
    return can[half]
```

### Target sum

Put a `+` or `-` in front of every number so that the result is `target`. How many ways are there? Call the plus group P and the minus group N:

```
P - N = target
P + N = total     ->    P = (total + target) / 2
```

So count the subsets that add up to `(total + target) / 2`. If that isn't a whole number, or `|target| > total`, the answer is 0. Counting uses `ways[s] += ways[s - x]`, backwards, with `ways[0] = 1`. For `[1, 1, 1, 1, 1]` and target 3 there are 5 ways. Zeros need no special case: each zero doubles the count, because +0 and -0 are different signs.

### Pseudo-polynomial time

O(n·W) looks polynomial, but W is a number, not a count of items. Doubling the size of the numbers doubles the work. With a capacity of a billion, the table is useless. The general knapsack problem is NP-hard, so if the values are huge, say so and suggest another approach, such as meet in the middle for about 40 items.
#pit
Looping forwards in 0/1 knapsack :: An item can then be added on top of itself. Loop the capacity backwards when each item is used once.
Forgetting the odd total in partition :: An odd total can never split evenly. Check it first and return false.
Missing the impossible cases in target sum :: If total + target is odd or |target| > total, there are 0 ways. A negative index would crash or count nonsense.
Calling O(n·W) polynomial :: It grows with the value of W, not its length. Say pseudo-polynomial.
#iq
How do you solve 0/1 knapsack? :: dp[c] is the best value for capacity c with the items seen so far. For each item I loop the capacity from W down to its weight and take max(dp[c], dp[c − w] + v). It's O(n·W) time and O(W) space with one row.
Why does the capacity loop go backwards in 0/1 knapsack? :: With one row, dp[c − w] must still mean "without this item". Going from high to low, the smaller capacities haven't been updated in this round yet. Going forwards would let the item build on itself and be counted twice.
What changes for unbounded knapsack? :: Each item can be used any number of times, so I loop the capacity forwards. Then dp[c − w] may already include the same item, which is exactly what reuse means. Coin change is this pattern.
How do you check whether an array can be split into two equal-sum parts? :: If the total is odd, it can't. Otherwise I look for a subset that adds up to half, with a boolean row where can[0] is true and each number sets can[s] from can[s − x], looping backwards. That's O(n · sum) time and O(sum) space.
How do you turn target sum into a subset count? :: With P the numbers that get a plus and N the rest, P − N = target and P + N = total, so P = (total + target) / 2. I count the subsets with that sum using a ways row, backwards, with ways[0] = 1. If the division isn't whole or the target is out of range, the answer is 0.
Is knapsack polynomial? :: Not really. O(n·W) depends on the value of W, so it's pseudo-polynomial, and the general problem is NP-hard. For small capacities the DP is fine, and for huge ones I'd need another approach.
#take
- 0/1: one row, capacity backwards.
- Unbounded: capacity forwards.
- Subset sum is knapsack with true and false in the cells.
- Target sum becomes counting subsets with sum (total + target) / 2.
#check
Each item can be used at most once, with a one-row table. The capacity loop goes… || Forwards || *Backwards || Either way || In random order :: Backwards keeps dp[c − w] free of the current item.
nums = [3, 1, 4, 2], total 10. Partition equal subset sum looks for a subset adding up to… || 10 || *5 || 4 || 2 :: Half the total.
#cards
0/1 knapsack recurrence :: max(skip, dp[c − w] + v)
0/1 knapsack, one row :: Loop capacity from high to low
Unbounded knapsack :: Loop capacity from low to high
Partition equal subset sum :: Even total, then subset sum to half
Target sum as subset count :: P = (total + target) / 2
Knapsack time :: O(n·W), pseudo-polynomial
#play Backwards or forwards?
function knapsack(items, W, forwards) {
  const dp = new Array(W + 1).fill(0);
  for (const [w, v] of items) {
    if (forwards) for (let c = w; c <= W; c++) dp[c] = Math.max(dp[c], dp[c - w] + v);
    else for (let c = W; c >= w; c--) dp[c] = Math.max(dp[c], dp[c - w] + v);
  }
  return dp[W];
}
const items = [[2, 3], [3, 4]];
console.log('each item once (backwards):', knapsack(items, 6, false));   // 7: both items
console.log('reuse allowed (forwards):', knapsack(items, 6, true));      // 9: three of the first

function targetSumWays(nums, target) {
  const total = nums.reduce((a, b) => a + b, 0);
  if ((total + target) % 2 !== 0 || Math.abs(target) > total) return 0;
  const P = (total + target) / 2, ways = new Array(P + 1).fill(0);
  ways[0] = 1;
  for (const x of nums) for (let s = P; s >= x; s--) ways[s] += ways[s - x];
  return ways[P];
}
console.log('target sum [1,1,1,1,1], 3:', targetSumWays([1, 1, 1, 1, 1], 3));

@@ dp-lis | Subsequences and palindromes: LIS and longest palindrome
#why
The longest increasing subsequence is the DP question with a famous follow-up: "can you do better than O(n²)?". Palindrome questions test whether you know when a DP table is the right tool and when a simpler idea beats it.
#model
LIS with binary search is **the card game patience**. You deal cards one by one onto piles. A card goes on the leftmost pile whose top card is at least as large, or starts a new pile on the right. However the game goes, the number of piles at the end is the length of the longest increasing run.
#body
### Substring or subsequence changes the state

For a **substring**, the state usually means "ending exactly here", because the run must be unbroken. For a **subsequence**, items can be skipped, so a state can look back at any earlier position. Both ideas appear in this lesson.

### LIS in O(n²)

`lis[i]` is the length of the longest strictly increasing subsequence that **ends at** `nums[i]`. It extends the best run that ends at a smaller, earlier number:

```
function lengthOfLIS(nums) {
  const lis = new Array(nums.length).fill(1);
  for (let i = 0; i < nums.length; i++)
    for (let j = 0; j < i; j++)
      if (nums[j] < nums[i]) lis[i] = Math.max(lis[i], lis[j] + 1);
  return nums.length ? Math.max(...lis) : 0;
}                                           // [10, 9, 2, 5, 3, 7, 101, 18] -> 4
```

The answer is the **largest** entry, not the last one: the best run doesn't have to end at the last number. To rebuild the run itself, store for each i the j it came from, and follow those links back.

### LIS in O(n log n)

Keep `tails[k]`: the smallest number that ends an increasing run of length k + 1 seen so far. A smaller tail is always better, because more numbers can follow it. `tails` stays sorted, so for each number, binary search the first tail that is at least as large and replace it. If there's none, append.

```
from bisect import bisect_left

def length_of_lis(nums):
    tails = []
    for x in nums:
        k = bisect_left(tails, x)
        if k == len(tails):
            tails.append(x)          # extends the longest run
        else:
            tails[k] = x             # a run of length k + 1 can now end lower
    return len(tails)
```

For `[10, 9, 2, 5, 3, 7, 101, 18]`, tails goes `[10]`, `[9]`, `[2]`, `[2, 5]`, `[2, 3]`, `[2, 3, 7]`, `[2, 3, 7, 101]`, `[2, 3, 7, 18]`. The length is 4.

Two details matter:

- `tails` isn't a real subsequence of the input, only its length is meaningful. Here it happens to be one, but `[3, 4, 1]` ends with tails `[1, 4]`, which isn't a subsequence.
- `bisect_left` (first tail at least x) gives a **strictly** increasing run. For non-decreasing, use `bisect_right` (first tail greater than x).

The same trick solves Russian doll envelopes: sort by width ascending and, for equal widths, height descending, then run LIS on the heights.

### Longest palindromic substring

The strings lesson expands around every centre: each character, and each gap for even lengths. That's O(n²) time and O(1) space. The DP version uses `pal[i][j]`, true if `s[i..j]` is a palindrome:

```
pal[i][j] = s[i] === s[j] && (j - i < 2 || pal[i + 1][j - 1])
```

`pal[i][j]` reads `pal[i + 1][j - 1]`, a shorter string inside it, so fill by increasing length, or with i going down from the end. It's also O(n²) time, but O(n²) space. In an interview, expanding around centres is the better answer. Mention the table if asked about DP, and Manacher's algorithm for O(n).

### Longest palindromic subsequence

Now letters can be skipped. `dp[i][j]` is the length of the longest palindromic subsequence inside `s[i..j]`:

- `s[i] === s[j]`: both ends can be used, `dp[i + 1][j - 1] + 2`.
- Otherwise: drop one end, `max(dp[i + 1][j], dp[i][j - 1])`.
- One letter: `dp[i][i] = 1`.

```
function longestPalindromeSubseq(s) {
  const n = s.length, dp = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    dp[i][i] = 1;
    for (let j = i + 1; j < n; j++)
      dp[i][j] = s[i] === s[j] ? dp[i + 1][j - 1] + 2 : Math.max(dp[i + 1][j], dp[i][j - 1]);
  }
  return n ? dp[0][n - 1] : 0;
}                                           // "bbbab" -> 4 ("bbbb")
```

It equals the LCS of the string and its reverse, which is a good thing to say aloud: one idea solves both. O(n²) time, and O(n) space with one row.
#pit
Returning the last lis entry :: The longest run may end earlier. Return the maximum over all entries.
Treating tails as the answer sequence :: Only its length is right. Rebuild the run with parent links if it's asked for.
Using bisect_right for a strictly increasing run :: Equal values would then extend the run. Use bisect_left (first tail at least x).
Wrong fill order for palindrome tables :: `dp[i][j]` needs `dp[i + 1][...]`, so i must go from the end towards the start.
#iq
How do you find the longest increasing subsequence in O(n²)? :: lis[i] is the longest strictly increasing run that ends at nums[i]. For each i, I look at every earlier j with a smaller value and take lis[j] + 1 at best. The answer is the maximum entry. Two nested loops make it O(n²) time and O(n) space.
How do you get LIS down to O(n log n)? :: I keep tails, where tails[k] is the smallest end of any increasing run of length k + 1. It stays sorted, so for each number I binary search the first tail at least as large and replace it, or append if there's none. The length of tails is the answer.
Why does replacing a tail never hurt? :: A run of the same length that ends lower can be extended by more future numbers, so it's at least as good. Replacing never changes the length of tails, it only makes later extensions easier.
How do you find the longest palindromic substring, and when would you use DP for it? :: I expand around each of the 2n − 1 centres, which is O(n²) time and O(1) space. A DP table with pal[i][j] = s[i] == s[j] and pal[i + 1][j − 1] is also O(n²) time but needs O(n²) space, so I only mention it. Manacher's algorithm does it in O(n).
How do you find the longest palindromic subsequence? :: dp[i][j] is the answer inside s[i..j]. If the ends match, it's the inside plus two, otherwise the better of dropping either end. I fill i from the end so the inner ranges are ready. It's O(n²) time, and it equals the LCS of the string and its reverse.
What's the difference between a substring DP and a subsequence DP? :: For a substring the state must mean "ending exactly here", because the run can't skip. For a subsequence the state can draw on any earlier position or carry a maximum, because skipping is allowed. Choosing the wrong meaning is a common cause of wrong answers.
#take
- lis[i] ends at i, and the answer is the maximum, O(n²).
- Smallest tails plus binary search give O(n log n).
- bisect_left for strictly increasing, bisect_right for non-decreasing.
- Palindromic substring: expand around centres. Subsequence: a 2D DP.
#check
tails = [2, 5, 8] and the next number is 6. What happens? || Append 6 || *Replace 8 with 6 || Replace 5 with 6 || Nothing :: 8 is the first tail at least 6.
What does dp[i][j] use for the longest palindromic subsequence when s[i] equals s[j]? || max(dp[i + 1][j], dp[i][j − 1]) || *dp[i + 1][j − 1] + 2 || dp[i][j − 1] + 1 || 2 :: Both ends join the best palindrome inside them.
#cards
LIS, O(n²) state :: lis[i]: the longest run ending at nums[i]
LIS answer :: The maximum entry, not the last
LIS in O(n log n) :: Smallest tails, binary search, replace or append
Strictly increasing LIS :: bisect_left (first tail at least x)
Longest palindromic subsequence :: LCS of the string and its reverse
#play Tails, piles and palindromes
function lengthOfLIS(nums) {
  const tails = [];
  for (const x of nums) {
    let lo = 0, hi = tails.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (tails[mid] < x) lo = mid + 1; else hi = mid; }
    tails[lo] = x;
    console.log(`after ${x}: tails = [${tails.join(', ')}]`);
  }
  return tails.length;
}
console.log('LIS length:', lengthOfLIS([10, 9, 2, 5, 3, 7, 101, 18]));

function longestPalindromeSubseq(s) {
  const n = s.length, dp = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    dp[i][i] = 1;
    for (let j = i + 1; j < n; j++)
      dp[i][j] = s[i] === s[j] ? dp[i + 1][j - 1] + 2 : Math.max(dp[i + 1][j], dp[i][j - 1]);
  }
  return n ? dp[0][n - 1] : 0;
}
for (const s of ['bbbab', 'cbbd', 'character']) console.log(s, '->', longestPalindromeSubseq(s));

@@ dp-states | Spotting DP, state machines and saving space
#why
Knowing the classic problems isn't enough: the interviewer gives you one you haven't seen. This lesson is about recognising a DP problem, choosing a state when the obvious one doesn't work, shrinking the table, and explaining all of it clearly while you code.
#model
A state machine DP is **a traffic light with a memory**. At any moment you're in one of a few states, such as "holding a share" or "resting". Each day, every state is updated from the states that could lead to it, and you keep the best score for each one.
#body
### Signals that a problem is DP

| The question says… | Typical state |
|---|---|
| "How many ways…" | count of ways to reach this state |
| "Minimum or maximum…" with choices at each step | best value at this state |
| "Can you…" or "is it possible…" | true or false for this state |
| "Longest or shortest subsequence…" | best length ending here, or for these two prefixes |
| A choice at each item: take or skip, cut or don't | the item index, plus what you need to remember |

The most reliable test: write the brute-force recursion. If its arguments repeat, memoize it, and you have a DP.

### Greedy or DP?

Greedy makes the best-looking local choice and never goes back. It's correct only when you can show that the local choice is always safe. If you can't, try to break it with a small example:

- Coins `[1, 3, 4]`, amount 6: greedy takes 4 + 1 + 1 (three coins), but 3 + 3 uses two. DP.
- Meetings to keep the most of: always taking the one that ends first is provably safe. Greedy.

If two minutes of searching finds no counterexample, say why you think greedy holds. If one turns up, switch to DP.

### State machines: stocks with a cooldown

Buy and sell one share at a time, as often as you like, but after selling you must wait one day before buying. One number per day isn't enough, because what you may do depends on where you are. So keep one value per state:

- `hold`: the best profit while holding a share.
- `sold`: the best profit if you sold today (tomorrow is the cooldown).
- `rest`: the best profit while not holding and free to buy.

```
function maxProfit(prices) {
  let hold = -Infinity, sold = 0, rest = 0;
  for (const p of prices) {
    const h = Math.max(hold, rest - p);    // keep holding, or buy today
    const s = hold + p;                    // sell what you held
    const r = Math.max(rest, sold);        // keep resting, or yesterday's cooldown ends
    hold = h; sold = s; rest = r;
  }
  return Math.max(sold, rest);
}                                          // [1, 2, 3, 0, 2] -> 3
```

All three must be computed from **yesterday's** values, which is why they go into temporaries first. A transaction fee subtracts the fee on the sell. "At most k transactions" adds a count to the state, giving `hold[k]` and `free[k]`.

### Word break: a DP over prefixes

Can `"catsanddog"` be cut into words from a list? `ok[i]` means the first i letters can be cut. `ok[0]` is true, and `ok[i]` is true if some word ends at i and starts at a position j where `ok[j]` is true:

```
function wordBreak(s, wordList) {
  const words = new Set(wordList), ok = new Array(s.length + 1).fill(false);
  ok[0] = true;
  for (let i = 1; i <= s.length; i++)
    for (let j = 0; j < i && !ok[i]; j++)
      if (ok[j] && words.has(s.slice(j, i))) ok[i] = true;
  return ok[s.length];
}
```

That's O(n³) in the worst case because of the slices. Limiting j to the lengths of real words brings it down a lot. Plain recursion without a memo is exponential on input like `"aaaa…ab"`.

### Saving space: from a table to one row

If row i only reads row i - 1, keep one or two rows. Watch for what a cell needs:

- Only the cell above and the one on the left (unique paths): one row, updated left to right.
- The cell above-left as well (LCS, edit distance): one row plus a variable that saves the old diagonal before it's overwritten.
- The previous row at a smaller index (0/1 knapsack): one row, looped right to left.

```
function lcsLength(a, b) {
  const dp = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let diag = 0;                          // dp[i - 1][j - 1]
    for (let j = 1; j <= b.length; j++) {
      const above = dp[j];                 // dp[i - 1][j], about to be overwritten
      dp[j] = a[i - 1] === b[j - 1] ? diag + 1 : Math.max(above, dp[j - 1]);
      diag = above;
    }
  }
  return dp[b.length];
}
```

### Explaining a DP solution aloud

1. Start with the brute force: "At each item I either take it or skip it, so plain recursion is O(2ⁿ)."
2. Point out the repeats: "The same index and remaining capacity come up again and again."
3. Say the state in one sentence: "dp[c] is the best value with capacity c."
4. Give the recurrence and the base case, and check them on a tiny example.
5. Say the order: "Capacity goes backwards so each item is used once."
6. Give the complexity as states × work per state, then offer the space saving.

Saying these steps before you type makes the code easy to follow, and a mistake in the recurrence gets caught before it's in the code.
#pit
Choosing greedy without testing it :: A local choice can block a better answer. Look for a small counterexample, such as coins [1, 3, 4] and 6.
Updating states in place :: In the stock machine, `sold = hold + p` must use yesterday's hold. Compute every new value from the old ones first.
A state that forgets something it needs :: If the next choice depends on a cooldown, a count or the last item, put it in the state.
Overwriting the diagonal in one-row LCS :: `dp[j]` from the row above is lost once updated. Save it in a variable first.
#iq
How do you recognise that a problem needs dynamic programming? :: The question asks for a count, a minimum or maximum, or whether something is possible, and there's a choice at each step. I write the brute-force recursion, and if the same arguments come up again, I memoize it. That's the DP.
How do you decide between greedy and DP? :: I try to break the greedy choice with a small example. Coins 1, 3 and 4 with amount 6 breaks largest-coin-first, so that needs DP. If I can argue that the local choice is always safe, as with picking the meeting that ends first, greedy is simpler and faster.
How do you solve the stock problem with a cooldown? :: I keep three states per day: holding, just sold, and resting. Holding comes from holding or buying from rest, sold comes from selling what I held, and rest comes from rest or yesterday's sale. Each day uses only the previous day's values, so it's O(n) time and O(1) space.
How do you solve word break? :: ok[i] says whether the first i letters can be split into words. ok[0] is true, and ok[i] is true if some word ends at i and ok holds where it starts. With a set of words and lengths limited to the longest word, it's O(n · L²) for words of at most L letters.
How do you reduce a 2D DP table to one row? :: If each row reads only the row above, I keep one row. For cells that need the diagonal, as in LCS, I save the old value in a variable before overwriting it. For 0/1 knapsack I loop backwards. Space goes from O(m·n) to O(n), but I can no longer rebuild the path.
How would you explain a DP solution in an interview? :: I start with the brute-force recursion and show where it repeats work. Then I say the state in one sentence, give the recurrence and base case, check them on a tiny example, and state the order of filling. I finish with states times work per state, and offer a space saving.
#take
- Count, best or possible, with a choice at each step: think DP.
- Try a counterexample before trusting greedy.
- When the next choice depends on more than the index, add it to the state.
- One row is often enough. Save the diagonal or loop backwards when needed.
#check
Coins [1, 3, 4], amount 6. Why is greedy wrong? || It never finishes || *It takes 4 + 1 + 1, but 3 + 3 uses fewer coins || It can't use a coin twice || It returns -1 :: Taking the largest coin first blocks the better split.
In one-row LCS, why keep a diag variable? || To save time || *dp[i − 1][j − 1] is overwritten before it's needed || To handle empty strings || It isn't needed :: The diagonal from the row above is replaced when dp[j − 1] is updated.
#cards
DP signals :: Count ways, min or max, "can you", choices at each step
Test for greedy :: Look for a small counterexample
Stock with cooldown states :: hold, sold, rest
Word break state :: ok[i]: the first i letters can be cut into words
One-row LCS :: Keep the old diagonal in a variable
#play A state machine day by day
function maxProfitCooldown(prices) {
  let hold = -Infinity, sold = 0, rest = 0;
  for (const p of prices) {
    const h = Math.max(hold, rest - p), s = hold + p, r = Math.max(rest, sold);
    hold = h; sold = s; rest = r;
    console.log(`price ${p}: hold ${hold}, sold ${sold}, rest ${rest}`);
  }
  return Math.max(sold, rest);
}
console.log('best profit:', maxProfitCooldown([1, 2, 3, 0, 2]));
// Try [1, 2, 4], or add a fee by subtracting it in the sold line.
