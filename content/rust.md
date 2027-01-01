@@ rs-ownership | Ownership and moves | viz=rsown
#why
Ownership is what makes Rust different from every other language you know, and every interview begins with it. If you can explain why a line doesn't compile, and what Rust protects you from by refusing it, you've passed the most important part.
#model
Every value is a **library book with exactly one borrower's name on the card**. You can hand the book to someone else, and then it's no longer yours. When the person whose name is on the card moves away, the book goes back automatically.
#body
Three rules:

1. Every value has one **owner**.
2. There's only one owner at a time.
3. When the owner goes out of scope, the value is **dropped** and its memory is freed.

So Rust needs no garbage collector and no `free`. The compiler knows at every point who has to clean up.

### Assigning moves

```rust fail E0382
let a = String::from("rust");
let b = a;
println!("{a}");
```

`a` was **moved** to `b`. A `String` is a pointer, a length and a capacity on the stack, and the text is on the heap. If both could use it, both would free it at the end. So Rust makes the first one invalid, and tells you at compile time: *borrow of moved value*.

Three ways to go on:

```rust run
let a = String::from("rust");
let b = a.clone();          // a real second copy
println!("{a} {b}");

fn len(s: &String) -> usize { s.len() }
println!("{}", len(&a));    // only lent, a is still ours

let x = 5;
let y = x;                  // numbers are copied
println!("{x} {y}");
```
```out
rust rust
4
5 5
```

Types whose value is only a few bytes, without anything on the heap, are **Copy**: numbers, `bool`, `char`, shared references, and tuples or arrays of those. They're copied and not moved.

### Functions move too

```rust run
fn take(v: Vec<i32>) -> usize { v.len() }
fn give() -> Vec<i32> { vec![1, 2, 3] }

fn main() {
    let v = give();
    println!("{}", take(v));
    // v can't be used any more: take owned it and dropped it at its end
}
```
```out
3
```

If a function only reads, take a reference. If it has to keep the value, take ownership. The signature tells the reader which of the two it is, and that's a big advantage over other languages.

### Drop

```rust run
struct Guard(&'static str);
impl Drop for Guard {
    fn drop(&mut self) { println!("drop {}", self.0); }
}
fn main() {
    let _a = Guard("a");
    {
        let _b = Guard("b");
        println!("inner");
    }
    let _c = Guard("c");
    println!("end");
}
```
```out
inner
drop b
end
drop c
drop a
```

Values are dropped at the end of their block, in reverse order. Files, locks and connections are closed in the same way. That's called **RAII**.
#pit
.clone() to silence the compiler :: It works, and hides the design question. First ask whether a reference is enough.
Taking String as a parameter for reading :: The caller loses the value. Use &str.
A loop that uses the list up :: `for x in v` moves v. Write `for x in &v`.
let _ = guard(); :: It drops the value immediately. `let _guard = ...` keeps it until the end of the block.
#iq
What is ownership in Rust? :: Every value has exactly one owner, and when the owner goes out of scope, the value is freed. Assigning or passing a value moves the ownership, unless the type is Copy. That gives memory safety without a garbage collector.
What's the difference between move, copy and clone? :: A move transfers the ownership, and the old variable can't be used any more. Copy happens automatically for simple types such as integers, bit by bit. Clone is an explicit call that can be expensive, because it also duplicates data on the heap.
Which types are Copy? :: Types that consist only of plain bits on the stack, such as integers, floats, bool, char and shared references, and structs of these if they derive Copy. A type with a Drop implementation, such as String or Vec, can't be Copy.
Why doesn't Rust need a garbage collector? :: Because the compiler knows the owner of each value, and inserts the code that frees it at the end of the owner's scope. There are no pauses, and memory, files and locks are all released in the same way.
What happens when you pass a Vec to a function? :: It's moved. Only the pointer, the length and the capacity are copied, so it's cheap, but the caller can't use it afterwards. If the function only needs to read, I pass a slice reference.
Can memory leak in Rust? :: Yes. Leaking is considered safe. It happens with cycles of reference-counted pointers, with Box leak, or with a collection that only grows. Rust prevents use after free, double free and data races, not every leak.
#take
- One owner, and freed at the end of its scope.
- Assigning moves, except for Copy types.
- Borrow to read, own to keep.
- clone is visible, and has a price.
- Drop runs in reverse order.
#check
let v = vec![1]; for x in v {} println!("{}", v.len()); What happens? || It prints 1 || It prints 0 || *It doesn't compile || It panics :: The loop took v. Use for x in &v.
Which value is copied and not moved on assignment? || String || Vec<i32> || *(i32, bool) || Box<i32> :: A tuple of Copy types is itself Copy. The others own memory on the heap.
#cards
Error E0382 :: Use of a moved value
Loop without taking the list :: for x in &v
Code that runs when a value is dropped :: impl Drop
Drop a value early :: drop(value)

@@ rs-borrow | Borrowing and the borrow checker
#why
"Fight the borrow checker" is a running joke, and interviewers want to see that you've made peace with it. They show you ten lines that don't compile and ask why, and how you would change them.
#model
A value is a **document on a table**. Any number of people may read it at the same time. Or one person may write on it, and then nobody else may even look. Never both.
#body
A **reference** borrows a value without owning it. At any point there can be:

- any number of shared references `&T`, **or**
- exactly one mutable reference `&mut T`.

And a reference may never live longer than the value it points to.

### Why this rule exists

```rust fail E0502
let mut v = vec![1, 2, 3];
let first = &v[0];
v.push(4);
println!("{first}");
```

`push` may need more room and move the whole vector to another place. `first` would then point into freed memory. In C++ that's a bug you find weeks later. Here it's a compile error.

A borrow ends after its **last use**, not at the end of the block. So this works:

```rust run
let mut v = vec![1, 2, 3];
let first = &v[0];
println!("{first}");      // last use of first
v.push(4);                // fine
println!("{}", v.len());
```
```out
1
4
```

The same rule also prevents **data races** between threads: two at the same time, one of them writing, is exactly what isn't allowed.

### References to things that are gone

```rust fail E0106
fn dangle() -> &String {
    let s = String::from("hi");
    &s
}
```

`s` is dropped at the end of the function. Return the `String` itself.

### Ways out

**1. Take what you need first.** Copy a number, or finish reading before you write.

**2. Borrow different fields.** The compiler sees that they're separate, but only within one function and not through a method that borrows all of `self`:

```rust run
struct Game { players: Vec<String>, log: Vec<String> }
fn main() {
    let mut g = Game { players: vec!["Asha".into()], log: vec![] };
    for p in &g.players {
        g.log.push(format!("{p} joined"));
    }
    println!("{:?}", g.log);
}
```
```out
["Asha joined"]
```

**3. Use the methods made for it.** `split_at_mut` gives two mutable halves, `swap` exchanges two items, `mem::take` takes a value out and leaves an empty one, and the `entry` API of a map looks up and inserts in one step.

**4. Use indexes.** In graphs and trees with many links, store all nodes in a `Vec` and refer to them by index.

### &str and &[T] as parameters

Take `&str` and not `&String`, and `&[T]` and not `&Vec<T>`. The caller can then pass a literal, a part, or the whole thing. Rust converts `&String` to `&str` by itself, which is called **deref coercion**.
#pit
A reference held across a change :: Read the value, copy it, and change afterwards.
get, check, then insert on a map :: Use entry().or_insert(). It's shorter, and borrows only once.
&mut self methods that call each other with borrowed fields :: Pass the field that's needed, not self.
Reaching for RefCell or unsafe at once :: Mostly the order of two lines solves it.
#iq
What are the borrowing rules? :: At any time, either any number of shared references or exactly one mutable reference. And no reference may outlive its value. The compiler checks both.
Why can't you have a mutable and a shared reference at the same time? :: Because a change could invalidate what the reader is looking at. For example, pushing to a vector can move its memory, and a reference to an element would point to nothing. Between threads, the same rule prevents data races.
When does a borrow end? :: After its last use, not at the end of the block. That's called non-lexical lifetimes. So I can often fix an error just by moving the last use before the change.
Why should a function take a string slice and not a reference to String? :: Because it's more general. It accepts literals, parts of a string and whole strings. A reference to a String is converted automatically. The same goes for a slice and a Vec.
How do you get two mutable references into the same slice? :: Not with two index expressions, because the compiler can't see that they're different. I use split_at_mut, which returns two separate halves, or swap if I only want to exchange two elements.
What do you do when the borrow checker rejects your code? :: I read which two borrows overlap. Then I try to end the first one earlier, copy a small value, or borrow only one field. If the data really has several owners, I use Rc or Arc, or indexes into a vector.
#take
- Many readers or one writer.
- A borrow ends after its last use.
- &str and &[T] as parameters.
- entry for maps, split_at_mut for slices.
- Indexes instead of references in graphs.
#check
let mut s = String::from("a"); let r = &mut s; r.push('b'); println!("{s}"); Does it compile? || *Yes, it prints ab || No, s is borrowed || No, r isn't mutable || Yes, it prints a :: r isn't used after the push, so its borrow has ended.
Which parameter type accepts both "abc" and &my_string? || String || &String || *&str || char :: A literal is already a &str, and &String is converted.
#cards
Error E0502 :: Shared and mutable borrow overlap
Look up or insert in one step :: map.entry(key).or_insert(value)
Two mutable halves of a slice :: split_at_mut(mid)
Take a value out of a field and leave the default :: std::mem::take(&mut self.field)

