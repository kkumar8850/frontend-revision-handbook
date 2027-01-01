<!-- The recommended solution of each DSA problem in Java, shown below the JavaScript and Python versions. solutions_build.js reads this file.
"## id", then the code without a fence. tools/check_java.js compiles all of them and runs the test cases of problems.js. The imports java.util.* and java.util.stream.* are assumed. -->
## two-sum
int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();     // value -> index
    for (int i = 0; i < nums.length; i++) {
        Integer j = seen.get(target - nums[i]);
        if (j != null) return new int[] {j, i};
        seen.put(nums[i], i);
    }
    return new int[0];
}
## valid-parentheses
boolean isValid(String s) {
    Deque<Character> expected = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        switch (c) {
            case '(' -> expected.push(')');
            case '[' -> expected.push(']');
            case '{' -> expected.push('}');
            default -> {
                if (expected.isEmpty() || expected.pop() != c) return false;
            }
        }
    }
    return expected.isEmpty();
}
## longest-substring
int lengthOfLongestSubstring(String s) {
    Map<Character, Integer> last = new HashMap<>();   // letter -> index after it
    int best = 0, left = 0;
    for (int right = 0; right < s.length(); right++) {
        left = Math.max(left, last.getOrDefault(s.charAt(right), 0));
        last.put(s.charAt(right), right + 1);
        best = Math.max(best, right - left + 1);
    }
    return best;
}
## max-subarray
int maxSubArray(int[] nums) {
    int best = nums[0], current = nums[0];
    for (int i = 1; i < nums.length; i++) {
        current = Math.max(nums[i], current + nums[i]);   // start again, or go on
        best = Math.max(best, current);
    }
    return best;
}
## py-palindrome
boolean isPalindrome(String s) {
    int l = 0, r = s.length() - 1;
    while (l < r) {
        if (!Character.isLetterOrDigit(s.charAt(l))) l++;
        else if (!Character.isLetterOrDigit(s.charAt(r))) r--;
        else if (Character.toLowerCase(s.charAt(l++)) != Character.toLowerCase(s.charAt(r--))) return false;
    }
    return true;
}
## py-group-anagrams
List<List<String>> groupAnagrams(String[] words) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String w : words) {
        char[] letters = w.toCharArray();
        Arrays.sort(letters);
        groups.computeIfAbsent(new String(letters), k -> new ArrayList<>()).add(w);
    }
    return new ArrayList<>(groups.values());
}
## py-top-k
int[] topKFrequent(int[] nums, int k) {
    Map<Integer, Integer> count = new LinkedHashMap<>();
    for (int x : nums) count.merge(x, 1, Integer::sum);
    return count.entrySet().stream()
        .sorted(Map.Entry.<Integer, Integer>comparingByValue().reversed())
        .limit(k)
        .mapToInt(Map.Entry::getKey)
        .toArray();
}
## contains-duplicate
boolean hasDuplicate(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    for (int x : nums) {
        if (!seen.add(x)) return true;                // add says whether it was new
    }
    return false;
}
## buy-sell-stock
int maxProfit(int[] prices) {
    int lowest = Integer.MAX_VALUE, best = 0;
    for (int p : prices) {
        lowest = Math.min(lowest, p);
        best = Math.max(best, p - lowest);
    }
    return best;
}
## move-zeroes
void moveZeroes(int[] nums) {
    int write = 0;
    for (int x : nums) {
        if (x != 0) nums[write++] = x;
    }
    Arrays.fill(nums, write, nums.length, 0);
}
## rotate-array
void rotate(int[] nums, int k) {
    int n = nums.length;
    if (n == 0) return;
    k %= n;
    reverse(nums, 0, n - 1);
    reverse(nums, 0, k - 1);
    reverse(nums, k, n - 1);
}

