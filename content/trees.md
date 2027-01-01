@@ bt-basics | Binary trees: terms, shapes and recursion on a tree
#why
Trees are where loops stop being enough and recursion becomes the natural tool. Most tree questions are solved with one template: handle the empty tree, ask both children, combine their answers. Learn the words and that template, and the rest of this topic is variations on it.
#model
A binary tree is a **company with managers**. Each manager has at most two direct reports. To count the staff, a manager asks both reports for the size of their team, adds the two numbers and adds one for themselves. Nobody needs to see the whole company at once.
#body
### The words interviewers use

| Word | Meaning |
|---|---|
| Root | The top node, the only one without a parent |
| Leaf | A node with no children |
| Depth of a node | Edges from the root down to it (the root has depth 0) |
| Height of a node | Edges on the longest path from it down to a leaf (a leaf has height 0) |
| Height of the tree | The height of the root |
| Subtree | A node together with everything below it |

Some problems count nodes instead of edges. "Maximum depth" on most practice sites is the number of **nodes** on the longest root-to-leaf path, so a single node has depth 1. Ask which one is meant, or say which one you use.

### Shapes

| Shape | Rule |
|---|---|
| Full | Every node has 0 or 2 children |
| Complete | Every level is full except maybe the last, which fills from the left |
| Perfect | Every level is full: 2^(h+1) - 1 nodes for height h |
| Balanced | At every node, the heights of the two subtrees differ by at most 1 |
| Degenerate | Every node has at most one child: a linked list in disguise |

Why the shape matters: most tree operations cost O(h), where h is the height. A balanced tree with n nodes has a height of about log₂ n, and a degenerate one has a height of n - 1. For a million nodes, that's about 20 levels or a million levels.

### How a tree is stored

In interviews, a node is an object with a value and two links:

```
class TreeNode {
  constructor(val, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}
```

```
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right
```

Test cases are usually written as a **level-order array** with `null` for a missing child: `[3, 9, 20, null, null, 15, 7]` means 3 at the root, 9 and 20 below it, nothing under 9, and 15 and 7 under 20.

A complete tree can also live in a plain array with no links at all. The children of index `i` are at `2i + 1` and `2i + 2`, and its parent is at `(i - 1) >> 1`. That's how a binary heap is stored.

### The template: ask both children

Almost every tree function has the same three parts:

```
function solve(node) {
  if (node === null) return BASE;           // 1. the empty tree
  const left = solve(node.left);            // 2. ask both children
  const right = solve(node.right);
  return combine(node.val, left, right);    // 3. combine
}
```

Maximum depth, counting nodes:

```
function maxDepth(node) {
  if (node === null) return 0;
  return 1 + Math.max(maxDepth(node.left), maxDepth(node.right));
}
```

To count the nodes, add up the values or find the largest value, only `BASE` and `combine` change. The real decision is what the empty tree returns: 0 for a count or a sum, `-Infinity` for a maximum, `true` for "is every node valid?".

**Trust the recursion.** Don't trace every call in your head. Assume that the call on a child returns the right answer for that subtree, then check two things: the base case is right, and you combine correctly. This is the same step as in a proof by induction.

### Information that goes down

The template sends answers **up** as return values. Some questions also need information going **down**, such as the depth so far or the range a value must fall in. Pass it as an argument:

```
function printDepths(node, depth = 0) {
  if (node === null) return;
  console.log(node.val, 'is at depth', depth);
  printDepths(node.left, depth + 1);
  printDepths(node.right, depth + 1);
}
```

### Recursion depth and the iterative version

Every call that's still open takes a frame on the call stack, so recursion on a tree uses O(h) space: O(log n) when balanced, O(n) for a degenerate tree. Python stops at about 1,000 nested calls by default (`sys.getrecursionlimit()`). JavaScript engines allow around ten thousand, depending on the engine and the size of each frame. A tree built from sorted data can be one long chain and crash the recursion.

The fix is a stack that you manage yourself:

```
function maxDepthIterative(root) {
  if (root === null) return 0;
  let best = 0;
  const stack = [[root, 1]];                // node and its depth
  while (stack.length) {
    const [node, depth] = stack.pop();
    best = Math.max(best, depth);
    if (node.left) stack.push([node.left, depth + 1]);
    if (node.right) stack.push([node.right, depth + 1]);
  }
  return best;
}
```

It's still O(n) time and O(h) extra space, but the stack lives on the heap, which is far larger than the call stack. In an interview, write the recursive version first, then mention the iterative one if the tree could be very deep.
#pit
Mixing up height and depth :: Depth is measured from the root down to the node, height from the node down to its deepest leaf. Say which one you mean, and whether you count nodes or edges.
Forgetting the empty tree :: Reading `node.left` on `null` throws. Make `null` the base case, and leaves then need no special code.
Returning the wrong base value :: The largest value of an empty tree can't be 0 when values can be negative. Return `-Infinity`, or skip empty children.
Assuming the tree is balanced :: Without a guarantee, h can be n, so O(h) means O(n) and deep recursion can overflow the stack. Say so, and offer the iterative version.
#iq
What's the difference between the height and the depth of a node? :: Depth counts the edges from the root down to the node, so the root has depth 0. Height counts the edges on the longest path from the node down to a leaf, so a leaf has height 0. The height of the tree is the height of the root, and I always check whether the question counts nodes or edges.
What's the difference between a full, a complete and a perfect binary tree? :: In a full tree every node has 0 or 2 children. In a complete tree every level is full except maybe the last, which fills from the left, which is why a heap fits in an array. In a perfect tree every level is full, so a tree of height h has 2^(h+1) - 1 nodes.
How do you find the maximum depth of a binary tree? :: I recurse: an empty tree has depth 0, and any other node has 1 plus the larger depth of its two children. Each node is visited once, so it's O(n) time and O(h) space for the call stack.
Why do most tree operations cost O(h), and what is h in the worst case? :: They follow a path from the root down, and the longest path has h edges. In a balanced tree h is about log n. In a degenerate tree, such as a search tree built from sorted input without balancing, h is n - 1, so the same code becomes O(n).
When would you write a tree traversal iteratively instead of recursively? :: When the tree can be very deep, because each recursive call takes a stack frame and Python stops at about 1,000 by default. With my own stack on the heap I avoid the overflow. The time is still O(n) and the extra space is still O(h) for a depth-first walk.
How do you approach a tree problem you haven't seen before? :: I ask what each node needs from its children and what the empty tree should return. Then I write the base case, call both children and combine their answers. If a node also needs something from above, such as its depth or an allowed range, I pass it down as an argument.
#take
- Handle null, ask both children, combine: that solves most tree questions.
- Answers go up as return values, context goes down as arguments.
- Operations cost O(h): about log n when balanced, n when degenerate.
- Recursion uses O(h) stack space, so very deep trees need an explicit stack.
#check
How many nodes does a perfect binary tree of height 2 have (height counted in edges)? || 4 || 5 || *7 || 8 :: The levels hold 1, 2 and 4 nodes: 2³ - 1 = 7.
What's the extra space of a recursive traversal of a tree with height h? || O(1) || O(log n) in every case || *O(h) || O(n²) :: One stack frame for each node on the current path from the root.
#cards
Depth of a node :: Edges from the root down to it
Height of a node :: Edges on the longest path down to a leaf
Complete tree :: All levels full except the last, which fills from the left
Children of index i in an array heap :: `2i + 1` and `2i + 2`
Tree recursion template :: Base case for null, ask both children, combine
Space of recursion on a tree :: O(h) for the call stack
#play Build a tree and ask both children
const node = (val, left = null, right = null) => ({ val, left, right });

