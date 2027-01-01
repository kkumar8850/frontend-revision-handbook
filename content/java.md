@@ jv-basics | Types, strings and equality
#why
Almost every Java interview starts here: `==` against `equals`, why strings can't change, and what happens when an `Integer` is null. The questions sound easy, and they quickly show who has only used Java and who understands it.
#model
A variable of a primitive type is a **box with the value inside**. A variable of any other type is a **piece of paper with an address**. `==` compares what's on the paper. `equals` walks to both addresses and compares what's there.
#body
Java has 8 primitive types: `byte`, `short`, `int`, `long`, `float`, `double`, `char` and `boolean`. Everything else is an object, and its variable holds a reference.

### == and equals

```java run
String a = "java";
String b = "java";
String c = new String("java");
System.out.println(a == b);
System.out.println(a == c);
System.out.println(a.equals(c));
```
```out
true
false
true
```

String literals live in the **string pool**, so `a` and `b` point to the same object. `new String` always makes another one. Use `equals` for content, and keep `==` for primitives, enums and null checks.

### Boxing, and the Integer cache

Java turns an `int` into an `Integer` by itself when it has to. That's **autoboxing**. The values from -128 to 127 come from a cache, which gives the best known trick question:

```java run
Integer a = 127, b = 127, c = 128, d = 128;
System.out.println(a == b);
System.out.println(c == d);
System.out.println(c.equals(d));
```
```out
true
false
true
```

Unboxing a null throws a `NullPointerException`: `int n = map.get("missing");` compiles and fails at run time.

### Strings never change

Every method of `String` returns a new one. That makes strings safe to share between threads and to use as map keys, and it lets the pool exist at all. The price is that `+=` in a loop copies the whole text each time, so use a `StringBuilder` there:

```java run
StringBuilder sb = new StringBuilder();
for (int i = 1; i <= 5; i++) sb.append(i).append(',');
sb.setLength(sb.length() - 1);
System.out.println(sb);
String text = """
    {"name": "Asha"}
    """;
System.out.print(text);
```
```out
1,2,3,4,5
{"name": "Asha"}
```

### Java always passes by value

A method gets a **copy** of each variable. For an object, that's a copy of the reference. So the method can change the object, but it can't make your variable point to another one.

```java run
class Demo {
  static void change(StringBuilder s) { s.append("!"); s = new StringBuilder("new"); }
}
StringBuilder s = new StringBuilder("hi");
Demo.change(s);
System.out.println(s);
```
```out
hi!
```

### Numbers that surprise

`1 / 2` is 0, because both are integers. An `int` overflows without a word: `Integer.MAX_VALUE + 1` is negative, and `Math.addExact` throws an exception instead. `0.1 + 0.2` isn't 0.3, so use `BigDecimal` for money, and create it from a string.
#pit
Comparing strings or Integers with == :: It works in a small test, because of the pool and the cache, and fails later with real data.
new BigDecimal(0.1) :: It takes over the error of the double. Use `new BigDecimal("0.1")`.
BigDecimal and equals :: `2.0` and `2.00` aren't equal, because the scale differs. Use `compareTo`.
var for everything :: `var` is fine when the right side shows the type. `var result = process();` tells the reader nothing.
#iq
What's the difference between == and equals? :: For primitives, == compares the values. For objects, it compares the references, so it asks whether both are the same object. equals compares the content, if the class overrides it. The version in Object is the same as ==.
Why are strings immutable in Java? :: So they can be shared safely. The string pool depends on it, a string can be read by many threads without locks, and its hash code can be stored once, which makes it a good map key. It also prevents someone from changing a file name or a user name after it was checked.
Is Java pass by value or pass by reference? :: Always pass by value. For objects, the value that's copied is the reference. So a method can change the object I pass in, but assigning a new object to the parameter doesn't affect my variable.
What is autoboxing, and what can go wrong? :: The compiler converts between primitives and their wrapper classes. Unboxing null throws a NullPointerException, comparing wrappers with == compares references, and boxing in a hot loop creates many small objects.
When do you use StringBuilder instead of plus? :: In a loop, because each plus makes a new string and copies everything so far. For a single expression, plus is fine, since the compiler turns it into something efficient.
Why shouldn't you use double for money? :: Doubles are binary fractions and can't store values like 0.1 exactly, so small errors add up. I use BigDecimal created from a string, or a long with the smallest unit, such as paise or cents.
#take
- equals for content, == for primitives, enums and null.
- Strings never change. Build long ones with StringBuilder.
- Everything is passed by value, references too.
- Unboxing null throws.
- Money: BigDecimal from a string, or a long.
#check
Integer a = 1000, b = 1000; What does a == b give? || true || *false || A compile error || An exception :: 1000 is outside the cache, so these are two objects. equals gives true.
A method does list = new ArrayList<>(); with its parameter. What does the caller see? || An empty list || *Its old list, unchanged || null || A copy :: The method only changed its own copy of the reference.
#cards
Integer cache range :: -128 to 127
Same content for two strings :: a.equals(b), or Objects.equals(a, b) if one can be null
Add two ints and notice an overflow :: Math.addExact(a, b)
Create 0.1 as a BigDecimal :: new BigDecimal("0.1")

@@ jv-oop | Classes, interfaces, abstract classes and records
#why
"Interface or abstract class?" has been asked for 25 years, but the good answer has changed: interfaces can have code now, and records replaced most small data classes. Interviewers also like to ask which method runs when a subclass and its parent have the same one.
#model
An interface is a **job description**: whoever signs it can do these things. An abstract class is a **half-built machine**: parts are mounted already, and each factory finishes it in its own way. You can sign many job descriptions, but you can only start from one machine.
#body
### Interface or abstract class

| | Interface | Abstract class |
|---|---|---|
| How many | A class can implement many | A class extends one |
| Fields | Only constants | Any fields, with state |
| Methods with code | `default`, `static`, `private` | Any |
| Constructor | No | Yes |
| Use it for | What something can do | Shared state and shared steps |

Start with an interface. Move to an abstract class when subclasses really share fields.

### Overriding and overloading

**Overriding** replaces a method of the parent, and the object decides at run time which one is called. **Overloading** means several methods with the same name and different parameters, and the compiler decides by the declared types:

```java run
class Animal { String sound() { return "..."; } }
class Dog extends Animal { @Override String sound() { return "Woof"; } }
class Printer {
  static String print(Animal a) { return "animal"; }
  static String print(Dog d) { return "dog"; }
}
Animal pet = new Dog();
System.out.println(pet.sound());
System.out.println(Printer.print(pet));
```
```out
Woof
animal
```

The object is a Dog, so `sound` is the Dog version. But `print` was chosen from the declared type `Animal`.

### Records

A record is a class for data that doesn't change. You get the constructor, the accessors, `equals`, `hashCode` and `toString` for free, and you can check the values in a compact constructor:

```java run
record Money(long paise, String currency) {
  Money {
    if (paise < 0) throw new IllegalArgumentException("negative amount");
  }
  Money plus(Money other) { return new Money(paise + other.paise, currency); }
}
var total = new Money(500, "INR").plus(new Money(250, "INR"));
System.out.println(total);
System.out.println(total.equals(new Money(750, "INR")));
```
```out
Money[paise=750, currency=INR]
true
```

A record is **shallowly** immutable. If a component is a list, someone can still change that list, so copy it in the constructor with `List.copyOf`.

### Prefer composition

Inheritance ties a class to the inner workings of its parent. Before you extend a class only to reuse its code, hold it in a field and call it. Say "is a" for inheritance and "has a" for composition, and remember that most things only "have".

### The words interviewers check

- `final` on a variable: assigned once. On a method: can't be overridden. On a class: can't be extended.
- `static`: belongs to the class, not to an object. Static methods can't be overridden, only hidden.
- `protected`: the same package, and subclasses. No modifier: the same package only.
#pit
Overriding without @Override :: A small difference in the parameters creates a new method, and nobody tells you. The annotation turns that into a compile error.
Calling an overridable method in a constructor :: The subclass version runs before the fields of the subclass are set, so it sees nulls.
Records as JPA entities :: They don't work. JPA needs a no-argument constructor and fields that can change. Use records for DTOs and projections.
Deep inheritance :: Four levels of classes are hard to follow and harder to change. Use interfaces and composition.
#iq
When do you choose an interface and when an abstract class? :: I start with an interface, because a class can implement several and it only describes behaviour. I use an abstract class when the subclasses share state or a fixed sequence of steps, with a few parts left open.
What's the difference between overloading and overriding? :: Overriding gives a subclass its own version of an inherited method, and the actual object decides at run time. Overloading is several methods with the same name and different parameters, and the compiler decides based on the declared types.
What is a record, and when can't you use one? :: It's a short form for a class that carries unchangeable data, with the constructor, accessors, equals, hashCode and toString included. It can't extend another class, and it doesn't work as a JPA entity. I use it for DTOs, map keys and small results.
How do you write an immutable class by hand? :: The class is final, all fields are private and final, and there are no setters. Lists and other changeable objects are copied when they come in and when they go out. Every change returns a new object.
Why is composition often better than inheritance? :: Inheritance exposes the parent's whole interface and breaks when the parent changes inside. With composition I keep the other object in a field, show only the methods I want, and can replace it in tests.
What does final mean for a class, a method and a variable? :: A final class can't be extended, a final method can't be overridden, and a final variable can't be assigned again. A final reference can still point to an object that changes.
#take
- Interface first, abstract class for shared state.
- Overriding: the object decides. Overloading: the declared type decides.
- Records for data, with checks in the compact constructor.
- Composition before inheritance.
- Always write @Override.
#check
Animal pet = new Dog(); Two overloads exist: f(Animal) and f(Dog). Which one does f(pet) call? || *f(Animal) || f(Dog) || Neither, it's an error || Both :: Overloads are chosen by the compiler, and the declared type is Animal.
Which one can a record do? || Extend a class || *Implement an interface || Have a setter for a component || Be a JPA entity :: Records can implement interfaces and have extra methods, but they can't extend a class.
#cards
Method with code in an interface :: default, static or private method
Check values in a record :: Compact constructor: Money { if (...) throw ... }
Who decides which overload runs? :: The compiler, from the declared types
Access without a modifier :: The same package only