@@ rs-lifetimes | Lifetimes
#why
The `'a` scares people, and that's why it's asked. The surprising answer is that a lifetime doesn't change how long anything lives. It only describes how references belong together, so that the compiler can check them.
#model
A lifetime is the **return label on a borrowed item**: "belongs to the bag it came from". The label doesn't make the bag last longer. It only makes sure nobody throws the bag away while you still hold the item.
#body
```rust run
fn longest<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}
fn main() {
    let x = String::from("lifetime");
    let y = String::from("rust");
    println!("{}", longest(&x, &y));
}
```
```out
lifetime
```

Without `'a` it doesn't compile, because the compiler can't know whether the result comes from `a` or `b`. The signature says: the result may be used as long as **both** are still alive.

This is what it protects you from:

```rust fail E0597
fn longest<'a>(a: &'a str, b: &'a str) -> &'a str { if a.len() >= b.len() { a } else { b } }
fn main() {
    let x = String::from("outer");
    let result;
    {
        let y = String::from("inner one");
        result = longest(&x, &y);
    }
    println!("{result}");
}
```

### When you don't have to write them

Three **elision rules** cover most functions:

1. Each reference parameter gets its own lifetime.
2. If there's only one, the result has the same.
3. If there's a `&self`, the result has the one of `self`.

So `fn first(s: &str) -> &str` needs nothing.

### In structs

```rust run
struct Parser<'a> { text: &'a str, pos: usize }
impl<'a> Parser<'a> {
    fn word(&mut self) -> Option<&'a str> {
        let rest = self.text[self.pos..].trim_start();
        if rest.is_empty() { return None; }
        let end = rest.find(' ').unwrap_or(rest.len());
        self.pos = self.text.len() - rest.len() + end;
        Some(&rest[..end])
    }
}
fn main() {
    let mut p = Parser { text: "let x  = 1", pos: 0 };
    while let Some(w) = p.word() { print!("[{w}]"); }
    println!();
}
```
```out
[let][x][=][1]
```

The parser can't outlive the text it reads. That's efficient, because nothing is copied. If the struct is stored for a long time, let it own a `String`. Lifetimes in structs spread to every type that contains them.

### 'static

It has two meanings. `&'static str` is a reference that is valid for the whole program, such as a literal. And as a bound, `T: 'static` means "T contains no borrowed data that could end". An owned `String` satisfies it. That's why `thread::spawn` asks for it, and why the error is fixed with `move`, and not with literals.
#pit
"'a makes the value live longer" :: No. It only describes. To live longer, the value has to be owned further out.
One 'a for everything :: If the result comes only from the first parameter, tie only that one to it.
'static to make the error go away :: It usually moves the error to the caller. Own the data.
A struct that borrows from itself :: It isn't possible with ordinary references. Store an index, or the owned parts.
#iq
What is a lifetime? :: The part of the program in which a reference is valid. The annotation tells the compiler how the lifetimes of several references are related. It doesn't change how long a value lives.
When do you have to write lifetimes yourself? :: When a function returns a reference and has several reference parameters, so the compiler can't know where the result comes from. And in structs that contain references. In other cases, the elision rules fill them in.
What does static mean as a lifetime? :: For a reference, that it's valid for the whole program, like a string literal. As a bound on a type, that the type contains no shorter borrows. An owned value fulfils that, even if it's dropped soon.
Why does thread spawn require a static bound? :: The new thread can outlive the function that started it, so it mustn't borrow from that function's stack. I move owned data into it, share it with an Arc, or use scoped threads, which end before the scope does.
Should a struct hold a String or a string reference? :: Usually a String, because the struct is then independent. A reference makes sense for short-lived helpers such as a parser that reads a text without copying.
What are the lifetime elision rules? :: Each input reference gets its own lifetime. If there's exactly one, the output gets it too. If one of the inputs is self, the output gets the lifetime of self. If none of that applies, I have to write it.
#take
- Lifetimes describe, they don't extend.
- Needed when the source of the result isn't clear.
- Structs with references are for short use.
- T: 'static means no borrowed data.
- Own it if it has to live long.
#check
fn f(a: &str, b: &str) -> &str { a } Why doesn't it compile? || a is moved || *The compiler doesn't know which parameter the result belongs to || &str can't be returned || b isn't used :: There are two input lifetimes and no self. Write 'a on a and on the result.
Does String satisfy the bound T: 'static? || *Yes || No || Only with a literal || Only in main :: It owns its data and contains no references.
#cards
Result belongs to the first parameter only :: fn f<'a>(a: &'a str, b: &str) -> &'a str
Lifetime of a string literal :: 'static
Error E0597 :: The value doesn't live long enough
Struct with a reference :: struct Parser<'a> { text: &'a str }

@@ rs-types | Structs, enums and pattern matching
#why
Enums with data are the feature people miss most when they leave Rust. Interviewers like to ask you to model something, such as the state of an order, and watch whether you use them.
#model
A struct is an **"and"**: a name and an age. An enum is an **"or"**: paid by card, or in cash, or not yet. Most bugs in other languages come from writing an "or" as five fields that may be null.
#body
```rust run
enum Payment {
    Cash,
    Card { last4: String },
    Upi(String),
}

fn label(p: &Payment) -> String {
    match p {
        Payment::Cash => "cash".to_string(),
        Payment::Card { last4 } => format!("card ending in {last4}"),
        Payment::Upi(id) if id.ends_with("@bank") => "bank UPI".to_string(),
        Payment::Upi(id) => format!("UPI {id}"),
    }
}

fn main() {
    println!("{}", label(&Payment::Card { last4: "4417".into() }));
    println!("{}", label(&Payment::Upi("asha@bank".into())));
    println!("{}", label(&Payment::Cash));
}
```
```out
card ending in 4417
bank UPI
cash
```

`match` must cover **every** case. If someone adds a kind of payment, every `match` without a `_` stops compiling until it's handled.

### Option instead of null

`Option<T>` is an ordinary enum: `Some(value)` or `None`. You can't use the value without dealing with `None`:

```rust run
let users = ["asha", "ravi"];
let found: Option<&&str> = users.iter().find(|u| u.starts_with('r'));
println!("{}", found.map(|u| u.to_uppercase()).unwrap_or_default());

if let Some(u) = found { println!("found {u}"); }

fn first_len(list: &[&str]) -> usize {
    let Some(first) = list.first() else { return 0 };
    first.len()
}
println!("{} {}", first_len(&users), first_len(&[]));
```
```out
RAVI
found ravi
4 0
```

`let ... else` is the tidy way to return early. And `Option<&T>` and `Option<Box<T>>` take no more memory than a plain pointer, because "none" is stored as the null address.

### Make wrong states impossible

```rust ok
enum Order {
    Draft { items: Vec<String> },
    Paid { items: Vec<String>, payment_id: String },
    Shipped { tracking: String },
}
```

An order that is shipped but has no tracking number can't be written down. With a struct full of `Option`s, you'd have to check that everywhere.

### Methods, derive and newtypes

```rust run
#[derive(Debug, Clone, Copy, PartialEq, PartialOrd)]
struct Rupees(f64);

impl Rupees {
    fn new(v: f64) -> Option<Self> { (v >= 0.0).then_some(Self(v)) }
    fn plus(self, other: Self) -> Self { Self(self.0 + other.0) }
}
let total = Rupees::new(10.5).unwrap().plus(Rupees(4.5));
println!("{total:?} {} {:?}", total > Rupees(1.0), Rupees::new(-1.0));
```
```out
Rupees(15.0) true None
```

A **newtype** is a struct around one value. It costs nothing at run time and prevents mixing up two ids or two units.
#pit
_ => {} in every match :: You lose the warning when a case is added. List the cases.
unwrap() on an Option from outside :: It panics. Use ?, let else or unwrap_or.
bool parameters :: `send(true, false)` can't be read. Use an enum with two names.
Matching on a String directly :: Use `match s.as_str() { "a" => ... }`.
#iq
What's special about enums in Rust? :: Each variant can carry its own data. So one type can describe several alternatives exactly, and match forces me to handle all of them. Option and Result are ordinary enums.
How does Rust do without null? :: With Option. A value that can be missing has another type than one that's always there, so the compiler makes me handle the missing case. There's no extra cost for references, because None uses the null address.
What does exhaustive matching mean? :: A match has to cover all possible values. When I add a variant, the compiler shows me every place that has to be adapted. That makes changes to a large code base much safer.
What is the newtype pattern? :: A tuple struct with one field around an existing type. It gives the value its own type, so a user id can't be passed as an order id, and I can check rules in the constructor or implement foreign traits. It costs nothing at run time.
How would you model the states of an order? :: As an enum with one variant for each state, and each variant has only the data that exists in it. So impossible combinations can't be created. For a strict sequence of steps, I can also use one type for each state.
What's the difference between if let, let else and match? :: match handles all cases. if let handles one and ignores the others. let else takes the value out into the current scope, and must leave the function or the loop if the pattern doesn't fit.
#take
- Struct for "and", enum for "or".
- match covers every case, so avoid _.
- Option instead of null.
- let else for early returns.
- Newtypes for ids and units.
#check
You add a variant to an enum. What happens to a match with _ => {}? || It no longer compiles || *It compiles, and the new case is silently ignored || It panics || The compiler adds a case :: The wildcard catches everything, so you get no hint.
How much larger is Option<Box<i32>> than Box<i32>? || 8 bytes || 1 byte || *Not larger || Twice as large :: A Box is never null, so the null address stands for None.
#cards
Early return if the pattern doesn't fit :: let Some(x) = opt else { return };
Condition in a match arm :: Some(n) if n > 10 =>
Two alternatives in one arm :: 1 | 2 =>
Print with {:?} :: #[derive(Debug)]