function fromLevelOrder(a) {                // [3, 9, 20, null, null, 15, 7] -> nodes
  if (!a.length || a[0] === null) return null;
  const root = node(a[0]), queue = [root];
  let i = 1, head = 0;
  while (i < a.length) {
    const n = queue[head++];
    if (a[i] !== null) { n.left = node(a[i]); queue.push(n.left); }
    i++;
    if (i < a.length && a[i] !== null) { n.right = node(a[i]); queue.push(n.right); }
    i++;
  }
  return root;
}

const root = fromLevelOrder([3, 9, 20, null, null, 15, 7]);
const size = n => n ? 1 + size(n.left) + size(n.right) : 0;
const depth = n => n ? 1 + Math.max(depth(n.left), depth(n.right)) : 0;
const total = n => n ? n.val + total(n.left) + total(n.right) : 0;
const largest = n => n ? Math.max(n.val, largest(n.left), largest(n.right)) : -Infinity;
console.log('size', size(root), ' depth', depth(root), ' sum', total(root), ' largest', largest(root));
console.log('empty tree:', size(null), depth(null), total(null), largest(null));
// Try: count the leaves. What does the empty tree return, and how do you recognise a leaf?

@@ bt-dfs | DFS traversals: preorder, inorder and postorder | viz=treedfs
#why
The three depth-first orders differ only in when a node is handled: before, between or after its children. Choosing the right one is often the whole trick. Inorder reads a search tree in sorted order, preorder copies a tree, and postorder computes a node from its children. Interviewers also ask for the iterative versions, to see whether you understand the stack.
#model
Walk **around the outside of the tree** with your hand on it, starting at the root and going down the left side. You pass each node three times: on its left on the way down, underneath it, and on its right on the way back up. Preorder writes the node at the first pass, inorder at the second and postorder at the third.
#body
### Three orders, one walk

```
function dfs(node, out) {
  if (!node) return;
  out.pre.push(node.val);                   // before the children
  dfs(node.left, out);
  out.in.push(node.val);                    // between them
  dfs(node.right, out);
  out.post.push(node.val);                  // after them
}
```

For the tree `[4, 2, 6, 1, 3, 5, 7]`:

| Order | Rule | Result |
|---|---|---|
| Preorder | node, left, right | 4 2 1 3 6 5 7 |
| Inorder | left, node, right | 1 2 3 4 5 6 7 |
| Postorder | left, right, node | 1 3 2 5 7 6 4 |

All three visit every node once: O(n) time and O(h) space for the stack.

### Which order for which job

| Job | Order | Why |
|---|---|---|
| Copy or serialize a tree | Preorder | A parent exists before its children are attached |
| Read a binary search tree in sorted order | Inorder | Everything smaller is on the left |
| Kth smallest in a search tree | Inorder | Stop after k nodes |
| Delete or free a tree | Postorder | Children go before the parent that points to them |
| Height, size or sum of every subtree | Postorder | A node needs its children's answers first |
| Print a folder structure | Preorder | A folder is printed before its contents |

The "ask both children" template from the first lesson is postorder: the combining happens after both calls return.

### Preorder with a stack

Pop a node, record it, then push the right child **before** the left one, so that the left one is popped first:

```
function preorder(root) {
  const out = [], stack = root ? [root] : [];
  while (stack.length) {
    const node = stack.pop();
    out.push(node.val);
    if (node.right) stack.push(node.right);
    if (node.left) stack.push(node.left);
  }
  return out;
}
```

### Inorder with a stack

This is the one interviewers ask for most. Go left as far as you can, pushing every node on the way. Then pop one, record it, and move to its right child:

```
function inorder(root) {
  const out = [], stack = [];
  let node = root;
  while (node || stack.length) {
    while (node) { stack.push(node); node = node.left; }   // all the way left
    node = stack.pop();
    out.push(node.val);
    node = node.right;
  }
  return out;
}
```

The stack holds the nodes that are waiting for their left side to finish. It never holds more than h + 1 nodes. The same in Python:

```
def inorder(root):
    out, stack, node = [], [], root
    while node or stack:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        out.append(node.val)
        node = node.right
    return out
```

### Postorder with a stack

The easiest trick: run a preorder that visits the right side before the left (node, right, left), then reverse the result. Reversed, that's left, right, node.

```
function postorder(root) {
  const out = [], stack = root ? [root] : [];
  while (stack.length) {
    const node = stack.pop();
    out.push(node.val);
    if (node.left) stack.push(node.left);   // left first, so right is popped first
    if (node.right) stack.push(node.right);
  }
  return out.reverse();
}
```

This gives the right list, but each node is only in its final place at the end. If the work must happen at the moment a node's children are finished (freeing memory, or combining their results), push each node with a flag that says whether its children have been pushed yet, or keep a pointer to the last node handled.

### Morris traversal, briefly

Morris inorder uses O(1) extra space. For each node with a left subtree, it finds the rightmost node of that subtree and points its empty right link back to the current node. That temporary link is the way back up, so no stack is needed. The second time it's found, it's removed, and the tree ends up unchanged. It's O(n) time. Naming it and describing the idea is usually enough, unless the interviewer insists on O(1) space.

### How to recognise the order you need

- "Sorted", "kth smallest" or "previous value" in a search tree: inorder.
- "Copy", "rebuild", "serialize" or "root first": preorder.
- A node's answer depends on its children's answers: postorder.
#pit
Pushing the left child first in iterative preorder :: The stack pops the last item pushed, so the right side would come out first. Push right, then left.
Expecting sorted output from inorder on any tree :: Inorder is sorted only for a binary search tree. On an ordinary tree it's just one order among others.
Forgetting to move to the right child in iterative inorder :: The loop then pops the wrong nodes or stops early. After recording a node, set `node = node.right`.
Treating the reversed list as a true postorder visit :: Reversing node, right, left gives the correct list, but nothing is handled when its children finish. If the work must happen then, use a visited flag.
#iq
What are the three depth-first traversals of a binary tree? :: Preorder handles the node before its children, inorder between the left and the right child, and postorder after both. All three visit each node once, so they're O(n) time and O(h) space for the stack.
Which traversal gives the values of a binary search tree in sorted order? :: Inorder, because everything in the left subtree is smaller than the node and everything in the right subtree is larger. So left, node, right produces ascending order, in O(n) time. Right, node, left gives descending order.
How do you write an iterative inorder traversal? :: I keep a stack and a current pointer. I push nodes while going left, then pop one, record it and move to its right child, and I repeat while the pointer or the stack isn't empty. It's O(n) time and O(h) space.
Which traversal would you use to delete a tree or to compute the size of every subtree? :: Postorder, because a node has to wait until both children are finished. When freeing memory, the children go before the parent that points to them, and a subtree's size needs the sizes of both child subtrees. It's O(n).
How do you get a postorder traversal with one stack? :: I run a preorder that pushes the left child before the right, which outputs node, right, left, and then I reverse the list to get left, right, node. It's O(n) time and space. If the work must happen exactly when a node's children finish, I push nodes with a visited flag instead.
How can you traverse a tree in order with O(1) extra space? :: With Morris traversal. For each node with a left subtree, I point the right link of that subtree's rightmost node back to the current node, so I can come back up without a stack, and I remove the link the second time I reach it. It's O(n) time and O(1) space, and the tree is restored at the end.
#take
- Preorder: node first. Inorder: node in the middle. Postorder: node last.
- Inorder on a binary search tree is sorted.
- Iterative preorder pushes right before left.
- Iterative inorder: go left, pop, record, go right.
#check
Which traversal of the search tree [4, 2, 6, 1, 3, 5, 7] gives 1 2 3 4 5 6 7? || Preorder || *Inorder || Postorder || Level order :: Left, node, right visits a search tree in ascending order.
You need each subtree's sum before you can compute its parent's. Which order fits? || Preorder || Inorder || *Postorder || Any order :: The parent is handled after both of its children have returned.
#cards
Preorder :: Node, left, right
Inorder :: Left, node, right (sorted for a search tree)
Postorder :: Left, right, node
Iterative preorder :: Pop, record, push right, then left
Postorder with one stack :: Node, right, left, then reverse
Morris traversal :: Inorder in O(1) space with temporary links
#play Three orders, recursive and iterative
const node = (val, left = null, right = null) => ({ val, left, right });
const root = node(4, node(2, node(1), node(3)), node(6, node(5), node(7)));