@@ jv-generics | Generics, wildcards and type erasure
#why
Everyone can write `List<String>`. The interview question is why a `List<Integer>` isn't a `List<Number>`, and what `? extends` is for. It's also the reason some code that looks fine doesn't compile.
#model
A `List<Integer>` is a **box labelled "only integers"**. If you could hand it to someone as a "numbers" box, they could put a 3.14 in it, and the label would be a lie. So Java doesn't allow it. A wildcard is a label with a rule: "you may take numbers out, but don't put anything in".
#body
Generics let the compiler check types that used to need casts. The check happens at compile time only.

### A generic method with a bound

```java run
class Util {
  static <T extends Comparable<T>> T max(List<T> items) {
    T best = items.get(0);
    for (T x : items) if (x.compareTo(best) > 0) best = x;
    return best;
  }
}
System.out.println(Util.max(List.of(3, 9, 4)));
System.out.println(Util.max(List.of("pear", "apple")));
```
```out
9
pear
```

`<T extends Comparable<T>>` says: any type, as long as it can be compared with itself.

### Why List<Integer> isn't a List<Number>

```java fail
List<Integer> ints = new ArrayList<>();
List<Number> nums = ints;      // doesn't compile
nums.add(3.14);                // this would break ints
```

Generics are **invariant**. Arrays aren't: `Number[] n = new Integer[1]` compiles, and `n[0] = 3.14` throws an `ArrayStoreException` when it runs.

### Wildcards: PECS

**P**roducer **e**xtends, **c**onsumer **s**uper.

```java run
class Util {
  static double sum(List<? extends Number> in) {      // reads from it
    double s = 0;
    for (Number n : in) s += n.doubleValue();
    return s;
  }
  static void fill(List<? super Integer> out) {        // writes to it
    for (int i = 1; i <= 3; i++) out.add(i);
  }
}
List<Number> nums = new ArrayList<>();
Util.fill(nums);
System.out.println(nums + " " + Util.sum(nums) + " " + Util.sum(List.of(1.5, 2.5)));
```
```out
[1, 2, 3] 6.0 4.0
```

If you read **and** write, use a normal type parameter and no wildcard.

### Type erasure

After compiling, `List<String>` and `List<Integer>` are both just `List`. The compiler checks, inserts casts and then forgets the type. That's why these don't work:

- `new T()` and `new T[10]`
- `x instanceof List<String>`, when x is an Object
- Two overloads `f(List<String>)` and `f(List<Integer>)`

When you need the type at run time, pass it in: `Class<T> type`. JSON libraries use a small trick, an anonymous subclass such as `new TypeReference<List<User>>() {}`, because a class does remember the type arguments of its parent.
#pit
Raw types :: `List list` switches the checks off, and the exception appears far away from the mistake. Write `List<?>` if you don't know the type.
Returning a wildcard type :: `List<? extends Animal> find()` forces every caller to deal with the wildcard. Return `List<Animal>`.
Generic arrays :: `new List<String>[10]` isn't allowed. Use a list of lists.
Ignoring "unchecked" warnings :: Each one means the compiler couldn't check something. Suppress it only on the smallest scope and say why.
#iq
Why can't you assign a List of Integer to a List of Number? :: Because then someone could add a Double through the second variable, and the first list would contain something that isn't an Integer. Generics are invariant to prevent that. If I only read, I use a wildcard with extends Number.
What does PECS mean? :: Producer extends, consumer super. If a parameter gives me values, I declare it with extends, and I can only read. If it takes values from me, I declare it with super, and I can add to it. If I do both, I use no wildcard.
What is type erasure? :: The compiler uses the type arguments for its checks and then removes them, so at run time a List of String is just a List. It kept old code working when generics were added. It's the reason you can't write new T or check instanceof List of String.
How do you get the type of T at run time? :: I pass a Class of T to the method or the constructor. For nested types like a list of users, libraries such as Jackson use a type reference, which is an anonymous subclass that keeps the full type.
What's the difference between List of Object, List of wildcard, and a raw List? :: A List of Object accepts anything, but a List of String can't be passed as one. A List of wildcard means some type I don't know, so I can read objects but add nothing. A raw List turns all checks off and exists only for old code.
What is a bounded type parameter? :: A type parameter with a condition, such as T extends Comparable of T. It lets me call the methods of the bound on T, and the compiler rejects types that don't meet it.
#take
- Generics are checked by the compiler and erased afterwards.
- List<Integer> is not a List<Number>.
- Producer extends, consumer super.
- Never use raw types.
- Need the type at run time? Pass a Class<T>.
#check
What may you add to a List<? extends Number>? || Any Number || Integers only || *Nothing except null || Doubles only :: The compiler only knows that it's a list of some kind of Number, not which.
Which one is allowed? || new T() || new List<String>[5] || *new ArrayList<T>() || x instanceof List<String> for an Object x :: After erasure this is an ordinary ArrayList. The others need the type at run time.
#cards
PECS :: Producer extends, consumer super
T with a bound :: <T extends Comparable<T>>
Types at run time after erasure :: List<String> becomes List
List of an unknown type :: List<?>

@@ jv-collections | Collections: lists, sets, maps and queues
#why
"ArrayList or LinkedList?" is a warm-up. Then come the order of a `HashMap`, sorting with a comparator, and the exception you get when you change a list while looping over it. Choosing the right collection is also what your coding round is judged on.
#model
The collections are a **set of kitchen containers**. A list keeps things in a row, a set refuses doubles, a map has labels, and a queue has an in and an out. Within each kind you choose by one question: does the order matter?
#body
### Which one

| You need | Use | Cost |
|---|---|---|
| A list, read by index | `ArrayList` | get O(1), add at the end O(1) on average |
| Unique values | `HashSet` | O(1) on average |
| Key to value | `HashMap` | O(1) on average |
| A map that keeps the insertion order | `LinkedHashMap` | O(1) |
| Sorted keys, "the next larger key" | `TreeMap` | O(log n) |
| A stack or a queue | `ArrayDeque` | O(1) at both ends |
| Always the smallest item | `PriorityQueue` | add and poll O(log n) |
| Keys from an enum | `EnumMap` | Very fast and small |

`LinkedList` is rarely right. Every node is its own object somewhere in memory, and reaching the middle takes O(n), so an `ArrayList` is usually faster even for inserting in the middle.

### Counting and grouping with a map

```java run
Map<String, Integer> count = new TreeMap<>();
for (String w : "to be or not to be".split(" ")) count.merge(w, 1, Integer::sum);
System.out.println(count);

Map<Integer, List<String>> byLength = new TreeMap<>();
for (String w : List.of("go", "java", "rust", "c")) {
  byLength.computeIfAbsent(w.length(), k -> new ArrayList<>()).add(w);
}
System.out.println(byLength);
```
```out
{be=2, not=1, or=1, to=2}
{1=[c], 2=[go], 4=[java, rust]}
```

`merge` and `computeIfAbsent` replace the three lines with `containsKey`, and interviewers notice.

### Sorting

```java run
record User(String name, int age) {}
var users = new ArrayList<>(List.of(new User("Ravi", 30), new User("Asha", 25), new User("Zoya", 30)));
users.sort(Comparator.comparingInt(User::age).reversed().thenComparing(User::name));
for (User u : users) System.out.println(u.name() + " " + u.age());
```
```out
Ravi 30
Zoya 30
Asha 25
```

`Comparable` is the natural order, inside the class. A `Comparator` is any other order, from outside. Don't write `(a, b) -> a - b`, because it overflows for large numbers. Use `Integer.compare`.

### Changing a list while you loop

```java throws ConcurrentModificationException
List<Integer> list = new ArrayList<>(List.of(1, 2, 3, 4));
for (Integer x : list) if (x % 2 == 0) list.remove(x);
```

The for-each loop uses an iterator, and the iterator notices that the list changed. Write `list.removeIf(x -> x % 2 == 0)`.

### Lists you can't change