private void reverse(int[] a, int l, int r) {
    while (l < r) {
        int t = a[l];
        a[l++] = a[r];
        a[r--] = t;
    }
}
## product-except-self
int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] out = new int[n];
    int left = 1;
    for (int i = 0; i < n; i++) {
        out[i] = left;                                // product of everything before i
        left *= nums[i];
    }
    int right = 1;
    for (int i = n - 1; i >= 0; i--) {
        out[i] *= right;                              // times everything after i
        right *= nums[i];
    }
    return out;
}
## subarray-sum-k
int subarraySum(int[] nums, int k) {
    Map<Integer, Integer> seen = new HashMap<>(Map.of(0, 1));   // prefix sum -> how often
    int sum = 0, count = 0;
    for (int x : nums) {
        sum += x;
        count += seen.getOrDefault(sum - k, 0);
        seen.merge(sum, 1, Integer::sum);
    }
    return count;
}
## min-subarray-len
int minSubarrayLen(int target, int[] nums) {
    int best = Integer.MAX_VALUE, sum = 0, left = 0;
    for (int right = 0; right < nums.length; right++) {
        sum += nums[right];
        while (sum >= target) {
            best = Math.min(best, right - left + 1);
            sum -= nums[left++];
        }
    }
    return best == Integer.MAX_VALUE ? 0 : best;
}
## container-water
int maxArea(int[] heights) {
    int l = 0, r = heights.length - 1, best = 0;
    while (l < r) {
        best = Math.max(best, (r - l) * Math.min(heights[l], heights[r]));
        if (heights[l] < heights[r]) l++;             // the lower side is the limit
        else r--;
    }
    return best;
}
## three-sum
List<List<Integer>> threeSum(int[] nums) {
    int[] a = nums.clone();
    Arrays.sort(a);
    List<List<Integer>> out = new ArrayList<>();
    for (int i = 0; i < a.length - 2 && a[i] <= 0; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;      // same first number
        int l = i + 1, r = a.length - 1;
        while (l < r) {
            int sum = a[i] + a[l] + a[r];
            if (sum < 0) l++;
            else if (sum > 0) r--;
            else {
                out.add(List.of(a[i], a[l], a[r]));
                l++;
                while (l < r && a[l] == a[l - 1]) l++;
                r--;
            }
        }
    }
    return out;
}
## min-window
String minWindow(String s, String t) {
    int[] need = new int[128];
    for (char c : t.toCharArray()) need[c]++;
    int missing = t.length(), left = 0, start = 0, length = Integer.MAX_VALUE;
    for (int right = 0; right < s.length(); right++) {
        if (need[s.charAt(right)]-- > 0) missing--;   // this one was needed
        while (missing == 0) {                        // complete: try to make it shorter
            if (right - left + 1 < length) {
                start = left;
                length = right - left + 1;
            }
            if (++need[s.charAt(left++)] > 0) missing++;
        }
    }
    return length == Integer.MAX_VALUE ? "" : s.substring(start, start + length);
}
## char-replacement
int characterReplacement(String s, int k) {
    int[] count = new int[26];
    int left = 0, top = 0;                            // top: the best count seen in any window
    for (int right = 0; right < s.length(); right++) {
        top = Math.max(top, ++count[s.charAt(right) - 'A']);
        if (right - left + 1 - top > k) count[s.charAt(left++) - 'A']--;
    }
    return s.length() - left;                         // the window never shrinks
}
## longest-palindrome
String longestPalindrome(String s) {
    String best = "";
    for (int i = 0; i < s.length(); i++) {
        for (String p : List.of(expand(s, i, i), expand(s, i, i + 1))) {   // odd and even length
            if (p.length() > best.length()) best = p;
        }
    }
    return best;
}

private String expand(String s, int l, int r) {
    while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {
        l--;
        r++;
    }
    return s.substring(l + 1, r);
}
## rotate-image
void rotateImage(int[][] matrix) {
    int n = matrix.length;
    for (int r = 0; r < n; r++) {
        for (int c = r + 1; c < n; c++) {             // only above the diagonal
            int t = matrix[r][c];
            matrix[r][c] = matrix[c][r];
            matrix[c][r] = t;
        }
    }
    for (int[] row : matrix) {
        for (int l = 0, r = n - 1; l < r; l++, r--) {
            int t = row[l];
            row[l] = row[r];
            row[r] = t;
        }
    }
}
## spiral-order
List<Integer> spiralOrder(int[][] matrix) {
    List<Integer> out = new ArrayList<>();
    int top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) out.add(matrix[top][c]);
        top++;
        for (int r = top; r <= bottom; r++) out.add(matrix[r][right]);
        right--;
        if (top <= bottom) {                          // is there still a row?
            for (int c = right; c >= left; c--) out.add(matrix[bottom][c]);
            bottom--;
        }
        if (left <= right) {                          // is there still a column?
            for (int r = bottom; r >= top; r--) out.add(matrix[r][left]);
            left++;
        }
    }
    return out;
}
## merge-intervals
int[][] merge(int[][] intervals) {
    int[][] sorted = intervals.clone();
    Arrays.sort(sorted, Comparator.comparingInt(x -> x[0]));
    List<int[]> out = new ArrayList<>();
    for (int[] x : sorted) {
        int[] last = out.isEmpty() ? null : out.get(out.size() - 1);
        if (last != null && x[0] <= last[1]) last[1] = Math.max(last[1], x[1]);
        else out.add(x.clone());
    }
    return out.toArray(new int[0][]);
}
## binary-search
int binarySearch(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;                 // can't overflow
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}
## py-merge-sorted
int[] mergeSorted(int[] a, int[] b) {
    int[] out = new int[a.length + b.length];
    int i = 0, j = 0;
    for (int k = 0; k < out.length; k++) {
        if (j == b.length || i < a.length && a[i] <= b[j]) out[k] = a[i++];
        else out[k] = b[j++];
    }
    return out;
}
## first-last-position
int[] searchRange(int[] nums, int target) {
    int first = lowerBound(nums, target);
    if (first == nums.length || nums[first] != target) return new int[] {-1, -1};
    return new int[] {first, lowerBound(nums, target + 1) - 1};
}

