// The examples of the online compiler: [name, code, input]. The first one is what a new visitor sees.
const IDE_EX={
js:[['Start here',`// Write any JavaScript and press Run (Ctrl+Enter).
const nums = [5, 3, 8, 1];
const sorted = [...nums].sort((a, b) => a - b);
console.log('sorted:', sorted);

// await works at the top level
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
await wait(200);
console.log('done after 200 ms');
`],['Event loop order',`// Guess the order before you press Run.
console.log('1: sync');

setTimeout(() => console.log('2: timer'), 0);

Promise.resolve()
  .then(() => console.log('3: promise'))
  .then(() => console.log('4: second then'));

queueMicrotask(() => console.log('5: microtask'));

console.log('6: sync again');
`],['Debounce',`function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

const search = debounce(text => console.log('search for', text), 200);

// Three quick key presses, one search
search('r');
search('re');
search('react');
`],['Group and count',`const orders = [
  { city: 'Pune', total: 250 },
  { city: 'Delhi', total: 400 },
  { city: 'Pune', total: 150 },
];

const byCity = orders.reduce((all, { city, total }) => {
  all[city] ??= { orders: 0, total: 0 };
  all[city].orders++;
  all[city].total += total;
  return all;
}, {});

console.table(byCity);
`],['Read input',`// prompt() reads the lines of the Input box below the code.
const name = prompt('Your name?');
const age = Number(prompt('Your age?'));

console.log(\`Hello \${name}, next year you will be \${age + 1}.\`);
`,'Asha\n30']],
ts:[['Start here',`// The TypeScript compiler checks your types, then the code runs.
interface User {
  name: string;
  age: number;
}

const users: User[] = [
  { name: 'Asha', age: 30 },
  { name: 'Ravi', age: 25 },
];

function oldest(list: User[]): User {
  return list.reduce((a, b) => (b.age > a.age ? b : a));
}

console.log(oldest(users).name);
`],['Generics',`function groupBy<T, K extends string>(list: T[], key: (item: T) => K) {
  const out = {} as Record<K, T[]>;
  for (const item of list) (out[key(item)] ??= []).push(item);
  return out;
}

const words = ['kiwi', 'fig', 'plum', 'date', 'pea'];
const groups = groupBy(words, w => (w.length > 3 ? 'long' : 'short'));

console.log(groups.long);
console.log(groups.short);
`],['Narrow a union',`type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'square'; side: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case 'circle': return Math.PI * shape.radius ** 2;
    case 'square': return shape.side ** 2;
    default: {
      // Add a new shape above, and this line becomes a type error.
      const never: never = shape;
      return never;
    }
  }
}

console.log(area({ kind: 'square', side: 4 }));
console.log(area({ kind: 'circle', radius: 1 }).toFixed(2));
`]],
py:[['Start here',`# Write any Python and press Run (Ctrl+Enter).
from collections import Counter

words = "the cat and the hat and the bat".split()
print(Counter(words).most_common(2))
`],['Read input',`# input() reads the lines of the Input box below the code.
name = input("Your name? ")
marks = [int(x) for x in input("Your marks? ").split()]

print(f"{name}: average {sum(marks) / len(marks):.1f}")
`,'Asha\n72 88 95'],['Decorator',`import functools
import time

def timed(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return func(*args, **kwargs)
        finally:
            print(f"{func.__name__}: {time.perf_counter() - start:.3f} s")
    return wrapper

@timed
def total(n):
    return sum(range(n))

print(total(1_000_000))
`],['Generator',`def batches(items, size):
    batch = []
    for item in items:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch

for group in batches(range(1, 8), 3):
    print(group)
`],['pandas',`# The first run downloads pandas, which takes a few seconds.
import pandas as pd

orders = pd.DataFrame({
    "city": ["Pune", "Delhi", "Pune", "Delhi"],
    "total": [250, 400, 150, 100],
})

print(orders.groupby("city")["total"].agg(["count", "sum", "mean"]))
`]],
java:[['Start here',`// A whole program: a class with a main method. Press Run (Ctrl+Enter).
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> nums = new ArrayList<>(List.of(5, 3, 8, 1));
        Collections.sort(nums);
        System.out.println("sorted: " + nums);

        Map<String, Integer> count = new TreeMap<>();
        for (String word : "the cat and the dog and the bird".split(" ")) {
            count.merge(word, 1, Integer::sum);
        }
        System.out.println(count);
    }
}
`],['Read input',`// Scanner reads the Input box below the code.
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        long sum = 0;
        for (int i = 0; i < n; i++) {
            sum += in.nextInt();
        }
        System.out.println("The sum of " + n + " numbers is " + sum);
    }
}
`,'4\n10 20 30 40'],['Records and streams',`import java.util.*;
import java.util.stream.*;

public class Main {
    record Employee(String name, String team, int salary) {}

    public static void main(String[] args) {
        List<Employee> staff = List.of(
            new Employee("Asha", "Web", 90),
            new Employee("Ravi", "Data", 80),
            new Employee("Meera", "Web", 120),
            new Employee("Kabir", "Data", 95));

        Map<String, List<String>> byTeam = staff.stream()
            .sorted(Comparator.comparingInt(Employee::salary).reversed())
            .collect(Collectors.groupingBy(Employee::team, TreeMap::new,
                Collectors.mapping(Employee::name, Collectors.toList())));
        System.out.println(byTeam);

        double average = staff.stream().mapToInt(Employee::salary).average().orElse(0);
        System.out.printf("Average: %.2f%n", average);
    }
}
`],['Sealed types',`public class Main {
    sealed interface Shape permits Circle, Box {}
    record Circle(double r) implements Shape {}
    record Box(double w, double h) implements Shape {}

    // No default is needed: the compiler knows every Shape.
    static double area(Shape s) {
        return switch (s) {
            case Circle(double r) -> Math.PI * r * r;
            case Box(double w, double h) -> w * h;
        };
    }

    public static void main(String[] args) {
        System.out.printf("%.1f%n", area(new Circle(2)));
        System.out.printf("%.1f%n", area(new Box(3, 4)));
    }
}
`],['Threads',`// Remove synchronized and the program may lose updates on a real computer.
public class Main {
    static int count = 0;

    static synchronized void add() { count++; }

    public static void main(String[] args) throws InterruptedException {
        Runnable work = () -> {
            for (int i = 0; i < 1000; i++) add();
        };
        Thread a = new Thread(work), b = new Thread(work);
        a.start();
        b.start();
        a.join();
        b.join();
        System.out.println(count);
    }
}
`]],
sql:[['Start here',`-- The sample database has departments, employees, customers,
-- products, orders and order_items. Click a table below to see it.
SELECT d.name AS department,
       COUNT(e.id) AS people,
       ROUND(AVG(e.salary)) AS avg_salary
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
GROUP BY d.id
ORDER BY people DESC;
`],['Highest paid per department',`-- A window function ranks people inside each department.
WITH ranked AS (
  SELECT d.name AS department, e.name, e.salary,
         DENSE_RANK() OVER (PARTITION BY d.id ORDER BY e.salary DESC) AS place
  FROM employees e
  JOIN departments d ON d.id = e.dept_id
)
SELECT department, name, salary
FROM ranked
WHERE place = 1;
`],['Your own table',`-- Every run starts from a fresh copy of the database.
CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, price INTEGER);

INSERT INTO books (title, price) VALUES
  ('Clean Code', 450),
  ('Refactoring', 700),
  ('The Pragmatic Programmer', 600);

SELECT title, price FROM books WHERE price > 500 ORDER BY price;
`]]};