`List.of(...)` and `List.copyOf(list)` can't be changed and don't allow null. `Collections.unmodifiableList(list)` is only a **view**: when the original changes, so does the view. `Arrays.asList` has a fixed size, but `set` works and writes to the array.
#pit
list.remove(1) on a List<Integer> :: That removes index 1, not the value 1. Use `list.remove(Integer.valueOf(1))`.
Expecting an order from HashMap :: It may look sorted with small numbers. Use LinkedHashMap or TreeMap.
Stack and Vector :: Old classes that lock on every call. Use ArrayDeque.
A PriorityQueue printed or looped over :: Only the first item is guaranteed to be the smallest. Poll to get them in order.
#iq
When do you use an ArrayList and when a LinkedList? :: ArrayList in nearly every case. It reads by index in constant time and keeps its references together in memory. LinkedList only wins when I insert at a position I already hold with an iterator, and for a queue, ArrayDeque is better.
What's the difference between HashMap, LinkedHashMap and TreeMap? :: HashMap has no order and constant-time access on average. LinkedHashMap also remembers the insertion order, or the access order, which makes a simple LRU cache. TreeMap keeps the keys sorted, costs O of log n, and can find the next larger or smaller key.
What's the difference between Comparable and Comparator? :: Comparable is implemented by the class and defines its natural order. A Comparator is a separate object for any other order, and I can combine several with thenComparing. I use a Comparator when I can't change the class or need more than one order.
What causes a ConcurrentModificationException? :: Changing a collection while an iterator goes over it, often in one single thread. The iterator notices that the modification count changed. I use removeIf, the iterator's own remove, or collect the changes first.
How would you build an LRU cache with the standard library? :: With a LinkedHashMap in access order, created with the third constructor argument set to true, and removeEldestEntry overridden to return true when the size is above the limit. For production I'd use a library such as Caffeine, because it's safe for threads and has expiry.
What's the difference between List.of and Collections.unmodifiableList? :: List.of creates a list that can never change and doesn't allow null. unmodifiableList wraps an existing list, so I can't change it through the wrapper, but changes to the original still show.
#take
- ArrayList, HashMap, HashSet and ArrayDeque cover most code.
- merge to count, computeIfAbsent to group.
- removeIf instead of removing in a loop.
- Comparator.comparing(...).thenComparing(...), never a - b.
- No order in a HashMap.
#check
You need the smallest key greater than 100. Which map? || HashMap || LinkedHashMap || *TreeMap || EnumMap :: TreeMap keeps its keys sorted and has higherKey(100).
A List<Integer> holds 5, 7, 1. What is left after list.remove(1)? || 5, 7 || *5, 1 || 7, 1 || It throws an exception :: remove(int) removes by index, and index 1 holds the 7. To remove the value, write list.remove(Integer.valueOf(1)).
#cards
Count with a map :: map.merge(key, 1, Integer::sum)
Group with a map :: map.computeIfAbsent(key, k -> new ArrayList<>()).add(value)
Stack in modern Java :: ArrayDeque with push and pop
Remove while looping :: list.removeIf(condition)

@@ jv-hashmap | How HashMap works, equals and hashCode | viz=jvhash
#why
"What happens inside `map.put(key, value)`?" may be the single most asked Java question. It tests hashing, collisions and the contract between `equals` and `hashCode`, and a wrong answer there is a real bug in production.
#model
A HashMap is a **wall of post boxes**. The hash code of the key says which box. If two keys end up in the same box, you look through the letters inside and compare the names with `equals`. When the boxes get too full, you build a wall twice as large and sort everything again.
#body
### What put does

1. Take `key.hashCode()` and mix the upper bits into the lower ones.
2. Keep the lowest bits as the index: `(table.length - 1) & hash`. That's why the table size is always a power of two.
3. Is the bucket empty? Store the entry there.
4. Otherwise go through the entries of the bucket. Same hash and `equals` is true: replace the value. No match: add a new entry.
5. More entries than capacity × 0.75? Double the table and spread the entries again.

`get` takes the same way: hash, index, then `equals` within the bucket.

### When a bucket gets long

A bucket starts as a linked list. At **8 entries**, and if the table has at least 64 buckets, it turns into a balanced tree. So the worst case is O(log n) and not O(n). Before that, a table that is too small is enlarged instead.

### The contract

- Equal objects must have equal hash codes.
- Equal hash codes don't mean that the objects are equal.
- Don't change a field that is part of the hash while the object is a key.

```java run
class Point {
  final int x, y;
  Point(int x, int y) { this.x = x; this.y = y; }
  @Override public boolean equals(Object o) { return o instanceof Point p && p.x == x && p.y == y; }
  // hashCode is missing
}
Set<Point> set = new HashSet<>();
set.add(new Point(1, 2));
System.out.println(new Point(1, 2).equals(new Point(1, 2)));
System.out.println(set.contains(new Point(1, 2)));
```
```out
true
false
```

The two points are equal, but they get different hash codes, so the set looks in the wrong bucket. A `record` gives you both methods, done correctly.

### A key that changes gets lost

```java run
List<Integer> key = new ArrayList<>(List.of(1));
Map<List<Integer>, String> map = new HashMap<>();
map.put(key, "found");
key.add(2);
System.out.println(map.get(key));
System.out.println(map.size());
```
```out
null
1
```

The entry is still in the bucket of its old hash. You can't find it, and you can't remove it by key.

### Sizes

`new HashMap<>(1000)` has room for 750 entries before it grows. Since Java 19, `HashMap.newHashMap(1000)` makes one that really holds 1,000.
#pit
Overriding equals without hashCode :: The object disappears in a HashSet or HashMap. Always write both, or use a record.
Saying "one entry per bucket" :: Collisions are normal. The bucket holds a list or a tree.
HashMap with several threads :: Entries get lost, and the size can be wrong. Use ConcurrentHashMap.
A constant hashCode :: `return 1` follows the contract, and every key lands in the same bucket.
#iq
What happens when you call put on a HashMap? :: It computes the key's hash code, mixes the bits and takes the lowest ones as the bucket index. If the bucket is empty, the entry goes in. If not, it compares hash and equals with each entry: a match replaces the value, otherwise the entry is added. When it's more than 75 percent full, the table doubles.
What is the contract between equals and hashCode? :: Two equal objects must return the same hash code. The other direction isn't required, because different objects may share one. If I override equals and forget hashCode, hash collections look in the wrong bucket and don't find my object.
How does HashMap deal with collisions? :: Entries with the same index share a bucket. It's a linked list at first, and from eight entries on, if the table is large enough, it becomes a balanced tree. So the worst case is logarithmic.
Why is the capacity of a HashMap a power of two? :: Because the index can then be computed with a bitwise AND, which is faster than a remainder. When the table doubles, each entry either stays at its index or moves by exactly the old capacity, so no hash has to be computed again.
What happens if you change an object that is used as a key? :: If the change affects its hash code, the map looks in a different bucket and can't find the entry, although it's still there and uses memory. That's why keys should be immutable, such as strings, integers or records.
Can a HashMap have null keys? What about ConcurrentHashMap? :: HashMap allows one null key, in bucket 0, and any number of null values. ConcurrentHashMap allows neither, because with several threads you couldn't tell a missing key from a null value.
#take
- hashCode picks the bucket, equals finds the key in it.
- Override both, or use a record.
- Load factor 0.75, then the table doubles.
- From 8 entries a bucket becomes a tree.
- Keys must not change.
#check
equals is overridden and hashCode isn't. What's the typical symptom? || A compile error || *contains returns false for an equal object || A NullPointerException || Slower inserts :: The equal object has another hash code, so the set looks in another bucket.
A HashMap has 16 buckets and the default load factor. When does it double? || At the 17th entry || *When the 13th entry is added || At the first collision || At the 8th entry :: 16 × 0.75 is 12, and the next one makes it grow.
#cards
Default capacity and load factor :: 16 and 0.75
Bucket index :: (n - 1) & hash
A list in a bucket becomes a tree :: At 8 entries, with a table of at least 64
Null keys :: HashMap: one. ConcurrentHashMap: none

@@ jv-exceptions | Exceptions and try-with-resources
#why
Checked or unchecked is a classic question, and the answer shows how you think about errors. The details, such as what `finally` can do to a return value, appear in "what does this print" rounds.
#model
An exception is an **alarm that travels up the stairs**. On each floor someone may deal with it. If nobody does, it reaches the roof and the thread ends. A checked exception is an alarm you have to announce in the contract of the building.
#body
### The family

- `Error`: the JVM is in trouble, for example `OutOfMemoryError`. Don't catch it.
- `Exception`: **checked**. The compiler makes you catch it or declare it with `throws`. Example: `IOException`.
- `RuntimeException`: **unchecked**. Usually a bug or wrong input. Examples: `NullPointerException`, `IllegalArgumentException`.

Most modern code, Spring included, uses unchecked exceptions, because few callers can do anything useful with a checked one, and lambdas can't throw them.

### try-with-resources

```java run
class Res implements AutoCloseable {
  final String name;
  Res(String name) { this.name = name; System.out.println("open " + name); }
  public void close() { System.out.println("close " + name); }
}
try (Res a = new Res("db"); Res b = new Res("file")) {
  System.out.println("work");
  throw new IllegalStateException("boom");
} catch (IllegalStateException e) {
  System.out.println("caught " + e.getMessage());
}
```
```out
open db
open file
work
close file
close db
caught boom
```

Resources are closed in reverse order, and **before** the catch block runs. If `close` throws as well, that exception is attached to the first one as a *suppressed* exception, so the real cause isn't lost.

### finally

```java run
class T {
  @SuppressWarnings("finally")
  static int f() { try { return 1; } finally { return 2; } }
  static int g() { int x = 1; try { return x; } finally { x = 5; } }
}
System.out.println(T.f() + " " + T.g());
```
```out
2 1
```

A `return` in `finally` wins and even swallows an exception, so never write one. In `g` the value 1 was already fixed when `finally` changed the variable.

### Good habits