private int lowerBound(int[] nums, int x) {           // the first index with nums[i] >= x
    int lo = 0, hi = nums.length;
    while (lo < hi) {
        int mid = (lo + hi) >>> 1;
        if (nums[mid] < x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}
## search-rotated
int searchRotated(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = (lo + hi) >>> 1;
        if (nums[mid] == target) return mid;
        if (nums[lo] <= nums[mid]) {                  // the left half is sorted
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {                                      // the right half is sorted
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}
## min-reading-speed
int minSpeed(int[] piles, int hours) {
    int lo = 1, hi = Arrays.stream(piles).max().getAsInt();
    while (lo < hi) {
        int speed = lo + (hi - lo) / 2;
        long needed = 0;
        for (int p : piles) needed += (p + speed - 1L) / speed;   // rounded up
        if (needed <= hours) hi = speed;              // fast enough, try slower
        else lo = speed + 1;
    }
    return lo;
}
## merge-sort
int[] mergeSort(int[] nums) {
    if (nums.length < 2) return nums.clone();
    int mid = nums.length / 2;
    int[] a = mergeSort(Arrays.copyOfRange(nums, 0, mid));
    int[] b = mergeSort(Arrays.copyOfRange(nums, mid, nums.length));
    int[] out = new int[nums.length];
    int i = 0, j = 0;
    for (int k = 0; k < out.length; k++) {
        if (j == b.length || i < a.length && a[i] <= b[j]) out[k] = a[i++];   // <= keeps it stable
        else out[k] = b[j++];
    }
    return out;
}
## kth-largest
int kthLargest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();   // the k largest, smallest on top
    for (int x : nums) {
        heap.add(x);
        if (heap.size() > k) heap.poll();
    }
    return heap.peek();
}
## sort-colors
void sortColors(int[] nums) {
    int low = 0, i = 0, high = nums.length - 1;
    while (i <= high) {
        if (nums[i] == 0) swap(nums, i++, low++);
        else if (nums[i] == 2) swap(nums, i, high--);      // look at the new one again
        else i++;
    }
}

private void swap(int[] a, int i, int j) {
    int t = a[i];
    a[i] = a[j];
    a[j] = t;
}
## climb-stairs
long climbStairs(int n) {
    long a = 1, b = 1;                                // ways for the last two steps
    for (int i = 2; i <= n; i++) {
        long next = a + b;
        a = b;
        b = next;
    }
    return b;
}
## insert-interval
int[][] insertInterval(int[][] intervals, int[] added) {
    List<int[]> out = new ArrayList<>();
    int i = 0, n = intervals.length, start = added[0], end = added[1];
    while (i < n && intervals[i][1] < start) out.add(intervals[i++]);      // completely before
    while (i < n && intervals[i][0] <= end) {                              // overlaps
        start = Math.min(start, intervals[i][0]);
        end = Math.max(end, intervals[i++][1]);
    }
    out.add(new int[] {start, end});
    while (i < n) out.add(intervals[i++]);                                 // completely after
    return out.toArray(new int[0][]);
}
## meeting-rooms
int minRooms(int[][] meetings) {
    int[][] sorted = meetings.clone();
    Arrays.sort(sorted, Comparator.comparingInt(m -> m[0]));
    PriorityQueue<Integer> ends = new PriorityQueue<>();   // end times of the rooms in use
    for (int[] m : sorted) {
        if (!ends.isEmpty() && ends.peek() <= m[0]) ends.poll();   // that room is free again
        ends.add(m[1]);
    }
    return ends.size();
}
## lru-cache
class LRUCache {
    private static class Node {
        int key, value;
        Node prev, next;
    }

    private final int capacity;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node old = new Node(), recent = new Node();   // dummy nodes at both ends

    LRUCache(int capacity) {
        this.capacity = capacity;
        old.next = recent;
        recent.prev = old;
    }

    int get(int key) {
        Node node = map.get(key);
        if (node == null) return -1;
        unlink(node);
        addRecent(node);
        return node.value;
    }

    void put(int key, int value) {
        Node node = map.get(key);
        if (node != null) unlink(node);
        else map.put(key, node = new Node());
        node.key = key;
        node.value = value;
        addRecent(node);
        if (map.size() > capacity) {
            map.remove(old.next.key);
            unlink(old.next);
        }
    }

    private void unlink(Node n) {
        n.prev.next = n.next;
        n.next.prev = n.prev;
    }

    private void addRecent(Node n) {
        n.prev = recent.prev;
        n.next = recent;
        n.prev.next = n;
        recent.prev = n;
    }
}
## reverse-list
ListNode reverseList(ListNode head) {
    ListNode done = null;
    while (head != null) {
        ListNode rest = head.next;
        head.next = done;
        done = head;
        head = rest;
    }
    return done;
}
## merge-two-lists
ListNode mergeTwoLists(ListNode a, ListNode b) {
    ListNode dummy = new ListNode(0), tail = dummy;
    while (a != null && b != null) {
        if (a.val <= b.val) {
            tail.next = a;
            a = a.next;
        } else {
            tail.next = b;
            b = b.next;
        }
        tail = tail.next;
    }
    tail.next = a != null ? a : b;
    return dummy.next;
}
## linked-list-cycle
boolean hasCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false;
}
## remove-nth-from-end
ListNode removeNthFromEnd(ListNode head, int n) {
    ListNode dummy = new ListNode(0);
    dummy.next = head;
    ListNode front = dummy, back = dummy;
    for (int i = 0; i <= n; i++) front = front.next;  // a gap of n nodes
    while (front != null) {
        front = front.next;
        back = back.next;
    }
    back.next = back.next.next;
    return dummy.next;
}
## middle-of-list
ListNode middleNode(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow;
}
## next-greater-element
int[] nextGreater(int[] nums) {
    int[] out = new int[nums.length];
    Arrays.fill(out, -1);
    Deque<Integer> waiting = new ArrayDeque<>();      // indexes without an answer yet
    for (int i = 0; i < nums.length; i++) {
        while (!waiting.isEmpty() && nums[waiting.peek()] < nums[i]) out[waiting.pop()] = nums[i];
        waiting.push(i);
    }
    return out;
}
## daily-temperatures
int[] dailyTemperatures(int[] temperatures) {
    int[] out = new int[temperatures.length];
    Deque<Integer> waiting = new ArrayDeque<>();      // days that still wait for a warmer one
    for (int i = 0; i < temperatures.length; i++) {
        while (!waiting.isEmpty() && temperatures[waiting.peek()] < temperatures[i]) {
            int day = waiting.pop();
            out[day] = i - day;
        }
        waiting.push(i);
    }
    return out;
}
## eval-rpn
int evalRPN(String[] tokens) {
    Deque<Integer> stack = new ArrayDeque<>();
    for (String t : tokens) {
        if (t.length() == 1 && "+-*/".contains(t)) {
            int b = stack.pop(), a = stack.pop();     // the second one comes off first
            stack.push(switch (t) {
                case "+" -> a + b;
                case "-" -> a - b;
                case "*" -> a * b;
                default -> a / b;
            });
        } else {
            stack.push(Integer.parseInt(t));
        }
    }
    return stack.pop();
}
## largest-rectangle
long largestRectangleArea(int[] heights) {
    Deque<Integer> stack = new ArrayDeque<>();        // indexes with rising heights
    long best = 0;                                    // an area can be larger than an int
    for (int i = 0; i <= heights.length; i++) {
        int h = i == heights.length ? 0 : heights[i];      // a 0 at the end empties the stack
        while (!stack.isEmpty() && heights[stack.peek()] >= h) {
            int height = heights[stack.pop()];
            int left = stack.isEmpty() ? -1 : stack.peek();
            best = Math.max(best, (long) height * (i - left - 1));
        }
        stack.push(i);
    }
    return best;
}
## sliding-window-max
int[] maxSlidingWindow(int[] nums, int k) {
    int[] out = new int[nums.length - k + 1];
    Deque<Integer> deque = new ArrayDeque<>();        // indexes, largest value first
    for (int i = 0; i < nums.length; i++) {
        while (!deque.isEmpty() && nums[deque.peekLast()] <= nums[i]) deque.pollLast();
        deque.addLast(i);
        if (deque.peekFirst() <= i - k) deque.pollFirst();      // left the window
        if (i >= k - 1) out[i - k + 1] = nums[deque.peekFirst()];
    }
    return out;
}
## min-stack
class MinStack {
    private record Item(int value, int min) {}        // min: the smallest up to here

    private final Deque<Item> items = new ArrayDeque<>();

    void push(int value) {
        items.push(new Item(value, items.isEmpty() ? value : Math.min(value, getMin())));
    }

    void pop() {
        items.pop();
    }

    int top() {
        return items.peek().value();
    }

    int getMin() {
        return items.peek().min();
    }
}
## max-depth
int maxDepth(TreeNode root) {
    return root == null ? 0 : 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}
## invert-tree
TreeNode invertTree(TreeNode root) {
    if (root == null) return null;
    TreeNode left = invertTree(root.left);
    root.left = invertTree(root.right);
    root.right = left;
    return root;
}
## level-order
List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> out = new ArrayList<>();
    Queue<TreeNode> queue = new ArrayDeque<>();
    if (root != null) queue.add(root);
    while (!queue.isEmpty()) {
        List<Integer> level = new ArrayList<>();
        for (int i = queue.size(); i > 0; i--) {      // the size is read only once
            TreeNode n = queue.poll();
            level.add(n.val);
            if (n.left != null) queue.add(n.left);
            if (n.right != null) queue.add(n.right);
        }
        out.add(level);
    }
    return out;
}
## validate-bst
boolean isValidBST(TreeNode root) {
    return valid(root, Long.MIN_VALUE, Long.MAX_VALUE);    // long, so that int limits are allowed as values
}

private boolean valid(TreeNode n, long low, long high) {
    if (n == null) return true;
    return low < n.val && n.val < high && valid(n.left, low, n.val) && valid(n.right, n.val, high);
}
## diameter-tree
private int best = 0;

int diameterOfBinaryTree(TreeNode root) {
    depth(root);
    return best;
}

private int depth(TreeNode n) {
    if (n == null) return 0;
    int l = depth(n.left), r = depth(n.right);
    best = Math.max(best, l + r);                     // the path through n
    return 1 + Math.max(l, r);                        // what the parent needs
}
## lowest-common-ancestor
int lowestCommonAncestor(TreeNode root, int p, int q) {
    return find(root, p, q).val;
}

private TreeNode find(TreeNode n, int p, int q) {
    if (n == null || n.val == p || n.val == q) return n;
    TreeNode l = find(n.left, p, q), r = find(n.right, p, q);
    if (l != null && r != null) return n;             // one on each side: this is it
    return l != null ? l : r;
}
## num-islands
int numIslands(char[][] grid) {
    int count = 0;
    for (int r = 0; r < grid.length; r++) {
        for (int c = 0; c < grid[0].length; c++) {
            if (grid[r][c] == '1') {
                count++;
                sink(grid, r, c);
            }
        }
    }
    return count;
}

private void sink(char[][] grid, int row, int col) {
    Deque<int[]> stack = new ArrayDeque<>();          // no recursion, so large islands are fine
    stack.push(new int[] {row, col});
    while (!stack.isEmpty()) {
        int[] cell = stack.pop();
        int r = cell[0], c = cell[1];
        if (r < 0 || c < 0 || r == grid.length || c == grid[0].length || grid[r][c] != '1') continue;
        grid[r][c] = '0';
        stack.push(new int[] {r + 1, c});
        stack.push(new int[] {r - 1, c});
        stack.push(new int[] {r, c + 1});
        stack.push(new int[] {r, c - 1});
    }
}
## flood-fill
int[][] floodFill(int[][] image, int sr, int sc, int color) {
    int old = image[sr][sc];
    if (old != color) fill(image, sr, sc, old, color);     // the same colour would never end
    return image;
}

private void fill(int[][] a, int r, int c, int old, int color) {
    if (r < 0 || c < 0 || r == a.length || c == a[0].length || a[r][c] != old) return;
    a[r][c] = color;
    fill(a, r + 1, c, old, color);
    fill(a, r - 1, c, old, color);
    fill(a, r, c + 1, old, color);
    fill(a, r, c - 1, old, color);
}
## rotting-oranges
int orangesRotting(int[][] grid) {
    Queue<int[]> queue = new ArrayDeque<>();
    int fresh = 0, minutes = 0;
    for (int r = 0; r < grid.length; r++) {
        for (int c = 0; c < grid[0].length; c++) {
            if (grid[r][c] == 2) queue.add(new int[] {r, c});
            if (grid[r][c] == 1) fresh++;
        }
    }
    int[][] directions = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
    while (fresh > 0 && !queue.isEmpty()) {
        minutes++;
        for (int i = queue.size(); i > 0; i--) {      // everything that rots in this minute
            int[] cell = queue.poll();
            for (int[] d : directions) {
                int r = cell[0] + d[0], c = cell[1] + d[1];
                if (r < 0 || c < 0 || r == grid.length || c == grid[0].length || grid[r][c] != 1) continue;
                grid[r][c] = 2;
                fresh--;
                queue.add(new int[] {r, c});
            }
        }
    }
    return fresh == 0 ? minutes : -1;
}
## course-schedule
boolean canFinish(int numCourses, int[][] prerequisites) {
    List<List<Integer>> next = new ArrayList<>();
    for (int i = 0; i < numCourses; i++) next.add(new ArrayList<>());
    int[] waiting = new int[numCourses];              // open requirements of each course
    for (int[] p : prerequisites) {
        next.get(p[1]).add(p[0]);
        waiting[p[0]]++;
    }
    Queue<Integer> ready = new ArrayDeque<>();
    for (int i = 0; i < numCourses; i++) if (waiting[i] == 0) ready.add(i);
    int done = 0;
    while (!ready.isEmpty()) {
        done++;
        for (int course : next.get(ready.poll())) {
            if (--waiting[course] == 0) ready.add(course);
        }
    }
    return done == numCourses;                        // the rest is stuck in a cycle
}
## network-delay
int networkDelayTime(int[][] times, int n, int k) {
    Map<Integer, List<int[]>> edges = new HashMap<>();
    for (int[] t : times) edges.computeIfAbsent(t[0], x -> new ArrayList<>()).add(t);
    Map<Integer, Integer> reached = new HashMap<>();
    PriorityQueue<int[]> heap = new PriorityQueue<>(Comparator.comparingInt(x -> x[1]));   // {node, time}
    heap.add(new int[] {k, 0});
    int last = 0;
    while (!heap.isEmpty()) {
        int[] now = heap.poll();
        if (reached.putIfAbsent(now[0], now[1]) != null) continue;   // already reached earlier
        last = now[1];
        for (int[] e : edges.getOrDefault(now[0], List.of())) {
            if (!reached.containsKey(e[1])) heap.add(new int[] {e[1], now[1] + e[2]});
        }
    }
    return reached.size() == n ? last : -1;
}
## count-components
int countComponents(int n, int[][] edges) {
    int[] parent = IntStream.range(0, n).toArray();
    int count = n;
    for (int[] e : edges) {
        int a = find(parent, e[0]), b = find(parent, e[1]);
        if (a != b) {
            parent[a] = b;                            // two groups become one
            count--;
        }
    }
    return count;
}

private int find(int[] parent, int x) {
    while (parent[x] != x) {
        parent[x] = parent[parent[x]];                // shorten the path on the way
        x = parent[x];
    }
    return x;
}
## implement-trie
class Trie {
    private static class Node {
        final Map<Character, Node> next = new HashMap<>();
        boolean end;
    }

    private final Node root = new Node();

    void insert(String word) {
        Node node = root;
        for (char c : word.toCharArray()) node = node.next.computeIfAbsent(c, k -> new Node());
        node.end = true;                              // a word ends here
    }

    boolean search(String word) {
        Node node = walk(word);
        return node != null && node.end;
    }

    boolean startsWith(String prefix) {
        return walk(prefix) != null;
    }

    private Node walk(String text) {
        Node node = root;
        for (int i = 0; i < text.length() && node != null; i++) node = node.next.get(text.charAt(i));
        return node;
    }
}
## word-dictionary
class WordDictionary {
    private static class Node {
        final Map<Character, Node> next = new HashMap<>();
        boolean end;
    }

    private final Node root = new Node();

    void addWord(String word) {
        Node node = root;
        for (char c : word.toCharArray()) node = node.next.computeIfAbsent(c, k -> new Node());
        node.end = true;
    }

    boolean search(String pattern) {
        return search(root, pattern, 0);
    }

    private boolean search(Node node, String pattern, int i) {
        if (node == null) return false;
        if (i == pattern.length()) return node.end;
        char c = pattern.charAt(i);
        if (c != '.') return search(node.next.get(c), pattern, i + 1);
        for (Node child : node.next.values()) {       // any letter will do
            if (search(child, pattern, i + 1)) return true;
        }
        return false;
    }
}
## jump-game
boolean canJump(int[] nums) {
    int reach = 0;
    for (int i = 0; i < nums.length; i++) {
        if (i > reach) return false;                  // no earlier position gets here
        reach = Math.max(reach, i + nums[i]);
    }
    return true;
}
## gas-station
int startStation(int[] gas, int[] cost) {
    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < gas.length; i++) {
        int gain = gas[i] - cost[i];
        total += gain;
        tank += gain;
        if (tank < 0) {                               // no start up to i works
            start = i + 1;
            tank = 0;
        }
    }
    return total < 0 ? -1 : start;
}
## merge-k-lists
ListNode mergeKLists(ListNode[] lists) {
    PriorityQueue<ListNode> heads = new PriorityQueue<>(Comparator.comparingInt(n -> n.val));
    for (ListNode head : lists) if (head != null) heads.add(head);
    ListNode dummy = new ListNode(0), tail = dummy;
    while (!heads.isEmpty()) {
        tail = tail.next = heads.poll();              // the smallest of all heads
        if (tail.next != null) heads.add(tail.next);
    }
    return dummy.next;
}
## median-stream
class MedianFinder {
    private final PriorityQueue<Integer> low = new PriorityQueue<>(Comparator.reverseOrder());   // smaller half
    private final PriorityQueue<Integer> high = new PriorityQueue<>();                           // larger half