const out = { pre: [], in: [], post: [] };
(function dfs(n) {
  if (!n) return;
  out.pre.push(n.val);
  dfs(n.left);
  out.in.push(n.val);
  dfs(n.right);
  out.post.push(n.val);
})(root);
console.log('preorder ', out.pre.join(' '));
console.log('inorder  ', out.in.join(' '));
console.log('postorder', out.post.join(' '));

function inorder(root) {
  const res = [], stack = [];
  let n = root;
  while (n || stack.length) {
    while (n) { stack.push(n); n = n.left; }
    n = stack.pop();
    res.push(n.val);
    n = n.right;
  }
  return res;
}
function postorder(root) {
  const res = [], stack = root ? [root] : [];
  while (stack.length) {
    const n = stack.pop();
    res.push(n.val);
    if (n.left) stack.push(n.left);
    if (n.right) stack.push(n.right);
  }
  return res.reverse();
}
console.log('iterative inorder  ', inorder(root).join(' '));
console.log('iterative postorder', postorder(root).join(' '));
// Try: write the iterative preorder, and check that it prints 4 2 1 3 6 5 7.

@@ bt-bfs | BFS and level order traversal | viz=treebfs
#why
Questions about levels, rows, the view from one side or the nearest leaf are breadth-first questions. One small trick, reading the queue size before each level, turns a plain BFS into a level order traversal, and that solves a whole family of medium problems.
#model
BFS is a **queue at a counter**. When a person reaches the front, they're served and send their children to the back of the queue. So the grandparents are served first, then all their children, then all the grandchildren. Nobody from a younger generation is served before an older one.
#body
### A queue instead of a stack

Swap the stack of an iterative DFS for a queue, and the order changes from deep first to wide first:

```
function bfs(root) {
  const out = [], queue = root ? [root] : [];
  let head = 0;
  while (head < queue.length) {
    const node = queue[head++];             // take from the front
    out.push(node.val);
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
  return out;
}
```

Why `head` and not `queue.shift()`? `shift` removes the first item by moving all the others, so a long queue can make the loop O(n²). A moving index keeps each step O(1). In Python, use `collections.deque` with `popleft()`, because `list.pop(0)` has the same problem.

### Level by level: the size trick

Before handling a level, read how many nodes the queue holds. Exactly those nodes belong to this level, and the children they add belong to the next one:

```
from collections import deque

def level_order(root):
    levels, queue = [], deque([root] if root else [])
    while queue:
        level = []
        for _ in range(len(queue)):         # only the nodes of this level
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        levels.append(level)
    return levels
```

`range(len(queue))` is worked out once, before the loop starts, so the children added during the loop wait for the next round.

In JavaScript, the same idea is easy without a queue class: keep the current level in one array and build the next level in another.

```
function levelOrder(root) {
  const levels = [];
  let level = root ? [root] : [];
  while (level.length) {
    levels.push(level.map(node => node.val));
    const next = [];
    for (const node of level) {
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    level = next;
  }
  return levels;
}
```

Both are O(n) time. They hold about one level at a time, up to roughly n / 2 nodes in a complete tree, so the space is O(w), where w is the largest width.

### Problems that are level order in disguise

| Question | The one change |
|---|---|
| Right side view | Keep the last node of each level |
| Left side view | Keep the first node of each level |
| Zigzag order | Reverse the values of every second level |
| Largest value in each row | Keep the maximum of each level |
| Average of each level | Sum the level and divide by its size |
| Level order from the bottom up | Reverse the list of levels at the end |

Right side view, straight from the template:

```
function rightSideView(root) {
  const out = [];
  let level = root ? [root] : [];
  while (level.length) {
    out.push(level[level.length - 1].val);  // the last node is the one you see
    level = level.flatMap(n => [n.left, n.right]).filter(Boolean);
  }
  return out;
}
```

The node you see from the right isn't always a right child. In `[1, 2, 3, 4]`, the bottom level holds only 4, a left child, and it's still visible.

Zigzag changes only how a level is recorded: reverse the values of every second level before storing them. Don't change the order in which children are added, or the next level comes out wrong.

### Minimum depth: where BFS wins

The minimum depth is the number of nodes on the shortest path from the root to a **leaf**. BFS meets the nearest leaf first, so it can stop there:

```
function minDepth(root) {
  if (!root) return 0;
  let level = [root], depth = 1;
  while (true) {
    const next = [];
    for (const n of level) {
      if (!n.left && !n.right) return depth;  // the first leaf is the nearest
      if (n.left) next.push(n.left);
      if (n.right) next.push(n.right);
    }
    level = next;
    depth++;
  }
}
```

A recursive DFS works too, but it has a trap: a node with one child isn't a leaf, so `1 + Math.min(left, right)` would wrongly pick the empty side with depth 0. DFS also explores the whole tree even when a leaf sits right under the root.

### BFS or DFS?

| Prefer BFS when | Prefer DFS when |
|---|---|
| The question is about levels or rows | The answer combines the children's results |
| You need the nearest node | You need every root-to-leaf path |
| The tree is very deep and thin | The tree is very wide and shallow |

Both are O(n) time. BFS uses O(w) memory for the widest level and DFS uses O(h) for the deepest path. A complete tree has a width of about n / 2 and a height of about log n, so DFS uses far less memory there.
#pit
Using shift() or pop(0) as the queue :: Each call moves every item that's left, so BFS can become O(n²). Use a head index, two arrays, or `deque.popleft()`.
Reading the queue length in the loop condition :: In JavaScript, `for (let i = 0; i < queue.length; i++)` also sees the children you just added and mixes two levels. Save the size first.
Changing the order of the children for zigzag :: The next level then comes out in the wrong order. Add children left to right as usual, and reverse only the recorded values.
Treating a node with one child as a leaf in minimum depth :: The empty side has depth 0 and wins the minimum. A leaf has no children at all.
#iq
How do you return the level order traversal of a binary tree as a list of levels? :: I use a queue. At the start of each round I read its size, take exactly that many nodes, record their values as one level, and add their children to the queue. It's O(n) time and O(w) space, where w is the widest level.
How do you find the right side view of a binary tree? :: I do a level order traversal and keep the last node of each level, because that's the one you see from the right, even when it's a left child. A DFS that visits the right child first and records the first node it reaches at each new depth works too. Both are O(n).
How would you print a binary tree in zigzag order? :: I do a normal level order traversal, adding children left to right, and I reverse the values of every second level before storing them. I don't change the order of the children, or the next level would be wrong. It's O(n) time.
Why is BFS a good fit for the minimum depth of a tree? :: BFS goes level by level, so the first leaf it meets is the nearest one and it can stop at once. A DFS has to explore every path to be sure. Both are O(n) in the worst case, but BFS often finishes much sooner.
Why shouldn't you use array.shift() as a queue in JavaScript? :: It removes the first item by moving all the others, so each call can cost O(n) and BFS can become O(n²). I keep a head index into the array, use two arrays for the levels, or write a small queue. In Python I use `collections.deque`.
How do the memory costs of BFS and DFS differ on a tree? :: BFS holds up to a whole level, so it uses O(w), about n / 2 for a complete tree. DFS holds one path, so it uses O(h), about log n when the tree is balanced but n for a chain. So DFS is lighter on bushy trees, and BFS is safer on very deep, thin ones.
#take
- Levels, rows or the nearest leaf: BFS with a queue.
- Read the size before each level, and take exactly that many nodes.
- Many problems are level order plus one small change.
- BFS costs O(w) memory, DFS costs O(h).
#check
In level order traversal, why do you save the queue size before the inner loop? || It's faster || *The children added during the loop belong to the next level || The queue can't be measured later || To avoid recursion :: Only the nodes in the queue at the start of the round belong to the current level.
A tree has a leaf at depth 2 and a million other nodes. Which finds the minimum depth with the least work? || A recursive DFS || *BFS || An inorder traversal || A postorder traversal :: BFS stops at the first leaf, after looking at only a few nodes.
#cards
Level order traversal :: A queue, and the size trick for each level
Right side view :: The last node of each level
Zigzag order :: Level order, reverse the values of every second level
Minimum depth :: BFS, stop at the first leaf
Memory of BFS vs DFS :: O(width) vs O(height)
Queue in Python :: `collections.deque` with `popleft()`
#py Level order and its variations
from collections import deque