@@ rs-errors | Error handling: Result, ? and panic
#why
There are no exceptions in Rust. Interviewers want to see `?`, hear when you use `thiserror` and when `anyhow`, and know what you think of `unwrap` in production code.
#model
A `Result` is a **sealed envelope** that contains either the answer or a letter of apology. You can't use the answer without opening it. The `?` opens it for you: with an answer it goes on, and with an apology it hands the envelope to your boss at once.
#body
```rust run
use std::num::ParseIntError;

fn sum(text: &str) -> Result<i32, ParseIntError> {
    let mut total = 0;
    for part in text.split(',') {
        total += part.trim().parse::<i32>()?;
    }
    Ok(total)
}

fn main() {
    println!("{:?}", sum("1, 2, 3"));
    match sum("1, x") {
        Ok(n) => println!("{n}"),
        Err(e) => println!("error: {e}"),
    }
}
```
```out
Ok(6)
error: invalid digit found in string
```

`expr?` means: on `Ok(v)` go on with `v`, on `Err(e)` return `Err(e.into())` from the function. The `into` converts the error, if there's a `From` implementation.

### Your own error type

```rust run
use std::{fmt, num::ParseIntError};

#[derive(Debug)]
enum ConfigError {
    Missing(&'static str),
    BadPort(ParseIntError),
}

impl fmt::Display for ConfigError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            Self::Missing(key) => write!(f, "{key} is missing"),
            Self::BadPort(e) => write!(f, "invalid port: {e}"),
        }
    }
}
impl std::error::Error for ConfigError {}
impl From<ParseIntError> for ConfigError {
    fn from(e: ParseIntError) -> Self { Self::BadPort(e) }
}

fn port(value: Option<&str>) -> Result<u16, ConfigError> {
    Ok(value.ok_or(ConfigError::Missing("PORT"))?.parse()?)
}

fn main() {
    println!("{}", port(None).unwrap_err());
    println!("{}", port(Some("80000")).unwrap_err());
}
```
```out
PORT is missing
invalid port: number too large to fit in target type
```

Nobody writes that by hand every time:

- **thiserror** creates `Display` and `From` from attributes. For **libraries**, where the caller wants to tell the errors apart.
- **anyhow** gives you one type for all errors, with `.context("read config")`. For **applications**, where you only log or show them.

### panic

A panic is for bugs: an index out of range, a broken assumption. It unwinds the thread and ends it. It's not a replacement for `Result`.

`unwrap()` and `expect()` panic on an error. They're fine in tests, in examples, and where the error is really impossible. There, `expect("the regex is valid")` says why. In a server, one `unwrap` on user input is one way to lose requests.

### Option and Result together

`opt.ok_or(err)` turns an Option into a Result, and `res.ok()` the other way. A list of results can be collected into one:

```rust run
let all: Result<Vec<i32>, _> = ["1", "2", "3"].iter().map(|s| s.parse::<i32>()).collect();
println!("{all:?}");
let (ok, bad): (Vec<_>, Vec<_>) = ["1", "x"].iter().map(|s| s.parse::<i32>()).partition(|r| r.is_ok());
println!("{} ok, {} bad", ok.len(), bad.len());
```
```out
Ok([1, 2, 3])
1 ok, 1 bad
```
#pit
unwrap on everything :: The first strange input ends the thread. Use ? and decide at the top.
Box<dyn Error> in the API of a library :: Callers can't react to a certain error. Use an enum.
Losing the context :: "No such file" without the file name helps nobody. Add .context().
let _ = might_fail(); :: The compiler warns about unused Results for a reason.
#iq
How does error handling work in Rust? :: Functions that can fail return a Result with either a value or an error. The caller has to deal with it. With the question mark operator, I pass errors up, and they're converted into my error type on the way.
What exactly does the question mark do? :: On Ok, it gives me the value. On Err, it returns from the function with that error, converted with From. It works with Option as well, where it returns None.
When do you use thiserror and when anyhow? :: thiserror for libraries and for errors the caller wants to distinguish, because I define an enum. anyhow for applications, where many kinds of errors come together and I mainly add context and log them.
When is unwrap acceptable? :: In tests, prototypes and places where failure is impossible, and there I prefer expect with a reason. Not for input, files or the network.
What's the difference between panic and Result? :: A Result is for expected failures, and the caller decides. A panic is for bugs, when going on makes no sense. It unwinds the current thread, and with panic set to abort, it ends the whole program.
How do you turn a list of Results into a Result of a list? :: With collect, and the type Result of Vec. It stops at the first error and returns it. If I want all the errors, I use partition.
#take
- Result for expected errors, panic for bugs.
- ? passes on and converts.
- thiserror for libraries, anyhow for applications.
- expect with a reason, never a silent unwrap.
- collect into Result<Vec<_>, _>.
#check
fn f() -> Option<i32> { let x: i32 = "5".parse()?; Some(x) } Why doesn't it compile? || parse can't fail || *? on a Result needs a function that returns a Result || x has the wrong type || Some is missing :: Use .parse().ok()? to turn it into an Option.
Which one fits a library that others use? || anyhow::Error || *An enum with thiserror || unwrap || panic! :: Callers can match on the variants.
#cards
Option to Result :: opt.ok_or(err)
Add context with anyhow :: .with_context(|| format!("read {path}"))
main that can use ? :: fn main() -> Result<(), Box<dyn Error>>
What ? uses to convert the error :: The From trait

@@ rs-traits | Traits and generics
#why
Traits are the interfaces of Rust, with more power. The favourite question is static or dynamic dispatch, `impl Trait` or `dyn Trait`. It shows whether you know what the compiler makes of your code.
#model
A generic function is a **tailor** who makes one suit for each customer: a perfect fit, but more fabric. `dyn Trait` is a **coat in one size** for everyone: one piece, and a small detour with every move.
#body
```rust run
trait Shape {
    fn area(&self) -> f64;
    fn describe(&self) -> String { format!("area {:.1}", self.area()) }
}
struct Circle(f64);
struct Square(f64);
impl Shape for Circle { fn area(&self) -> f64 { std::f64::consts::PI * self.0 * self.0 } }
impl Shape for Square { fn area(&self) -> f64 { self.0 * self.0 } }

fn print_one(s: &impl Shape) { println!("{}", s.describe()); }        // static

fn total(shapes: &[Box<dyn Shape>]) -> f64 { shapes.iter().map(|s| s.area()).sum() }  // dynamic

fn main() {
    print_one(&Square(2.0));
    println!("{:.2}", total(&[Box::new(Circle(1.0)), Box::new(Square(2.0))]));
}
```
```out
area 4.0
7.14
```

### Static and dynamic dispatch

| | `impl Trait`, `<T: Trait>` | `dyn Trait` |
|---|---|---|
| Decided | At compile time | At run time, through a table of functions |
| Speed | Direct call, can be inlined | One more jump |
| Code size | One copy for each type (**monomorphisation**) | One copy |
| Mixed types in a list | No | Yes |

Start with generics. Use `dyn` for lists of different types, for plugins, or to shorten compile times. Since the size isn't known, `dyn` always stands behind a pointer: `&dyn`, `Box<dyn>`, `Arc<dyn>`.

Not every trait can be used as `dyn`. A method that returns `Self` or has its own type parameters prevents it. That's called **dyn compatibility**, formerly object safety.

### Bounds

```rust run
use std::{collections::HashMap, fmt::Display, hash::Hash};

fn most_common<T>(items: &[T]) -> Option<&T>
where
    T: Eq + Hash + Ord + Display,
{
    let mut count = HashMap::new();
    for x in items { *count.entry(x).or_insert(0) += 1; }
    count.into_iter().max_by_key(|&(x, n)| (n, std::cmp::Reverse(x))).map(|(x, _)| x)
}
println!("{}", most_common(&["go", "rust", "rust"]).unwrap());
```
```out
rust
```

### Associated type or type parameter?

`Iterator` has `type Item`: each iterator has **one** kind of item. `From<T>` has a parameter, because a type can be made from **several** others.

### The traits you should know

- `Debug`, `Display`: printing for developers and for users.
- `Clone`, `Copy`, `Default`, `PartialEq`, `Eq`, `Hash`, `Ord`: mostly with `derive`.
- `From` and `Into`: implement `From`, and you get `Into` for free.
- `Deref`, `Drop`, `Iterator`, `AsRef<str>`.
- `Send`, `Sync`: for threads, set by the compiler.

### The orphan rule