    void addNum(int num) {
        low.add(num);
        high.add(low.poll());                         // the largest of the low half moves up
        if (high.size() > low.size()) low.add(high.poll());
    }

    double findMedian() {
        if (low.size() > high.size()) return low.peek();
        return (low.peek() + high.peek()) / 2.0;
    }
}
## single-number
int singleNumber(int[] nums) {
    int x = 0;
    for (int n : nums) x ^= n;                        // pairs cancel out
    return x;
}
## missing-number
int missingNumber(int[] nums) {
    int x = nums.length;
    for (int i = 0; i < nums.length; i++) x ^= i ^ nums[i];   // XOR can't overflow, a sum could
    return x;
}
## count-bits
int[] countBits(int n) {
    int[] bits = new int[n + 1];
    for (int i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);   // half of i, plus the last bit
    return bits;
}
## subsets
private final List<List<Integer>> out = new ArrayList<>();
private final List<Integer> path = new ArrayList<>();

List<List<Integer>> subsets(int[] nums) {
    go(nums, 0);
    return out;
}

private void go(int[] nums, int start) {
    out.add(new ArrayList<>(path));                   // every path is a subset
    for (int i = start; i < nums.length; i++) {
        path.add(nums[i]);                            // choose
        go(nums, i + 1);                              // explore
        path.removeLast();                            // undo (Java 21, before: remove(size() - 1))
    }
}
## permutations
private final List<List<Integer>> out = new ArrayList<>();
private final List<Integer> path = new ArrayList<>();