class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def from_level_order(a):
    if not a or a[0] is None:
        return None
    root = TreeNode(a[0])
    queue, i = deque([root]), 1
    while i < len(a):
        node = queue.popleft()
        if a[i] is not None:
            node.left = TreeNode(a[i])
            queue.append(node.left)
        i += 1
        if i < len(a) and a[i] is not None:
            node.right = TreeNode(a[i])
            queue.append(node.right)
        i += 1
    return root

def level_order(root):
    levels, queue = [], deque([root] if root else [])
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            for child in (node.left, node.right):
                if child:
                    queue.append(child)
        levels.append(level)
    return levels

root = from_level_order([1, 2, 3, 4, 5, None, 6, 7])
levels = level_order(root)
print("levels:     ", levels)
print("right view: ", [level[-1] for level in levels])
print("zigzag:     ", [lv[::-1] if i % 2 else lv for i, lv in enumerate(levels)])
print("row maxima: ", [max(level) for level in levels])
# Try: write min_depth with the same loop, and stop at the first leaf.

@@ bt-bst | Binary search trees: search, insert, delete and validate
#why
A binary search tree keeps data sorted while it changes, which an array can't do cheaply. Interviews test the rule itself (the validation trap catches many people), deleting a node with two children, and whether you know why a search tree can become as slow as a list.
#model
A search tree is a **road with a signpost at every junction**: smaller values to the left, larger to the right. You never try both roads. Each junction rules out a whole side, the way binary search rules out half of an array.
#body
### The rule

For every node, **every** value in its left subtree is smaller than the node, and **every** value in its right subtree is larger. It's a rule about whole subtrees, not only about the two children. Most interview questions have no duplicates. If they're allowed, pick one side for them (for example, equal values go right) and keep to it.

Because of this rule, an inorder traversal visits the values in sorted order.

### Search and insert: O(h)

```
function search(node, x) {
  while (node && node.val !== x) node = x < node.val ? node.left : node.right;
  return node;                              // null if x isn't there
}

function insert(root, x) {
  if (!root) return new TreeNode(x);
  if (x < root.val) root.left = insert(root.left, x);
  else if (x > root.val) root.right = insert(root.right, x);
  return root;                              // an equal value is ignored
}
```

Each step goes one level down, so both cost O(h).

### Delete: three cases

1. A leaf: remove it.
2. One child: replace the node with that child.
3. Two children: copy the value of its **inorder successor** (the smallest value in its right subtree) into the node, then delete the successor from the right subtree. The successor has no left child, so that second delete is case 1 or case 2.

```
function remove(root, x) {
  if (!root) return null;
  if (x < root.val) root.left = remove(root.left, x);
  else if (x > root.val) root.right = remove(root.right, x);
  else {
    if (!root.left) return root.right;      // cases 1 and 2
    if (!root.right) return root.left;
    let succ = root.right;                  // case 3
    while (succ.left) succ = succ.left;
    root.val = succ.val;
    root.right = remove(root.right, succ.val);
  }
  return root;
}
```

The inorder predecessor (the largest value on the left) works just as well. Returning the new root of each subtree, and assigning it to `root.left` or `root.right`, is what updates the links without a parent pointer. Delete is O(h) too.

### Validate: the classic wrong check

Checking only that `left.val < node.val < right.val` at every node is not enough:

```
      5
     / \
    4   6
       / \
      3   7
```

Every parent and child pair looks right, but 3 is in the right subtree of 5 and is smaller than 5. In level order this tree is `[5, 4, 6, null, null, 3, 7]`, and it is not a valid search tree.

The fix is to pass down the range that each node must fall in. Going left, the node's value becomes the upper bound. Going right, it becomes the lower bound.

```
function isValidBST(node, low = -Infinity, high = Infinity) {
  if (!node) return true;
  if (node.val <= low || node.val >= high) return false;
  return isValidBST(node.left, low, node.val) &&
         isValidBST(node.right, node.val, high);
}
```

That's O(n) time and O(h) space. The other correct method is an inorder traversal that checks that each value is larger than the one before it.

In Java or C++, people often start the bounds at the smallest and largest int, which fails when a node holds exactly that value. Use `null` for "no bound", or infinity in JavaScript and Python.

### Kth smallest: inorder, then stop

Inorder visits the values in ascending order, so the kth node visited is the answer. With the iterative inorder you can stop as soon as you've popped k nodes:

```
function kthSmallest(root, k) {
  const stack = [];
  let node = root;
  while (node || stack.length) {
    while (node) { stack.push(node); node = node.left; }
    node = stack.pop();
    if (--k === 0) return node.val;
    node = node.right;
  }
  return null;                              // fewer than k nodes
}
```

That's O(h + k) time. If the question is asked again and again on a tree that keeps changing, store the size of each subtree in its node. Then each query is O(h): compare k with the size of the left subtree, and go left, stop, or go right with a smaller k.

### Why sorted input ruins a search tree

Insert 1, 2, 3, 4, 5 in that order, and each value goes to the right of the one before. The tree is a chain of height n - 1, and every operation becomes O(n), no better than a list.

**Self-balancing trees** fix this. After an insert or a delete, they repair the shape with small local changes called **rotations**, which move a node up and its parent down while keeping the order.

| Tree | What it guarantees | In practice |
|---|---|---|
| AVL | At every node, the two subtree heights differ by at most 1 | Stricter balance, so slightly faster lookups |
| Red-black | Colour rules keep the longest root-to-leaf path at most twice the shortest | Fewer rotations on updates; behind Java's `TreeMap` and most `std::map` implementations |