You can implement a trait for a type only if the trait **or** the type is yours. Otherwise two crates could contradict each other. The way around is a newtype: `struct Wrapper(Vec<String>);`.
#pit
Box<dyn Trait> everywhere, as in Java :: Often a generic or an enum is enough, without an allocation.
Bounds on the struct :: Put them on the impl block. Otherwise every function that mentions the struct has to repeat them.
Implementing Into :: Implement From. Into comes with it.
An f64 as a key or in sort() :: It isn't Ord, because of NaN. Use total_cmp.
#iq
What's the difference between static and dynamic dispatch? :: With generics or impl Trait, the compiler creates a version for each type, and the call is direct and can be inlined. With dyn Trait, the method is looked up in a table at run time. That's slightly slower, but there's only one copy, and different types fit in one list.
What is monomorphisation? :: The compiler replaces generic code with a separate copy for each concrete type. That makes generics as fast as handwritten code. The price is longer compile times and larger programs.
How do traits differ from interfaces in Java? :: I can implement a trait for existing types, also for those from the standard library if the trait is mine. Traits can have associated types, constants and default methods, and generic bounds are checked when the generic function is written.
When do you use an associated type and when a type parameter? :: An associated type if there's exactly one sensible choice for each implementation, such as the item of an iterator. A type parameter if a type can implement the trait several times, such as From for different sources.
What is the orphan rule? :: I may only implement a trait for a type if at least one of them is defined in my crate. So two libraries can't bring conflicting implementations. I get around it with a newtype.
Why can't every trait be used as a trait object? :: The table of methods needs fixed signatures. A method that returns Self or has type parameters would be different for each type. I can exclude such a method with a bound of Self Sized.
#take
- Generics first, dyn for mixed types.
- impl Trait copies the code, dyn jumps through a table.
- Implement From, not Into.
- Associated type: exactly one choice.
- The trait or the type has to be yours.
#check
You need a Vec with circles and squares. Which type? || Vec<impl Shape> || *Vec<Box<dyn Shape>> || Vec<T> || Vec<Shape> :: Only a trait object allows different types in one list. An enum would also work.
Can you write impl Display for Vec<MyType>? || Yes || *No, neither Display nor Vec is yours || Only with unsafe || Only in main :: That's the orphan rule. Wrap the Vec in a newtype.
#cards
Return a closure or an iterator without naming it :: -> impl Fn(i32) -> i32
Several bounds :: T: Clone + Debug
Implement once, get the other for free :: From gives Into
Sort floats :: v.sort_by(|a, b| a.total_cmp(b))

@@ rs-collections | Strings, collections, closures and iterators
#why
Coding tasks in Rust are iterator tasks. You'll also be asked why there are two string types, and what `iter`, `iter_mut` and `into_iter` do. Those three are the ownership rules again, in a different coat.
#model
An iterator chain is a **recipe and not a meal**. `map` and `filter` only write down steps. Somebody has to start cooking: `collect`, `sum` or a `for` loop.
#body
### String and &str

`String` owns its text and can grow. `&str` is a view of text that belongs to someone else. Both are UTF-8, so there's no `s[0]`:

```rust run
let s = String::from("né");
println!("{} {}", s.len(), s.chars().count());
println!("{:?} {:?}", s.chars().next(), &s[0..1]);
let joined = ["a", "b"].join("-") + "!";
println!("{joined}");
```
```out
3 2
Some('n') "n"
a-b!
```

`&s[0..2]` would panic here, because byte 2 is in the middle of the é.

### Three ways to loop

| Call | Gives | Afterwards |
|---|---|---|
| `v.iter()` or `&v` | `&T` | v is still there |
| `v.iter_mut()` or `&mut v` | `&mut T` | v is changed |
| `v.into_iter()` or `v` | `T` | v is used up |

### Chains

```rust run
use std::collections::BTreeMap;

let words = ["go", "rust", "java", "rust"];
let mut count: BTreeMap<&str, u32> = BTreeMap::new();
for w in words { *count.entry(w).or_default() += 1; }
println!("{count:?}");

let long: Vec<String> = words.iter().filter(|w| w.len() > 2).map(|w| w.to_uppercase()).collect();
println!("{long:?}");

let (sum, max) = [3, 9, 4].iter().fold((0, i32::MIN), |(s, m), &x| (s + x, m.max(x)));
println!("{sum} {max}");

let pairs: Vec<_> = [1, 2, 3].windows(2).map(|w| w[0] * w[1]).collect();
println!("{pairs:?} {:?}", (1..10).step_by(4).rev().collect::<Vec<_>>());
```
```out
{"go": 1, "java": 1, "rust": 2}
["RUST", "JAVA", "RUST"]
16 9
[2, 6] [9, 5, 1]
```

They're as fast as a loop you write by hand, and often faster, because the bounds checks disappear. That's what **zero-cost abstraction** means.

### Your own iterator

```rust run
struct Fib(u64, u64);
impl Iterator for Fib {
    type Item = u64;
    fn next(&mut self) -> Option<u64> {
        let now = self.0;
        (self.0, self.1) = (self.1, self.0 + self.1);
        Some(now)
    }
}
println!("{:?}", Fib(0, 1).take_while(|&x| x < 30).filter(|x| x % 2 == 0).collect::<Vec<_>>());
```
```out
[0, 2, 8]
```

You write `next`, and get more than seventy methods for free.

### Closures

A closure captures what it uses, as gently as possible. That decides which trait it has:

- `Fn`: only reads. It can be called as often as you like.
- `FnMut`: changes something captured.
- `FnOnce`: gives something captured away. It can be called only once.

`move` forces it to take ownership, which you need for threads and when you return a closure:

```rust run
fn counter() -> impl FnMut() -> u32 {
    let mut n = 0;
    move || { n += 1; n }
}
let mut c = counter();
println!("{} {}", c(), c());
```
```out
1 2
```

### Which collection

`Vec` for nearly everything, `VecDeque` for queues, `HashMap` and `HashSet`, `BTreeMap` if you need an order, and `BinaryHeap` as a **max** heap. For a min heap, wrap the values in `std::cmp::Reverse`. The hash function of `HashMap` is safe against attacks but not the fastest.
#pit
An iterator without a consumer :: Nothing happens. The compiler warns with "iterators are lazy".
collect() between the steps :: Each one allocates a new Vec. Chain on.
v[i] in a loop :: It checks the bounds every time and can panic. Go over the items, with enumerate for the index.
HashMap order :: It's random and changes with each run. Use a BTreeMap or sort.
#iq
What's the difference between String and str? :: String owns text on the heap and can grow. A str reference is a view of text stored somewhere else, such as in a String or in the program file. I take string slices as parameters and store Strings in structs.
What's the difference between iter, iter_mut and into_iter? :: iter gives shared references, iter_mut gives mutable references, and into_iter gives the values themselves and uses the collection up. A for loop over a collection calls into_iter.
Are iterators slower than loops? :: No. The chain is compiled into one loop, and usually there are fewer bounds checks than with an index. What costs time are unnecessary collects in the middle.
What are Fn, FnMut and FnOnce? :: The three traits for closures. Fn only reads what it has captured, FnMut changes it, and FnOnce uses it up, so it can be called only once. I ask for the least strict one that's enough for my function.
What does move do in front of a closure? :: It moves everything the closure uses into it, and doesn't borrow. I need it when the closure lives longer than the current function, for example in a thread or as a return value.
Why can't you index a String? :: Because it's UTF-8, and characters have different lengths. An index would be a byte, and not a character. I use chars for characters, bytes for bytes, or a range that lies on character borders.
#take
- String owns, &str looks.
- iter borrows, into_iter uses up.
- Lazy until collect, sum or for.
- entry().or_default() for counting.
- BinaryHeap is a max heap.
#check
let v = vec![1, 2]; let w: Vec<i32> = v.into_iter().map(|x| x * 2).collect(); Can v still be used? || Yes || *No || Only for reading || Yes, it's empty :: into_iter takes the ownership. Use iter() to keep v.
let s: String = ...; Which one gives the first character? || s[0] || *s.chars().next() || s.get(0) || s.first() :: It returns an Option<char>, because the text can be empty.
#cards
Count into a map :: *map.entry(k).or_insert(0) += 1
Index and value :: v.iter().enumerate()
Min heap :: BinaryHeap<Reverse<T>>
Overlapping pairs of a slice :: v.windows(2)

@@ rs-smart | Box, Rc, RefCell and interior mutability
#why
What if a value really has two owners, or has to be changed through a shared reference? The smart pointers are the answer, and "when do you use `Rc<RefCell<T>>`?" is the question that follows.
#model
`Box` is a **storage room with one key**. `Rc` is a room with several keys: whoever returns the last one turns off the light. `RefCell` is a **guard at the door** who checks the borrowing rules when you arrive, and not already at the planning stage.
#body
| Type | Owners | Changing | Threads |
|---|---|---|---|
| `Box<T>` | One | Yes, if mutable | Yes |
| `Rc<T>` | Many | No | No |
| `Arc<T>` | Many | No | Yes |
| `Cell<T>`, `RefCell<T>` | One | Through `&` | No |
| `Mutex<T>`, `RwLock<T>` | One | Through `&` | Yes |

### Box

It puts a value on the heap. You need it for types that contain themselves, for `dyn Trait`, and for large values that are moved often:

```rust run
enum List { Cons(i32, Box<List>), Nil }
use List::{Cons, Nil};
fn sum(l: &List) -> i32 { match l { Cons(v, next) => v + sum(next), Nil => 0 } }
fn main() { println!("{}", sum(&Cons(1, Box::new(Cons(2, Box::new(Nil)))))); }
```
```out
3
```

Without the `Box`, a `List` would have to contain a `List` that contains a `List`, and its size would be infinite.

### Rc and Weak