List<List<Integer>> permute(int[] nums) {
    go(nums, new boolean[nums.length]);
    return out;
}

private void go(int[] nums, boolean[] used) {
    if (path.size() == nums.length) {
        out.add(new ArrayList<>(path));
        return;
    }
    for (int i = 0; i < nums.length; i++) {
        if (used[i]) continue;
        used[i] = true;                               // choose
        path.add(nums[i]);
        go(nums, used);                               // explore
        path.removeLast();                            // undo both
        used[i] = false;
    }
}
## combination-sum
private final List<List<Integer>> out = new ArrayList<>();
private final List<Integer> path = new ArrayList<>();

List<List<Integer>> combinationSum(int[] candidates, int target) {
    int[] nums = candidates.clone();
    Arrays.sort(nums);
    go(nums, 0, target);
    return out;
}

private void go(int[] nums, int start, int left) {
    if (left == 0) {
        out.add(new ArrayList<>(path));
        return;
    }
    for (int i = start; i < nums.length && nums[i] <= left; i++) {   // later ones are larger still
        path.add(nums[i]);
        go(nums, i, left - nums[i]);                  // i, not i + 1: it can be used again
        path.removeLast();
    }
}
## generate-parentheses
List<String> generateParenthesis(int n) {
    List<String> out = new ArrayList<>();
    go(out, new StringBuilder(), 0, 0, n);
    return out;
}