- Throw early, and say what was wrong: `throw new IllegalArgumentException("age must be positive, was " + age)`.
- Catch where you can do something useful. Everywhere else, let it pass.
- Keep the cause when you wrap: `throw new OrderException("order " + id, e)`.
- Log it **or** throw it, not both. Otherwise one error appears five times in the log.
#pit
An empty catch block :: The program goes on with wrong data and nobody knows. At least log it, with the exception as the last argument.
catch (Exception e) around everything :: It also hides the NullPointerException you would like to see.
Losing the cause :: `new RuntimeException(e.getMessage())` throws the stack trace away. Pass `e` itself.
Swallowing InterruptedException :: Call `Thread.currentThread().interrupt()` or pass it on. Otherwise the thread can't be stopped.
#iq
What's the difference between checked and unchecked exceptions? :: Checked exceptions extend Exception, and the compiler makes me catch or declare them. Unchecked ones extend RuntimeException. I use unchecked ones for bugs and broken rules, and a checked one only when the caller can really recover.
How does try-with-resources work? :: Everything declared in the brackets must be AutoCloseable. Java closes it at the end of the block, in reverse order, also when an exception is thrown. If closing fails too, that exception is added as suppressed, and the original one stays visible.
What happens if finally contains a return? :: It replaces the value from try, and if try threw an exception, that exception is lost. The compiler warns about it. finally is for cleaning up, not for results.
What's the difference between throw and throws? :: throw is a statement that throws an exception object. throws is part of the method signature and announces which checked exceptions may come out of it.
Where do you handle exceptions in a web application? :: In one central place, such as a class with ControllerAdvice in Spring, which maps exceptions to status codes and a common error format. Inside the services I throw specific exceptions, and catch only where I can recover or add information.
Why should you never catch and ignore an InterruptedException? :: It's the signal that someone wants the thread to stop. Catching it clears the flag, so the thread would run on. I either let it pass or set the flag again with interrupt.
#take
- Unchecked for bugs and rules, checked only if the caller can recover.
- try-with-resources for everything that has to be closed.
- No return in finally.
- Keep the cause when you wrap.
- Log or throw, not both.
#check
In try-with-resources, when is the resource closed? || After the catch block || *Before the catch block || Only without an exception || When the garbage collector runs :: The resource belongs to the try block and is closed as soon as that block ends.
Which one must be declared or caught? || IllegalArgumentException || NullPointerException || *IOException || ArithmeticException :: It extends Exception and not RuntimeException, so it's checked.
#cards
Parent of unchecked exceptions :: RuntimeException
Interface for try-with-resources :: AutoCloseable
Wrap without losing the cause :: new OrderException("text", e)
Order of closing :: Reverse order of opening

@@ jv-streams | Lambdas, streams and Optional | viz=jvstream
#why
Streams are in nearly every Java coding task since Java 8: "group these employees by department", "find the second highest salary". You should be able to write `groupingBy` without looking it up, and say when a loop is better.
#model
A stream is an **assembly line**. Items come in at one end, each station does one thing, and someone at the end packs the result. Nothing moves until that last person is there. That's what "lazy" means.
#body
### The typical task

```java run
record Emp(String name, String dept, int salary) {}
var emps = List.of(new Emp("Asha", "IT", 90), new Emp("Ravi", "HR", 50),
                   new Emp("Zoya", "IT", 70), new Emp("Omar", "HR", 65));

Map<String, List<String>> names = emps.stream()
    .collect(Collectors.groupingBy(Emp::dept, TreeMap::new, Collectors.mapping(Emp::name, Collectors.toList())));
System.out.println(names);

Map<String, Double> average = emps.stream()
    .collect(Collectors.groupingBy(Emp::dept, TreeMap::new, Collectors.averagingInt(Emp::salary)));
System.out.println(average);

int second = emps.stream().map(Emp::salary).distinct()
    .sorted(Comparator.reverseOrder()).skip(1).findFirst().orElseThrow();
System.out.println(second);
```
```out
{HR=[Ravi, Omar], IT=[Asha, Zoya]}
{HR=57.5, IT=80.0}
70
```

### Lazy, one item at a time

Steps like `filter` and `map` only describe the work. A **terminal** operation (`toList`, `collect`, `forEach`, `findFirst`, `count`) starts it, and each item goes through the whole line before the next one:

```java run
var first = Stream.of(5, 12, 20)
    .filter(x -> { System.out.println("filter " + x); return x > 10; })
    .map(x -> { System.out.println("map " + x); return x * 2; })
    .findFirst();
System.out.println(first.get());
```
```out
filter 5
filter 12
map 12
24
```

20 is never looked at. A stream can be used only once. A second terminal operation throws an `IllegalStateException`.

### map and flatMap

`map` turns one item into one other. `flatMap` turns one item into many and joins them: `orders.stream().flatMap(o -> o.items().stream())` gives all items of all orders.

### Lambdas

A lambda is an instance of a **functional interface**, one with a single abstract method: `Function<T,R>`, `Predicate<T>`, `Supplier<T>`, `Consumer<T>`. It may only use local variables that never change, called *effectively final*.

### Optional

Optional is a return type that says "there may be nothing". Use it at the end of a search, not for fields or parameters:

```java run
Optional<String> name = Stream.of("Asha", "Ravi").filter(n -> n.startsWith("R")).findFirst();
System.out.println(name.map(String::toUpperCase).orElse("nobody"));
```
```out
RAVI
```

`orElse(load())` calls `load()` every time, even if there is a value. `orElseGet(() -> load())` calls it only when it's needed.

### When a loop is better

When you need an index, a `break`, two results at once, or a checked exception. A stream that needs a comment to be understood should be a loop.
#pit
Parallel streams to make it faster :: They share one pool for the whole application, and for small lists or I/O they're slower. Measure first.
toMap with duplicate keys :: It throws an IllegalStateException. Give it a merge function as the third argument.
Changing a list inside forEach :: Side effects break with parallel streams and are hard to read. Collect a new list.
optional.get() without a check :: It throws like a null would. Use orElse, orElseThrow or map.
#iq
What's the difference between intermediate and terminal operations? :: Intermediate ones, such as filter and map, return a stream and are lazy, so they only describe the work. A terminal one, such as collect or count, starts it and produces a result. After that, the stream is used up.
What's the difference between map and flatMap? :: map produces exactly one output for each input. flatMap produces a stream for each input and joins them into one. I use it for nested lists, such as all items of all orders.
How do you group employees by department with the average salary? :: With collect and groupingBy. The first argument is the department, and the second is a downstream collector, averagingInt of the salary. The result is a map from department to average.
When would you use a parallel stream? :: Rarely. Only for heavy calculations on large data that splits well, such as an array, without shared state. They use the common pool, so a slow task there affects the whole application. I'd measure before and after.
What is a functional interface? :: An interface with exactly one abstract method, so a lambda can implement it. Examples are Function, Predicate, Supplier and Comparator. Default methods don't count.
How should Optional be used? :: As a return type for a result that may be missing. I chain map, filter and orElse, and avoid get. I don't use it for fields, parameters or collections. An empty list already says that there is nothing.
#take
- Nothing runs until the terminal operation.
- groupingBy with a downstream collector.
- flatMap for lists in lists.
- Optional is for return values.
- Loops for index, break and checked exceptions.
#check
list.stream().filter(x -> x > 3); stands alone in a line. What happens? || The list is filtered || *Nothing || An exception || A new list is created and lost :: There's no terminal operation, so the filter never runs.
orElse(createUser()) on an Optional that has a value. Is createUser called? || *Yes || No || Only the first time || It doesn't compile :: The argument is evaluated before the call. orElseGet avoids that.
#cards
Group and count :: groupingBy(Emp::dept, counting())
Join strings :: collect(Collectors.joining(", "))
Stream to an unchangeable list :: stream.toList()
Only compute the default if needed :: orElseGet(() -> ...)

@@ jv-modern | Modern Java: sealed types, pattern matching and the versions
#why
Many teams moved from Java 8 to 17, 21 or 25 in the last years, and interviewers want to know whether you moved too. "What's new since Java 8?" is an easy question to win or to lose.
#model
Old Java code is a **form with every box filled in by hand**. The new features are the same form with most boxes already printed. A record prints the data class, a switch expression prints the breaks, and a sealed type prints the list of allowed answers.
#body
### The versions worth knowing

A new version comes every March and September. Every two years one is an **LTS** release, with support for many years: 8, 11, 17, 21 and **25** (September 2025). The latest is Java 27 (September 2026).

| Version | What it brought |
|---|---|
| 8 | Lambdas, streams, Optional, java.time |
| 9 to 11 | Modules, `List.of`, `var`, a new HTTP client |
| 14 to 17 | Switch expressions, text blocks, records, sealed types |
| 21 | Virtual threads, pattern matching for switch, sequenced collections |
| 22 to 25 | Unnamed variables `_`, stream gatherers, scoped values, `main` without a class |

### Sealed types and switch

A **sealed** interface lists its subtypes. Together with records and a switch, that replaces long chains of `instanceof`:

```java run
sealed interface Shape permits Circle, Rect {}
record Circle(double r) implements Shape {}
record Rect(double w, double h) implements Shape {}

static String describe(Shape s) {
  return switch (s) {
    case Circle c when c.r() > 100 -> "huge circle";
    case Circle(double r) -> "circle " + r;
    case Rect(double w, double h) -> "area " + w * h;
  };
}

public static void main(String[] args) {
  System.out.println(describe(new Circle(200)));
  System.out.println(describe(new Rect(2, 3)));
}
```
```out
huge circle
area 6.0
```

There's no `default`. The compiler knows all shapes, and when someone adds a triangle, this switch **stops compiling** until it's handled. That's the real advantage, so say it.

### instanceof with a variable

```java run
Object o = "hello";
if (o instanceof String s && s.length() > 3) System.out.println(s.toUpperCase());
```
```out
HELLO
```

### Switch as an expression

It returns a value, has no fall-through with `->`, and must cover every case. Use `yield` to return a value from a block.

### Sequenced collections

Since Java 21, every ordered collection has `getFirst()`, `getLast()` and `reversed()`. `list.get(list.size() - 1)` is history.

### How to answer "why upgrade?"