Both keep search, insert and delete at O(log n). You're rarely asked to code one: knowing why they exist and what a rotation does is enough. JavaScript and Python have no balanced search tree built in. Use a sorted array with binary search for small or rarely changing data, or a heap if you only ever need the smallest item.
#pit
Comparing a node only with its children :: The rule covers whole subtrees, so `[5, 4, 6, null, null, 3, 7]` passes that check but isn't a search tree. Pass a lower and an upper bound down.
Starting the bounds at the smallest and largest int :: A node that holds exactly that value is wrongly rejected. Use `null` or infinity for "no bound".
Forgetting to reattach the subtree after a delete :: Changing a local variable doesn't change the parent's link. Return the new subtree root and assign it to the parent.
Claiming O(log n) for every search tree :: That holds only when it's balanced. A plain search tree built from sorted input has height n - 1.
#iq
What is a binary search tree? :: It's a binary tree where every value in a node's left subtree is smaller than the node and every value in its right subtree is larger. That lets search, insert and delete follow a single path, so they cost O(h), which is O(log n) when the tree is balanced.
How do you check whether a binary tree is a valid binary search tree? :: I recurse with a lower and an upper bound. Going left, the node's value becomes the upper bound, going right it becomes the lower bound, and any node outside its range fails. Comparing each node only with its children isn't enough. It's O(n) time and O(h) space.
How do you delete a node with two children from a binary search tree? :: I find its inorder successor, the smallest node in its right subtree, copy that value into the node, and then delete the successor from the right subtree. The successor has no left child, so that delete is one of the easy cases. It's O(h).
How do you find the kth smallest element in a binary search tree? :: I do an iterative inorder traversal, which visits the values in ascending order, and stop when I've popped k nodes. That's O(h + k). If the question is asked often on a changing tree, I store subtree sizes in the nodes so that each query is O(h).
Why can a binary search tree become slow, and how is that fixed? :: If values arrive in sorted order, each insert goes to the same side and the tree becomes a chain, so every operation is O(n). Self-balancing trees such as AVL and red-black trees use rotations after updates to keep the height at O(log n).
What's the difference between an AVL tree and a red-black tree? :: Both keep the height at O(log n). An AVL tree keeps the two subtree heights of every node within 1 of each other, so lookups are slightly faster. A red-black tree is less strict and needs fewer rotations on inserts and deletes, which is why many standard library sorted maps use it.
When would you use a binary search tree instead of a hash map? :: When I need order: the smallest or largest key, the next key after x, or every key in a range. A balanced search tree answers those in O(log n), and an inorder walk gives sorted output. A hash map is O(1) on average for exact lookups but keeps no order.
#take
- Left subtree smaller, right subtree larger, at every node.
- Search, insert and delete are O(h), which is O(log n) only when balanced.
- Validate with bounds passed down, or check that inorder keeps increasing.
- Delete with two children: copy the successor, then delete the successor.
#check
Is [5, 4, 6, null, null, 3, 7] a valid binary search tree? || Yes, because 4 < 5 < 6 and 3 < 6 < 7 || *No, because 3 is in the right subtree of 5 but smaller than 5 || No, because 6 should be the root || Yes, because it's complete :: The rule is about whole subtrees. Its inorder, 4 5 3 6 7, isn't sorted.
Which value replaces a deleted node that has two children? || Its left child's value || Its parent's value || *The smallest value in its right subtree || Any leaf's value :: The inorder successor keeps the order, and it has no left child, so it's easy to remove.
#cards
Search tree rule :: Left subtree smaller, right subtree larger, at every node
Validate a search tree :: Pass (low, high) bounds down, or check inorder increases
Delete with two children :: Copy the inorder successor, then delete it from the right
Kth smallest :: Iterative inorder, stop at the kth pop
Sorted inserts into a plain search tree :: A chain: every operation O(n)
AVL and red-black trees :: Rotations keep the height O(log n)
#play Insert, delete and validate
const node = (val, left = null, right = null) => ({ val, left, right });
function insert(root, x) {
  if (!root) return node(x);
  if (x < root.val) root.left = insert(root.left, x);
  else if (x > root.val) root.right = insert(root.right, x);
  return root;
}
function remove(root, x) {
  if (!root) return null;
  if (x < root.val) root.left = remove(root.left, x);
  else if (x > root.val) root.right = remove(root.right, x);
  else {
    if (!root.left) return root.right;
    if (!root.right) return root.left;
    let succ = root.right;
    while (succ.left) succ = succ.left;
    root.val = succ.val;
    root.right = remove(root.right, succ.val);
  }
  return root;
}
const inorder = n => n ? [...inorder(n.left), n.val, ...inorder(n.right)] : [];
const height = n => n ? 1 + Math.max(height(n.left), height(n.right)) : 0;

let root = null;
for (const x of [5, 3, 8, 1, 4, 7, 9]) root = insert(root, x);
console.log('inorder', inorder(root).join(' '), ' height', height(root));
root = remove(root, 3);                     // two children: 4 takes its place
console.log('after deleting 3:', inorder(root).join(' '), ' root', root.val);

const wrong = n => !n || ((!n.left || n.left.val < n.val) && (!n.right || n.right.val > n.val) && wrong(n.left) && wrong(n.right));
const right = (n, lo = -Infinity, hi = Infinity) => !n || (lo < n.val && n.val < hi && right(n.left, lo, n.val) && right(n.right, n.val, hi));
const trap = node(5, node(4), node(6, node(3), node(7)));
console.log('trap tree, children-only check:', wrong(trap), ' bounds check:', right(trap));

let chain = null;
for (let x = 1; x <= 8; x++) chain = insert(chain, x);
console.log('sorted inserts give height', height(chain));
// Try: insert the same 8 values in the order 4, 2, 6, 1, 3, 5, 7, 8 and compare the height.

@@ bt-paths | Depth, diameter and path sums
#why
Diameter, the balanced check and the maximum path sum look like different problems, but they share one pattern: each call returns one value to its parent and updates a best answer on the side. Once you see it, a whole group of tree questions that look hard becomes one template.
#model
Back to the **company with managers**. Each manager reports one number upward: the length of the longest chain of command below them. But each manager also notices something nobody above can see: a chain that comes up from their left team, passes through them and goes down into their right team. They write that on a shared whiteboard if it beats the record. The report and the whiteboard hold different numbers.
#body
### The pattern: return one thing, record another

Some answers are paths that **bend** at a node: they come up from one child and go down into the other. A parent can't extend a bent path, so returning it is pointless. Instead it's recorded in a variable outside the recursion, and the function returns only the best **straight** path, the one a parent can extend.

```
let best = 0;
function down(node) {
  if (!node) return 0;
  const left = down(node.left), right = down(node.right);
  best = Math.max(best, left + right);      // a path that bends here
  return 1 + Math.max(left, right);         // a path the parent can extend
}
```

### Diameter

The diameter is the number of edges on the longest path between any two nodes. That path doesn't have to pass through the root. The function above is already the solution: it returns the height counted in nodes, so `left + right` is the number of edges on the longest path that bends at this node.

```
function diameterOfBinaryTree(root) {
  let best = 0;
  const height = node => {
    if (!node) return 0;
    const l = height(node.left), r = height(node.right);
    best = Math.max(best, l + r);
    return 1 + Math.max(l, r);
  };
  height(root);
  return best;
}
```

Each node is visited once, so it's O(n). The tempting version calls a separate height function at every node and computes the same heights again and again: O(n log n) on a balanced tree, O(n²) on a chain.

In Python, declare `nonlocal best` inside the nested function, or the assignment creates a new local variable:

```
def diameter_of_binary_tree(root):
    best = 0
    def height(node):
        nonlocal best
        if not node:
            return 0
        l, r = height(node.left), height(node.right)
        best = max(best, l + r)
        return 1 + max(l, r)
    height(root)
    return best
```

### Balanced check

A tree is height-balanced if, at every node, the heights of the two subtrees differ by at most 1. Return the height, and use -1 to mean "already unbalanced somewhere below", so that one pass is enough:

```
function isBalanced(root) {
  const h = node => {
    if (!node) return 0;
    const l = h(node.left);
    if (l === -1) return -1;
    const r = h(node.right);
    if (r === -1 || Math.abs(l - r) > 1) return -1;
    return 1 + Math.max(l, r);
  };
  return h(root) !== -1;
}
```

Here the answer on the side is carried by a special return value instead of a variable. It's O(n), where calling a height function at every node would again be O(n log n) to O(n²).

### Path sum: root to leaf

Does any path from the root to a leaf add up to a target? This one passes information **down**: subtract each value from the target on the way.

```
function hasPathSum(node, target) {
  if (!node) return false;
  if (!node.left && !node.right) return node.val === target;   // a leaf
  return hasPathSum(node.left, target - node.val) ||
         hasPathSum(node.right, target - node.val);
}
```

The path must end at a leaf. A node with one child isn't a leaf, which is why an empty child returns `false` and not "is the target 0?".