private void go(List<String> out, StringBuilder text, int open, int closed, int n) {
    if (text.length() == 2 * n) {
        out.add(text.toString());
        return;
    }
    if (open < n) {
        go(out, text.append('('), open + 1, closed, n);
        text.setLength(text.length() - 1);            // undo
    }
    if (closed < open) {
        go(out, text.append(')'), open, closed + 1, n);
        text.setLength(text.length() - 1);
    }
}
## word-search
boolean exist(char[][] board, String word) {
    for (int r = 0; r < board.length; r++) {
        for (int c = 0; c < board[0].length; c++) {
            if (go(board, word, 0, r, c)) return true;
        }
    }
    return false;
}

private boolean go(char[][] board, String word, int i, int r, int c) {
    if (i == word.length()) return true;
    if (r < 0 || c < 0 || r == board.length || c == board[0].length || board[r][c] != word.charAt(i)) return false;
    board[r][c] = '#';                                // used on this path
    boolean found = go(board, word, i + 1, r + 1, c) || go(board, word, i + 1, r - 1, c)
        || go(board, word, i + 1, r, c + 1) || go(board, word, i + 1, r, c - 1);
    board[r][c] = word.charAt(i);                     // put it back
    return found;
}
## house-robber
int rob(int[] nums) {
    int before = 0, best = 0;                         // best without, and up to, the last house
    for (int x : nums) {
        int next = Math.max(best, before + x);
        before = best;
        best = next;
    }
    return best;
}
## coin-change
int coinChange(int[] coins, int amount) {
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, amount + 1);                      // larger than any real answer
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int c : coins) {
            if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}