```rust run
use std::rc::{Rc, Weak};
let a = Rc::new(String::from("shared"));
let b = Rc::clone(&a);
let w: Weak<String> = Rc::downgrade(&a);
println!("{} {}", Rc::strong_count(&a), w.upgrade().is_some());
drop(a);
drop(b);
println!("{}", w.upgrade().is_none());
```
```out
2 true
true
```

`Rc::clone` copies only the pointer and counts up. If two `Rc`s point at each other, the count never reaches zero: a **leak**. In a tree, the parent therefore has `Rc` to its children, and the child has a `Weak` to its parent.

### RefCell: rules at run time

```rust run
use std::cell::RefCell;
use std::rc::Rc;

let log = Rc::new(RefCell::new(Vec::new()));
let other = Rc::clone(&log);
other.borrow_mut().push("first");
log.borrow_mut().push("second");
println!("{:?}", log.borrow());

let _reader = log.borrow();
println!("{}", log.try_borrow_mut().is_err());
```
```out
["first", "second"]
true
```

Changing something through a shared reference is called **interior mutability**. The rules stay the same, many readers or one writer, but they're checked when the program runs. Breaking them is a panic: *already borrowed*.

Typical uses are a mock in a test that records calls through `&self`, a cache inside a struct, and graphs or user interfaces.

### Before you use Rc<RefCell<T>>

It's a tool, not a habit. Ask first: can one owner hold everything, and the others get an index? Can the change go through a function that owns the data? If you write it on every struct, you're programming Java with more characters.

`Cow<str>` is worth knowing as well: either borrowed or owned. It copies only if something has to be changed.
#pit
borrow_mut() while a borrow() is still active :: A panic at run time. Keep borrows short, in their own block.
Rc in a thread :: It doesn't compile. Use Arc.
Two Rcs in a circle :: Memory that is never freed. Make one direction Weak.
rc.clone() in reviews :: It looks expensive. Write Rc::clone(&rc) to show that only the counter changes.
#iq
When do you need a Box? :: For recursive types, whose size would otherwise be unknown, for trait objects, and for large values that I don't want to copy when they move. It has one owner and frees the value at the end.
What's the difference between Rc and Arc? :: Both count their owners. Arc uses atomic operations for that, so it can be shared between threads, and is slightly slower. Rc is only for a single thread, and the compiler makes sure of it.
What is interior mutability? :: Changing a value although I only have a shared reference. Cell and RefCell do it within one thread, Mutex, RwLock and the atomics between threads. The borrowing rules still apply, but they're checked at run time.
What happens when the rules of a RefCell are broken? :: It panics. If a borrow is active and I call borrow_mut, the program stops with already borrowed. With try_borrow_mut, I get a Result.
How do you avoid reference cycles? :: With Weak. A Weak pointer doesn't keep the value alive, and I have to upgrade it to an Option before I use it. In a tree, parents own their children, and children point back with a Weak.
How would you build a tree or graph in Rust? :: A tree with Box for the children, if nobody has to go up. For a graph, I store all nodes in a Vec and use indexes as edges. That avoids Rc and RefCell, is fast and easy to serialise.
#take
- Box: one owner, on the heap.
- Rc for one thread, Arc for many.
- RefCell checks the rules at run time.
- Weak breaks cycles.
- Try indexes before Rc<RefCell<T>>.
#check
A parent has Rc<Child>, and the child has Rc<Parent>. What happens when all outside references are gone? || Both are freed || *Neither is freed || A panic || It doesn't compile :: Each keeps the other's count at one. The way back should be Weak.
Which type lets you change a value through &self in a single thread? || Box<T> || Rc<T> || *RefCell<T> || Arc<T> :: RefCell gives mutable access and checks it at run time.
#cards
Copy only the pointer :: Rc::clone(&a)
Pointer that doesn't keep the value alive :: Weak, used with upgrade()
Shared and mutable between threads :: Arc<Mutex<T>>
Borrowed or owned, copied only if needed :: Cow<'a, str>

@@ rs-threads | Threads, Send and Sync
#why
"Fearless concurrency" is Rust's promise, and you should be able to say what's behind it: two small traits, and the ownership rules you already know. The typical task is a counter shared by several threads.
#model
Two checks at the airport. **Send** asks: "may this suitcase fly to another thread?" **Sync** asks: "may several people look into it at the same time?" The compiler does both checks before departure, and nobody gets through without them.
#body
### Moving data into a thread

```rust run
use std::thread;
let data = vec![1, 2, 3];
let handle = thread::spawn(move || data.iter().sum::<i32>());
println!("{}", handle.join().unwrap());
```
```out
6
```

The thread could live longer than the function, so it has to own its data, and that's what `move` does. `join` waits, and returns an `Err` if the thread panicked.

### Borrowing with scoped threads

```rust run
use std::thread;
let mut parts = [1, 2, 3, 4];
thread::scope(|s| {
    let (a, b) = parts.split_at_mut(2);
    s.spawn(|| a.iter_mut().for_each(|x| *x *= 10));
    s.spawn(|| b.iter_mut().for_each(|x| *x += 1));
});
println!("{parts:?}");
```
```out
[10, 20, 4, 5]
```

The scope ends only when all its threads have ended, so they may borrow.

### Sharing and changing

```rust run
use std::sync::{Arc, Mutex};
use std::thread;
let total = Arc::new(Mutex::new(0));
let handles: Vec<_> = (0..4).map(|_| {
    let total = Arc::clone(&total);
    thread::spawn(move || for _ in 0..1000 { *total.lock().unwrap() += 1; })
}).collect();
for h in handles { h.join().unwrap(); }
println!("{}", *total.lock().unwrap());
```
```out
4000
```

The `Mutex` **contains** the data. You can't forget to lock, because there's no other way in. The guard unlocks when it's dropped, so keep its scope short. `lock()` returns a Result because of **poisoning**: if a thread panics while it holds the lock, the others are told.

For a counter, `AtomicU64` is enough.

### Channels

```rust run
use std::{sync::mpsc, thread};
let (tx, rx) = mpsc::channel();
for id in 0..3 {
    let tx = tx.clone();
    thread::spawn(move || tx.send(id * 10).unwrap());
}
drop(tx);
let mut got: Vec<i32> = rx.iter().collect();
got.sort();
println!("{got:?}");
```
```out
[0, 10, 20]
```

`rx.iter()` ends when **all** senders are dropped. That's why `drop(tx)` is there. Forget it, and the program waits forever. `mpsc::sync_channel(n)` has a limit, and slows the senders down.

### Send and Sync

- `T: Send`: may be **moved** to another thread.
- `T: Sync`: may be **shared**, so `&T` is Send.

The compiler derives both. `Rc` is neither, because its counter isn't atomic. `RefCell` is Send, but not Sync. A `MutexGuard` isn't Send. If you get it wrong, the program doesn't compile:

```rust fail E0277
use std::{rc::Rc, thread};
let r = Rc::new(5);
thread::spawn(move || println!("{r}"));
```

What Rust doesn't prevent: **deadlocks**, and race conditions in your logic.

For calculations on lists, use **rayon**: `v.par_iter().map(f).sum()` uses all cores.
#pit
The guard lives too long :: `if let Some(x) = m.lock().unwrap().get(..)` can hold the lock for the whole block. Copy the value out first.
Locking twice in the same thread :: std's Mutex deadlocks or panics.
Arc<Mutex<T>> for everything :: A channel, or one thread that owns the data, is often clearer.
unsafe impl Send :: You switch off the check you chose Rust for.
#iq
How does Rust prevent data races? :: A data race needs shared access with at least one writer and no synchronisation. The borrowing rules forbid shared and mutable access at the same time, and Send and Sync extend them to threads. So such code doesn't compile.
What do Send and Sync mean? :: Send means a value may be moved to another thread. Sync means that references to it may be used by several threads. The compiler derives them from the fields. Rc is neither, Arc and Mutex are both, if their content allows it.
Why do you need both Arc and Mutex? :: Arc gives several threads shared ownership, but only reading access. Mutex allows changes, one thread at a time. Together they make data that is shared and can be changed.
What is a poisoned mutex? :: If a thread panics while holding the lock, the data may be half changed. The mutex marks that, and lock returns an error for the others. I can accept it with unwrap, or take the data anyway with into_inner.
What's the difference between thread spawn and scoped threads? :: A spawned thread can outlive its creator, so it must own its data. Threads in a scope are guaranteed to end before the scope does, so they can borrow local variables.
Does Rust prevent deadlocks? :: No. Two threads that take two locks in different orders can still wait for each other. I keep a fixed order, hold locks briefly, or use channels.
#take
- move gives the thread its data.
- thread::scope to borrow.
- The data is inside the Mutex.
- Drop the last sender, or the receiver waits forever.
- No data races, but deadlocks are still possible.
#check
Why does thread::spawn with an Rc not compile? || Rc is too slow || *Rc isn't Send, its counter isn't atomic || Rc has no clone || Threads can't own anything :: Two threads could change the count at the same time.
rx.iter() never ends, although all worker threads are done. Why? || The channel is full || *The original sender is still alive in the main thread || A worker panicked || recv is missing :: drop(tx) after cloning it for the workers.
#cards
Shared and changeable between threads :: Arc<Mutex<T>>
Threads that may borrow :: thread::scope
Counter without a lock :: AtomicU64 with fetch_add
Parallel iterators :: rayon, par_iter()

