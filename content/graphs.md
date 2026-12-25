@@ gr-basics | Graphs: adjacency lists, matrices and edge lists
#why
Many interview questions are graph questions in disguise: friends of friends, course prerequisites, routes between cities, islands on a map. Before you can run BFS or DFS, you have to turn the input into something you can walk. Choosing the right representation takes a minute and saves the rest of the round.
#model
A graph is a **city map**. The places are nodes and the roads are edges. A one-way street is a directed edge, and a road with a length is a weighted edge. An adjacency list is the set of roads that leave each place, like the signposts at a crossroads.
#body
### The words you need

- A **node** (or vertex) is a thing. An **edge** connects two nodes.
- **Undirected**: the edge works both ways, like a friendship. **Directed**: it has one direction, like "course A must come before course B".
- **Weighted**: each edge carries a number, such as a distance, a time or a cost.
- **V** is the number of nodes and **E** the number of edges. Graph complexity is written with both, such as O(V + E).
- A **cycle** is a path that comes back to where it started. A directed graph with no cycle is a **DAG** (directed acyclic graph).
- A graph can have several **connected components**: groups of nodes with no edges between the groups.

### Three ways to store a graph

Inputs usually arrive as an **edge list**: `[[0, 1], [1, 2], [2, 0], [3, 4]]`. It's easy to read, but finding the neighbours of one node means scanning every edge.

An **adjacency list** keeps, for each node, the nodes it connects to. This is what you build in almost every question.

An **adjacency matrix** is a V × V table where `m[a][b]` is 1 (or the weight) when there's an edge from a to b.

| | Space | Is a-b an edge? | Neighbours of a |
|---|---|---|---|
| Edge list | O(E) | O(E) | O(E) |
| Adjacency list | O(V + E) | O(degree of a) | O(degree of a) |
| Adjacency matrix | O(V²) | O(1) | O(V) |

### Building an adjacency list

```
function buildGraph(n, edges, directed = false) {
  const adj = Array.from({ length: n }, () => []);   // not new Array(n).fill([])
  for (const [a, b] of edges) {
    adj[a].push(b);
    if (!directed) adj[b].push(a);                   // undirected: both ways
  }
  return adj;
}

buildGraph(5, [[0, 1], [1, 2], [2, 0], [3, 4]]);
// [[1, 2], [0, 2], [1, 0], [4], [3]]
```

`new Array(n).fill([])` puts the **same** array in every slot, so every node would share one list of neighbours. `Array.from` creates a new array for each.

When the nodes are names rather than numbers 0 to n − 1, use a Map. In Python, `defaultdict(list)` creates the list the first time a node is seen:

```
from collections import defaultdict

def build_graph(edges, directed=False):
    adj = defaultdict(list)
    for a, b in edges:
        adj[a].append(b)
        if not directed:
            adj[b].append(a)
    return adj
```

For a weighted graph, store pairs: `adj[a].push([b, w])`.

### A grid is a graph too

In a grid, every cell is a node, and its neighbours are the cells up, down, left and right. You don't build an adjacency list: the neighbours are worked out when you need them. A directions array keeps the code short, and a bounds check keeps you inside the grid:

```
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function neighbours(grid, r, c) {
  const out = [];
  for (const [dr, dc] of DIRS) {
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < grid.length && nc >= 0 && nc < grid[0].length) out.push([nr, nc]);
  }
  return out;
}
```

A grid of R rows and C columns has V = R·C nodes and at most 4 edges from each, so E is O(R·C) too. Walking all of it costs O(R·C). Some questions allow diagonal moves: then the array has 8 directions.

### Which one to use

- **Adjacency list**: the default. Most real graphs are **sparse** (E far smaller than V²), and BFS, DFS and Dijkstra all keep asking "what are my neighbours?".
- **Adjacency matrix**: small or **dense** graphs, or when you often ask whether one particular edge exists. With 10,000 nodes it already needs 100 million cells.
- **Edge list**: when you handle the edges one by one, as union-find and Kruskal's algorithm do, or sort them by weight.
- **Implicit graph**: grids, word ladders and puzzle states. Work out the neighbours on the fly instead of building anything.

### Questions to ask before you code

1. Is it directed or undirected? Edge lists often leave this to you.
2. Are there weights? Can they be negative?
3. Are the nodes numbered 0 to n − 1, 1 to n, or named?
4. Can there be several components, self-loops or repeated edges?

**n = 4, edges [[1, 2], [2, 3], [3, 4]], nodes numbered from 1. What goes wrong with an array of size 4?**