## unique-paths
long uniquePaths(int m, int n) {
    long[] row = new long[n];
    Arrays.fill(row, 1);
    for (int r = 1; r < m; r++) {
        for (int c = 1; c < n; c++) row[c] += row[c - 1];   // from above plus from the left
    }
    return row[n - 1];
}
## longest-common-subsequence
int longestCommonSubsequence(String a, String b) {
    int[][] dp = new int[a.length() + 1][b.length() + 1];
    for (int i = 1; i <= a.length(); i++) {
        for (int j = 1; j <= b.length(); j++) {
            dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1)
                ? dp[i - 1][j - 1] + 1
                : Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
    }
    return dp[a.length()][b.length()];
}
## longest-increasing-subsequence
int lengthOfLIS(int[] nums) {
    int[] tails = new int[nums.length];               // smallest end of a run of each length
    int size = 0;
    for (int x : nums) {
        int i = Arrays.binarySearch(tails, 0, size, x);
        if (i < 0) i = -(i + 1);                      // not found: where it would go
        tails[i] = x;
        if (i == size) size++;
    }
    return size;
}
## partition-equal-subset
boolean canPartition(int[] nums) {
    int sum = Arrays.stream(nums).sum();
    if (sum % 2 != 0) return false;
    boolean[] can = new boolean[sum / 2 + 1];
    can[0] = true;
    for (int x : nums) {
        for (int s = can.length - 1; s >= x; s--) can[s] |= can[s - x];   // backwards: use x once
    }
    return can[sum / 2];
}
## word-break
boolean wordBreak(String s, List<String> wordDict) {
    Set<String> words = new HashSet<>(wordDict);
    int longest = words.stream().mapToInt(String::length).max().orElse(0);
    boolean[] can = new boolean[s.length() + 1];      // can the first i letters be split?
    can[0] = true;
    for (int i = 1; i <= s.length(); i++) {
        for (int j = Math.max(0, i - longest); j < i && !can[i]; j++) {
            can[i] = can[j] && words.contains(s.substring(j, i));
        }
    }
    return can[s.length()];
}
## edit-distance
int editDistance(String a, String b) {
    int[][] dp = new int[a.length() + 1][b.length() + 1];
    for (int i = 0; i <= a.length(); i++) dp[i][0] = i;    // delete everything
    for (int j = 0; j <= b.length(); j++) dp[0][j] = j;    // insert everything
    for (int i = 1; i <= a.length(); i++) {
        for (int j = 1; j <= b.length(); j++) {
            if (a.charAt(i - 1) == b.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1];
            else dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));
        }
    }
    return dp[a.length()][b.length()];
}