@@ rs-async | async, await and Tokio | viz=rsasync
#why
Almost every Rust backend job uses Tokio. The questions: what a future is, what happens if you block, and what a dropped future means. That last one surprises even people with years of experience.
#model
A future is a **cooking recipe with a bookmark**. Nothing happens while it lies there. A cook, the runtime, follows it until the water has to boil, puts in the bookmark, and takes the next recipe. When the water boils, the recipe goes back into the pile.
#body
`async fn` returns a **future**: a value that describes work. It does nothing until something **polls** it, with `.await` or a runtime. In JavaScript, a promise starts at once. In Rust it doesn't.

```rust run
use std::time::Duration;
use tokio::time::{sleep, Instant};

async fn load(name: &str, ms: u64) -> String {
    sleep(Duration::from_millis(ms)).await;
    format!("{name} ok")
}

#[tokio::main]
async fn main() {
    let start = Instant::now();
    let (a, b) = tokio::join!(load("user", 100), load("orders", 100));
    println!("{a}, {b}, {}", start.elapsed().as_millis() < 190);

    let task = tokio::spawn(async { 21 * 2 });
    println!("{}", task.await.unwrap());
}
```
```out
user ok, orders ok, true
42
```

- Two `.await`s in a row: one **after** the other.
- `tokio::join!`: at the same time, within the same task.
- `tokio::spawn`: a task of its own, which can run on another thread. So it needs `Send + 'static`.

The compiler turns an async function into a **state machine** with one state for each `.await`. There's no stack for each task, and that's why a task takes only a few hundred bytes. The standard library contains the trait, but no runtime. That's what Tokio is for.

### Don't block the runtime

Between two `.await`s, the task has the thread to itself. `std::thread::sleep`, a long calculation or a blocking driver stops **all** other tasks on that thread.

- Waiting: use the async version, such as `tokio::time::sleep`.
- Blocking libraries: `tokio::task::spawn_blocking(|| ...)`.
- Heavy calculations: rayon or your own threads.

### Cancelling means dropping

A future that is dropped simply doesn't go on, at any `.await`. That's how a timeout works:

```rust run
use tokio::time::{sleep, timeout, Duration};

#[tokio::main]
async fn main() {
    let slow = async { sleep(Duration::from_secs(5)).await; "done" };
    println!("{}", timeout(Duration::from_millis(20), slow).await.is_err());

    let (tx, mut rx) = tokio::sync::mpsc::channel::<i32>(8);
    tokio::spawn(async move { tx.send(1).await.unwrap(); });
    tokio::select! {
        Some(v) = rx.recv() => println!("got {v}"),
        _ = sleep(Duration::from_secs(1)) => println!("timeout"),
    }
}
```
```out
true
got 1
```

`select!` takes the first one that is ready and **drops the others**. If a dropped future had read half a message, that half is lost. Functions for which this is no problem are called **cancel safe**: `recv` is, `read_exact` isn't. Spawned tasks go on when you drop the handle. To stop them, call `abort()`.

### Locks in async code

A `std::sync::MutexGuard` must not be held across an `.await`. The compiler often says so: *future cannot be sent between threads*. Keep the lock in a small block without `.await`. Only if you really have to hold it while waiting, use `tokio::sync::Mutex`, which is slower.

### Async in traits

`async fn` in traits works since Rust 1.75, but such a trait can't be used as `dyn` directly. For `dyn`, the `async-trait` crate still helps.
#pit
Calling an async function without .await :: Nothing happens. The compiler warns: futures do nothing unless polled.
Awaiting in a loop :: The requests run one after the other. Use join_all, a JoinSet or buffer_unordered with a limit.
std::thread::sleep in async code :: The whole worker thread sleeps.
spawn without keeping the handle :: Panics and errors are lost. Use a JoinSet.
#iq
What is a future in Rust? :: A value that describes asynchronous work. It's lazy: it only makes progress when it's polled, which the runtime does when I await it. The compiler builds it as a state machine with one state for each await.
Why do you need a runtime such as Tokio? :: The language only has the syntax and the trait. Someone has to poll the futures, wait for the network and timers, and distribute tasks over threads. Tokio does that, and also brings sockets, channels and locks.
What's the difference between join and spawn? :: join runs several futures at the same time within one task, and they may borrow local data. spawn creates an independent task that can run on another thread, so it must own its data and be Send. It goes on even if I don't wait for it.
What happens if you block in an async function? :: The worker thread can't run other tasks during that time, so unrelated requests get slow. I use async libraries, and for blocking calls spawn_blocking.
How does cancellation work in async Rust? :: A future is cancelled by dropping it, and then it never continues after its current await. select and timeout do that. So I have to think at every await about what happens if the rest never runs, for example half-written data.
Why mustn't you hold a standard mutex guard across an await? :: The task can be paused with the lock taken, and another task on the same thread then waits for it forever. The guard also isn't Send. I take what I need, drop the guard, and await afterwards.
#take
- Futures are lazy until they're awaited.
- join! together, spawn independently.
- Never block a worker thread.
- Dropping is cancelling.
- No std lock across an .await.
#check
let a = fetch(1); let b = fetch(2); a.await; b.await; (both are async fn). How do they run? || At the same time || *One after the other || Not at all || In two threads :: A future only starts when it's awaited. Use join!.
In select!, one branch is ready. What happens to the other futures? || They go on in the background || *They're dropped || They're awaited next || They panic :: Dropping cancels them. So they should be cancel safe.
#cards
Run a blocking function :: tokio::task::spawn_blocking(f)
Time limit for a future :: tokio::time::timeout(d, fut)
Many tasks, results as they finish :: JoinSet
Future needed on another thread :: Send + 'static

@@ rs-unsafe | Unsafe, macros and zero-cost abstractions
#why
For system-level jobs, you'll be asked what `unsafe` allows and what it doesn't switch off. Macros come up because you use them from the first line, `println!`, and derive them in every project.
#model
`unsafe` is the **signature on a form**. Normally the compiler checks. With your signature you say: "I have checked this myself". The rules are still the same. Only who is responsible has changed.
#body
### What unsafe allows

Exactly five things more:

1. Read or write through a **raw pointer**, `*const T` or `*mut T`.
2. Call an `unsafe` function, including C functions.
3. Use a mutable static variable.
4. Implement an unsafe trait, such as `Send`.
5. Read a field of a union.

The borrow checker **stays on**. References must still be valid, aligned and not aliased. If you break the rules, it's **undefined behaviour**, and the compiler may do anything.

```rust run
fn split(v: &mut [i32], mid: usize) -> (&mut [i32], &mut [i32]) {
    let len = v.len();
    let p = v.as_mut_ptr();
    assert!(mid <= len);
    // SAFETY: mid is within the slice, and the two halves don't overlap.
    unsafe {
        (std::slice::from_raw_parts_mut(p, mid), std::slice::from_raw_parts_mut(p.add(mid), len - mid))
    }
}
fn main() {
    let mut a = [1, 2, 3, 4];
    let (x, y) = split(&mut a, 1);
    x[0] = 9;
    y[2] = 8;
    println!("{a:?}");
}
```
```out
[9, 2, 3, 8]
```

Good practice: keep the unsafe block small, hide it behind a **safe function**, write a `// SAFETY:` comment that says why it's correct, and run the tests with **Miri**, which finds undefined behaviour. In the 2024 edition, an `unsafe fn` also needs an `unsafe` block inside.

### Talking to C

```rust run
unsafe extern "C" {
    safe fn abs(n: i32) -> i32;
}
fn main() { println!("{}", abs(-5)); }
```
```out
5
```

For real libraries, `bindgen` creates the declarations from the C headers. To offer Rust to Python, use **PyO3**, and for the browser `wasm-bindgen`.

### Macros

**Declarative** macros work with patterns, before the types are known:

```rust run
macro_rules! map {
    ($($k:expr => $v:expr),* $(,)?) => {{
        let mut m = std::collections::BTreeMap::new();
        $( m.insert($k, $v); )*
        m
    }};
}
fn main() { println!("{:?}", map! { "a" => 1, "b" => 2 }); }
```
```out
{"a": 1, "b": 2}
```

**Procedural** macros are small Rust programs that produce code: `#[derive(Serialize)]`, `#[tokio::main]`, `sqlx::query!`. They're powerful, and they cost compile time. `cargo expand` shows the result.

Write a function first, then a generic, and a macro only if neither is enough, for example for a variable number of arguments.

### What zero-cost means

You don't pay for what you don't use, and you couldn't write it better by hand. Iterators become loops, a newtype disappears, `Option<&T>` is one pointer, and generics become direct calls. It doesn't mean free in every respect: you pay with compile time.

### Speed in practice