?> Node 4 has no slot, because the indexes only go up to 3. Make the array n + 1 long and ignore index 0, or subtract 1 from every node as you read the edges.
#pit
Filling an array with one shared list :: `new Array(n).fill([])` gives every node the same array. Use `Array.from({ length: n }, () => [])`, or `[[] for _ in range(n)]` in Python.
Adding an undirected edge only once :: Then node b never sees node a, and a search misses part of the graph. Push both directions.
Forgetting nodes with no edges :: They don't appear in the edge list, but they still count as components. Create a slot for every node from 0 to n − 1.
Using a matrix for a large sparse graph :: V² cells for 100,000 nodes don't fit in memory. Use an adjacency list.
#iq
How would you represent a graph in an interview? :: I'd build an adjacency list from the edge list: an array of arrays when the nodes are numbered 0 to n − 1, or a Map when they're names. It takes O(V + E) space and gives each node's neighbours directly, which is what BFS, DFS and Dijkstra need.
When would you choose an adjacency matrix? :: When the graph is small or dense, or when I need to check a single edge in O(1). It costs O(V²) space, and listing a node's neighbours takes O(V), so for large sparse graphs I'd use a list.
How do you treat a grid as a graph? :: Each cell is a node and its neighbours are the four cells next to it. I don't build the edges: I loop over a directions array and check the bounds. With R rows and C columns, a full walk is O(R·C).
What do V and E mean in O(V + E)? :: V is the number of nodes and E the number of edges. A traversal visits every node once and looks at every edge once (twice in an undirected graph), so the cost grows with both. In a dense graph E can be close to V², so I say which case I expect.
What's the difference between a directed and an undirected graph in code? :: In an undirected graph I add each edge in both directions to the adjacency list. In a directed graph I add it once, from source to target. Getting this wrong is a common bug, so I ask about it before I code.
How do you store a weighted graph? :: In the adjacency list I store pairs of neighbour and weight, such as `[b, w]`. In a matrix the cell holds the weight, with Infinity or another marker where there's no edge. The space stays O(V + E) for the list and O(V²) for the matrix.
#take
- Most inputs are edge lists. Turn them into an adjacency list first.
- Undirected edges go into the list in both directions.
- A grid is an implicit graph: a directions array and a bounds check.
- A list for sparse graphs, a matrix for small dense ones, edges for union-find.
#check
A graph has 100,000 nodes and 200,000 edges. Which representation fits? || Adjacency matrix || *Adjacency list || A single array of nodes || A set of node names :: The graph is sparse. A list takes O(V + E) space, while a matrix needs 10¹⁰ cells.
In a grid of R rows and C columns, what does a full BFS cost? || O(R + C) || *O(R·C) || O((R·C)²) || O(4^(R·C)) :: Every cell is visited once and has at most four neighbours.
#cards
Space of an adjacency list :: O(V + E)
Space of an adjacency matrix :: O(V²)
Undirected edge a-b in a list :: Push b to a's list and a to b's list
Neighbours in a grid :: A directions array plus a bounds check
A directed graph with no cycles :: A DAG
#play Build and print a graph
function buildGraph(n, edges, directed = false) {
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    if (!directed) adj[b].push(a);
  }
  return adj;
}
const edges = [[0, 1], [1, 2], [2, 0], [3, 4]];
console.log('undirected:', JSON.stringify(buildGraph(6, edges)));
console.log('directed:  ', JSON.stringify(buildGraph(6, edges, true)));
// Node 5 has no edges, but it still has a slot.
const wrong = new Array(3).fill([]);
wrong[0].push(1);
console.log('shared list bug:', JSON.stringify(wrong));
// Try: store weights as [neighbour, weight] pairs.

@@ gr-traverse | BFS and DFS on graphs and grids | viz=gridbfs
#why
BFS and DFS are the two ways to walk a graph, and almost every graph question is one of them with a small change. Number of islands, flood fill and counting groups of friends are among the most asked medium questions, and they all follow the same short template.
#model
BFS is a **ripple in a pond**: it reaches everything one step away, then everything two steps away. DFS is **exploring a maze with a ball of string**: you follow one corridor to its end, then go back to the last junction and try the next one. Both leave a mark in every room they've seen, so no room is explored twice.
#body
### The visited set

Graphs can have cycles. Without a record of what you've seen, a walk around a cycle never ends. Keep a `visited` set (or an array of booleans), and check it before you go to a neighbour.

### BFS with a queue

```
function bfs(adj, start) {
  const visited = new Set([start]);
  const queue = [start];
  const order = [];
  for (let head = 0; head < queue.length; head++) {   // a moving head instead of shift()
    const node = queue[head];
    order.push(node);
    for (const next of adj[node]) {
      if (!visited.has(next)) {
        visited.add(next);                            // mark when you push
        queue.push(next);
      }
    }
  }
  return order;
}
```

**Mark on push, not on pop.** If you mark a node only when it leaves the queue, several neighbours can push it before then, and the queue fills with copies. Marking on push keeps every node in the queue at most once.

`queue.shift()` in JavaScript moves every other item along, so it costs O(n). A moving `head` index keeps each step O(1). In Python, use `collections.deque` and `popleft()`.

### DFS: recursive or with a stack

```
function dfs(adj, node, visited) {
  visited.add(node);
  for (const next of adj[node]) {
    if (!visited.has(next)) dfs(adj, next, visited);
  }
}
```

The recursive version is the shortest, but each call waits on the call stack. A path of 100,000 nodes, or a 1000 × 1000 grid of land, can overflow it. Python's default limit is about 1,000 calls. The iterative version uses your own stack instead:

```
function dfsIter(adj, start) {
  const visited = new Set([start]);
  const stack = [start];
  while (stack.length) {
    const node = stack.pop();
    for (const next of adj[node]) {
      if (!visited.has(next)) {
        visited.add(next);
        stack.push(next);
      }
    }
  }
  return visited;
}
```

This is the BFS loop with a stack instead of a queue. It reaches the same nodes in a different order. The order isn't exactly the recursive DFS order, which matters only when a question asks for that order.

Both cost **O(V + E)**: every node enters once, and every edge is looked at once from each end.

### Counting components

Loop over every node. Each time you meet one that isn't visited, you've found a new component: count it, then walk all of it.

```
function countComponents(n, adj) {
  const visited = new Array(n).fill(false);
  let count = 0;
  for (let s = 0; s < n; s++) {
    if (visited[s]) continue;
    count++;
    visited[s] = true;
    const stack = [s];
    while (stack.length) {
      const node = stack.pop();
      for (const next of adj[node]) {
        if (!visited[next]) { visited[next] = true; stack.push(next); }
      }
    }
  }
  return count;
}
```

### Grids: number of islands

An island is a group of `"1"` cells joined up, down, left or right. It's the same component count, with cells instead of nodes:

```
function numIslands(grid) {
  const R = grid.length, C = grid[0].length;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let islands = 0;
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (grid[r][c] !== '1') continue;
      islands++;
      grid[r][c] = '0';                               // sink it: the grid is the visited set
      const stack = [[r, c]];
      while (stack.length) {
        const [cr, cc] = stack.pop();
        for (const [dr, dc] of DIRS) {
          const nr = cr + dr, nc = cc + dc;
          if (nr < 0 || nr >= R || nc < 0 || nc >= C || grid[nr][nc] !== '1') continue;
          grid[nr][nc] = '0';
          stack.push([nr, nc]);
        }
      }
    }
  }
  return islands;
}
```

Changing the grid saves the memory of a visited set. Ask first whether you may change the input. If not, copy it or keep a separate `seen` grid.

**Flood fill**, as in a paint bucket tool, is one walk from a single cell: every connected cell of the old colour gets the new one. If the new colour equals the old one, return straight away. Otherwise a filled cell still looks unfilled, and the walk never ends.

### BFS or DFS?