To list every such path, keep the current path in an array: push before the calls, pop after them, and copy the array when a leaf matches. That push and pop is backtracking.

### Maximum path sum

Now the path can start and end at any node, and values can be negative. It's the same pattern with one change: a child whose best straight path is negative adds nothing, so count it as 0.

```
function maxPathSum(root) {
  let best = -Infinity;
  const gain = node => {
    if (!node) return 0;
    const l = Math.max(0, gain(node.left));
    const r = Math.max(0, gain(node.right));
    best = Math.max(best, node.val + l + r);   // the path bends here
    return node.val + Math.max(l, r);          // straight, for the parent
  };
  gain(root);
  return best;
}
```

Start `best` at `-Infinity`, not 0. A path has at least one node, so in a tree of negative values the answer is the largest single value. For `[-10, 9, 20, null, null, 15, 7]` the answer is 42: 15, 20, 7.

### Path sum III: any downward path

Count the paths that go downwards, from any node to any node below it, and add up to `k`. Every root-to-node path is an array, so this is "subarray sum equals k" on that array. Keep a map of the prefix sums on the current path:

```
function pathSum(root, k) {
  const seen = new Map([[0, 1]]);           // the empty prefix
  const go = (node, sum) => {
    if (!node) return 0;
    sum += node.val;
    let count = seen.get(sum - k) ?? 0;
    seen.set(sum, (seen.get(sum) ?? 0) + 1);
    count += go(node.left, sum) + go(node.right, sum);
    seen.set(sum, seen.get(sum) - 1);       // leaving this node: undo
    return count;
  };
  return go(root, 0);
}
```

The undo matters. When the recursion leaves a node, its prefix sum is no longer on the path, and a node in another branch must not pair with it. It's O(n) time. Starting a fresh search at every node also works, but costs O(n log n) on a balanced tree and O(n²) on a chain.

### Which pattern is it?

| Question | Returned to the parent | Recorded on the side |
|---|---|---|
| Diameter | Height | `left + right` |
| Balanced? | Height, or -1 | (the -1 itself) |
| Maximum path sum | Best straight gain | `val + left + right`, gains at least 0 |
| Longest path with equal values | Length of the equal chain below | `left + right` |
| Root-to-leaf path sum | (the target goes down instead) | true at a matching leaf |
#pit
Returning the bent path to the parent :: A parent can only extend a straight path. Record `left + right` on the side, and return `1 + max(left, right)`.
Calling a height function at every node :: The same heights are computed again and again, O(n²) on a chain. Get the height and the answer from the same call.
Starting the maximum path sum at 0 :: With only negative values, the answer is the largest single value. Start at `-Infinity`.
Forgetting to undo the prefix sum in path sum III :: A sum from a branch you've left stays in the map and makes false matches. Decrease its count when the call returns.
#iq
How do you find the diameter of a binary tree? :: I compute heights bottom up. At each node, the longest path that bends there is the left height plus the right height, and I keep the largest one in a variable outside the recursion while returning 1 plus the larger height to the parent. It's O(n) time and O(h) space.
How do you check whether a binary tree is height-balanced in O(n)? :: I write one function that returns the height of a subtree, or -1 if it's already unbalanced. Each node compares its children's heights and passes -1 up as soon as they differ by more than 1. That visits each node once, so it's O(n), instead of calling a height function at every node.
How do you solve binary tree maximum path sum? :: For each node I compute the best gain of a straight path going down from it, treating a negative child gain as 0. The best path that bends at the node is its value plus both gains, and I keep the maximum of those in a variable that starts at minus infinity. I return the value plus the larger gain, so it's O(n).
In tree path problems, why does the recursive function return one value but record another? :: A path that bends at a node uses both children, so the parent can't extend it. The parent can only extend a straight path, so that's what I return, and the bent path is a candidate answer that I record on the side. Keeping the two apart is the key to this family of problems.
How do you count the downward paths in a binary tree that add up to k? :: I treat each root-to-node path as an array and use prefix sums with a hash map, as in subarray sum equals k. At each node I add the count of `sum - k`, store the sum, recurse, and remove the sum again when I leave the node. It's O(n) time and O(n) space at most.
How do you check whether a root-to-leaf path adds up to a target? :: I subtract each node's value from the target on the way down, and at a leaf I check whether what's left equals the leaf's value. A node with one child isn't a leaf, so an empty child returns false. It's O(n) time and O(h) space.
#take
- Return what the parent can extend, record what bends here.
- Get the height and the answer from the same call: O(n).
- In maximum path sum, a negative gain counts as 0.
- Any downward path with sum k: prefix sums on the path, undone on the way back.
#check
In the diameter solution, what does the recursive function return to its parent? || The diameter of its subtree || *The height of its subtree || The number of leaves || left + right :: The parent can extend only one straight path, so it needs the height. The diameter is recorded separately.
The tree is a single node holding -3. What's its maximum path sum? || 0 || *-3 || 3 || -Infinity :: A path has at least one node, which is why the best starts at -Infinity and not 0.
#cards
Diameter :: The largest left height + right height over all nodes
Return vs record :: Return the straight path, record the bent one
Balanced check in O(n) :: Return the height, or -1 for unbalanced
Maximum path sum :: Record `val + l + r`, return `val + max(l, r)`, with gains at least 0
Path sum III :: Prefix sums on the current path, undone on return
#play Diameter, balance and path sums
const node = (val, left = null, right = null) => ({ val, left, right });

function diameter(root) {
  let best = 0;
  const height = n => {
    if (!n) return 0;
    const l = height(n.left), r = height(n.right);
    best = Math.max(best, l + r);
    return 1 + Math.max(l, r);
  };
  height(root);
  return best;
}
function maxPathSum(root) {
  let best = -Infinity;
  const gain = n => {
    if (!n) return 0;
    const l = Math.max(0, gain(n.left)), r = Math.max(0, gain(n.right));
    best = Math.max(best, n.val + l + r);
    return n.val + Math.max(l, r);
  };
  gain(root);
  return best;
}
function pathSum(root, k) {
  const seen = new Map([[0, 1]]);
  const go = (n, sum) => {
    if (!n) return 0;
    sum += n.val;
    let count = seen.get(sum - k) ?? 0;
    seen.set(sum, (seen.get(sum) ?? 0) + 1);
    count += go(n.left, sum) + go(n.right, sum);
    seen.set(sum, seen.get(sum) - 1);
    return count;
  };
  return go(root, 0);
}

console.log('diameter of [1, 2, 3, 4, 5]:', diameter(node(1, node(2, node(4), node(5)), node(3))));
console.log('max path sum of [-10, 9, 20, null, null, 15, 7]:', maxPathSum(node(-10, node(9), node(20, node(15), node(7)))));
console.log('max path sum of [-3]:', maxPathSum(node(-3)));
const t = node(10, node(5, node(3, node(3), node(-2)), node(2, null, node(1))), node(-3, null, node(11)));
console.log('downward paths adding up to 8:', pathSum(t, 8));   // 5+3, 5+2+1, -3+11
// Try: remove the undo line in pathSum and test a tree where a sum from one branch would wrongly match in another.

@@ bt-build | Lowest common ancestor, building and serializing trees
#why
These questions check whether you really understand recursion and the traversal orders: find where two nodes meet, rebuild a tree from two traversals, and turn a tree into a string and back. They're common medium and hard problems, and each one comes down to a single key idea.
#model
The lowest common ancestor is where **two family lines meet**. Trace two cousins back through their parents, and the first person on both lines is the answer. The recursive solution works from the top instead: each person asks their children "is either of them somewhere below you?"
#body
### LCA in a binary tree

The lowest common ancestor (LCA) of p and q is the deepest node that has both of them in its subtree. A node counts as a descendant of itself, so if p is above q, the answer is p.

Each call returns what it found in its subtree: p, q, the answer, or nothing.