Always measure with `--release`, since a debug build can be 10 to 50 times slower. Use **criterion** for benchmarks and `cargo flamegraph` for profiles. The usual gains are fewer clones, fewer allocations, `with_capacity`, and a faster hash function.
#pit
"unsafe turns the borrow checker off" :: It doesn't. It only allows five extra things.
unsafe for speed without measuring :: The bounds check is rarely the problem, and iterators avoid it anyway.
static mut :: Nearly always wrong. Use an atomic, a Mutex or OnceLock.
A benchmark in debug mode :: It says nothing about your program.
#iq
What does unsafe allow, and what not? :: Five extra things: dereferencing raw pointers, calling unsafe functions, using mutable statics, implementing unsafe traits and reading unions. The borrow checker and the type checks stay on, and I'm responsible for the rules the compiler can't check.
When do you write unsafe code? :: When I call C, work directly with hardware, or build a data structure that the borrow checker can't express. I keep it small, wrap it in a safe function, explain why it's sound, and test it with Miri.
What is undefined behaviour? :: A broken rule after which the compiler guarantees nothing, such as a dangling reference, a data race or two mutable references to the same place. It may seem to work and fail after the next update. Safe Rust can't cause it.
What kinds of macros are there? :: Declarative macros with macro_rules, which match patterns and insert code. And procedural macros, which are Rust functions on tokens: derive, attribute and function-like macros.
What does zero-cost abstraction mean? :: That a comfortable construct is compiled to the same machine code as the version written by hand. Iterators, newtypes and generics are examples. The cost appears in compile time, not at run time.
How do you call a C library from Rust? :: I declare the functions in an unsafe extern block, or generate them with bindgen, and write a safe wrapper that checks the arguments and owns the resources with Drop. Strings are converted with CString and CStr.
#take
- Five extra powers, the same rules.
- Small unsafe block, safe function around it, SAFETY comment.
- Miri finds undefined behaviour.
- Macro only if a function or a generic isn't enough.
- Measure with --release.
#check
Inside an unsafe block, you create two &mut to the same variable and use both alternately. What is that? || Allowed, it's unsafe || *Undefined behaviour || Always a panic || Slower code :: The aliasing rule also applies in unsafe code.
Which tool finds undefined behaviour in your tests? || clippy || rustfmt || *Miri || cargo audit :: Miri interprets the program and checks each memory access.
#cards
Comment in front of an unsafe block :: // SAFETY: why it's correct
See what a macro creates :: cargo expand
Global value that is set once :: OnceLock or LazyLock
Rust functions for Python :: PyO3

@@ rs-cargo | Cargo, crates and testing
#why
Tooling is one of the reasons people love Rust. Practical questions are about features and workspaces, where tests live, and what you run in your CI.
#model
Cargo is the **caretaker of the building**: builds, tests, documentation, dependencies and releases, all with one key. In other languages you need five tools for it and a discussion about each of them.
#body
### The words

- **Package:** a folder with a `Cargo.toml`.
- **Crate:** what the compiler translates at once: one library, and any number of programs.
- **Module:** `mod` within a crate. Everything is private until you write `pub`. `pub(crate)` stays inside the crate.
- **Workspace:** several packages with one `Cargo.lock` and one `target` folder.

### Tests

```rust test
/// Adds two numbers.
///
/// ```
/// assert_eq!(mylib::add(2, 2), 4);
/// ```
pub fn add(a: i32, b: i32) -> i32 { a + b }

fn halve(n: i32) -> Result<i32, String> {
    if n % 2 == 0 { Ok(n / 2) } else { Err(format!("{n} is odd")) }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn adds() { assert_eq!(add(2, 3), 5, "two plus three"); }

    #[test]
    fn halves() -> Result<(), String> {
        assert_eq!(halve(8)?, 4);
        assert!(halve(3).unwrap_err().contains("odd"));
        Ok(())
    }

    #[test]
    #[should_panic(expected = "overflow")]
    fn overflows() { add(i32::MAX, 1); }
}
```

- **Unit tests** are in the same file, in a `tests` module. They can test private functions, and they're compiled only for testing.
- **Integration tests** are in the `tests/` folder and see only the public interface.
- **Doc tests** run the examples in the comments, so the documentation can't get out of date.

Tests run in parallel. `cargo test halves` runs some of them, and `-- --nocapture` shows the output. **cargo-nextest** is faster. **proptest** creates random inputs, **insta** compares snapshots, and **mockall** makes mocks from traits. Most people write a small fake by hand.

### Integer overflow

In a debug build, an overflow **panics**. In a release build, it wraps around. Say what you want: `checked_add`, `saturating_add` or `wrapping_add`.

### Features

Optional parts of a crate, switched on at build time: `tokio = { version = "1", features = ["full"] }`. Features are **added up**: if one dependency switches one on, it's on for all. So a feature may only add something and never take something away.

### Versions

`serde = "1.0.200"` means at least that version, and below 2.0. `Cargo.lock` fixes the exact versions. An **edition** (2015, 2018, 2021, 2024) may change the language, and crates with different editions work together. A new stable Rust comes every six weeks.

### In your CI

```
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo nextest run && cargo test --doc
cargo deny check
```

`clippy` has hundreds of hints. `cargo deny` and `cargo audit` report known vulnerabilities and licences.

### Slow builds

Use `cargo check` while you write. Split large crates, remove unused features, and cache `target` in the CI, for example with sccache.
#pit
Measuring or deploying a debug build :: Use --release.
Tests that depend on each other :: They run in parallel, in any order.
A feature that switches something off :: With two users of the crate, one of them gets a surprise.
unwrap in the code because "the tests pass" :: clippy has a lint, unwrap_used, for strict projects.
#iq
What's the difference between a package, a crate and a module? :: A package is a folder with a Cargo toml and contains one or more crates. A crate is a library or a program, and the unit the compiler works on. Modules organise the code within a crate and control what is visible.
Where do you put tests in Rust? :: Unit tests go into a test module in the same file, so they can reach private functions. Integration tests go into the tests folder and use only the public interface. Examples in the documentation are run as well.
What are features in Cargo? :: Switches for optional code and dependencies at build time. They're combined over the whole dependency tree, so they may only add things. I use them, for example, for an optional serde support.
What happens on integer overflow? :: In debug builds it panics, in release builds it wraps around. If overflow is possible, I use the checked, saturating or wrapping methods and make the intention visible.
What's an edition? :: A named set of language changes that a crate opts into, such as 2021 or 2024. Crates of different editions can be used together, so the language can develop without breaking old code.
What does your CI run for a Rust project? :: Formatting, clippy with warnings as errors, all tests including the doc tests, and a check of the dependencies for known vulnerabilities. For libraries, also the oldest supported Rust version.
#take
- Unit tests in the file, integration tests in tests/.
- Doc examples are tests.
- Overflow: panic in debug, wraps in release.
- Features only add.
- fmt, clippy, test, deny in the CI.
#check
let x: u8 = 255; let y = x + n; with n = 1 at run time, in a release build. What is y? || 256 || *0 || It panics || 255 :: Release builds wrap around by default. Use checked_add to notice it.
Where can a test call a private function? || In tests/ || *In a mod tests in the same file || In a doc test || Nowhere :: A child module can see the private items of its parent.
#cards
Check without building :: cargo check
Visible only inside the crate :: pub(crate)
Code only for tests :: #[cfg(test)]
Add and notice an overflow :: a.checked_add(b)

@@ rs-output | Does it compile? What does it print?
#why
In other languages the question is "what does it print?". In Rust it starts earlier: "does it compile, and if not, why?". The same few rules are behind nearly all of these snippets.
#model
Play the compiler: go down line by line and keep a **list of who owns what, and which borrows are still in use**. If a line contradicts the list, you've found the answer.
#body
Cover the answer, decide, and then look.

### 1. A match that takes something out

```rust fail E0382
let name = Some(String::from("Asha"));
if let Some(n) = name { println!("{n}"); }
println!("{name:?}");
```

The pattern moved the `String` out of `name`. Write `if let Some(n) = &name`.

### 2. Shadowing

```rust run
let x = 5;
let x = x * 2;
{
    let x = "inner";
    print!("{x} ");
}
println!("{x}");
```
```out
inner 10
```

`let` with the same name makes a new variable, even with another type. The old one is only hidden.

### 3. Temporary values

```rust fail E0716
let s: &str = String::from("temp").as_str();
println!("{s}");
```

The `String` is dropped at the end of the first line. Store it in a variable first.

### 4. Changing while looping

```rust fail E0502
let mut v = vec![1, 2, 3];
for x in &v { if *x == 2 { v.push(4); } }
```

The loop borrows `v`. Collect the additions and add them afterwards, or use `retain` to remove.

### 5. A block is a value

```rust run
let n = { let a = 2; a * 3 };
let unit = { 5; };
println!("{n} {unit:?}");
```
```out
6 ()
```

Without the semicolon, the last expression is the value. With it, the block gives `()`. That's the reason for many errors that say *expected i32, found ()*.

### 6. The order of dropping

```rust run
struct D(&'static str);
impl Drop for D { fn drop(&mut self) { print!("{} ", self.0); } }
fn main() {
    let _ = D("underscore");
    let _a = D("a");
    let b = D("b");
    drop(b);
    print!("end ");
}
```
```out
underscore b end a 
```

`_` keeps nothing, so the value is dropped at once. `_a` is a real variable.

### 7. A closure that borrows

```rust fail E0502
let mut count = 0;
let mut add = || count += 1;
println!("{count}");
add();
```

`add` borrows `count` mutably until its last call. Print after that, and it works.

### 8. Copy and references in a loop

```rust run
let mut a = [1, 2, 3];
for mut x in a { x *= 10; }
println!("{a:?}");
for x in &mut a { *x *= 10; }
println!("{a:?}");
```
```out
[1, 2, 3]
[10, 20, 30]
```

An array of integers is `Copy`, so the first loop works on a copy.

### 9. Integers

```rust run
println!("{} {}", -7 / 2, -7 % 2);
println!("{} {}", 300_i32 as u8, -1_i32 as u32);
println!("{} {}", f64::NAN == f64::NAN, (3.99_f64) as i32);
```
```out
-3 -1
44 4294967295
false 3
```

`as` cuts off without asking. Use `u8::try_from(300)` if you want an error.

### 10. Two strings

```rust run
let a = String::from("a");
let b = String::from("b");
let c = a + &b;
println!("{c} {b}");
```
```out
ab b
```

`+` takes `a` and appends to it. So `a` is gone, and `b` is still there. With `format!("{a}{b}")`, both stay.
#pit
Saying only "borrow checker" :: Name the two borrows, and say which one is still in use.
Assuming a borrow lasts until the end of the block :: It ends after its last use.
Forgetting Copy :: Integers, chars and shared references are copied, not moved.
Overlooking a semicolon at the end :: It turns the value into ().
#iq
Why does a match on an Option of String sometimes make the variable unusable? :: Because the pattern moves the String out of the Option. If I match on a reference, the pattern borrows, and I can go on using the variable.
What's the difference between shadowing and mutating? :: Shadowing creates a new variable with the same name, possibly with another type, and the old one still exists. Mutating changes the value of the same variable and needs mut.
What does a semicolon at the end of a function do? :: It turns the last expression into a statement, and the function then returns the unit type. If another type is declared, the compiler reports a mismatch.
What's the difference between let underscore and let underscore name? :: A plain underscore doesn't bind, so the value is dropped immediately. A name that starts with an underscore is a normal variable without a warning and lives until the end of the block. That matters for lock guards.
What does the as operator do with values that don't fit? :: It cuts off the upper bits for integers. Floats are rounded towards zero and limited to the range of the target type. There's no error, so I use try_from when the value comes from outside.
Why can you add a String and a string slice, but not two Strings? :: The plus operator takes ownership of the left String and a string slice on the right. So I pass a reference to the second one. For several parts, the format macro is easier to read.
#take
- List the owners and the active borrows.
- Patterns can move.
- A borrow ends after its last use.
- _ drops at once, _name doesn't.
- as cuts off silently.
#check
let s = String::from("x"); let f = move || println!("{s}"); f(); println!("{s}"); What happens? || x is printed twice || *It doesn't compile || A panic || x is printed once :: move took s into the closure.
let v: Vec<i32> = Vec::new(); let m = v.iter().max(); What is m? || 0 || A panic || *None || i32::MIN :: max returns an Option, because there may be no elements.
#cards
Error E0716 :: A temporary value is dropped while it's borrowed
Convert and notice a loss :: u8::try_from(n)
-7 / 2 in Rust :: -3, rounded towards zero
Remove items in place :: v.retain(|x| condition)

@@ rs-coding | Rust coding round: patterns and ready tools
#why
A linked list is an easy exercise in most languages, and a hard one in Rust. Know which tasks are awkward, have a pattern ready for each, and use the time for the algorithm.
#model
Rust is a **strict co-driver**. They won't let you start without a seat belt, but after that they don't say much. Plan who owns the data before you drive off, and the rest of the trip is quiet.
#body
### The tools by heart

```rust run
use std::cmp::Reverse;
use std::collections::{BinaryHeap, HashMap, HashSet, VecDeque};

let mut v = vec![("Ravi", 30), ("Asha", 25), ("Zoya", 30)];
v.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(b.0)));
println!("{v:?}");