| Question | Use |
|---|---|
| Shortest path, fewest steps, nearest | BFS |
| Is there a path? How many groups? | Either |
| All paths, or backtracking | DFS |
| Cycle detection, topological order | DFS (or Kahn's BFS) |

Complexity: O(V + E) for a graph and O(R·C) for a grid, with O(V) or O(R·C) extra space for the visited set and the queue or stack.
#pit
Marking a node when it leaves the queue :: The same node can be pushed many times before then. Mark it as visited when you push it.
Using shift() on a big queue :: Each shift moves the whole array, so BFS turns O(n²). Use a head index, or a deque in Python.
Recursive DFS on a large grid :: A long snake of land overflows the call stack. Use an explicit stack.
Flood fill when the new colour equals the old one :: The cells never look finished and the walk loops forever. Return the image unchanged first.
#iq
How do you count the number of islands in a grid? :: I scan every cell. When I find land that I haven't visited, I count an island and run BFS or DFS from it to mark the whole island, either by sinking the cells or with a seen grid. Every cell is handled a constant number of times, so it's O(R·C) time and up to O(R·C) space for the stack.
Why do you mark a node as visited when you push it rather than when you pop it? :: So each node enters the queue only once. If I wait until it's popped, several neighbours can push it in the meantime, and the queue can grow to O(E) items instead of O(V). Marking on push keeps the work and the memory at O(V + E) and O(V).
When would you use iterative DFS instead of recursion? :: When the graph can be deep, such as a long path or a large grid, because each recursive call takes a frame on the call stack. JavaScript engines allow some thousands of frames, and Python about 1,000 by default. With my own stack, the depth is limited only by memory.
How do you count connected components in an undirected graph? :: I build an adjacency list and keep a visited array. I loop over every node, and each unvisited one starts a new component, which I walk fully with BFS or DFS. It's O(V + E). Union-find works too, especially if the edges arrive one at a time.
What's the time complexity of BFS and DFS? :: O(V + E) with an adjacency list: every node is pushed once and every edge is checked once from each end. With an adjacency matrix it's O(V²), because finding a node's neighbours scans a whole row.
BFS or DFS: how do you choose? :: For the shortest path in an unweighted graph, or anything about the nearest, I use BFS, because it reaches nodes in order of distance. For "is there a path", counting groups or exploring all paths, either works, and DFS is often shorter to write. For very deep graphs I avoid recursive DFS.
#take
- Keep a visited set, and mark nodes when you push them.
- BFS uses a queue, DFS a stack or recursion. Both are O(V + E).
- Count components by starting a walk at each unvisited node.
- In grids, use a directions array and check the bounds first.
#check
Why can recursive DFS fail on a 1000 × 1000 grid of land? || It visits cells twice || *The recursion can go a million calls deep and overflow the stack || DFS doesn't work on grids || It needs a priority queue :: Use an explicit stack for deep searches.
In flood fill, the new colour equals the old colour. What should the function do? || Fill as usual || *Return the image unchanged || Throw an error || Fill with the opposite colour :: Otherwise the filled cells still look unfilled and the walk never ends.
#cards
BFS data structure :: A queue (a head index in JavaScript, a deque in Python)
DFS data structure :: A stack, or the call stack
When to mark a node as visited :: When it's pushed
Cost of BFS or DFS :: O(V + E)
Counting islands :: Start a walk at each unvisited land cell
#play Count islands and label each one
function islands(rows) {
  const grid = rows.map(r => [...r]);
  const R = grid.length, C = grid[0].length, DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let count = 0;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (grid[r][c] !== '1') continue;
    count++;
    const label = String.fromCharCode(64 + count);    // A, B, C, ...
    grid[r][c] = label;
    const stack = [[r, c]];
    while (stack.length) {
      const [cr, cc] = stack.pop();
      for (const [dr, dc] of DIRS) {
        const nr = cr + dr, nc = cc + dc;
        if (nr < 0 || nr >= R || nc < 0 || nc >= C || grid[nr][nc] !== '1') continue;
        grid[nr][nc] = label;
        stack.push([nr, nc]);
      }
    }
  }
  grid.forEach(row => console.log(row.join(' ')));
  return count;
}
console.log('islands:', islands(['11000', '11010', '00100', '00011']));
// Try: allow diagonal moves by adding four more directions.

@@ gr-shortest | Shortest paths: BFS, multi-source BFS and Dijkstra | viz=dijkstra
#why
"Fewest moves", "minimum time", "cheapest route": shortest path questions are everywhere, and the right algorithm depends on one detail, the edge weights. Interviewers want you to pick BFS when every step costs the same and Dijkstra when it doesn't, and to know why Dijkstra breaks with negative weights.
#model
BFS is **water spreading from a tap**: after one second it covers everything one step away, after two seconds everything two steps away. Dijkstra is the same flood where some pipes are longer: the water next reaches whichever place it can get to soonest.
#body
### Unweighted: BFS gives the shortest path

When every edge costs 1, BFS reaches nodes in order of distance. The first time it reaches a node is along a shortest path. Record the distance when you push:

```
function shortest(adj, start) {
  const dist = new Array(adj.length).fill(-1);
  dist[start] = 0;
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    for (const next of adj[node]) {
      if (dist[next] === -1) {                  // -1 doubles as "not visited"
        dist[next] = dist[node] + 1;
        queue.push(next);
      }
    }
  }
  return dist;                                  // -1 means unreachable
}
```

To rebuild the path itself, store `parent[next] = node` when you push, then follow the parents back from the target.

### Distance by levels

Some questions want the number of rounds rather than a distance per node. Work through the queue one level at a time: handle exactly the nodes that were in it when the level started.

```
let level = 0;
while (queue.length) {
  const next = [];
  for (const node of queue) {
    // push unvisited neighbours into next
  }
  queue = next;
  level++;
}
```

### Multi-source BFS

In rotting oranges, every rotten orange spreads the rot to its neighbours each minute. Running a BFS from each rotten orange would repeat work. Instead, **put all the sources in the queue at the start**, at distance 0. The BFS then grows from all of them at once, and each cell gets the distance to its nearest source.

The same trick answers "distance to the nearest exit", "walls and gates" and "the 0/1 matrix". It's one BFS, so O(R·C).