```
function lca(node, p, q) {
  if (!node || node === p || node === q) return node;
  const left = lca(node.left, p, q);
  const right = lca(node.right, p, q);
  if (left && right) return node;           // one on each side: they meet here
  return left || right;                     // pass up whatever was found
}
```

Why it works: if p and q are in different subtrees of a node, that node is the first place where both are seen, so it's the answer. If both are on one side, the answer comes up from that side. And if the node itself is p, the call can stop: either q is below p, so p is the answer, or q is somewhere else and a higher node joins the two. This relies on both p and q being in the tree. It's O(n) time and O(h) space.

### LCA in a binary search tree

A search tree lets you skip half the work. If both values are smaller than the node, the LCA is on the left. If both are larger, it's on the right. Otherwise they split here, or one of them is this node, and either way this node is the answer:

```
function lcaBST(node, p, q) {
  while (node) {
    if (p.val < node.val && q.val < node.val) node = node.left;
    else if (p.val > node.val && q.val > node.val) node = node.right;
    else return node;
  }
  return null;
}
```

It follows one path, so it's O(h) time and O(1) space.

Two other versions come up. If each node has a parent pointer, walk up from p and put its ancestors in a set, then walk up from q until you reach one of them. That's the same question as where two linked lists meet. And for many LCA queries on a tree that doesn't change, **binary lifting** stores each node's ancestors at distances 1, 2, 4, 8 and so on, and answers each query in O(log n).

### Build from preorder and inorder

Preorder's first value is the root. Find that value in inorder: everything on its left is the left subtree, and everything on its right is the right subtree. The size of the left part tells you how to split preorder too. Repeat for each part.

```
preorder: [3, 9, 20, 15, 7]
inorder:  [9, 3, 15, 20, 7]

The root is 3. In inorder, 9 is on its left, and 15, 20, 7 on its right.
left:  preorder [9]            inorder [9]
right: preorder [20, 15, 7]    inorder [15, 20, 7]
```

Searching inorder for every root costs O(n) each time, O(n²) in total. A hash map from value to inorder index makes each lookup O(1). Moving one index through preorder avoids slicing arrays:

```
function buildTree(preorder, inorder) {
  const at = new Map(inorder.map((v, i) => [v, i]));
  let next = 0;                             // the next root in preorder
  const build = (lo, hi) => {               // builds inorder[lo..hi]
    if (lo > hi) return null;
    const val = preorder[next++];
    const node = new TreeNode(val);
    const mid = at.get(val);
    node.left = build(lo, mid - 1);         // left first: that's preorder's order
    node.right = build(mid + 1, hi);
    return node;
  };
  return build(0, inorder.length - 1);
}
```

O(n) time and O(n) space. It needs unique values, otherwise the root's place in inorder is ambiguous.

Variations:

- **Postorder and inorder:** the root is the **last** value of postorder. Read postorder from the back, and build the right subtree before the left.
- **Preorder and postorder:** not always possible. Preorder `[1, 2]` and postorder `[2, 1]` fit 2 as a left child and 2 as a right child. Only a full tree, where every node has 0 or 2 children, can always be rebuilt from these two.
- **A search tree from its preorder alone:** sorting the values gives its inorder, so it can always be rebuilt. With bounds passed down, it even takes O(n).

### Serialize and deserialize

To turn a tree into a string and back, a traversal on its own isn't enough, because it loses the shape. Add a marker for every empty child. Here's preorder with `#` for empty:

```
    1
   / \
  2   3
     / \
    4   5

1,2,#,#,3,4,#,#,5,#,#
```

```
function serialize(root) {
  const out = [];
  const go = node => {
    if (!node) { out.push('#'); return; }
    out.push(node.val);
    go(node.left);
    go(node.right);
  };
  go(root);
  return out.join(',');
}

function deserialize(data) {
  const vals = data.split(',');
  let i = 0;
  const go = () => {
    const v = vals[i++];
    if (v === '#') return null;
    const node = new TreeNode(Number(v));
    node.left = go();                       // the same order as serialize
    node.right = go();
    return node;
  };
  return go();
}
```

Both are O(n). The reader takes the tokens in exactly the order the writer produced them, which is why no other bookkeeping is needed. With the markers, preorder alone is enough even when values repeat, because the markers record the shape. Level order with markers works too, and it's the format test cases use: `[1, 2, 3, null, null, 4, 5]`.
#pit
Comparing values instead of nodes when values can repeat :: Two different nodes may hold the same value. Compare the nodes themselves, or check that values are unique.
Using the plain LCA when a node might be missing :: The function returns p even if q isn't in the tree. If that can happen, count how many of the two you actually found.
Searching inorder for every root :: That's O(n) for each node, O(n²) in total. Build a map from value to index first.
Serializing without markers for empty children :: Different trees then give the same string. Write a marker for every missing child.
#iq
How do you find the lowest common ancestor of two nodes in a binary tree? :: I recurse. A call returns the node if it's null, p or q, and otherwise asks both children. If both sides return something, the current node is the LCA, and if not, I pass up whichever side found something. It's O(n) time and O(h) space, and it assumes both nodes are in the tree.
How is finding the LCA different in a binary search tree? :: I use the order. If both values are smaller than the current node I go left, if both are larger I go right, and otherwise the current node is where they split, so it's the answer. It follows one path, so it's O(h) time and O(1) space with a loop.
How do you build a binary tree from its preorder and inorder traversals? :: The first preorder value is the root, and its position in inorder splits the left and right subtrees. I store each value's inorder index in a hash map and move one pointer through preorder, building the left subtree before the right. It's O(n) time and space, and it needs unique values.
Can you rebuild a binary tree from its preorder and postorder traversals? :: Not always. If a node has only one child, both orders look the same whether that child is on the left or the right, so the tree is ambiguous. Inorder is what tells the sides apart, unless the tree is full and every node has 0 or 2 children.
How would you serialize and deserialize a binary tree? :: I write a preorder traversal with a marker such as `#` for every empty child, joined with commas. To read it back I take the tokens in the same order with an index: a marker returns null, and any other value creates a node and then builds its left and right children. Both are O(n).
How would you find the LCA if every node had a pointer to its parent? :: I'd walk up from p and put every ancestor in a set, then walk up from q until I reach a node in the set. That's O(h) time and space. To use O(1) space, I measure both depths, move the deeper node up until they're level, and then move both up together until they meet.
#take
- LCA: if both sides find something, this node is the answer.
- In a search tree, follow the side where both values lie.
- Preorder gives the root, inorder splits the sides, and a map makes it O(n).
- Serialize with markers for empty children, and read in the order you wrote.
#check
Preorder is [3, 9, 20, 15, 7] and inorder is [9, 3, 15, 20, 7]. What's in the root's right subtree? || 9 || *20, 15 and 7 || 15 and 7 || 9 and 20 :: In inorder, everything after the root 3 belongs to its right subtree.
In a binary search tree, both values are larger than the current node. Where is their LCA? || At the current node || In the left subtree || *In the right subtree || At the root :: Both values are on the right, so they meet somewhere in the right subtree.
#cards
LCA in a binary tree :: Both sides found something: this node
LCA in a search tree :: Go to the side where both values lie, else stop
Build from preorder and inorder :: Preorder gives the root, inorder splits, a map finds it
Serialize a tree :: Preorder with a marker for every empty child
Preorder and postorder alone :: Ambiguous when a node has one child
#play Rebuild, serialize and find the LCA
const node = (val, left = null, right = null) => ({ val, left, right });