let mut heap = BinaryHeap::from([Reverse(5), Reverse(2)]);
heap.push(Reverse(1));
println!("{:?}", heap.pop().map(|Reverse(x)| x));

let mut queue = VecDeque::from([1, 2]);
queue.push_back(3);
println!("{:?} {}", queue.pop_front(), queue.len());

let seen: HashSet<char> = "hello".chars().collect();
println!("{}", seen.len());

let digits: u32 = "a1b2".chars().filter_map(|c| c.to_digit(10)).sum();
println!("{digits}");
```
```out
[("Ravi", 30), ("Zoya", 30), ("Asha", 25)]
Some(1)
Some(1) 2
4
3
```

### Two sum

```rust run
use std::collections::HashMap;
fn two_sum(nums: &[i32], target: i32) -> Option<(usize, usize)> {
    let mut seen = HashMap::new();
    for (i, &n) in nums.iter().enumerate() {
        if let Some(&j) = seen.get(&(target - n)) { return Some((j, i)); }
        seen.insert(n, i);
    }
    None
}
fn main() { println!("{:?}", two_sum(&[2, 7, 11, 15], 9)); }
```
```out
Some((0, 1))
```

### Linked lists: take() is the key

```rust run
#[derive(Debug)]
struct Node { val: i32, next: Option<Box<Node>> }

fn reverse(mut head: Option<Box<Node>>) -> Option<Box<Node>> {
    let mut done = None;
    while let Some(mut node) = head {
        head = node.next.take();     // take the rest out, leave None
        node.next = done;
        done = Some(node);
    }
    done
}

fn main() {
    let mut list = None;
    for v in [3, 2, 1] { list = Some(Box::new(Node { val: v, next: list })); }
    let mut r = reverse(list);
    while let Some(n) = r { print!("{} ", n.val); r = n.next; }
    println!();
}
```
```out
3 2 1 
```

`Option::take` gives you the value and leaves `None`, so nobody has to own something twice. It solves nearly every linked list task.

### Trees

```rust run
struct Tree { val: i32, left: Option<Box<Tree>>, right: Option<Box<Tree>> }
fn depth(t: &Option<Box<Tree>>) -> usize {
    match t {
        None => 0,
        Some(n) => 1 + depth(&n.left).max(depth(&n.right)),
    }
}
fn leaf(v: i32) -> Option<Box<Tree>> { Some(Box::new(Tree { val: v, left: None, right: None })) }
fn main() {
    let t = Some(Box::new(Tree { val: 1, left: leaf(2), right: None }));
    println!("{}", depth(&t));
}
```
```out
2
```

LeetCode uses `Option<Rc<RefCell<TreeNode>>>`. There you write `node.borrow().left.clone()`, and the clone copies only a pointer.

### Grids

Indexes are `usize`, which can't be negative. So go through the neighbours like this:

```rust run
fn neighbours(r: usize, c: usize, rows: usize, cols: usize) -> Vec<(usize, usize)> {
    [(0, 1), (1, 0), (0, -1), (-1, 0)].into_iter()
        .filter_map(|(dr, dc)| Some((r.checked_add_signed(dr)?, c.checked_add_signed(dc)?)))
        .filter(|&(r, c)| r < rows && c < cols)
        .collect()
}
fn main() { println!("{:?}", neighbours(0, 0, 2, 2)); }
```
```out
[(0, 1), (1, 0)]
```

### Design tasks

A cache with expiry, a token bucket, or a thread pool with a channel. For each, say first who owns the state: a struct with `&mut self` if there's one thread, `Arc<Mutex<...>>` if there are several. And pass the time in as a parameter, so that the tests don't have to wait.
#pit
usize subtraction :: `i - 1` with i = 0 panics in debug builds. Use checked_sub, or count differently.
Fighting with lifetimes under time pressure :: Clone or use indexes, say that you would improve it, and go on.
A doubly linked list with Rc and RefCell :: Offer a Vec with indexes. It's shorter and faster.
chars().nth(i) in a loop :: Each call starts at the beginning, so it's O(n²). Collect into a Vec<char> or use bytes.
#iq
Why are linked lists hard in Rust? :: Because each node has exactly one owner, and changing the links needs several of them at the same time. For a singly linked list, Option of Box with take works well. For a doubly linked one, I'd use a Vec with indexes, or Rc with Weak.
What does Option take do? :: It takes the value out of an Option behind a mutable reference and leaves None in its place. So I can move something out of a struct without leaving a hole.
How do you implement a min-heap? :: With the BinaryHeap from the standard library, which is a max heap. I wrap the values in Reverse, or implement Ord for my own type in the other direction.
How would you represent a graph? :: As an adjacency list: a Vec of Vecs with indexes, or a HashMap if the nodes have names. The nodes are in one Vec, and the edges are indexes, so there's no problem with ownership.
How do you deal with the borrow checker in a coding interview? :: I decide early who owns the data, and use indexes or small clones where borrowing gets complicated. I say that I'd measure and improve it later. A correct solution matters more than a clever lifetime.
How do you sort by several keys? :: With sort_by and then on the comparisons, or with sort_by_key and a tuple. For a descending key inside the tuple, I use Reverse.
#take
- take() for lists, indexes for graphs.
- Reverse for a min-heap.
- sort_by with then.
- usize doesn't go below zero.
- Decide first who owns the data.
#check
You need the smallest item again and again. Which type? || BinaryHeap<i32> || *BinaryHeap<Reverse<i32>> || Vec<i32> || BTreeMap<i32, i32> with pop_last :: BinaryHeap gives the largest first, and Reverse turns the order around.
node.next is an Option<Box<Node>> behind &mut node. How do you move it out? || node.next || node.next.clone() || *node.next.take() || &node.next :: You can't move out of a reference, but take leaves None behind.
#cards
Subtract without going below zero :: a.checked_sub(b) or a.saturating_sub(b)
Count letters :: for c in s.chars() { *m.entry(c).or_insert(0) += 1 }
String to Vec of characters :: s.chars().collect::<Vec<char>>()
Sort descending by one key :: v.sort_by_key(|x| Reverse(x.score))