### Weighted: Dijkstra

With weights, the first path found isn't always the cheapest: three short roads can beat one long road. Dijkstra keeps a **priority queue** of `(distance, node)` and always takes the closest node that isn't finished yet. When a node comes out, its distance is final: with no negative edges, any other route to it would pass through a node that's at least as far away.

```
import heapq

def dijkstra(adj, start):                       # adj[u] = [(v, w), ...], all w >= 0
    dist = {start: 0}
    heap = [(0, start)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            continue                            # an old, longer entry: skip it
        for v, w in adj[u]:
            nd = d + w
            if nd < dist.get(v, float("inf")):
                dist[v] = nd
                heapq.heappush(heap, (nd, v))
    return dist
```

Instead of lowering a key inside the heap, push a new entry and skip the old one when it comes out. With a binary heap it's **O((V + E) log V)**.

JavaScript has no built-in heap. In an interview you can write a small binary heap (about 25 lines) or, for small graphs, pick the closest unfinished node with a plain loop. That version is O(V²), which is fine for a few hundred nodes and is even the better choice for dense graphs.

```
function dijkstra(n, adj, start) {              // adj[u] = [[v, w], ...]
  const dist = new Array(n).fill(Infinity), done = new Array(n).fill(false);
  dist[start] = 0;
  for (let round = 0; round < n; round++) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done[i] && (u === -1 || dist[i] < dist[u])) u = i;
    if (dist[u] === Infinity) break;            // the rest can't be reached
    done[u] = true;
    for (const [v, w] of adj[u]) dist[v] = Math.min(dist[v], dist[u] + w);
  }
  return dist;
}
```

### Why negative weights break it

Dijkstra finalises a node as soon as it's the closest. A negative edge found later could make that node cheaper, but it's already done. Example: A→B costs 2, A→C costs 5 and C→B costs −4. Dijkstra finalises B at 2, but A→C→B costs 1.

- **Bellman-Ford** handles negative weights: relax every edge V − 1 times, in O(V·E). If one more round still improves something, there's a negative cycle. Limited to k rounds, it also answers "cheapest path with at most k edges".
- **0-1 BFS**: when every weight is 0 or 1, use a deque. Neighbours reached by a 0 edge go to the front and those reached by a 1 edge to the back. O(V + E).

### Which one

| Edge weights | Algorithm | Time |
|---|---|---|
| All equal | BFS | O(V + E) |
| Only 0 and 1 | 0-1 BFS | O(V + E) |
| Non-negative | Dijkstra | O((V + E) log V) |
| Can be negative | Bellman-Ford | O(V·E) |
#pit
Using BFS on a weighted graph :: BFS counts edges, not cost. Use Dijkstra when the weights differ.
Not skipping old heap entries :: Longer entries for the same node come out later and redo work. Skip an entry whose distance is larger than the best known.
Running Dijkstra with negative edges :: A finished node can later get cheaper, so the answer is wrong. Use Bellman-Ford.
Starting a BFS from each source :: That's k times the work. Put every source in the queue at distance 0.
#iq
Why does BFS find the shortest path in an unweighted graph? :: BFS takes nodes out of the queue in order of their distance from the start: all nodes at distance 1, then all at distance 2, and so on. So the first time it reaches a node, it has used the fewest possible edges. It's O(V + E).
How does Dijkstra's algorithm work? :: I keep the best known distance to each node and a min-heap of (distance, node). I always pop the closest node, skip it if the entry is out of date, and relax its edges, pushing any neighbour whose distance improves. With a binary heap it's O((V + E) log V).
Why doesn't Dijkstra work with negative edge weights? :: It treats a node's distance as final once it's the closest node in the heap. A negative edge found later could still lower that distance, but the node is already finished. For negative weights I'd use Bellman-Ford, which is O(V·E) and also detects negative cycles.
How do you solve rotting oranges? :: It's a multi-source BFS. I put every rotten orange in the queue at minute 0 and count the fresh ones. I work through the queue level by level, rotting fresh neighbours and counting the minutes. If any fresh orange is left at the end, I return -1. It's O(R·C).
JavaScript has no priority queue. What do you do for Dijkstra? :: I write a small binary min-heap with push and pop, which takes a few minutes. For small or dense graphs I can skip the heap and pick the closest unfinished node with a loop, which is O(V²). I say which one I'm choosing and why.
What's 0-1 BFS? :: It's for graphs where every edge weighs 0 or 1. I use a deque: a neighbour reached by a 0 edge goes to the front and one reached by a 1 edge goes to the back, so the deque stays sorted by distance. It's O(V + E), faster than Dijkstra.
How do you find the cheapest flight with at most k stops? :: The stop limit breaks plain Dijkstra, because a cheaper path with too many stops can hide a dearer one that fits. I'd run Bellman-Ford for k + 1 rounds, starting each round from a copy of the distances so that one round adds only one edge. That's O(k·E).
#take
- Equal weights: BFS. The first visit is the shortest.
- Many starting points: put them all in the queue at distance 0.
- Non-negative weights: Dijkstra with a min-heap, O((V + E) log V).
- Negative weights: Bellman-Ford. Only 0 and 1: 0-1 BFS.
#check
Edges have weights from 1 to 100. Which algorithm finds the shortest path? || BFS || *Dijkstra || DFS || Topological sort :: BFS counts edges and ignores weights. Dijkstra works for any non-negative weights.
What makes rotting oranges a multi-source BFS? || There are several answers || *All rotten oranges start spreading at the same time || The grid is weighted || It needs recursion :: They all go into the queue at minute 0.
#cards
Shortest path, unweighted :: BFS, O(V + E)
Shortest path, non-negative weights :: Dijkstra with a min-heap
Negative weights :: Bellman-Ford, O(V·E)
Weights of only 0 and 1 :: 0-1 BFS with a deque
Several starting points :: Put them all in the queue at distance 0
#py Dijkstra with heapq
import heapq