function buildTree(preorder, inorder) {
  const at = new Map(inorder.map((v, i) => [v, i]));
  let next = 0;
  const build = (lo, hi) => {
    if (lo > hi) return null;
    const n = node(preorder[next++]);
    const mid = at.get(n.val);
    n.left = build(lo, mid - 1);
    n.right = build(mid + 1, hi);
    return n;
  };
  return build(0, inorder.length - 1);
}
function serialize(root) {
  const out = [];
  const go = n => { if (!n) { out.push('#'); return; } out.push(n.val); go(n.left); go(n.right); };
  go(root);
  return out.join(',');
}
function deserialize(data) {
  const vals = data.split(',');
  let i = 0;
  const go = () => { const v = vals[i++]; if (v === '#') return null; const n = node(Number(v)); n.left = go(); n.right = go(); return n; };
  return go();
}
function lca(n, p, q) {
  if (!n || n.val === p || n.val === q) return n;
  const l = lca(n.left, p, q), r = lca(n.right, p, q);
  return l && r ? n : l || r;
}

const root = buildTree([3, 9, 20, 15, 7], [9, 3, 15, 20, 7]);
const text = serialize(root);
console.log('serialized:', text);
console.log('round trip gives the same string:', serialize(deserialize(text)) === text);
console.log('LCA of 15 and 7:', lca(root, 15, 7).val, ' LCA of 9 and 7:', lca(root, 9, 7).val, ' LCA of 20 and 7:', lca(root, 20, 7).val);
// Try: serialize two trees with the same preorder but different shapes, and compare the strings.

@@ bt-trie | Tries: prefix trees for autocomplete and word search | viz=trie
#why
Autocomplete, spell checking, blocked-word filters and routing tables all ask one thing: which stored entries **start with** this? A hash map can't answer that without looking at every key. A trie answers it in a few steps, and "implement a trie" is a standard medium question because it shows whether you can design a small structure cleanly.
#model
A trie is a **folder tree where each folder name is one letter**. To find "cat" you open c, then a, then t. All words that start with "ca" are inside the same folder, so you only walk that path once. A sticker on a folder says "a complete word ends here".
#body
Each node holds two things: its **children by letter**, and a flag for **the end of a word**.

```
class Trie {
  constructor() {
    this.root = { next: new Map(), end: false };
  }
  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.next.has(ch)) node.next.set(ch, { next: new Map(), end: false });
      node = node.next.get(ch);
    }
    node.end = true;
  }
  walk(text) {
    let node = this.root;
    for (const ch of text) {
      node = node.next.get(ch);
      if (!node) return null;
    }
    return node;
  }
  search(word) { const n = this.walk(word); return n !== null && n.end; }
  startsWith(prefix) { return this.walk(prefix) !== null; }
}
```

In Python, nested dicts are the shortest version:

```
class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["end"] = True           # no letter is called "end"

    def search(self, word):
        node = self.walk(word)
        return node is not None and "end" in node

    def starts_with(self, prefix):
        return self.walk(prefix) is not None

    def walk(self, text):
        node = self.root
        for ch in text:
            if ch not in node:
                return None
            node = node[ch]
        return node
```

`search` and `startsWith` are the same walk. Only the last question differs: does a word end here, or is it enough that the node exists?

### What it costs

| Operation | Trie | Hash set | Sorted array |
|---|---|---|---|
| Add a word of length L | O(L) | O(L) | O(n) |
| Find a word | O(L) | O(L) | O(L log n) |
| Is there a word with this prefix? | O(L) | O(n · L) | O(L log n) |
| All words in alphabetical order | One walk | Sort first | Already there |

The number of stored words doesn't appear in the trie column. The price is memory: one node per letter, each with its own map.

If you only need exact matches, use a set. If the words never change, a sorted array with binary search also answers prefix questions, with much less memory.

### Autocomplete

Walk to the node of the prefix, then collect the words below it with a DFS. That's fine for a few hundred results. When a short prefix has a million words below it, store the top five suggestions in each node, so that a request is just the walk.

### A wildcard

In "add and search words", a dot stands for any letter. A normal letter follows one child. A dot has to try **every** child, which is backtracking on the trie:

```
const go = (node, i) => {
  if (i === pattern.length) return node.end;
  if (pattern[i] !== '.') {
    const child = node.next.get(pattern[i]);
    return child !== undefined && go(child, i + 1);
  }
  return [...node.next.values()].some(child => go(child, i + 1));
};
```

### Many words in one grid

Searching a letter grid for one word is plain backtracking. For 10,000 words, don't repeat it 10,000 times. Put the words into a trie, and walk the grid and the trie together. When the trie has no child for the next letter, no word goes that way, and you stop.
#pit
No end flag :: Without it, "app" counts as a word as soon as "apple" is added.
Returning true at the last letter of the pattern :: In `search`, check the end flag there. Reaching the node only proves that it's a prefix.
A shared default object in Python :: `def __init__(self, children={})` shares one dict between all nodes. Create it inside the method.
A trie where a set is enough :: If nobody asks about prefixes or wildcards, a set is faster, smaller and one line long.
#iq
What is a trie, and when would you use one instead of a hash map? :: It's a tree in which each step is one letter, so words with the same beginning share a path. I use it when I need all entries with a prefix, or wildcards. For exact lookups a hash map is simpler and uses less memory.
What's the time complexity of insert and search in a trie? :: Both are O of L, where L is the length of the word. It doesn't depend on how many words are stored, because each letter is one step down.
Why does each node need an end-of-word flag? :: Because a node only says that some word goes through here. After adding apple, the path for app exists too. The flag tells the difference between a stored word and a prefix.
How would you build autocomplete with a trie? :: I walk to the node of the prefix and collect the words below it. For a large data set, I store the best few suggestions in every node, so a request only costs the walk. In a real product I'd also cache popular prefixes and wait briefly between key presses.
How do you reduce the memory a trie needs? :: Merge chains of nodes with only one child into one node that holds several letters. That's called a radix tree or compressed trie. Using a small map for the children and not a fixed array of 26 also helps when most nodes have few children.
You have to find 10,000 words in a grid of letters. How does a trie help? :: I put all words into the trie and run one search from each cell, moving through the grid and the trie together. If the trie has no child for the next letter, I stop, because no word continues that way. That replaces 10,000 separate searches.
#take
- One letter per step, and words share their beginnings.
- Each node: children by letter and an end flag.
- O(L) for insert, search and prefix, however many words there are.
- A dot tries every child.
- Exact matches only: use a set.
#check
After insert("apple"), what do search("app") and startsWith("app") return? || true, true || *false, true || true, false || false, false :: The path exists, but no word ends at the second p.
A trie holds a million words. Finding one with 8 letters takes about… || 20 steps || *8 steps || 1,000,000 steps || 26 steps :: One step for each letter. 20 steps would be a binary search.
How many nodes below the root do "car" and "cat" need together? || 6 || *4 || 3 || 5 :: c and a are shared, then r and t.
#cards
What a trie node holds :: Children by letter, and an end-of-word flag
Cost of insert and search in a trie :: O(L), the length of the word
search versus startsWith :: The same walk, but search also checks the end flag
Radix tree :: A trie with chains of single children merged into one node
A dot in a trie search :: Try every child, so it's backtracking
#play A tiny autocomplete
// Change the words and the prefix.
const root = {};
function insert(word) {
  let node = root;
  for (const ch of word) node = node[ch] = node[ch] || {};
  node.end = true;
}
function complete(prefix) {
  let node = root;
  for (const ch of prefix) {
    node = node[ch];
    if (!node) return [];
  }
  const out = [];
  const collect = (n, text) => {
    if (n.end) out.push(text);
    for (const ch of Object.keys(n).filter(k => k !== 'end').sort()) collect(n[ch], text + ch);
  };
  collect(node, prefix);
  return out;
}
['react', 'redux', 'redis', 'request', 'render', 'node', 'nest', 'next'].forEach(insert);
for (const p of ['re', 'red', 'ne', 'x']) console.log(p + ' -> ' + (complete(p).join(', ') || 'nothing'));