Newer versions run the same code faster and with less memory, mostly through better garbage collectors. They get security fixes, and frameworks demand them: Spring Boot 3 and 4 need at least Java 17. The hard parts of leaving Java 8 are removed modules such as JAXB, the `javax` to `jakarta` rename, and libraries that used internal classes.
#pit
Adding default to a switch over a sealed type :: It hides the compile error you want to get when a new subtype appears.
Calling var dynamic typing :: The type is fixed at compile time. You just don't have to write it.
Listing preview features as finished :: String templates were previewed in 21 and then removed. Say which features are final.
Upgrading everything in one step :: Go 8, 11, 17, then 21 or 25, and update the libraries first.
#iq
Which Java versions are LTS, and which do you use? :: The LTS versions are 8, 11, 17, 21 and 25, and a new one comes every two years. For production I'd choose 21 or 25. The versions in between get updates for only six months.
What are sealed classes good for? :: They limit which classes may extend a type. The compiler then knows all the cases, so a switch over them needs no default, and it stops compiling when someone adds a new case. That fits results, events and states very well.
Which Java features since version 8 do you use most? :: Records for DTOs, switch expressions with pattern matching, text blocks for SQL and JSON, var where the type is obvious, and virtual threads since Java 21. I'd give one example from my own project for each.
How does pattern matching improve instanceof? :: It tests and declares a variable in one step, so there's no cast. With records I can also take the object apart in the same line and use its components directly.
What are typical problems when moving from Java 8 to a newer version? :: Removed modules such as JAXB need to be added as dependencies, the strong encapsulation blocks reflection into JDK classes, and older versions of libraries like Lombok or Mockito fail. With Spring Boot 3, the packages also change from javax to jakarta.
Is var dynamic typing? :: No. The compiler takes the type from the right side and fixes it. It only works for local variables with an initial value, not for fields or parameters. I use it when the type is visible in the same line.
#take
- LTS: 8, 11, 17, 21, 25.
- Records, sealed types and switch work together.
- No default on a sealed switch.
- var is still static typing.
- Spring Boot 3 and 4 need Java 17 or later.
#check
You add a new record to a sealed interface. What happens to a switch over it that has no default? || It returns null || It throws at run time || *It no longer compiles || Nothing :: The switch must cover all permitted types, so the compiler points to every place to update.
Which feature came with Java 21 as final? || Records || *Virtual threads || Lambdas || Text blocks :: Records came in 16, text blocks in 15, lambdas in 8.
#cards
Latest LTS version :: Java 25, September 2025
Condition on a switch case :: case Circle c when c.r() > 100 ->
Last item of a list since Java 21 :: list.getLast()
Value from a block in a switch expression :: yield

@@ jv-memory | The JVM: memory, garbage collection and class loading | viz=jvgc
#why
For a few years of experience, interviewers expect you to explain the heap, the stack and garbage collection, and above all what you do when a service throws an `OutOfMemoryError` at night.
#model
The heap is a **restaurant**. Most guests stay for a coffee and leave, a few stay all evening. So you clear the small tables near the door often and quickly, and the large hall rarely. A guest who stays although nobody knows them any more would be a memory leak.
#body
### Where things live

- **Stack:** one for each thread. Local variables and references, one frame for each call. Too many nested calls give a `StackOverflowError`.
- **Heap:** shared by all threads. Every object and array.
- **Metaspace:** the classes themselves, outside the heap.

### From source to machine code

`javac` turns source into **bytecode**. The JVM starts by interpreting it, counts how often each method runs, and compiles the hot ones to machine code with the **JIT** compiler. That's why a Java service gets faster during its first minutes, and why a simple timing loop measures nonsense. Use JMH for benchmarks.

### Garbage collection

An object can be removed when nothing reaches it from a **GC root**: a running thread's variables, a static field and a few others. Reference counting isn't used, so two objects that only point at each other are collected.

Most objects die young. So the heap has a **young generation**, which is cleaned often and quickly, and an **old generation** for objects that survived several rounds.

| Collector | Good for | Flag |
|---|---|---|
| G1 (default) | Most services | `-XX:+UseG1GC` |
| ZGC | Pauses below a millisecond, also with huge heaps | `-XX:+UseZGC` |
| Parallel | Batch jobs, where only the total time counts | `-XX:+UseParallelGC` |
| Serial | Very small containers | `-XX:+UseSerialGC` |

### How Java leaks memory

The collector can't remove what you still reference. The usual suspects:

- A static `Map` used as a cache that never forgets.
- Listeners that are registered and never removed.
- `ThreadLocal` values in a thread pool, since the threads never end.
- A session or a list that grows with each request.

### OutOfMemoryError: what to do

1. Have `-XX:+HeapDumpOnOutOfMemoryError` switched on **before** it happens.
2. Open the heap dump in Eclipse MAT and look at the largest *retained size*.
3. Follow the path to the GC root. It names the field that holds everything.
4. Then decide: fix the leak, or the heap really is too small.

In a container, give the heap a share of the limit: `-XX:MaxRAMPercentage=75`. The rest is needed for threads, metaspace and buffers. If the container is killed with code 137 and there's no Java error, the process used more than the container limit.
#pit
System.gc() :: It's only a request, and it can trigger a long full collection. Don't call it.
A heap as large as the container :: The JVM also needs memory outside the heap, so the container gets killed.
"Java can't leak memory" :: It can. Anything reachable stays, even if you never use it again.
finalize() :: It's deprecated and unreliable. Use try-with-resources, or a Cleaner in rare cases.
#iq
What's the difference between the stack and the heap? :: Each thread has its own stack with a frame for each method call, holding local variables and references. The heap is shared and holds all objects. The stack cleans itself when a method returns, the heap needs the garbage collector.
How does garbage collection decide what to remove? :: It starts from the GC roots, such as local variables of running threads and static fields, and marks everything it can reach. What isn't reached is removed. Circular references are no problem, because it doesn't count references.
What is generational garbage collection? :: Most objects die young, so the heap is split. The young generation is collected often and quickly. Objects that survive several collections move to the old generation, which is collected less often.
How can a Java application have a memory leak? :: When objects are still reachable but no longer needed. Typical cases are a static map used as a cache, listeners that are never removed, and ThreadLocals in a thread pool.
How do you investigate an OutOfMemoryError in production? :: I make sure a heap dump is written on that error. Then I open it in a tool such as Eclipse MAT, look for the objects with the largest retained size, and follow the path to the GC root. I also compare the memory graph over time: steady growth points to a leak.
What does the JIT compiler do? :: It compiles the methods that run often from bytecode to optimised machine code while the program runs. It uses what it has observed, for example which branch is usually taken, and can inline small methods. That's why Java needs some time to warm up.
#take
- Stack for each thread, heap for all.
- Reachable from a GC root means it stays.
- G1 by default, ZGC for very short pauses.
- Leaks: static maps, listeners, ThreadLocals.
- Switch the heap dump on before you need it.
#check
Two objects reference each other, and nothing else references them. Are they collected? || No, each has a reference || *Yes || Only with ZGC || Only after System.gc() :: They can't be reached from a GC root, and that's all that matters.
The container is killed with exit code 137, and the log has no Java error. Most likely? || A deadlock || *The process used more memory than the container allows || A StackOverflowError || A failed test :: The kernel killed it. The heap plus everything outside of it was over the limit.
#cards
Write a heap dump on OOM :: -XX:+HeapDumpOnOutOfMemoryError
Heap as a share of the container :: -XX:MaxRAMPercentage=75
Default collector :: G1
Tool for reading heap dumps :: Eclipse MAT

@@ jv-threads | Threads, synchronized and volatile
#why
Concurrency is where senior candidates stand out. You'll be asked what `volatile` does, and why it isn't enough for a counter. You may also be asked to write a deadlock, and then to fix it.
#model
Threads are **cooks in one kitchen**. `synchronized` is a room with one key: only one cook at a time. `volatile` is a notice board: everyone sees the newest note at once, but two cooks can still write on it at the same moment.
#body
### A race condition

```java run
class Counter {
  int plain = 0;
  final AtomicInteger atomic = new AtomicInteger();
  void add() { plain++; atomic.incrementAndGet(); }
}
Counter c = new Counter();
Thread[] ts = new Thread[4];
for (int i = 0; i < 4; i++) {
  ts[i] = new Thread(() -> { for (int k = 0; k < 100_000; k++) c.add(); });
  ts[i].start();
}
for (Thread t : ts) t.join();
System.out.println(c.atomic.get());
System.out.println(c.plain <= 400_000);
```
```out
400000
true
```

`plain` usually ends far below 400,000. `plain++` is three steps, read, add and write, and another thread can come in between.

### Three tools

| Tool | Gives you | Use it for |
|---|---|---|
| `synchronized` | One thread at a time, and it sees all earlier changes | Several fields that belong together |
| `volatile` | Every read sees the last write | A flag: `running = false` |
| `AtomicInteger`, `LongAdder` | One safe step without a lock | Counters |

`volatile` solves **visibility**, not **atomicity**. Without it, a thread may never see that another thread changed a flag, because the JIT and the CPU are allowed to keep a copy.

### Happens-before

The Java memory model promises: what thread A wrote before it released a lock is visible to thread B after it takes the same lock. The same goes for a volatile write and a later read, for `thread.start()` and for `thread.join()`. Without such a pair, there's no promise at all.

### Deadlock

Two threads each hold a lock that the other one needs. This code can hang forever:

```java ok
class Bank {
  static class Account { int id, balance; }
  static void transfer(Account from, Account to, int amount) {
    synchronized (from) {
      synchronized (to) { from.balance -= amount; to.balance += amount; }
    }
  }
}
```

One thread transfers from A to B, another from B to A at the same moment. The fix is a **fixed order**: always lock the account with the smaller id first. To find a deadlock in production, take a thread dump with `jcmd <pid> Thread.print`. The JVM prints "Found one Java-level deadlock" with both stacks.