def dijkstra(adj, start):
    dist = {start: 0}
    heap = [(0, start)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            print(f"skip an old entry for {u} at {d}")
            continue
        print(f"take {u} at {d}")
        for v, w in adj.get(u, []):
            if d + w < dist.get(v, float("inf")):
                dist[v] = d + w
                heapq.heappush(heap, (d + w, v))
    return dist

graph = {"A": [("B", 4), ("C", 1)], "C": [("B", 2), ("D", 5)], "B": [("D", 1)]}
print(dijkstra(graph, "A"))
# Try: give D an edge back to A with weight 1, and check that A stays at 0.

@@ gr-topo | Topological sort and cycle detection | viz=topo
#why
Course schedules, build systems, task dependencies and spreadsheet formulas all ask the same thing: in what order can these be done, and is it possible at all? Topological sort answers both, and course schedule is one of the most asked graph questions.
#model
Think of **getting dressed**. Socks before shoes, underwear before trousers, trousers before shoes. A topological order is any order that breaks none of these rules. If the rules said shoes before socks and socks before shoes, there would be no order: that's a cycle.
#body
### DAGs and topological order

A directed edge `a → b` means "a must come before b". A **topological order** lists every node so that each edge points forwards. It exists exactly when the graph has no directed cycle, that is, when it's a **DAG**. There can be many valid orders.

Watch the direction in the input. In course schedule, `[a, b]` means "to take a, you must first take b", so the edge is `b → a`.

### Kahn's algorithm: BFS on in-degrees

The **in-degree** of a node is the number of edges pointing into it: how many things it still waits for. A node with in-degree 0 can go now.

1. Count the in-degree of every node.
2. Put every node with in-degree 0 in a queue.
3. Take a node out, add it to the order, and lower the in-degree of each node it points to. Any that drop to 0 join the queue.
4. If the order holds all n nodes, it's valid. If not, the rest are stuck on a cycle or behind one.

```
function topoSort(n, edges) {                   // edges: [from, to]
  const adj = Array.from({ length: n }, () => []);
  const indeg = new Array(n).fill(0);
  for (const [a, b] of edges) { adj[a].push(b); indeg[b]++; }
  const queue = [];
  for (let i = 0; i < n; i++) if (indeg[i] === 0) queue.push(i);
  const order = [];
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    order.push(node);
    for (const next of adj[node]) {
      if (--indeg[next] === 0) queue.push(next);
    }
  }
  return order.length === n ? order : null;     // null: there's a cycle
}
```

It's **O(V + E)**, it never recurses, and the cycle check comes for free. That makes it a safe first choice in interviews.

### DFS with three colours

DFS finds a cycle when it walks back into a node that's still **on the current path**. A plain visited set can't tell that apart from a node finished earlier on another branch, so each node gets one of three states:

- **white** (0): not visited yet
- **grey** (1): on the current path, still being explored
- **black** (2): finished, together with everything it leads to

An edge to a grey node is a cycle. An edge to a black node is fine: that part was already checked.

```
function topoDfs(n, adj) {
  const state = new Array(n).fill(0), order = [];
  const visit = u => {
    state[u] = 1;
    for (const v of adj[u]) {
      if (state[v] === 1) return false;          // back onto the current path: a cycle
      if (state[v] === 0 && !visit(v)) return false;
    }
    state[u] = 2;
    order.push(u);                               // u finishes after everything it points to
    return true;
  };
  for (let i = 0; i < n; i++) if (state[i] === 0 && !visit(i)) return null;
  return order.reverse();
}
```

A node finishes only after everything it points to, so the finishing order reversed is a topological order. The recursion can go V calls deep, so for 10,000 courses in a chain, prefer Kahn's algorithm or an explicit stack.

### Cycles in undirected graphs

Undirected graphs are simpler. During a DFS or BFS, reaching a visited node that isn't the one you just came from means a cycle, so pass the parent along. Union-find works too: an edge whose two ends are already connected closes a cycle. Grey and black aren't needed, because every edge goes both ways.

### Questions that are topological sort

- **Course schedule**: can all courses be finished? That's "is there a cycle?". Course schedule II asks for an order.
- **Build order**: packages and their dependencies.
- **Alien dictionary**: compare neighbouring words to find rules between letters, then sort the letters.
- **Parallel courses**: the fewest terms is the number of levels in Kahn's algorithm.

If the question wants the smallest order in dictionary order, replace the queue with a min-heap.
#pit
Getting the edge direction backwards :: `[a, b]` in course schedule means b comes first, so the edge is b → a. Draw one example before coding.
Using a plain visited set to find directed cycles :: A node finished on another branch then looks like a cycle. Use three states, or Kahn's algorithm.
Forgetting nodes with no edges :: They have in-degree 0 and belong in the order. Loop over all n nodes, not only those in the edge list.
Not counting the output :: In Kahn's algorithm a cycle shows only as missing nodes. Compare the length of the order with n.
#iq
What's a topological sort, and when does one exist? :: It's an order of the nodes of a directed graph where every edge points from an earlier node to a later one. It exists exactly when the graph has no directed cycle, so for DAGs, and there can be several valid orders. Finding one takes O(V + E).
How does Kahn's algorithm work? :: I count each node's in-degree and queue the nodes with in-degree 0. I repeatedly take one, add it to the order and lower the in-degree of its neighbours, queueing any that reach 0. If the order ends up shorter than n, there's a cycle. It's O(V + E).
How do you solve course schedule? :: I add an edge from each prerequisite to the course that needs it and run Kahn's algorithm. If every course gets taken, the answer is true. If some are left, they're on or behind a cycle and the answer is false. It's O(V + E) time and space.
How do you detect a cycle in a directed graph with DFS? :: I give each node three states: unvisited, on the current path and finished. If the DFS meets a node that's on the current path, it has walked back into its own path, which is a cycle. A finished node is safe to skip. It's O(V + E).
How is cycle detection different in an undirected graph? :: Every edge goes both ways, so I must ignore the edge back to the node I came from. Reaching any other visited node means a cycle. Union-find also works: if an edge joins two nodes that are already connected, it closes a cycle.
Kahn's algorithm or DFS for topological sort? :: I usually choose Kahn's: it's iterative, so a long chain can't overflow the stack, and the cycle check is just a count. DFS is shorter when I already have a recursive walk, and its reversed finishing order is the answer. Both are O(V + E).
How would you return the smallest topological order in dictionary order? :: I'd run Kahn's algorithm with a min-heap instead of a queue, so that among the nodes that are ready, the smallest always goes first. That makes it O(V log V + E).
#take
- A topological order exists only if the directed graph has no cycle.
- Kahn's algorithm: queue the in-degree 0 nodes, and count what comes out.
- DFS needs three states to tell the current path from finished nodes.
- Draw one prerequisite pair to get the edge direction right.
#check
Kahn's algorithm outputs 4 of 6 nodes and stops. What does that mean? || The graph is disconnected || *The other nodes are on a cycle or depend on one || Two nodes have no edges || The order is still valid :: Nodes on a cycle never reach in-degree 0, and neither do the nodes after them.
In DFS cycle detection, an edge leads to a finished (black) node. What does that mean? || A cycle || *Nothing: that part was already checked || The graph is undirected || Restart the search :: Only an edge to a node on the current path (grey) closes a cycle.
#cards
In-degree :: The number of edges pointing into a node
Kahn's algorithm starts with :: Every node of in-degree 0 in the queue
A cycle in Kahn's algorithm :: The order has fewer than n nodes
DFS cycle check :: An edge to a node on the current path (grey)
Course pair [a, b] as an edge :: b → a
#play Course order with Kahn's algorithm
function courseOrder(n, prereqs) {
  const adj = Array.from({ length: n }, () => []), indeg = new Array(n).fill(0);
  for (const [course, before] of prereqs) { adj[before].push(course); indeg[course]++; }
  const queue = [];
  for (let i = 0; i < n; i++) if (indeg[i] === 0) queue.push(i);
  const order = [];
  for (let head = 0; head < queue.length; head++) {
    const c = queue[head];
    order.push(c);
    for (const next of adj[c]) if (--indeg[next] === 0) queue.push(next);
    console.log(`take ${c}, ready now: [${queue.slice(head + 1)}]`);
  }
  return order.length === n ? order : 'impossible: there is a cycle';
}
console.log(courseOrder(4, [[1, 0], [2, 0], [3, 1], [3, 2]]));
console.log(courseOrder(2, [[0, 1], [1, 0]]));
// Try: add [0, 3] to the first example.

@@ gr-union | Union-find: connected components and redundant edges
#why
Union-find (also called disjoint set union, or DSU) answers "are these two connected?" in nearly constant time, even while new connections keep arriving. It solves redundant connection, number of provinces, accounts merge and Kruskal's minimum spanning tree in a few lines. Interviewers like it because it's short but easy to get subtly wrong.
#model
Every group is a **club with a president**. Each member knows someone higher up, and following the chain leads to the president. Two people are in the same club when they have the same president. To merge two clubs, one president agrees to report to the other.
#body
### The structure

Each node has a `parent`. A node that is its own parent is a **root**: the president of its group.

- `find(x)`: follow the parents up to the root.
- `union(a, b)`: find both roots, and if they differ, hang one under the other.
- Two nodes are connected exactly when `find(a) === find(b)`.

```
class UnionFind {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.size = new Array(n).fill(1);
    this.count = n;                              // number of groups
  }
  find(x) {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]];   // path halving
      x = this.parent[x];
    }
    return x;
  }
  union(a, b) {
    let ra = this.find(a), rb = this.find(b);
    if (ra === rb) return false;                 // already in one group
    if (this.size[ra] < this.size[rb]) [ra, rb] = [rb, ra];
    this.parent[rb] = ra;                        // the smaller tree goes under the larger
    this.size[ra] += this.size[rb];
    this.count--;
    return true;
  }
}
```

### The two tricks that make it fast

Without them, unions can build one long chain, and `find` becomes O(n).

- **Path compression**: while finding the root, point the nodes you pass closer to it, so the next find is shorter. The loop above uses **path halving**: each node it passes skips to its grandparent. The recursive form points every node straight at the root: `parent[x] = find(parent[x])`.
- **Union by size** (or by rank): hang the smaller tree under the larger one, so the trees stay shallow. Rank is an upper bound on the height and works the same way.

With both, m operations cost O(m·α(n)), where α is the inverse Ackermann function. It's below 5 for any input you'll ever meet, so each operation is **near O(1) amortised**. With only one of the two tricks it's O(log n) per operation.

Python is just as short:

```
def find(parent, x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x
```

### Counting components

Start with n groups. Every union that joins two different groups removes one.

```
function countComponents(n, edges) {
  const uf = new UnionFind(n);
  for (const [a, b] of edges) uf.union(a, b);
  return uf.count;
}
```

### Redundant connection

A tree with n nodes has n − 1 edges. You're given a tree plus one extra edge, and you return an edge whose removal leaves a tree. Go through the edges in order: the first edge whose ends are **already connected** closes the cycle.

```
function redundant(edges) {                      // nodes are 1 to n
  const uf = new UnionFind(edges.length + 1);
  for (const [a, b] of edges) if (!uf.union(a, b)) return [a, b];
  return null;
}
```

If several edges would work, the question asks for the one that comes last in the input. That's exactly the edge that closes the cycle, because the other edges of the cycle came before it.

### When union-find beats BFS

| Situation | Better choice |
|---|---|
| Edges arrive over time, with "connected yet?" questions in between | Union-find |
| You only need to know who is connected | Either; union-find is short |
| Shortest path or distances | BFS |
| Directed graphs | BFS or DFS: union-find ignores direction |
| Edges get deleted | BFS again, or handle the deletions in reverse as additions |

Union-find also powers **Kruskal's algorithm** for a minimum spanning tree: sort the edges by weight and keep each one that joins two different groups. The sort dominates, so it's O(E log E).

Other questions that are union-find: number of provinces, accounts merge (join emails that appear in the same account), "number of islands II" where land is added one cell at a time, and checking equations such as `a == b, b != c`.
#pit
Comparing parents instead of roots :: `parent[a] === parent[b]` can be false for two nodes in one group. Compare `find(a)` and `find(b)`.
Skipping both speed-ups :: A chain of unions makes find O(n), and a large test times out. Use path compression and union by size.
Linking a node rather than its root :: `parent[a] = b` cuts a away from its old group. Always link root to root.
Using union-find for a directed graph :: It only tracks undirected connections. For directed cycles, use three-colour DFS or Kahn's algorithm.
#iq
What is union-find, and what are its operations? :: It's a structure that keeps items in groups that don't overlap. `find` returns a group's root by following parent links, and `union` joins two groups by linking one root under the other. Two items are connected when their roots are the same, and with the usual tricks each operation is near O(1).
What makes union-find fast? :: Two tricks. Path compression points nodes closer to the root during find, and union by size or rank hangs the smaller tree under the larger. Together they make each operation O(α(n)) amortised, which is effectively constant.
How do you find the redundant connection in a graph? :: I go through the edges in order with union-find. The first edge whose two ends already have the same root would close a cycle, so I return it. It's also the last edge of that cycle in the input, which is the one the question wants. The whole thing is O(n·α(n)).
When would you use union-find instead of BFS or DFS? :: When edges arrive one at a time and I need to answer "connected?" in between, because BFS would have to start over each time. Also when I only care about which group something is in. For paths, distances or directed graphs I'd use BFS or DFS.
How do you count connected components with union-find? :: I start with a count of n, one group per node. For each edge I union its ends, and every union that joins two different groups lowers the count by one. The count at the end is the answer, in O(V + E·α(V)).
What's the difference between union by rank and union by size? :: Both attach the smaller tree under the larger one. Size counts the nodes, while rank is an upper bound on the height that only grows when two equal ranks are joined. Either keeps the trees O(log n) deep on its own, and with path compression each operation becomes near O(1).
How does Kruskal's algorithm use union-find? :: I sort the edges by weight and go through them, keeping an edge only if union-find says its ends are in different groups. That avoids cycles cheaply. The sort dominates, so it's O(E log E).
#take
- find follows parents to the root. union links root to root.
- Path compression plus union by size give near O(1) per operation.
- An edge between two nodes with the same root closes a cycle.
- Union-find for edges that arrive over time, BFS for distances.
#check
union(a, b) returns false. What does that tell you? || a or b doesn't exist || *a and b were already connected || The structure is full || a is a root :: Their roots are the same, so the edge would close a cycle.
Which pair of tricks gives union-find near O(1) per operation? || Sorting and binary search || *Path compression and union by size or rank || A heap and a queue || Memoization and recursion :: Together they keep the trees almost flat.
#cards
find(x) :: Follow the parents up to the root
union(a, b) :: Link the root of the smaller group under the other root
Are a and b connected? :: `find(a) === find(b)`
Cost per operation with both tricks :: O(α(n)) amortised, effectively constant
Redundant connection :: The first edge whose ends already share a root
#play Watch groups merge
class UnionFind {
  constructor(n) { this.parent = Array.from({ length: n }, (_, i) => i); this.size = new Array(n).fill(1); this.count = n; }
  find(x) { while (this.parent[x] !== x) { this.parent[x] = this.parent[this.parent[x]]; x = this.parent[x]; } return x; }
  union(a, b) {
    let ra = this.find(a), rb = this.find(b);
    if (ra === rb) return false;
    if (this.size[ra] < this.size[rb]) [ra, rb] = [rb, ra];
    this.parent[rb] = ra; this.size[ra] += this.size[rb]; this.count--;
    return true;
  }
}
const uf = new UnionFind(6);
for (const [a, b] of [[0, 1], [2, 3], [1, 2], [4, 5], [0, 3]]) {
  const joined = uf.union(a, b);
  console.log(`union(${a}, ${b})`, joined ? 'joined' : 'already connected: this edge closes a cycle', '| groups:', uf.count, '| parent:', uf.parent.join(' '));
}
// Try: add the edge [3, 5] and check that the count drops to 1.

@@ gr-patterns | Graph problems in disguise
#why
The hard part of many graph questions is noticing that they're graph questions. Word ladder never says "graph", and neither does "can you open every room?". Once you name the nodes and the edges, the algorithm usually picks itself.
#model
It's like **reading a puzzle as a map**. Each state of the puzzle is a place, and each legal move is a road. "The fewest moves to solve it" becomes "the shortest route on the map", and you already know how to find that.
#body
### The checklist

Before writing code, answer four questions aloud:

1. **What are the nodes?** Cells, words, people, rooms, states of a lock.
2. **What are the edges?** Which moves or relations connect two nodes? Are they directed?
3. **Weighted or not?** Do all moves cost the same?
4. **What's asked?** The shortest path, any path, how many groups, an order, a cycle?

Then the choice is mostly a lookup:

| Asked for | Algorithm |
|---|---|
| Fewest steps, equal costs | BFS |
| Cheapest path, non-negative costs | Dijkstra |
| Reachable? How many groups? | BFS, DFS or union-find |
| An order that respects rules | Topological sort |
| Can it be split into two sides? | 2-colouring with BFS |

### Word ladder: BFS over words

Change `hit` into `cog` one letter at a time, where every step must be a word in the list. The nodes are words, and an edge joins two words that differ in one letter. Every step costs 1, so it's BFS.

Comparing every pair of words costs O(n²·L). It's faster to try, for each word, every position and every letter from a to z, and keep the results that are in a set:

```
function ladderLength(begin, end, words) {
  const dict = new Set(words);
  if (!dict.has(end)) return 0;
  dict.delete(begin);
  let queue = [begin], steps = 1;
  while (queue.length) {
    const next = [];
    for (const w of queue) {
      if (w === end) return steps;
      for (let i = 0; i < w.length; i++) {
        for (let c = 97; c <= 122; c++) {        // 'a' to 'z'
          const cand = w.slice(0, i) + String.fromCharCode(c) + w.slice(i + 1);
          if (dict.has(cand)) { dict.delete(cand); next.push(cand); }   // deleting marks it visited
        }
      }
    }
    queue = next;
    steps++;
  }
  return 0;
}
```

`hit → hot → dot → dog → cog` gives 5. That's O(n·L²·26): n words, L positions, 26 letters, and building each candidate costs O(L).

### Clone graph: a map from old to new

To copy a graph with cycles, keep a map from each original node to its copy. Create the copy the first time you meet a node, and take it from the map every time after that. The map is also the visited set, so a cycle can't cause an endless loop.

```
function cloneGraph(node) {
  if (!node) return null;
  const copies = new Map([[node, { val: node.val, neighbors: [] }]]);
  const stack = [node];
  while (stack.length) {
    const cur = stack.pop();
    for (const nb of cur.neighbors) {
      if (!copies.has(nb)) {
        copies.set(nb, { val: nb.val, neighbors: [] });
        stack.push(nb);
      }
      copies.get(cur).neighbors.push(copies.get(nb));
    }
  }
  return copies.get(node);
}
```

That's O(V + E) time and O(V) space.

### Bipartite check: 2-colouring

Can the nodes be split into two groups so that every edge goes between the groups? Colour the start node 0 and every neighbour the opposite colour. If an edge ever joins two nodes of the same colour, the answer is no. Start from every uncoloured node, because the graph may have several components.

```
function isBipartite(adj) {
  const color = new Array(adj.length).fill(-1);
  for (let s = 0; s < adj.length; s++) {
    if (color[s] !== -1) continue;
    color[s] = 0;
    const queue = [s];
    for (let h = 0; h < queue.length; h++) {
      const u = queue[h];
      for (const v of adj[u]) {
        if (color[v] === -1) { color[v] = 1 - color[u]; queue.push(v); }
        else if (color[v] === color[u]) return false;
      }
    }
  }
  return true;
}
```

A graph is bipartite exactly when it has no cycle of odd length. "Split people into two teams so that no two rivals share a team" is this question.

### Keys and rooms

Room 0 is open, and each room holds keys to other rooms. Can you visit them all? Rooms are nodes, and a key in room a for room b is a directed edge from a to b. It's one DFS from room 0, then a check that every room was seen. O(rooms + keys).

### Cheapest flights within k stops

The prices suggest Dijkstra, but the stop limit changes things. A cheap route with too many stops is useless, yet it can stop plain Dijkstra from finding a dearer route that fits. Run Bellman-Ford for k + 1 rounds, each round starting from a copy of the previous distances, in O(k·E). Dijkstra over states of (city, stops used) works too.

### More disguises

- **Open the lock**: four-digit states, and each turn of a wheel is an edge. BFS.
- **Walls and gates, the 0/1 matrix**: multi-source BFS.
- **Surrounded regions**: walk in from the border and mark what's safe.
- **Evaluate division**: `a / b = 2` is a weighted edge, and a query multiplies along a path.
- **Accounts merge**: union-find on shared emails.
#pit
Building every edge of an implicit graph first :: For words or states, that can cost O(n²) before the search starts. Generate the neighbours as you go.
Forgetting the other components :: Bipartite checks and component counts must start a search from every unvisited node.
Using plain Dijkstra when there's an extra limit :: With a stop or fuel limit, the cheapest way to a node isn't always the useful one. Add the limit to the state, or use Bellman-Ford.
Coding before naming the nodes and edges :: You end up searching over the wrong thing. Say the checklist aloud first.
#iq
How do you recognise that a problem is a graph problem? :: I look for things connected by relations or moves: cells next to each other, words one letter apart, tasks that depend on each other. Then I name the nodes and edges, decide whether the edges are directed or weighted, and work out whether it asks for a shortest path, connectivity, an order or a cycle.
How do you solve word ladder? :: Words are nodes, and words that differ in one letter are joined. Every step costs the same, so I use BFS from the start word. To find neighbours I change each position to each letter and look the result up in a set, deleting words as I visit them. That's O(n·L²·26) for n words of length L.
How do you clone a graph that has cycles? :: I keep a map from each original node to its copy and walk the graph with BFS or DFS. The first time I meet a node, I create its copy and queue the node. After that I reuse the copy from the map, which is also my visited set. It's O(V + E).
How do you check whether a graph is bipartite? :: I try to 2-colour it with BFS: the start node gets one colour and each neighbour the other. If an edge joins two nodes of the same colour, it isn't bipartite. I start from every uncoloured node to cover all components. It's O(V + E).
How do you solve keys and rooms? :: Each room is a node and each key is a directed edge to the room it opens. I run a DFS or BFS from room 0 and check whether the number of rooms visited equals the total. It's O(rooms + keys).
Why doesn't plain Dijkstra solve cheapest flights within k stops? :: Dijkstra keeps only the cheapest cost per city, but the cheapest way to a city may use too many stops, while a dearer way with fewer stops is the only one that can still reach the target. I'd use Bellman-Ford for k + 1 rounds in O(k·E), or Dijkstra over (city, stops) states.
#take
- Name the nodes, the edges, the weights and the question before coding.
- In implicit graphs, generate the neighbours on the fly.
- A map from old node to new clones a graph and doubles as visited.
- Two colours with no clash means bipartite.
#check
Word ladder asks for the fewest one-letter changes. Which algorithm? || DFS || *BFS || Dijkstra with weights || Topological sort :: Every change costs one step, so BFS finds the fewest.
A graph contains a cycle of length 3. Can it be bipartite? || Yes || *No || Only if it's connected || Only if it's directed :: An odd cycle can't be coloured with two colours.
#cards
First question for a disguised graph :: What are the nodes, and what are the edges?
Word ladder :: BFS over words, with neighbours found by changing one letter
Clone graph :: A map from original to copy, which is also the visited set
Bipartite :: 2-colour it with BFS; it has no odd cycle
Cheapest flights within k stops :: Bellman-Ford for k + 1 rounds
#play Is it bipartite?
function isBipartite(adj) {
  const color = new Array(adj.length).fill(-1);
  for (let s = 0; s < adj.length; s++) {
    if (color[s] !== -1) continue;
    color[s] = 0;
    const queue = [s];
    for (let h = 0; h < queue.length; h++) {
      const u = queue[h];
      for (const v of adj[u]) {
        if (color[v] === -1) { color[v] = 1 - color[u]; queue.push(v); }
        else if (color[v] === color[u]) { console.log(`clash on the edge ${u}-${v}`); return false; }
      }
    }
  }
  console.log('colours:', color.join(' '));
  return true;
}
console.log(isBipartite([[1, 3], [0, 2], [1, 3], [0, 2]]));   // a square: yes
console.log(isBipartite([[1, 2], [0, 2], [0, 1]]));           // a triangle: no
// Try: add a fifth node joined to nodes 0 and 1.