### wait and notify

`wait()` releases the lock and sleeps until `notifyAll()`. Always call it in a `while` loop, because a thread can wake up for no reason. In new code, use a `BlockingQueue` or a `CountDownLatch`, and say so.
#pit
volatile on a counter :: count++ still loses updates. Use AtomicInteger or LongAdder.
Locking on a string or a boxed number :: Other code may share the same pooled object. Use a private final Object.
Calling run() instead of start() :: run() is an ordinary call in the current thread. No new thread is started.
Double-checked locking without volatile :: Another thread can see an object that isn't fully built. Use an enum or a static holder class for a singleton.
#iq
What does volatile do, and what doesn't it do? :: It guarantees that every read sees the latest write, and it prevents certain reorderings. It doesn't make a compound step like count plus plus atomic. I use it for a flag, and an atomic class or a lock for a counter.
What's the difference between synchronized and a ReentrantLock? :: Both let one thread in at a time and can be entered again by the same thread. ReentrantLock can also try with a timeout, be interrupted, be fair and have several conditions. In return, I have to unlock it in a finally block myself.
How does a deadlock happen, and how do you prevent it? :: Two threads each hold a lock and wait for the one the other holds. I prevent it by always taking locks in the same order, holding them briefly, or using tryLock with a timeout. A thread dump shows an existing one.
What does happens-before mean? :: It's the rule of the Java memory model about visibility. If one action happens before another, the second sees everything the first one wrote. Releasing and taking the same lock, a volatile write and read, and starting or joining a thread all create that relation.
Why must wait be called in a loop? :: Because a thread can wake up without a notify, and because another thread may have changed the condition again before this one got the lock. So I check the condition each time after waking up.
How do you write a thread-safe singleton? :: The simplest way is an enum with one value. Another is a private static holder class, which the JVM loads only on first use and only once. Double-checked locking also works, if the field is volatile.
#take
- count++ is three steps.
- volatile: visibility. synchronized: visibility and one at a time.
- Always take locks in the same order.
- Lock on a private final object.
- Prefer java.util.concurrent over wait and notify.
#check
A worker loops while (running). Another thread sets running = false, and the worker never stops. The smallest fix? || Thread.sleep in the loop || *Make running volatile || Use a boxed Boolean || Call System.gc() :: The worker never sees the change. volatile guarantees that it does.
Four threads call volatileCount++ 1,000 times each. The result is… || always 4,000 || *often less than 4,000 || always 0 || more than 4,000 :: volatile doesn't make the three steps one. Updates get lost.
#cards
Visibility without a lock :: volatile
Counter with many writers :: LongAdder
Find a deadlock :: jcmd <pid> Thread.print
Lazy singleton without a lock :: Static holder class, or an enum

@@ jv-concurrent | Executors, CompletableFuture and concurrent collections
#why
Nobody starts raw threads in production code. The questions are about pools: how large, what happens when the queue is full, and how to call three services at the same time and combine their answers.
#model
An executor is a **taxi company**. You don't buy a car for each ride. You call, and a free driver comes, or you wait in the queue. If the queue has no end, people wait forever and nobody notices the problem.
#body
### Thread pools

```java run
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
  List<Callable<Integer>> jobs = List.of(() -> 1 * 1, () -> 2 * 2, () -> 3 * 3);
  int sum = 0;
  for (Future<Integer> f : pool.invokeAll(jobs)) sum += f.get();
  System.out.println(sum);
}
```
```out
14
```

Since Java 19 an executor can be closed like a resource: it waits for the running tasks.

`newFixedThreadPool` has an **endless queue**. When tasks come in faster than they finish, the memory fills up. In production, build the pool yourself, with a bounded queue and a rule for what happens when it's full:

```java ok
var pool = new ThreadPoolExecutor(8, 8, 0, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(100), new ThreadPoolExecutor.CallerRunsPolicy());
```

`CallerRunsPolicy` lets the caller do the work itself. That slows the sender down, which is exactly what you want. An order that often surprises: the pool first fills the core threads, then the **queue**, and only then adds threads up to the maximum.

**How large?** For calculations, about as many threads as CPU cores. For waiting, more: cores × (1 + waiting time / computing time). Or use virtual threads.

### CompletableFuture

```java run
record Page(String user, int orders) {}
var user = CompletableFuture.supplyAsync(() -> "Asha");
var orders = CompletableFuture.supplyAsync(() -> 3);
Page page = user.thenCombine(orders, Page::new)
    .orTimeout(2, TimeUnit.SECONDS)
    .exceptionally(e -> new Page("unknown", 0))
    .join();
System.out.println(page);
```
```out
Page[user=Asha, orders=3]
```

- `thenApply` transforms the result, like `map`.
- `thenCompose` starts a second async call with it, like `flatMap`.
- `thenCombine` joins two independent ones, and `allOf` waits for many.

Without a second argument, `supplyAsync` runs in the common pool. Give it your own executor when the work blocks.

### Concurrent collections

- `ConcurrentHashMap`: reads without a lock, and writes lock only one bucket. Use `merge` and `computeIfAbsent`. A `get` followed by a `put` is still a race.
- `CopyOnWriteArrayList`: copies on each write. For lists that are read all the time and hardly ever changed, such as listeners.
- `BlockingQueue`: `put` waits while it's full, and `take` waits while it's empty. That's the producer-consumer question, solved.

### Helpers

`CountDownLatch` waits until n things have happened, once. `Semaphore` lets at most n threads in, for example to protect a slow service. `ReentrantReadWriteLock` allows many readers or one writer.
#pit
An exception in a task disappears :: `submit` stores it in the Future. If nobody calls `get`, nobody sees it.
get() without a timeout :: One service that hangs blocks your thread forever.
Check, then act on a ConcurrentHashMap :: Two threads can both see that a key is missing. Use computeIfAbsent.
Waiting inside the same pool :: A task that waits for another task of a full pool never ends.
#iq
How do you choose the size of a thread pool? :: For calculations, about the number of CPU cores. For tasks that wait for I/O, cores times one plus the ratio of waiting to computing. Then I measure. I also limit the queue, because an endless one only hides the overload.
What happens when a ThreadPoolExecutor gets a new task? :: If there are fewer threads than the core size, it starts one. Otherwise the task goes into the queue. If the queue is full, it starts threads up to the maximum, and after that the rejection policy decides. So with an endless queue, the maximum is never used.
What's the difference between thenApply and thenCompose? :: thenApply transforms the result with a normal function. thenCompose is for a function that returns another CompletableFuture, and it flattens the two into one. It's the same difference as between map and flatMap.
How does ConcurrentHashMap differ from a synchronized map? :: A synchronized map has one lock for everything. ConcurrentHashMap locks only the bucket that's written to, and reads need no lock. It also has atomic methods such as merge and computeIfAbsent, and it doesn't allow null.
How would you call three services in parallel and combine the results? :: I start three CompletableFutures on my own executor, combine them with allOf or thenCombine, set a timeout, and decide for each one whether a default is fine when it fails. With Java 21 or later I could also use virtual threads and write it as plain blocking code.
How do you solve the producer-consumer problem in Java? :: With a bounded BlockingQueue. Producers call put, which waits when the queue is full, and consumers call take, which waits when it's empty. The limit slows the producers down automatically.
#take
- Pools with a bounded queue and a rejection policy.
- Core threads, then the queue, then the maximum.
- thenCompose for a second async call.
- Timeouts on every wait.
- computeIfAbsent and merge instead of get and put.
#check
Core 2, maximum 10, endless queue, 100 waiting tasks. How many threads are running? || 10 || 100 || *2 || 12 :: New threads beyond the core are only added when the queue is full, and this one never is.
A task in submit() throws an exception. Where does it show up? || In the log || *When you call get() on the Future || In the main thread at once || Nowhere, not even with get() :: It's stored and thrown as an ExecutionException by get().
#cards
Start an async task with your own pool :: CompletableFuture.supplyAsync(task, pool)
Combine two independent futures :: a.thenCombine(b, (x, y) -> ...)
At most n threads at once :: Semaphore
Wait for n events, once :: CountDownLatch

@@ jv-virtual | Virtual threads and structured concurrency
#why
Virtual threads are the biggest change in server-side Java in ten years, final since Java 21. Interviewers ask what they solve, when they don't help, and what "pinning" was.
#model
A normal thread is a **waiter who stands at one table** until the guests have finished reading the menu. With virtual threads, the order belongs to the table and not to the waiter: when a table is thinking, the waiter serves someone else. A few waiters are enough for a thousand tables.
#body
A **platform thread** is a thread of the operating system. It reserves about a megabyte for its stack, and a few thousand are the limit. A **virtual thread** is an object managed by the JVM. It runs on a **carrier** thread, and when it waits for the network or a lock, the JVM takes it off and lets the carrier run another one.

```java run
long start = System.nanoTime();
try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
  for (int i = 0; i < 10_000; i++) pool.submit(() -> { Thread.sleep(200); return 1; });
}
long ms = (System.nanoTime() - start) / 1_000_000;
System.out.println(ms < 5_000);
```
```out
true
```

10,000 tasks that each wait 200 ms are done in well under five seconds. With a pool of 200 platform threads they'd take ten.

### What they change

- **Simple code:** write blocking code, one line after the other, and it still handles many requests. Reactive code is no longer needed just for that.
- **No pools:** they cost almost nothing, so start one for each task. Pooling them makes no sense.
- **Spring Boot:** `spring.threads.virtual.enabled=true`, and every request runs in its own virtual thread.

### What they don't change

They aren't faster threads. For calculations, they bring nothing, because the number of CPU cores stays the same. And the next limit appears quickly: if 10,000 threads want a database connection and the pool has 20, they queue up there. Limit access to such a resource with a `Semaphore`, not with the number of threads.

### Pinning

In Java 21 to 23, a virtual thread that blocked inside `synchronized` couldn't leave its carrier. It was **pinned**, and a few of those could stop everything. Java 24 fixed this for `synchronized`. Calls into native code still pin. On Java 21, replace a `synchronized` block around slow I/O with a `ReentrantLock`.

### ThreadLocal, and what comes after it

A ThreadLocal works, but with a million threads you get a million copies. **Scoped values**, final in Java 25, pass data such as the current user to everything that is called, without being changeable. **Structured concurrency** treats several subtasks as one unit: if one fails, the others are cancelled. It's still a preview feature in Java 27.
#pit
Pooling virtual threads :: A pool limits what doesn't need a limit. Use one thread for each task.
Virtual threads for calculations :: They share the same few cores. Use a fixed pool there.
Forgetting the connection pool :: The database becomes the new bottleneck, with long waiting times and timeouts.
Large objects in ThreadLocals :: Multiplied by the number of threads.
#iq
What is a virtual thread? :: A thread managed by the JVM and not by the operating system. Many virtual threads share a few carrier threads. When one waits for I/O, the JVM unmounts it, and the carrier runs another. So I can have hundreds of thousands of them.
When do virtual threads help, and when don't they? :: They help when there are many tasks that mostly wait, such as web requests that call databases and other services. They don't help with calculations, because the CPU cores stay the same, and they don't make a single request faster.
Should you pool virtual threads? :: No. They're cheap to create, so I start one for each task. If I have to protect a resource, I use a semaphore or the connection pool, and not the number of threads.
What does pinning mean? :: A virtual thread that can't be taken off its carrier while it waits, so the carrier is blocked too. Until Java 23 this happened inside synchronized blocks. Java 24 removed that, and native calls still pin.
Do virtual threads make reactive programming unnecessary? :: For most services, yes, if the reason was only to handle many waiting requests. Blocking code is easier to read, test and debug. Reactive streams still make sense for streaming data with backpressure.
You switch a service to virtual threads, and it gets slower under load. What do you check? :: First the connection pools, because many more requests now compete for them at the same time. Then downstream services that are hit harder than before, pinning on older Java versions, and work that is really CPU-bound.
#take
- Cheap threads for tasks that wait.
- One for each task, no pool.
- No help for calculations.
- The database pool is the next limit.
- Pinning in synchronized is gone since Java 24.
#check
Which workload gains most from virtual threads? || Resizing images || Sorting a large array || *Thousands of requests that call other services || One long calculation :: They mostly wait, and a waiting virtual thread costs almost nothing.
How do you limit calls to a slow service to 20 at a time when you use virtual threads? || A pool of 20 virtual threads || *A Semaphore with 20 permits || Thread.sleep || Fewer CPU cores :: The semaphore limits the access and lets the threads wait cheaply.
#cards
Executor with a virtual thread for each task :: Executors.newVirtualThreadPerTaskExecutor()
Spring Boot setting :: spring.threads.virtual.enabled=true
Thread that carries virtual threads :: Carrier thread
Unchangeable replacement for ThreadLocal :: ScopedValue, final in Java 25

@@ jv-testing | Testing with JUnit and Mockito
#why
"How do you test this service?" is part of almost every Java interview. You're expected to know JUnit, to mock a dependency, and to have an opinion on what should not be mocked.
#model
A unit test is a **test bench for one part**. You fix the part, connect fake cables with known signals, and measure what comes out. If you need the whole car to test a light bulb, the bulb is built in the wrong way.
#body
### A JUnit test

```java parse
class PriceServiceTest {
  private final PriceService service = new PriceService();

  @Test
  void givesTenPercentToMembers() {
    var price = service.priceFor(new Customer("Asha", true), 1_000);
    assertEquals(900, price);
  }

  @ParameterizedTest
  @CsvSource({"0, 0", "999, 999", "1000, 900"})
  void discountStartsAt1000(int amount, int expected) {
    assertEquals(expected, service.priceFor(MEMBER, amount));
  }

  @Test
  void rejectsNegativeAmounts() {
    var e = assertThrows(IllegalArgumentException.class, () -> service.priceFor(MEMBER, -1));
    assertTrue(e.getMessage().contains("-1"));
  }
}
```

JUnit creates a **new instance of the class for each test**, so fields don't carry over. `@BeforeEach` runs before each test, `@BeforeAll` once. JUnit 6 is current and needs Java 17. The annotations are the same as in JUnit 5.

### Mocking a dependency

```java parse
@ExtendWith(MockitoExtension.class)
class OrderServiceTest {
  @Mock PaymentClient payments;
  @Mock OrderRepository orders;
  @InjectMocks OrderService service;

  @Test
  void doesNotSaveWhenPaymentFails() {
    when(payments.charge(any(), eq(500L))).thenThrow(new PaymentException("declined"));

    assertThrows(OrderFailed.class, () -> service.place(new Order("o1", 500)));

    verify(orders, never()).save(any());
  }
}
```

- A **mock** has no behaviour of its own. `when` says what it returns, and `verify` checks that it was called.
- A **spy** wraps a real object, and you replace single methods. Needing one is often a sign that the class does too much.
- Once you use one matcher such as `any()`, every argument has to be a matcher. That's why it says `eq(500L)`.

### What to mock

Mock what is slow, costs money or can't be controlled: another service, a payment provider, the clock. Don't mock value objects, or your own simple classes. And don't mock the database in a repository test. Start a real one with **Testcontainers**, because a mock can't tell you that your SQL is wrong.

### Code that can be tested

Pass dependencies into the constructor. Pass a `Clock` instead of calling `Instant.now()` inside. Keep the rules in classes without a framework, and most of your tests run in milliseconds without Spring.
#pit
Testing the mock :: If the test only checks what `when` returned, it can't fail.
verify on every call :: The test then repeats the implementation and breaks with each refactoring. Check results first.
Thread.sleep in tests :: Slow and still unreliable. Use Awaitility, or control the clock.
Tests that depend on order :: Each one should set up its own data.
#iq
What's the difference between a mock and a spy? :: A mock is a complete fake, and every method returns an empty default until I define something. A spy wraps a real object and calls the real methods, except for those I replace. I use mocks for dependencies and hardly ever need spies.
What do you mock, and what not? :: I mock slow or external things, such as another service, a mail server or the clock. I don't mock value objects or simple classes of my own. For the database I use a real one in a container, because a mock doesn't check the SQL.
How do you test that an exception is thrown? :: With assertThrows, which takes the expected class and a lambda. It returns the exception, so I can also check the message or a field.
How do you test code that depends on the current time? :: I inject a Clock and use Clock.fixed in the test. Then I can test the last day of the month or an expired token without waiting.
What makes a good unit test? :: It checks one behaviour, has a name that describes it, is fast, and doesn't depend on other tests, on the network or on the time of day. It fails when the behaviour breaks, and not when I rename a private method.
What's the difference between BeforeEach and BeforeAll? :: BeforeEach runs before every test method and is for fresh data. BeforeAll runs once for the class, has to be static by default, and is for expensive things such as starting a container.
#take
- One behaviour for each test.
- Mock the outside world, not your own values.
- A real database in Testcontainers.
- Inject a Clock.
- All matchers or none.
#check
when(client.get(any(), 5)) fails with an error about matchers. Why? || any() needs a type || *Once one argument is a matcher, all must be, so write eq(5) || 5 must be a String || client isn't a spy :: Mockito can't mix raw values and matchers in one call.
Which test finds a wrong column name in your SQL? || A unit test with a mocked repository || *A repository test against a real database in a container || A test of the DTO || A test with a spy :: Only a real database runs the query.
#cards
Same test with many inputs :: @ParameterizedTest with @CsvSource or @MethodSource
Check that a method was never called :: verify(mock, never()).save(any())
Fixed time in a test :: Clock.fixed(instant, zone)
Real database in a test :: Testcontainers

@@ jv-output | Predict the output: Java
#why
Many first rounds contain a page of short Java programs and the question "what does it print?". They test a handful of rules, and the same ones come up again and again.
#model
Read the code like a **customs officer**, not like a friend. Don't ask what the author wanted. Check each line: which type, which object, which method, in which order.
#body
Cover the output, decide, and then look.

### 1. Strings and +

```java run
System.out.println(1 + 2 + "3" + 4 + 5);
System.out.println('a' + 1);
System.out.println("" + 'a' + 1);
```
```out
3345
98
a1
```

From left to right: numbers are added until the first string appears. A `char` is a number.

### 2. Compile-time constants

```java run
String a = "ab";
String b = "b";
final String c = "b";
System.out.println(a == "a" + "b");
System.out.println(a == "a" + b);
System.out.println(a == "a" + c);
```
```out
true
false
true
```

`"a" + "b"` is joined by the compiler and comes from the pool. With a normal variable it happens at run time and gives a new object. A `final` variable with a constant counts as a constant.

### 3. Order of initialisation

```java run
class Parent {
  static { System.out.print("A "); }
  Parent() { System.out.print("B "); show(); }
  void show() { System.out.print("parent "); }
}
class Child extends Parent {
  int x = 7;
  { System.out.print("C "); }
  Child() { System.out.print("D "); }
  @Override void show() { System.out.print("x=" + x + " "); }
}
new Child();
System.out.println();
```
```out
A B x=0 C D 
```

The parent constructor runs first and calls the child's `show`, before `x = 7` has happened.

### 4. Fields aren't overridden

```java run
class P { String name = "parent"; String get() { return name; } }
class C extends P { String name = "child"; }
P p = new C();
System.out.println(p.name + " " + p.get());
```
```out
parent parent
```

Only methods are chosen by the object. Fields go by the declared type.

### 5. Overload with null

```java run
class F {
  static String f(Object o) { return "object"; }
  static String f(String s) { return "string"; }
}
System.out.println(F.f(null));
```
```out
string
```

The most specific type wins. With a second overload for `Integer`, the call would be ambiguous and wouldn't compile.

### 6. Increment

```java run
int i = 5;
i = i++ + ++i;
System.out.println(i);
int j = 0;
j = j++;
System.out.println(j);
```
```out
12
0
```

`i++` gives 5 and makes it 6, `++i` makes it 7 and gives 7. And `j = j++` writes the old value back.

### 7. Casting and overflow

```java run
System.out.println((byte) 200);
System.out.println((int) 3.99);
System.out.println(1.0 / 0);
System.out.println(Math.round(-2.5));
short s = 1;
s += 1;
System.out.println(s);
```
```out
-56
3
Infinity
-2
2
```

`s = s + 1` wouldn't compile, because the sum is an `int`. `+=` contains a cast.

### 8. A stream and its source

```java run
List<Integer> list = new ArrayList<>(List.of(1, 2));
Stream<Integer> s = list.stream();
list.add(3);
System.out.println(s.count());
```
```out
3
```

The stream reads its source only when the terminal operation runs.
#pit
Assuming every == on strings is false :: Constants come from the pool, so it can be true. Say why.
Forgetting static blocks :: They run once, when the class is first used, and the parent's comes first.
Integer division :: 5 / 2 is 2, also when the result goes into a double.
Reading a switch without break :: Old-style cases fall through to the next one.
#iq
What does 1 plus 2 plus the string 3 plus 4 print? :: 334. The expression is evaluated from left to right, so 1 plus 2 gives 3 first. After the string, everything is joined as text.
In which order are static blocks, fields and constructors executed? :: First the static parts of the parent, then the static parts of the child, each once. Then for each object: the parent's fields and blocks, the parent's constructor, the child's fields and blocks, and the child's constructor.
Why does a method called in a parent constructor see zero or null in the child's fields? :: Because the parent constructor runs before the child's fields get their values. The overridden method belongs to the child and already runs, but its fields still have the defaults.
Are fields overridden in Java? :: No. A field with the same name in a subclass hides the one in the parent. Which one you get depends on the declared type of the variable, not on the object.
What does j equals j plus plus do? :: Nothing visible. The old value is taken first, then j is increased, and then the old value is assigned back to j.
Why does short s plus equals 1 compile, but s equals s plus 1 doesn't? :: In arithmetic, short values become int, so the sum is an int, and assigning it to a short needs a cast. Compound assignment contains that cast.
#take
- Left to right, until the first string.
- Static first, parent before child, fields before the constructor body.
- Methods follow the object, fields and overloads follow the declared type.
- char is a number.
- += contains a cast.
#check
What does System.out.println(10 + 20 + "x" + 10 + 20) print? || 30x30 || *30x1020 || 1020x1020 || 1020x30 :: The numbers are added until the string, and after it they're joined as text.
P p = new C(); both classes have a field name. What does p.name show? || The field of C || *The field of P || A compile error || null :: Fields go by the declared type, which is P.
#cards
(byte) 200 :: -56
f(null) with f(Object) and f(String) :: f(String), the more specific one
1.0 / 0 :: Infinity, no exception
1 / 0 :: ArithmeticException

@@ jv-coding | Java coding round: patterns and ready tools
#why
In a Java coding round you lose time on two things: remembering names like `getOrDefault`, and writing what the library already has. This lesson is the page to read on the evening before.
#model
A coding round is **cooking in a kitchen you don't know**. You have 40 minutes. Know where the knives are before you start, and don't forge a new one.
#body
### The tools by heart

```java run
// Stack and queue
Deque<Integer> stack = new ArrayDeque<>();
stack.push(1); stack.push(2);
System.out.println(stack.pop() + " " + stack.peek());

// Max heap
PriorityQueue<Integer> heap = new PriorityQueue<>(Comparator.reverseOrder());
heap.addAll(List.of(3, 9, 4));
System.out.println(heap.poll());

// Sort an array of pairs by the first value
int[][] pairs = {{3, 1}, {1, 5}};
Arrays.sort(pairs, Comparator.comparingInt(p -> p[0]));
System.out.println(Arrays.deepToString(pairs));

// Letters of a string, counted
int[] count = new int[26];
for (char c : "hello".toCharArray()) count[c - 'a']++;
System.out.println(count['l' - 'a']);
```
```out
2 1
9
[[1, 5], [3, 1]]
2
```

### First character that appears once

```java run
class S {
  static char first(String s) {
    Map<Character, Integer> count = new LinkedHashMap<>();
    for (char c : s.toCharArray()) count.merge(c, 1, Integer::sum);
    for (var e : count.entrySet()) if (e.getValue() == 1) return e.getKey();
    return '-';
  }
}
System.out.println(S.first("swiss"));
```
```out
w
```

The `LinkedHashMap` keeps the order of the letters, so the second loop finds the first one.

### An LRU cache in ten lines

```java run
class Lru<K, V> extends LinkedHashMap<K, V> {
  private final int capacity;
  Lru(int capacity) { super(16, 0.75f, true); this.capacity = capacity; }
  @Override protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > capacity; }
}
var cache = new Lru<String, Integer>(2);
cache.put("a", 1); cache.put("b", 2);
cache.get("a");
cache.put("c", 3);
System.out.println(cache.keySet());
```
```out
[a, c]
```

Mention that the interviewer may want the version with your own linked list, and that this one isn't safe for threads.

### Top k words

```java run
var words = List.of("go", "java", "go", "rust", "java", "go");
var top = words.stream()
    .collect(Collectors.groupingBy(w -> w, Collectors.counting()))
    .entrySet().stream()
    .sorted(Map.Entry.<String, Long>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))
    .limit(2).map(Map.Entry::getKey).toList();
System.out.println(top);
```
```out
[go, java]
```

### Design rounds: a rate limiter

"Allow 3 calls per second for each user" is a typical class to write:

```java run
class RateLimiter {
  private final int limit; private final long windowMs;
  private final Map<String, Deque<Long>> calls = new ConcurrentHashMap<>();
  RateLimiter(int limit, long windowMs) { this.limit = limit; this.windowMs = windowMs; }
  boolean allow(String user, long now) {
    Deque<Long> q = calls.computeIfAbsent(user, u -> new ArrayDeque<>());
    synchronized (q) {
      while (!q.isEmpty() && now - q.peekFirst() >= windowMs) q.pollFirst();
      if (q.size() >= limit) return false;
      q.addLast(now);
      return true;
    }
  }
}
var r = new RateLimiter(2, 1000);
System.out.println(r.allow("a", 0) + " " + r.allow("a", 10) + " " + r.allow("a", 20) + " " + r.allow("a", 1000));
```
```out
true true false true
```

Passing `now` in makes it testable. Then discuss: users who never come back stay in the map, and with several servers the counter belongs in Redis.
#pit
int overflow :: Sums and `(lo + hi) / 2` can overflow. Use long, or `lo + (hi - lo) / 2`.
Arrays.sort(a, Comparator.reverseOrder()) with int[] :: It doesn't compile. It needs Integer[].
s.charAt(i) == "a" :: A char isn't a String. Use single quotes.
String += in the loop :: O(n²). Use StringBuilder.
#iq
How do you reverse the words of a sentence in Java? :: I trim the text, split it on one or more spaces, reverse the list and join it again. If they want no extra array, I go from the end and append word by word to a StringBuilder.
How do you find duplicates in a list? :: With a HashSet: add returns false if the value was already there, so those are the duplicates. That's O of n. With streams I'd group and count, and keep the entries with more than one.
How would you implement a thread-safe LRU cache? :: A hash map with a doubly linked list, both changed under one lock, because reading also changes the order. A plain read-write lock doesn't help there. In production I'd use Caffeine.
Which data structure do you use for the k largest elements? :: A min-heap of size k, which is a PriorityQueue. I add each number and remove the smallest when there are more than k. That's O of n log k, and the whole list doesn't have to fit into memory.
How do you check whether two strings are anagrams? :: I count the letters of the first, subtract those of the second, and check that everything is zero. With lowercase letters an array of 26 is enough, otherwise a map. Sorting both also works, in O of n log n.
What do you say when you have finished the code? :: I walk through one example, name the edge cases, such as an empty input or a single element, and give time and space complexity. Then I mention what I'd change for production, such as validation, threads and tests.
#take
- ArrayDeque, PriorityQueue, LinkedHashMap, StringBuilder.
- merge and computeIfAbsent.
- Pass the time in, so it can be tested.
- lo + (hi - lo) / 2.
- Say the complexity without being asked.
#check
You need a max heap of Integers. Which line? || new PriorityQueue<Integer>() || *new PriorityQueue<Integer>(Comparator.reverseOrder()) || new TreeSet<Integer>() || new ArrayDeque<Integer>() :: PriorityQueue puts the smallest first by default.
Which map gives you the first letter that appears once in a second pass over the map? || HashMap || *LinkedHashMap || TreeMap || IdentityHashMap :: It keeps the order in which the letters appeared.
#cards
Char to index of 26 letters :: c - 'a'
LinkedHashMap in access order :: new LinkedHashMap<>(16, 0.75f, true)
Print a 2D array :: Arrays.deepToString(a)
Middle without overflow :: lo + (hi - lo) / 2
