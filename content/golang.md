@@ go-basics | Types, zero values and defer
#why
Go interviews start with small things that say a lot: what a variable contains before you set it, what `:=` does inside an `if`, and in which order deferred calls run. The language is small, so the details are asked more often.
#model
Go is a **toolbox with few tools, each in its fixed place**. There's one kind of loop, one way to format code, and every variable starts with a useful value. You spend less time on choosing, and more on reading what's there.
#body
### Every type has a zero value

```go run
var n int
var s string
var p *int
var m map[string]int
fmt.Printf("%d %q %v %v %d\n", n, s, p, m == nil, len(m))
```
```out
0 "" <nil> true 0
```

There's no "undefined". A good type is useful with its zero value: `var mu sync.Mutex` and `var buf bytes.Buffer` work without a constructor.

### Short declarations, and shadowing

`:=` declares and assigns. In an inner block it creates a **new** variable, even if the name already exists:

```go run
x := 1
if true {
	x := 2
	x++
}
fmt.Println(x)
```
```out
1
```

This bites most often with `err`. `go vet` and your editor can warn about it.

### One loop

```go run
for i := range 3 {
	fmt.Print(i, " ")
}
for i, c := range "hé!" {
	fmt.Print(i, string(c), " ")
}
fmt.Println(len("hé!"))
```
```out
0 1 2 0h 1é 3! 4
```

A string is a slice of **bytes**. `range` goes through it by **rune**, a Unicode code point, so the index jumps from 1 to 3. Use `utf8.RuneCountInString(s)` to count characters.

Since Go 1.22 the loop variable is new in every round. In older code, closures and goroutines in a loop all saw the last value.

### defer

`defer` runs a call when the **function** returns, in reverse order. The arguments are evaluated at once:

```go run
func main() {
	for i := 1; i <= 3; i++ {
		defer fmt.Print(i, " ")
	}
	x := 10
	defer fmt.Print("x=", x, " ")
	x = 20
	fmt.Print("end ")
}
```
```out
end x=10 3 2 1 
```

Put the `defer` right after the line that opened something: `defer f.Close()`. Inside a loop it waits until the function ends, so files pile up. Move the body of the loop into its own function.

### Constants and iota

```go run
type Status int

const (
	Open Status = iota
	Paid
	Shipped
)

func main() { fmt.Println(Open, Paid, Shipped) }
```
```out
0 1 2
```

### Exported or not

A name that starts with a capital letter is visible outside its package. That's the whole access system. Code in a folder called `internal` can only be imported from the same module.
#pit
Shadowed err :: `if x, err := f(); ...` creates a new err. The outer one stays nil.
defer in a loop :: Nothing is closed until the function returns.
s[i] on text :: It gives a byte, not a character. Use range or []rune.
Writing to a nil map :: Reading works and gives zero values, writing panics. Use make.
#iq
What are zero values in Go? :: The value a variable has without being set: 0 for numbers, an empty string, false, and nil for pointers, slices, maps, channels, functions and interfaces. Structs have the zero value of each field. So nothing is ever uninitialised.
What's the difference between var and the short declaration? :: var works everywhere and can declare without a value. The short form only works inside functions, takes the type from the value, and declares a new variable in the current block, which can hide one from outside.
How does defer work? :: The call runs when the surrounding function returns, also after a panic. Several deferred calls run in reverse order. Their arguments are evaluated at the moment of the defer, not when they run.
What is a rune? :: An alias for int32 that holds one Unicode code point. Strings are bytes in UTF-8, so one rune can take one to four bytes. Ranging over a string gives runes, indexing gives bytes.
Does Go have classes, inheritance and exceptions? :: No. It has structs with methods, interfaces, and embedding for reuse. Errors are ordinary return values. There is panic, but it's meant for bugs, not for normal errors.
How does Go control what is visible outside a package? :: By the first letter. Capitalised names are exported, others are private to the package. A folder named internal can only be imported by code within the same module tree.
#take
- Everything has a zero value.
- := can hide an outer variable.
- defer: reverse order, arguments evaluated at once.
- Strings are bytes, range gives runes.
- Capital letter means exported.
#check
for i := 0; i < 3; i++ { defer fmt.Print(i) } What is printed when the function returns? || 012 || *210 || 333 || 000 :: The arguments are fixed at each defer, and the calls run in reverse.
What does len("né") return? || 2 || *3 || 4 || 1 :: é takes two bytes in UTF-8, and len counts bytes.
#cards
Zero value of a map, slice or pointer :: nil
Count characters in a string :: utf8.RuneCountInString(s)
Loop from 0 to n-1 :: for i := range n
Code that only your module may import :: A folder named internal

@@ go-slices | Slices, arrays and maps | viz=goslice
#why
"What does append do?" is the question for Go, like HashMap is for Java. People who only know that a slice is "like a list" get the next three questions wrong, because two slices can share the same memory.
#model
An array is a **row of parking spaces**. A slice is a **note** that says: "start at space 3, 2 cars, room for 5". Copying the note doesn't copy the cars. And if the row is full, `append` rents a longer row somewhere else and writes a new note.
#body
A slice is a small struct with three fields: a **pointer** to an array, a **length** and a **capacity**. An array such as `[3]int` has a fixed size that is part of its type, and it's copied on assignment.

### Two slices, one array

```go run
a := []int{1, 2, 3, 4, 5}
b := a[1:3]
fmt.Println(b, len(b), cap(b))
b[0] = 99
b = append(b, 77)
fmt.Println(a)
```
```out
[2 3] 2 4
[1 99 3 77 5]
```

`b` shares the array of `a`. It had room for 4, so `append` wrote **into** `a`. To prevent that, limit the capacity with a third index, `a[1:3:3]`, or copy with `slices.Clone(b)`.

### What append returns

If there's room, `append` uses the same array. If not, it allocates a larger one, copies, and returns a slice that points there. So always write `s = append(s, x)`. Small slices roughly double, and large ones grow by about a quarter.

```go run
func add(s []int) { s = append(s, 4); s[0] = 100 }

func main() {
	s := []int{1, 2, 3}
	add(s)
	fmt.Println(s)
}
```
```out
[1 2 3]
```

The function got a copy of the note. Its `append` moved to a new array, and the change was made there. With spare capacity, `s[0]` would have changed for the caller too. Return the slice to be safe.

If you know the size, say so: `make([]int, 0, n)` saves all the copying.

### nil or empty

`var s []int` is nil, and `[]int{}` isn't. Both have length 0, and `append` and `range` work with both. They differ in JSON: nil becomes `null`, and empty becomes `[]`. Check with `len(s) == 0`.

### Maps

```go run
m := map[string]int{"a": 1}
v, ok := m["b"]
fmt.Println(v, ok)
m["a"]++
delete(m, "zzz")
fmt.Println(len(m), slices.Sorted(maps.Keys(m)))
```
```out
0 false
1 [a]
```

- The order of a map is **random on purpose**. Sort the keys if you need an order.
- `v, ok` tells a missing key from a zero value.
- Maps aren't safe for several goroutines. A write during another access ends the program with "concurrent map writes", and you can't recover from that.
- You can't take the address of a map value, so `m["a"].count++` on a struct doesn't compile. Store pointers, or write the whole struct back.

### A small memory leak

`return big[:10]` keeps the whole large array alive, because the small slice still points at it. Return a clone.
#pit
append(s, x) without using the result :: The compiler refuses it on its own, but `t := append(s, x)` can overwrite data that s shares.
make([]int, n) and then append :: You get n zeros first. Use `make([]int, 0, n)`.
Relying on the order of a map :: It changes from run to run.
Passing an array and expecting changes :: Arrays are copied. Pass a slice or a pointer.
#iq
What is a slice internally? :: A small header with a pointer to an underlying array, a length and a capacity. Assigning or passing it copies only the header, so both copies see the same elements.
What's the difference between an array and a slice? :: An array has a fixed size that belongs to its type, and it's a value, so it's copied. A slice is a flexible view of an array. In practice I use slices nearly always.
What happens when you append to a full slice? :: Go allocates a larger array, copies the elements, adds the new one and returns a slice that points to the new array. Other slices keep pointing to the old one. That's why I always assign the result.
Why can changing one slice change another? :: Because both can point to the same array. It happens after slicing, and also with append if there is spare capacity. I use slices Clone, or a three-index slice, to separate them.
What's the difference between a nil slice and an empty slice? :: A nil slice has no array, an empty one has length zero but isn't nil. Length, range and append behave the same. In JSON, nil becomes null and empty becomes an empty list.
Are maps safe for concurrent use? :: No. A write at the same time as another access stops the program. I protect the map with a mutex, or let one goroutine own it. sync.Map is for special cases, such as keys that are written once and read often.
#take
- A slice is pointer, length and capacity.
- s = append(s, x), always.
- Slices can share memory. Clone to separate.
- make([]T, 0, n) when you know the size.
- Map order is random, and maps need a lock.
#check
s := make([]int, 3); s = append(s, 1). What is s? || [1] || [1 0 0] || *[0 0 0 1] || [0 0 1] :: The slice already has three zeros, and append adds after them.
a := []int{1,2,3}; b := a[:2]; b = append(b, 9). What is a? || [1 2 3] || *[1 2 9] || [1 2 3 9] || [9 2 3] :: b has capacity 3, so the append writes into the shared array.
#cards
The three parts of a slice :: Pointer, length, capacity
Independent copy of a slice :: slices.Clone(s)
Limit the capacity when slicing :: a[low:high:max]
Is the key there? :: v, ok := m[key]

@@ go-structs | Structs, methods and interfaces
#why
Interfaces in Go work differently from Java: nobody says "implements". The best known trap of the language is here as well, an error that is nil and yet isn't equal to nil.
#model
An interface in Go is a **job advertisement that lists the skills**. Whoever has the skills can do the job. Nobody has to have read the advertisement before. So the one who needs the help writes it, not the one who offers it.
#body
### Value or pointer receiver

```go run
type Account struct{ balance int }

func (a Account) AddCopy(n int) { a.balance += n }
func (a *Account) Add(n int)    { a.balance += n }

func main() {
	acc := Account{}
	acc.AddCopy(10)
	acc.Add(5)
	fmt.Println(acc.balance)
}
```
```out
5
```

A value receiver gets a copy. Use a **pointer receiver** when the method changes the struct, when the struct is large, or when it contains a mutex. And don't mix both kinds on one type.

### Interfaces are satisfied silently

```go run
type Notifier interface{ Notify(msg string) error }

type Email struct{ to string }

func (e Email) Notify(msg string) error {
	fmt.Println("mail to", e.to+":", msg)
	return nil
}

func alert(n Notifier) { n.Notify("disk full") }

func main() { alert(Email{"ops@example.com"}) }
```
```out
mail to ops@example.com: disk full
```

`Email` never mentions `Notifier`. So define small interfaces **where you use them**, with one or two methods, and return concrete types. "Accept interfaces, return structs." The standard library lives from it: `io.Reader` has one method, and files, network connections and strings all fit.

If the methods have pointer receivers, only `*Email` satisfies the interface, and `Email` doesn't.

### The nil that isn't nil

An interface value has two parts: a **type** and a **value**. It's nil only if both are.

```go run
type MyErr struct{}

func (*MyErr) Error() string { return "my error" }

func find() error {
	var e *MyErr
	return e
}

func main() {
	err := find()
	fmt.Println(err == nil)
}
```
```out
false
```

The value is nil, but the type `*MyErr` is set. So write `return nil`, and never return a variable of a concrete error type.

### Looking inside

```go run
var v any = 42
if s, ok := v.(string); !ok {
	fmt.Printf("not a string: %q\n", s)
}
switch x := v.(type) {
case string:
	fmt.Println("string", x)
case int:
	fmt.Println("int", x+1)
}
```
```out
not a string: ""
int 43
```

`v.(string)` without `ok` panics if it's wrong.

### Embedding

A struct can contain another one without a name for the field. Its methods can then be called directly: `type Server struct { *slog.Logger }` gives you `server.Info("...")`. That's composition, not inheritance. The inner type doesn't know about the outer one, and its methods can't be overridden in the usual sense.

### Comparing and tags

Structs are comparable with `==` if all their fields are. Tags such as `json:"name,omitempty"` are read by libraries at run time. Only exported fields are visible to them.
#pit
Returning a typed nil as error :: `err != nil` is true, although everything went fine.
Large interfaces defined by the producer :: Nobody can fake them in a test. Define what you need at the consumer.
Copying a struct with a mutex :: The copy has its own lock. `go vet` reports it.
Lowercase fields in JSON :: They're ignored without a word.
#iq
How do interfaces work in Go? :: A type satisfies an interface if it has the methods, without declaring it. So I can define a small interface in the package that uses it, and types from other packages fit without being changed.
When do you use a pointer receiver? :: When the method changes the struct, when copying would be expensive, or when it holds something that mustn't be copied, such as a mutex. I use the same kind for all methods of a type.
Why can an error be not nil although its value is nil? :: An interface holds a type and a value. If a function returns a nil pointer of a concrete type as an error, the type part is set, so the comparison with nil is false. I return a plain nil instead.
What does accept interfaces, return structs mean? :: Parameters should ask only for the behaviour that's needed, so callers and tests can pass anything that fits. Return values should be concrete, so the caller sees everything and I can add methods without breaking an interface.
Is embedding the same as inheritance? :: No. It's composition with a shortcut: the methods of the inner type can be called on the outer one. The inner type knows nothing about the outer one, and I can't use the outer type where the inner one is expected.
What is the empty interface, and what is any? :: They're the same: an interface without methods, so every value fits. I use it only where the type really isn't known, such as in logging or JSON. For containers and helpers, generics are better.
#take
- Pointer receiver to change, and the same kind for all methods.
- Interfaces are small and live with the user.
- An interface is nil only if type and value are nil.
- v, ok := x.(T) to look inside.
- Embedding is composition.
#check
type T has func (t *T) Save(). Which value satisfies interface{ Save() }? || T{} || *&T{} || Both || Neither :: The method belongs to the pointer, so only *T has it in its method set.
var p *MyErr = nil; var err error = p. What is err == nil? || true || *false || A compile error || A panic :: err has the type *MyErr and a nil value.
#cards
An interface value has :: A type and a value
Safe type assertion :: v, ok := x.(T)
Where to define an interface :: In the package that uses it
Check at compile time that *T fits :: var _ Notifier = (*T)(nil)

@@ go-errors | Errors, panic and recover
#why
"What do you think of error handling in Go?" comes up in every interview. They want to hear how you add context, how you check for a certain error, and when a panic is allowed.
#model
An error in Go is a **parcel with a note**. Each person who passes it on sticks their own note on top: "while loading the order: while reading the row: connection refused". In the end you read the whole story, and at the bottom is the original parcel.
#body
### Wrapping

```go run
var ErrNotFound = errors.New("not found")

func row(id int) error { return ErrNotFound }

func order(id int) error {
	if err := row(id); err != nil {
		return fmt.Errorf("load order %d: %w", id, err)
	}
	return nil
}

func main() {
	err := order(7)
	fmt.Println(err)
	fmt.Println(errors.Is(err, ErrNotFound), err == ErrNotFound)
}
```
```out
load order 7: not found
true false
```

`%w` keeps the original inside, and `%v` only its text. `errors.Is` looks through all layers for a certain **value**. `==` only sees the outermost one.

### An error with data

```go run
type FieldError struct{ Field, Msg string }

func (e *FieldError) Error() string { return e.Field + " " + e.Msg }

func check() error { return fmt.Errorf("signup: %w", &FieldError{"age", "must be positive"}) }

func main() {
	var fe *FieldError
	if errors.As(check(), &fe) {
		fmt.Println(fe.Field)
	}
}
```
```out
age
```

`errors.As` looks for a certain **type** and fills your variable. Since Go 1.26 there's a shorter, type-safe form: `fe, ok := errors.AsType[*FieldError](err)`.

### How to write them

- Add what **you** were doing, not "error" or "failed": `load order 7: ...`. Lowercase, and no full stop, because it ends up in the middle of a longer line.
- Handle an error **once**: return it or log it, not both.
- Wrapping makes the inner error part of your API. Use `%v` at the border of a package if callers shouldn't depend on it.
- Several errors at once: `errors.Join(err1, err2)`.

### panic and recover

`panic` stops the function, runs the deferred calls and goes up the stack. If nobody stops it, the **whole program** ends, no matter which goroutine it was.

```go run
func safe() (err error) {
	defer func() {
		if r := recover(); r != nil {
			err = fmt.Errorf("recovered: %v", r)
		}
	}()
	var list []int
	_ = list[3]
	return nil
}

func main() { fmt.Println(safe()) }
```
```out
recovered: runtime error: index out of range [3] with length 0
```

Use panic for bugs and for things without which the program can't start, such as `regexp.MustCompile`. `recover` only works in a deferred function, and only for the **same goroutine**. `net/http` recovers a panic in a handler, but not one in a goroutine that you started there.
#pit
_ = f() :: An ignored error comes back later as a riddle. Linters such as errcheck find it.
Comparing error texts :: They change. Use errors.Is or errors.As.
Logging and returning :: The same error appears five times.
panic for wrong user input :: That's an expected case. Return an error.
#iq
What do you think of error handling in Go? :: Errors are ordinary values, so the path of each error is visible in the code. The price is more lines. I wrap errors with context, so the message tells what was being done, and handle each error in one place.
What's the difference between errors.Is and errors.As? :: Is asks whether a certain error value is somewhere in the chain, such as sql ErrNoRows. As looks for a certain type and gives me that error, so I can read its fields.
What does percent w do in fmt.Errorf? :: It wraps the error: the text is added, and the original stays reachable for Is and As. With percent v, only the text is kept and the connection is lost.
When do you use panic? :: For programming errors and for a start that can't continue, such as a broken template. Not for expected problems like a missing file or wrong input. A library shouldn't panic across its border.
Where does recover work? :: Only directly in a deferred function, and only for a panic in the same goroutine. So a goroutine that I start needs its own recover if its panic mustn't end the program.
What is a sentinel error? :: A fixed error value that a package exports, such as io EOF. Callers compare with errors.Is. It becomes part of the API, so I only create one when callers really have to react to it.
#take
- Wrap with %w and say what you were doing.
- errors.Is for a value, errors.As for a type.
- Return or log, not both.
- panic is for bugs.
- recover only helps in the same goroutine.
#check
err is fmt.Errorf("read: %v", io.EOF). What does errors.Is(err, io.EOF) return? || true || *false || It panics || It doesn't compile :: %v keeps only the text. With %w it would be true.
A goroutine started in an HTTP handler panics. What happens? || The request gets a 500 || Nothing || *The whole program ends || Only the goroutine ends :: The recovery of net/http only covers the handler's own goroutine.
#cards
Wrap an error :: fmt.Errorf("load user %d: %w", id, err)
Find an error type in the chain :: errors.As(err, &target)
Combine several errors :: errors.Join(a, b)
Turn a panic into an error :: recover() in a deferred function with a named result

@@ go-goroutines | Goroutines, WaitGroup and leaks
#why
Concurrency is the reason many companies choose Go, so it takes up the largest part of the interview. It starts with "what is a goroutine?" and quickly moves on to leaks and races.
#model
Goroutines are **errands**, and threads are the people who run them. You can write a thousand errands on small slips of paper, and four people do them. When one has to wait at a counter, that person takes the next slip meanwhile.
#body
A **goroutine** is a function that runs at the same time as others, managed by the Go runtime. It starts with a stack of about 2 KB that grows when needed. An operating system thread reserves a megabyte or more. So 100,000 goroutines are normal.

### Waiting for them

```go run
func main() {
	var wg sync.WaitGroup
	results := make([]int, 5)
	for i := range 5 {
		wg.Go(func() { results[i] = i * i })
	}
	wg.Wait()
	fmt.Println(results)
}
```
```out
[0 1 4 9 16]
```

`wg.Go` exists since Go 1.25. Before that you wrote `wg.Add(1)`, `go func() {`, and `defer wg.Done()`. The `Add` has to come **before** the `go`, not inside it.

Each goroutine writes to its own index, so there's no conflict. When `main` returns, the program ends, and all running goroutines with it.

### Races

Two goroutines use the same variable, and at least one writes: that's a **data race**, and the result is undefined. Find races with `go test -race`. It reports only what really happened in that run, so run it in your CI.

```go run
var mu sync.Mutex
total := 0
var wg sync.WaitGroup
for range 1000 {
	wg.Go(func() {
		mu.Lock()
		defer mu.Unlock()
		total++
	})
}
wg.Wait()
fmt.Println(total)
```
```out
1000
```

### Leaks

A goroutine that waits forever is never cleaned up. This one leaks when the caller gives up early:

```go ok
func first(urls []string, fetch func(string) string) string {
	ch := make(chan string)
	for _, u := range urls {
		go func() { ch <- fetch(u) }() // all but one wait here forever
	}
	return <-ch
}
```

The fix is a buffer that is large enough, `make(chan string, len(urls))`, or a context that stops the others. Before each `go`, ask: **how does this one end?**

To find leaks, watch `runtime.NumGoroutine()` or the pprof endpoint `/debug/pprof/goroutine`. Go 1.27 adds a profile made for this, `goroutineleak`.

### errgroup

For "do these in parallel, and stop at the first error", use `golang.org/x/sync/errgroup`. It waits, returns the first error, cancels a shared context, and can limit how many run at once with `SetLimit`.
#pit
wg.Add inside the goroutine :: Wait may return before it has even started. Add outside, or use wg.Go.
Starting goroutines without a limit :: 100,000 open connections at once stop the other side. Use a worker pool or SetLimit.
time.Sleep to wait for goroutines :: Works on your computer, and fails in CI.
No race detector in CI :: Races stay invisible until production.
#iq
What is a goroutine, and how does it differ from a thread? :: It's a function that the Go runtime schedules onto a few operating system threads. It starts with about two kilobytes of stack, and creating and switching is much cheaper. So programs can have hundreds of thousands.
What is a goroutine leak? :: A goroutine that waits forever, usually on a channel that nobody uses any more. It keeps its memory and everything it refers to. I prevent it by giving each goroutine a way to end, such as a context, a closed channel or a buffer.
How do you wait for several goroutines? :: With a WaitGroup, if I only need to know that they're done. If they can fail, I use errgroup, which also returns the first error and cancels the rest. If I need results, I use a channel or one slot of a slice for each.
What is a data race, and how do you find one? :: Two goroutines access the same memory at the same time, and at least one writes. The behaviour is undefined. I run the tests with the race detector, which reports the two places in the code.
What happens when main returns while goroutines are running? :: The program ends at once, and they're cut off. So main has to wait for them, and on a server I shut down in an orderly way.
How do you limit the number of goroutines that work at the same time? :: With a fixed number of workers that read from a channel, with a buffered channel used as a semaphore, or with SetLimit in an errgroup.
#take
- Cheap to start, but each needs a way to end.
- WaitGroup to wait, errgroup when they can fail.
- go test -race in CI.
- One slot for each goroutine avoids locks.
- main doesn't wait by itself.
#check
Ten goroutines send on an unbuffered channel, and the function returns after reading one value. What happens to the other nine? || They're collected || *They wait forever || They panic || They send into nothing :: Nobody reads any more, and the garbage collector doesn't stop goroutines.
What does go test -race do? || It proves that there are no races || *It reports races that happen during the run || It makes the tests faster || It runs tests in parallel :: A race on a path that wasn't executed isn't seen.
#cards
Start and count in one step :: wg.Go(func() { ... })
First error, and cancel the rest :: errgroup.WithContext(ctx)
Find races :: go test -race ./...
Initial stack of a goroutine :: About 2 KB, and it grows

@@ go-channels | Channels and select | viz=gochan
#why
"What happens when you send to a closed channel?" is asked in nearly every Go interview, together with its three relatives. Learn the table, and be able to write a worker pool without looking anything up.
#model
An unbuffered channel is a **handover from hand to hand**: both have to be there at the same moment. A buffered channel is a **shelf** with a few places. The sender only waits when it's full, and the receiver only when it's empty.
#body
### The table to know by heart

| | nil channel | Open | Closed |
|---|---|---|---|
| Send | Waits forever | Works, or waits | **Panic** |
| Receive | Waits forever | Works, or waits | Zero value at once |
| Close | Panic | Works | Panic |

```go run
ch := make(chan int, 2)
ch <- 7
close(ch)
v, ok := <-ch
fmt.Println(v, ok)
v, ok = <-ch
fmt.Println(v, ok)
```
```out
7 true
0 false
```

Values that are still in the buffer can be read after closing. `ok` is false when the channel is closed **and** empty.

**Only the sender closes**, and only to say "nothing more will come". You don't have to close a channel to free it.

### A worker pool

```go run
func main() {
	jobs, results := make(chan int), make(chan int)
	var wg sync.WaitGroup
	for range 3 {
		wg.Go(func() {
			for j := range jobs {
				results <- j * j
			}
		})
	}
	go func() {
		for i := 1; i <= 5; i++ {
			jobs <- i
		}
		close(jobs)
	}()
	go func() { wg.Wait(); close(results) }()

	sum := 0
	for r := range results {
		sum += r
	}
	fmt.Println(sum)
}
```
```out
55
```

`range` over a channel ends when it's closed. Closing `jobs` ends the workers, and when all workers are done, `results` is closed. That's the part people get wrong.

### select

`select` waits for several channels and takes the first that is ready. If more than one is, it chooses by **chance**:

```go run
slow := make(chan string)
go func() { time.Sleep(time.Second); slow <- "answer" }()
select {
case s := <-slow:
	fmt.Println(s)
case <-time.After(50 * time.Millisecond):
	fmt.Println("timeout")
}
```
```out
timeout
```

With a `default`, it doesn't wait at all. A `nil` channel in a select is never ready, which is a neat way to switch a case off.

### Channel or mutex?

- **Channel:** hand over data, distribute work, send a signal.
- **Mutex:** protect a field or a map.

"Share memory by communicating" is good advice, but a counter behind a channel is more complicated and slower than a mutex. Say that, and give one example for each.
#pit
Closing on the receiver's side :: The sender panics on its next send.
All goroutines are asleep - deadlock! :: The main goroutine waits on a channel, and nobody else can ever send. An unbuffered send and receive in the same goroutine does it.
Two senders that both close :: The second close panics. Let one goroutine wait for all senders and then close.
An endless loop with default :: It uses a whole CPU core. Leave the default out, or wait.
#iq
What's the difference between a buffered and an unbuffered channel? :: Unbuffered means that send and receive have to meet, so it also synchronises the two goroutines. A buffered channel lets the sender continue while there is room. A buffer absorbs short peaks, but it doesn't solve a receiver that is too slow.
What happens when you send to or receive from a closed channel? :: Sending panics. Receiving gives the remaining values first, and then the zero value immediately, with ok set to false.
Who should close a channel? :: The sender, when nothing more will come. With several senders, a separate goroutine waits for all of them with a WaitGroup and closes it then. Receivers never close.
How do you write a worker pool? :: A fixed number of goroutines range over a jobs channel and write to a results channel. The producer closes jobs at the end. Another goroutine waits for the workers and then closes results, so the reader's loop ends.
How does select behave when several cases are ready? :: It picks one at random, so that no case starves. If none is ready, it waits, unless there's a default case, which then runs at once.
When do you use a mutex and not a channel? :: When I only protect some state, such as a map or a counter. Channels are for passing data or ownership and for signals. Both can be right, and the simpler one wins.
#take
- Send to closed: panic. Receive from closed: zero value.
- nil channels wait forever.
- The sender closes.
- Close jobs, wait for the workers, close results.
- Mutex for state, channel for handing over.
#check
var ch chan int; ch <- 1. What happens? || A panic || *It waits forever || Nothing || It doesn't compile :: The channel is nil. In main alone, the runtime reports a deadlock.
In the worker pool, who closes results? || Each worker when it's done || The reader || *A goroutine that waits for all workers || The producer of the jobs :: If the first worker closed it, the others would panic.
#cards
Receive, and know if it's closed :: v, ok := <-ch
Send-only parameter :: ch chan<- int
Timeout for a receive :: select with case <-time.After(d)
Signal to many goroutines at once :: close(done)

@@ go-sync | sync, atomic and concurrency patterns
#why
After channels come the patterns: how to load something only once, how to limit calls, how to protect a cache. This is also the area where you're asked to find the bug in ten lines of code.
#model
The `sync` package is a **set of door locks**. A Mutex lets one person in. An RWMutex lets many readers in, or one painter. Once is a seal that breaks the first time. Atomic is a turnstile for a single number.
#body
### Protecting a struct

```go run
type Cache struct {
	mu   sync.RWMutex
	data map[string]int
}

func (c *Cache) Get(k string) (int, bool) {
	c.mu.RLock()
	defer c.mu.RUnlock()
	v, ok := c.data[k]
	return v, ok
}

func (c *Cache) Set(k string, v int) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.data == nil {
		c.data = map[string]int{}
	}
	c.data[k] = v
}

func main() {
	var c Cache
	c.Set("a", 1)
	fmt.Println(c.Get("a"))
}
```
```out
1 true
```

Put the mutex right above the fields it protects, and keep both private. A Go mutex can't be locked twice by the same goroutine: if `Set` called `Get` here, it would wait for itself forever.

`RWMutex` only pays off with many readers and longer reads. For tiny ones, a plain `Mutex` is often faster.

### Once

```go run
load := sync.OnceValue(func() int {
	fmt.Println("loading")
	return 42
})
fmt.Println(load(), load())
```
```out
loading
42 42
```

Safe with many goroutines: the others wait until the first is done. `OnceValues` also returns an error, but then it remembers the error too. Use it only for things that don't have to be tried again.

### Atomic

```go run
var hits atomic.Int64
var wg sync.WaitGroup
for range 100 {
	wg.Go(func() { hits.Add(1) })
}
wg.Wait()
fmt.Println(hits.Load())
```
```out
100
```

For a single number or pointer. `atomic.Pointer[Config]` is a nice way to replace a whole configuration while others read it. Two atomic values that belong together still need a lock.

### Limiting what runs at once

```go run
sem := make(chan struct{}, 2)
var wg sync.WaitGroup
var now, most atomic.Int32
for range 8 {
	wg.Go(func() {
		sem <- struct{}{}
		defer func() { <-sem }()
		n := now.Add(1)
		for m := most.Load(); n > m && !most.CompareAndSwap(m, n); m = most.Load() {
		}
		time.Sleep(5 * time.Millisecond)
		now.Add(-1)
	})
}
wg.Wait()
fmt.Println(most.Load() <= 2)
```
```out
true
```

### Patterns to name

- **Pipeline:** stages connected by channels. Each one closes its output when its input ends.
- **Fan-out, fan-in:** several workers read one channel and write into one.
- **singleflight** (`golang.org/x/sync`): 1,000 requests for the same missing key cause one load. The answer to a cache stampede.
- **Rate limiter:** `golang.org/x/time/rate`, a token bucket.
- **sync.Pool:** reuses temporary objects such as buffers. The garbage collector may empty it at any time, so never store anything important there.
#pit
Unlock forgotten on an early return :: Use defer right after Lock.
Holding the lock during an HTTP call :: Everyone else waits for the slowest partner. Copy what you need, unlock, then call.
Check, unlock, lock, set :: Between the two locks, another goroutine can do the same. Do both under one lock.
Returning the internal map from a method :: The caller then uses it without the lock. Return a copy.
#iq
What's the difference between Mutex and RWMutex? :: A Mutex lets one goroutine in. An RWMutex lets many readers in at the same time, or one writer. It helps when there are many reads that take a while. For very short reads, the simple Mutex is often faster.
How do you make sure that something is initialised only once? :: With sync Once, or the newer OnceValue, which also returns the result. All goroutines that call it at the same time wait until the first has finished.
When do you use atomic operations? :: For a single counter, a flag, or a pointer to a configuration that is replaced as a whole. As soon as two values have to change together, I use a mutex.
What is a cache stampede, and how do you prevent it in Go? :: Many requests miss the same key at the same time, and all load it from the database. With singleflight, only the first one loads, and the others wait for its result.
What is sync.Pool for? :: For reusing short-lived objects, such as buffers, to relieve the garbage collector. Objects can disappear at any time, and I have to reset them before reuse. I only use it after a profile shows that allocation is the problem.
Why can a goroutine deadlock with itself on a mutex? :: Because Go's mutex isn't reentrant. If a method holds the lock and calls another method that takes the same lock, it waits for itself. I split the code into a public method with the lock and a private one without it.
#take
- Lock, then defer Unlock.
- The mutex next to the data, both private.
- OnceValue for one-time loading.
- Atomic for one value only.
- singleflight against a stampede.
#check
A method holds c.mu.Lock() and calls another method that does c.mu.Lock(). What happens? || It works || *It waits forever || A panic || Only a warning :: The mutex isn't reentrant.
Which one fits "only one of 500 parallel requests should load the missing product"? || RWMutex || sync.Pool || *singleflight || WaitGroup :: It merges calls with the same key into one.
#cards
Load once, return the value :: sync.OnceValue(f)
Semaphore with a channel :: make(chan struct{}, n)
Swap a config while it's read :: atomic.Pointer[Config]
Merge equal calls :: singleflight.Group

@@ go-context | context: cancel, timeout and values
#why
Every Go function that talks to a network or a database takes a `context.Context`. Interviewers ask what it does, who cancels it, and why it isn't stored in a struct. It's the difference between knowing Go and having run Go in production.
#model
A context is a **rope between climbers**. When the one at the top gives up, they pull once, and everyone below feels it and turns back. Without the rope, the last one goes on climbing for a summit that nobody cares about any more.
#body
A context carries three things down a chain of calls: a **signal to stop**, a **deadline**, and a few **values** that belong to the request.

```go run
func work(ctx context.Context) error {
	select {
	case <-time.After(time.Second):
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 20*time.Millisecond)
	defer cancel()
	err := work(ctx)
	fmt.Println(err, errors.Is(err, context.DeadlineExceeded))
}
```
```out
context deadline exceeded true
```

### The rules

- It's the **first parameter**, named `ctx`. Don't store it in a struct.
- Always call `cancel`, also when everything went well. `defer cancel()` frees the timer. `go vet` warns if you forget.
- Cancelling goes **down**, never up: children stop, the parent goes on.
- A child can only shorten the deadline of its parent, not extend it.
- Cancelling is **cooperative**. A loop that never looks at `ctx.Done()` doesn't stop.

### On a server

`r.Context()` is cancelled when the client closes the connection or the handler returns. Pass it on to every call: `db.QueryContext(ctx, ...)`, `http.NewRequestWithContext(ctx, ...)`. Then a query stops when nobody waits for it any more.

There's one trap: a background job that you start in a handler with `r.Context()` is cancelled as soon as the handler returns. Use `context.WithoutCancel(ctx)`, which keeps the values, and give it its own timeout.

### Why was it cancelled?

`ctx.Err()` is either `context.Canceled` or `context.DeadlineExceeded`. With `WithCancelCause` you can add your own reason and read it with `context.Cause(ctx)`.

### Values

Only for data that travels with the request: a request id, the user, a trace. Not for optional parameters, and not for the database. Use an own type for the key, so that two packages can't clash:

```go run
type ctxKey struct{}

func withUser(ctx context.Context, name string) context.Context {
	return context.WithValue(ctx, ctxKey{}, name)
}

func userFrom(ctx context.Context) (string, bool) {
	u, ok := ctx.Value(ctxKey{}).(string)
	return u, ok
}

func main() {
	fmt.Println(userFrom(withUser(context.Background(), "asha")))
}
```
```out
asha true
```
#pit
context.Background() in the middle of a call chain :: It cuts the rope: the cancellation doesn't arrive any more.
Passing nil as a context :: It panics somewhere deep inside. Use context.TODO() if you don't have one yet.
Ignoring cancel :: `ctx, _ := ...` leaks the timer until the deadline.
Retrying after DeadlineExceeded with the same ctx :: It fails at once. The deadline has passed.
#iq
What is a context for? :: It carries a cancellation signal, a deadline and request values through a chain of calls. When the client goes away or the time is over, all the work below can stop, so no resources are wasted.
Why must you always call the cancel function? :: It releases the timer and the connection to the parent context. Without it, they stay until the deadline, or for a context without a deadline, as long as the parent lives.
Does cancelling a context stop a goroutine? :: No, it only closes the Done channel. The goroutine has to check it, or call functions that do. A pure calculation has to look at ctx Err from time to time.
What belongs in context values, and what doesn't? :: Data about the request that passes through many layers, such as the request id, the user or the trace. Dependencies and optional parameters don't belong there, because they'd be invisible in the signature.
You start a goroutine in an HTTP handler, and its database call fails with context canceled. Why? :: It uses the request's context, which is cancelled when the handler returns. I use context WithoutCancel for background work and give it a timeout, or better, I put the job into a queue.
What's the difference between context.Background and context.TODO? :: They behave the same. Background is the root in main, in tests and for start-up. The other one tells the reader that the right context isn't available at this place yet and has to be passed in later.
#take
- First parameter, never in a struct.
- defer cancel() in the next line.
- Cancelling goes down and needs cooperation.
- Pass r.Context() to every call.
- Values only for request data.
#check
The parent has a deadline in 1 second. The child is created WithTimeout of 5 seconds. When does the child end? || After 5 seconds || *After 1 second || After 6 seconds || Never :: A child can't live longer than its parent.
A loop calculates for 10 seconds without looking at ctx. After 1 second, ctx is cancelled. When does the loop end? || At once || *After 10 seconds || At the next function call || It panics :: Nobody stops it from outside. It has to check.
#cards
Context with a time limit :: context.WithTimeout(parent, d)
Keep the values, ignore the cancellation :: context.WithoutCancel(ctx)
The two values of ctx.Err() :: Canceled, DeadlineExceeded
Key for a context value :: An unexported type of your own

@@ go-generics | Generics and iterators
#why
Go has had generics since 1.18, and the interview question is mostly "when would you use them?". Iterators came in 1.23, and generic methods in 1.27, so it's easy to have an outdated answer.
#model
Generics are a **cake tin**: one form, any dough. An interface is a **power socket**: different devices, each doing its own thing. Use the tin when the code is the same for all types, and the socket when the behaviour differs.
#body
```go run
type Number interface{ ~int | ~int64 | ~float64 }

func Sum[T Number](items []T) T {
	var total T
	for _, x := range items {
		total += x
	}
	return total
}

func Map[T, U any](in []T, f func(T) U) []U {
	out := make([]U, 0, len(in))
	for _, x := range in {
		out = append(out, f(x))
	}
	return out
}

type Cents int

func main() {
	fmt.Println(Sum([]Cents{150, 250}), Sum([]float64{1.5, 2}))
	fmt.Println(Map([]int{1, 2}, func(n int) string { return strings.Repeat("go", n) }))
}
```
```out
400 3.5
[go gogo]
```

The part in square brackets is the **constraint**. `any` allows everything, `comparable` allows `==`, which is needed for map keys, and `cmp.Ordered` allows `<`. The `~` also accepts types that are built on it, such as `Cents`.

### When to use them

- **Yes:** containers (a stack, a set, a cache), and functions on slices, maps and channels.
- **No:** when you only call methods. `func Save[T io.Writer](w T)` gains nothing over `func Save(w io.Writer)`.
- Look into `slices` and `maps` first: sorting, searching, `Contains`, `Max` and more already exist.

### Generic methods

Until Go 1.26, a method couldn't have its own type parameters, only those of its type. **Go 1.27** allows them:

```go run
type Box[T any] struct{ v T }

func (b Box[T]) To[U any](f func(T) U) Box[U] { return Box[U]{f(b.v)} }

func main() {
	b := Box[int]{21}.To(func(n int) string { return fmt.Sprint(n * 2) })
	fmt.Printf("%q\n", b.v)
}
```
```out
"42"
```

Methods in an **interface** still can't have type parameters.

### Iterators

Since Go 1.23, `range` also works over functions. `iter.Seq[V]` is a function that gives one value after another to `yield`, and stops when `yield` returns false:

```go run
func Evens(max int) iter.Seq[int] {
	return func(yield func(int) bool) {
		for i := 0; i <= max; i += 2 {
			if !yield(i) {
				return
			}
		}
	}
}

func main() {
	for n := range Evens(100) {
		if n > 6 {
			break
		}
		fmt.Print(n, " ")
	}
	fmt.Println(slices.Collect(Evens(4)))
}
```
```out
0 2 4 6 [0 2 4]
```

With that, you can go through the pages of an API or the rows of a query without loading everything first. The loop body looks like any other.
#pit
Generics where an interface is enough :: More brackets, no gain.
Forgetting ~ :: Your own type `type Cents int` isn't accepted by a constraint with plain `int`.
Ignoring the result of yield :: After a break, calling yield again panics.
Returning nil for T :: `return nil` doesn't compile for any T. Use `var zero T; return zero`.
#iq
When do you use generics in Go? :: For containers and for functions that do the same with any element type, such as map, filter or a typed cache. If the code only calls methods, a normal interface is simpler.
What is a type constraint? :: An interface that describes which types are allowed for a type parameter, either by methods or by a list of types. Common ones are any, comparable and cmp Ordered.
What does the tilde mean in a constraint? :: It includes all types whose underlying type is the given one. Tilde int also accepts my own type Cents, which is based on int.
Can methods have type parameters? :: Since Go 1.27, yes. Before that, only the type itself could have them, and you wrote a function. Methods of an interface still can't have type parameters.
How do iterators work in Go? :: An iterator is a function that takes a yield function and calls it for each value. If yield returns false, the loop was left, and the iterator has to stop. I can range over it like over a slice, and values are produced one at a time.
How do generics differ from using the any type? :: With any, the types are checked at run time, and I need type assertions. With generics, the compiler checks them, the result has the right type, and small values don't have to be packed into an interface.
#take
- The same code for many types: generics. Different behaviour: an interface.
- any, comparable, cmp.Ordered.
- ~int also accepts your own types.
- Generic methods since Go 1.27.
- An iterator stops when yield returns false.
#check
Which constraint does K need in func Keys[K ?, V any](m map[K]V) []K? || any || cmp.Ordered || *comparable || No constraint :: Map keys must support ==.
func Max[T int | float64](a, b T) T is called with values of type Cents int. What happens? || It works || *It doesn't compile || It panics || They're converted :: Without the ~, only int itself is allowed.
#cards
Zero value of a type parameter :: var zero T
Types that can be ordered :: cmp.Ordered
Type of an iterator over pairs :: iter.Seq2[K, V]
Iterator to slice :: slices.Collect(seq)

@@ go-runtime | The scheduler, memory and garbage collection
#why
Senior rounds ask how goroutines get onto the CPU, when a variable lands on the heap, and what you do when the garbage collector takes too much time. You don't need the source code, but you do need the three letters G, M and P.
#model
The scheduler is a **post office**. G is a customer, M is a clerk, and P is a counter with its queue. A clerk can only work at a counter. When one counter is empty, its clerk fetches half of the customers from another queue.
#body
### G, M, P

- **G:** a goroutine.
- **M:** a thread of the operating system.
- **P:** a processor, the right to run Go code. There are `GOMAXPROCS` of them, by default one for each CPU core. Since Go 1.25, a CPU limit of the container counts as well.

Each P has its own queue of goroutines. If it's empty, it **steals** half of another one's. When a goroutine waits in a system call, its M waits too, and the P goes on with another M. Network waiting doesn't need a thread at all: the **netpoller** wakes the goroutine when data is there.

A goroutine can be interrupted after about 10 ms, so an endless loop doesn't block the others.

### Stack or heap?

The compiler decides, not you. **Escape analysis** checks whether a value is still needed after the function returns:

```go ok
func onStack() int {
	x := 42
	return x
}

func onHeap() *int {
	x := 42
	return &x // x outlives the function, so it goes to the heap
}
```

Returning the address of a local variable is safe in Go. The price is an allocation on the heap. Values also escape when they're stored in an interface or captured by a closure that lives on. Look at the decisions with `go build -gcflags=-m`.

### Garbage collection

Go's collector is **concurrent mark and sweep**: it marks the reachable objects while your program runs, and stops everything only twice for a very short time, usually far below a millisecond. Since Go 1.26, the **Green Tea** collector is the default. It scans small objects page by page, which uses the CPU cache better. It doesn't move objects, and it has no generations.

| Setting | Meaning |
|---|---|
| `GOGC=100` | Collect when the heap has grown by 100 percent since the last time. Higher: less work, more memory |
| `GOMEMLIMIT=900MiB` | A soft upper limit for the memory. Set it to about 90 percent of the container's limit |

### "The service uses too much CPU"

1. Add `net/http/pprof` on an internal port.
2. `go tool pprof -http=: http://host/debug/pprof/profile?seconds=30` for the CPU, and `/heap` for the memory.
3. If `runtime.mallocgc` and the collector are at the top, reduce allocations: give slices a size, reuse buffers, use `strings.Builder`, and avoid conversions between string and `[]byte`.
4. Prove it with a benchmark: `go test -bench . -benchmem`.

Put the CPU profile into your repository as `default.pgo`, and the compiler uses it for better inlining. That's **profile-guided optimisation**, for 2 to 14 percent without changing any code.
#pit
Pointers everywhere "for performance" :: They move values to the heap. Small structs are faster as copies.
No GOMEMLIMIT in a container :: The heap may double before the next collection, and the container is killed.
pprof on a public port :: It shows internals and can be used to slow you down.
Optimising without a profile :: The slow part is rarely where you think.
#iq
How does the Go scheduler work? :: It puts many goroutines, the G, onto a few threads, the M. A thread needs a P to run Go code, and there are GOMAXPROCS of them, each with its own queue. Empty ones steal work from others. When a goroutine blocks, the P moves on with another thread.
What does GOMAXPROCS do? :: It limits how many threads can run Go code at the same time. The default is the number of CPU cores, and since Go 1.25 the CPU limit of the container is respected. It doesn't limit the number of goroutines.
What is escape analysis? :: The compiler checks whether a value can stay on the stack or has to go to the heap, because it's still used after the function returns. Stack values cost nothing to clean up. I can see the decisions with a compiler flag.
How does Go's garbage collector work? :: It's a concurrent mark and sweep collector. It marks reachable objects while the program runs, with very short pauses, and then frees the rest. It's started when the heap has grown by the percentage in GOGC, or when it gets near the memory limit.
What's the difference between GOGC and GOMEMLIMIT? :: GOGC sets how much the heap may grow before the next collection. GOMEMLIMIT is a soft upper limit for the whole runtime. In a container I set the limit a little below the container's, so the collector works harder before the process is killed.
How do you find out why a Go service uses so much CPU? :: I take a CPU profile with pprof from the running service and look at the flame graph. If most of it is allocation and garbage collection, I look at the heap profile and reduce allocations, and then confirm it with a benchmark.
#take
- G goroutine, M thread, P the right to run.
- The compiler decides between stack and heap.
- GOGC for frequency, GOMEMLIMIT for the limit.
- Profile first, then change.
- Fewer allocations help more than clever code.
#check
A Go program with GOMAXPROCS=4 has 10,000 goroutines waiting for the network. How many threads do they need? || 10,000 || *Only a few || Exactly 4 || One for each connection :: The netpoller waits for all of them. Threads are only needed when there's something to run.
Which function makes x escape to the heap? || func f() int { x := 1; return x } || *func f() *int { x := 1; return &x } || Both || Neither :: The pointer is used after the function returns.
#cards
Number of Ps :: GOMAXPROCS
Show escape decisions :: go build -gcflags=-m
Soft memory limit :: GOMEMLIMIT
CPU profile of a running service :: /debug/pprof/profile

@@ go-testing | Testing, benchmarks and tooling
#why
Testing is built into Go, so there's no excuse, and interviewers expect you to write a table-driven test without thinking. They also ask about fakes, and about tests that deal with time.
#model
A table-driven test is a **checklist at the vehicle inspection**: one procedure, and a list of cases. For a new case you add a line, not a new inspection.
#body
### Table-driven

```go test
func Abs(n int) int {
	if n < 0 {
		return -n
	}
	return n
}

func TestAbs(t *testing.T) {
	tests := []struct {
		name string
		in   int
		want int
	}{
		{"positive", 3, 3},
		{"negative", -3, 3},
		{"zero", 0, 0},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := Abs(tt.in); got != tt.want {
				t.Errorf("Abs(%d) = %d, want %d", tt.in, got, tt.want)
			}
		})
	}
}
```

Run one case with `go test -run 'TestAbs/negative'`. `t.Errorf` notes the failure and goes on, and `t.Fatalf` stops this test. Use Fatal when the rest makes no sense, for example after a failed setup.

### Fakes and not mocks

Because interfaces are small and live with the user, you write a fake in a few lines:

```go test
type Mailer interface{ Send(to, text string) error }

type fakeMailer struct{ sent []string }

func (f *fakeMailer) Send(to, text string) error {
	f.sent = append(f.sent, to)
	return nil
}

func Welcome(m Mailer, to string) error { return m.Send(to, "Welcome!") }

func TestWelcome(t *testing.T) {
	m := &fakeMailer{}
	if err := Welcome(m, "asha@example.com"); err != nil {
		t.Fatal(err)
	}
	if len(m.sent) != 1 {
		t.Errorf("sent %d mails, want 1", len(m.sent))
	}
}
```

### HTTP handlers

```go test
func hello(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintf(w, "hi %s", r.URL.Query().Get("name"))
}

func TestHello(t *testing.T) {
	rec := httptest.NewRecorder()
	hello(rec, httptest.NewRequest("GET", "/?name=asha", nil))
	if rec.Code != 200 || rec.Body.String() != "hi asha" {
		t.Errorf("got %d %q", rec.Code, rec.Body.String())
	}
}
```

`httptest.NewServer` starts a real server on a free port, which is useful for testing your own client.

### Time and concurrency

`testing/synctest`, in the standard library since Go 1.25, runs a test in a bubble with its own clock. `time.Sleep` in there takes no time, as soon as all goroutines are waiting:

```go test
func TestTimeout(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		ctx, cancel := context.WithTimeout(t.Context(), time.Hour)
		defer cancel()
		time.Sleep(time.Hour + time.Second)
		if ctx.Err() == nil {
			t.Error("the context should have expired")
		}
	})
}
```

### Benchmarks and fuzzing

```go test
func BenchmarkJoin(b *testing.B) {
	parts := []string{"a", "b", "c"}
	for b.Loop() {
		_ = strings.Join(parts, ",")
	}
}
```

`go test -bench . -benchmem` also shows the allocations. `go test -fuzz FuzzParse` invents inputs until something breaks, which is good for parsers.

### The tools

`gofmt` formats, and nobody discusses it. `go vet` finds typical mistakes. `go fix` rewrites old code to newer forms. `golangci-lint` runs many linters. `govulncheck` reports known vulnerabilities, but only in code you really call.
#pit
t.Fatal in another goroutine :: It only works in the goroutine of the test. Use t.Error there.
Tests that share a database without cleaning up :: Use t.Cleanup, or a transaction that is rolled back.
Checking error texts :: Use errors.Is.
Only the good case :: Most table rows should be edge cases and errors.
#iq
What is a table-driven test? :: A test with a slice of cases, each with a name, an input and the expected result, and one loop that runs them as subtests. Adding a case is one line, and the name shows which one failed.
How do you mock dependencies in Go? :: I define a small interface where I use the dependency and write a fake struct in the test. Generated mocks are possible, but a fake of ten lines is easier to read and doesn't break with every refactoring.
What's the difference between t.Error and t.Fatal? :: Error marks the test as failed and continues, so I see all problems at once. Fatal stops this test right away. I use it when the following steps make no sense any more.
How do you test code with timeouts without waiting? :: With testing synctest. It runs the test in a bubble with a fake clock that jumps forward when all goroutines are waiting. Before that, I passed a clock into the code.
How do you test an HTTP handler? :: With httptest: a request and a recorder, then I call the handler directly and check the status and the body. For routes and middleware, I call the router. For my own client, I start an httptest server.
What does go vet do that the compiler doesn't? :: It reports code that compiles but is probably wrong, such as a wrong Printf format, a copied mutex, a forgotten cancel, or code that can't be reached. Parts of it run automatically with go test.
#take
- Table, name, t.Run.
- Fakes with small interfaces.
- httptest for handlers, synctest for time.
- b.Loop and -benchmem.
- -race and govulncheck in CI.
#check
You want to see all failed checks in one run, not only the first. Which call? || t.Fatal || *t.Error || panic || log.Fatal :: Error records the failure and goes on.
How long does a test with time.Sleep(time.Hour) take inside synctest.Test? || An hour || *Almost no time || It's refused || A second :: The fake clock jumps forward when everything in the bubble is waiting.
#cards
Run one subtest :: go test -run 'TestAbs/negative'
Clean up after a test :: t.Cleanup(func() { ... })
Fake response writer :: httptest.NewRecorder()
Known vulnerabilities in used code :: govulncheck ./...

@@ go-output | Predict the output: Go
#why
Go is a small language with a few sharp edges, and the same ten snippets go around in all companies. If you know why each one behaves like that, you've covered most of the trick questions.
#model
Ask three questions for every line: **what is copied**, **when is it evaluated**, and **who still points to it**. Nearly every surprise in Go is one of these three.
#body
Cover the output, decide, then look.

### 1. Range copies

```go run
type P struct{ n int }
ps := []P{{1}, {2}}
for _, p := range ps {
	p.n *= 10
}
fmt.Println(ps)
for i := range ps {
	ps[i].n *= 10
}
fmt.Println(ps)
```
```out
[{1} {2}]
[{10} {20}]
```

`p` is a copy of each element.

### 2. defer and named results

```go run
func f() (n int) {
	defer func() { n *= 2 }()
	return 5
}

func g() int {
	n := 5
	defer func() { n *= 2 }()
	return n
}

func main() { fmt.Println(f(), g()) }
```
```out
10 5
```

`return 5` sets the named result, and then the deferred function changes it. In `g`, the value has already been copied.

### 3. Arrays are values

```go run
a := [3]int{1, 2, 3}
b := a
b[0] = 9
s := a[:]
s[1] = 8
fmt.Println(a, b)
```
```out
[1 8 3] [9 2 3]
```

### 4. append and a shared array

```go run
s := make([]int, 2, 4)
x := append(s, 1)
y := append(s, 2)
fmt.Println(x, y)
```
```out
[0 0 2] [0 0 2]
```

Both write to the same free place.

### 5. Method values and defer

```go run
type T struct{ v int }

func (t T) show() { fmt.Print(t.v, " ") }

func main() {
	t := T{1}
	defer t.show()
	defer func() { t.show() }()
	t.v = 2
}
```
```out
2 1 
```

`defer t.show()` copies `t` at once. The closure looks at `t` only when it runs.

### 6. Constants without a type

```go run
const big = 1 << 40
fmt.Println(big / (1 << 38))
var f float64 = 3 / 2
fmt.Println(f, 3/2.0)
```
```out
4
1 1.5
```

`3 / 2` is an integer division, even if the result goes into a float.

### 7. Integers wrap around

```go run
var u uint8 = 255
u++
var i int8 = 127
i++
fmt.Println(u, i)
```
```out
0 -128
```

### 8. break in a select or switch

```go run
for i := range 3 {
	switch i {
	case 1:
		break
	default:
		fmt.Print(i, " ")
	}
}
fmt.Println()
```
```out
0 2 
```

`break` only leaves the `switch`, not the loop. For the loop, you need a label. And cases don't fall through unless you write `fallthrough`.

### 9. A nil receiver

```go run
type List struct {
	val  int
	next *List
}

func (l *List) Len() int {
	if l == nil {
		return 0
	}
	return 1 + l.next.Len()
}

func main() {
	var l *List
	fmt.Println(l.Len(), (&List{1, &List{2, nil}}).Len())
}
```
```out
0 2
```

Calling a method on a nil pointer is allowed. Only reading a field panics.

### 10. Comparing interfaces

```go run
var a, b any = 1, int64(1)
fmt.Println(a == b)
defer func() { fmt.Println("panic:", recover() != nil) }()
var x, y any = []int{1}, []int{1}
fmt.Println(x == y)
```
```out
false
panic: true
```

Different types are never equal. And slices can't be compared, which only shows at run time here.
#pit
Saying "slices are passed by reference" :: Everything is passed by value. The header is copied, and it contains a pointer.
Old answers about loop variables :: Since Go 1.22, each round has its own variable.
Assuming a fixed map order :: Any order can appear, and it changes.
Forgetting that printing a struct shows its fields :: `{1}` and not a name or an address.
#iq
Why doesn't changing the variable in a range loop change the slice? :: Because the second variable is a copy of the element. I change it through the index, or use a slice of pointers.
What does a deferred function see when it changes a named result? :: It can change the value that is returned. The return statement first assigns the result, then the deferred functions run, and then the function returns to the caller.
What was the loop variable problem, and is it still there? :: Before Go 1.22, all rounds shared one variable, so closures and goroutines often saw only the last value. Now each round has its own, if the go.mod says 1.22 or later. Old modules keep the old behaviour.
Is Go pass by value or by reference? :: Always by value. Slices, maps, channels and pointers are small values that point to shared data, so changes to the content are visible outside. Assigning a new slice to the parameter isn't.
What happens when an integer overflows? :: It wraps around without an error, for both signed and unsigned types. Only constants are checked by the compiler. Where it matters, I check before I add.
Can you call a method on a nil pointer? :: Yes, if it has a pointer receiver, because the receiver is just a parameter. It only panics when the method reads a field. That's useful for lists and trees.
#take
- range copies.
- defer evaluates its arguments immediately.
- append can write into shared memory.
- break leaves the switch, not the loop.
- Any interface comparison needs the same type.
#check
func f() (x int) { defer func() { x++ }(); return 1 } What does f() return? || 1 || *2 || 0 || It doesn't compile :: return sets x to 1, and the deferred function adds 1 to it.
var u uint = 0; u--. What is u > 0? || false || *true || A panic || A compile error :: It wraps around to the largest value.
#cards
Leave a loop from inside a switch :: A label: break loop
Two appends to the same slice with free capacity :: The second overwrites the first
Loop variables since Go 1.22 :: New in every round
Two interfaces holding slices compared with == :: A panic at run time

@@ go-coding | Go coding round: patterns and ready tools
#why
Go has fewer helpers than Python, so you need to know which ones exist: `slices`, `maps`, `strings`, `container/heap`. And in a Go interview, at least one task will be about concurrency.
#model
Think of Go's library as a **small, well-sorted drawer**. Most things you need are there, but you write a few more lines yourself. Having written them before saves you the time.
#body
### The tools by heart

```go run
nums := []int{3, 1, 2}
slices.Sort(nums)
i, found := slices.BinarySearch(nums, 2)
fmt.Println(nums, i, found, slices.Max(nums))

type User struct {
	Name string
	Age  int
}
us := []User{{"Ravi", 30}, {"Asha", 25}, {"Zoya", 30}}
slices.SortFunc(us, func(a, b User) int {
	return cmp.Or(-cmp.Compare(a.Age, b.Age), strings.Compare(a.Name, b.Name))
})
fmt.Println(us)

// stack
st := []int{}
st = append(st, 1, 2)
top := st[len(st)-1]
st = st[:len(st)-1]
fmt.Println(top, st)

// set
seen := map[int]bool{}
fmt.Println(seen[5])
seen[5] = true
fmt.Println(seen[5])
```
```out
[1 2 3] 1 true 3
[{Ravi 30} {Zoya 30} {Asha 25}]
2 [1]
false
true
```

### A heap

```go run
type MinHeap []int

func (h MinHeap) Len() int           { return len(h) }
func (h MinHeap) Less(i, j int) bool { return h[i] < h[j] }
func (h MinHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *MinHeap) Push(x any)        { *h = append(*h, x.(int)) }
func (h *MinHeap) Pop() any {
	old := *h
	x := old[len(old)-1]
	*h = old[:len(old)-1]
	return x
}

func main() {
	h := &MinHeap{5, 2, 8}
	heap.Init(h)
	heap.Push(h, 1)
	fmt.Println(heap.Pop(h), heap.Pop(h))
}
```
```out
1 2
```

Call `heap.Push(h, x)`, not `h.Push(x)`. The second one only appends and breaks the order.

### Count words, most frequent first

```go run
func top(text string, k int) []string {
	count := map[string]int{}
	for _, w := range strings.Fields(strings.ToLower(text)) {
		count[w]++
	}
	words := slices.Collect(maps.Keys(count))
	slices.SortFunc(words, func(a, b string) int {
		return cmp.Or(count[b]-count[a], strings.Compare(a, b))
	})
	return words[:min(k, len(words))]
}

func main() { fmt.Println(top("go is fun and Go is fast", 2)) }
```
```out
[go is]
```

### The concurrency task: fetch all, at most n at a time, keep the order

```go run
func fetchAll(ctx context.Context, urls []string, limit int, fetch func(context.Context, string) (string, error)) ([]string, error) {
	ctx, cancel := context.WithCancelCause(ctx)
	defer cancel(nil)
	out := make([]string, len(urls))
	sem := make(chan struct{}, limit)
	var wg sync.WaitGroup
	for i, u := range urls {
		sem <- struct{}{}
		wg.Go(func() {
			defer func() { <-sem }()
			body, err := fetch(ctx, u)
			if err != nil {
				cancel(fmt.Errorf("%s: %w", u, err))
				return
			}
			out[i] = body
		})
	}
	wg.Wait()
	if err := context.Cause(ctx); err != nil {
		return nil, err
	}
	return out, nil
}

func main() {
	get := func(_ context.Context, u string) (string, error) {
		if u == "bad" {
			return "", errors.New("404")
		}
		return strings.ToUpper(u), nil
	}
	fmt.Println(fetchAll(context.Background(), []string{"a", "b", "c"}, 2, get))
	fmt.Println(fetchAll(context.Background(), []string{"a", "bad"}, 2, get))
}
```
```out
[A B C] <nil>
[] bad: 404
```

Explain it while you write: the slice has one place for each URL, so the order is kept and no lock is needed. The semaphore limits the number. The first error cancels the others. Then mention that `errgroup` with `SetLimit` does the same in a few lines.

### Other favourites

- Print "ping" and "pong" alternately with two goroutines: two channels, each one wakes the other.
- A rate limiter, a cache with expiry, a pub/sub with subscribers.
- Merge n channels into one.
- Reverse a string by runes: `r := []rune(s); slices.Reverse(r); string(r)`.
#pit
h.Push instead of heap.Push :: The heap is no longer a heap.
Results in an unprotected slice with append :: A data race. Write to an index, or use a lock or a channel.
string(5) :: It gives the character with code 5, not "5". Use strconv.Itoa.
words[:k] with too few words :: It panics. Use min(k, len(words)).
#iq
How do you reverse a string correctly in Go? :: I convert it to a slice of runes, reverse that and convert it back. Reversing the bytes would break characters that take more than one byte.
How do you implement a set in Go? :: With a map whose value is an empty struct, which takes no memory, or bool, which is easier to read because a missing key is false. There's no built-in set type.
How do you implement a priority queue in Go? :: With container heap. I define a slice type with Len, Less, Swap, Push and Pop, and then only use the functions of the package, such as heap Push and heap Pop.
How do you run requests in parallel with a limit and keep the order of the results? :: I create a result slice with one place for each request, start a goroutine for each, and limit them with a semaphore or errgroup SetLimit. Each goroutine writes only to its own index, so there's no race.
How would you let two goroutines print alternately? :: With two unbuffered channels. Each goroutine waits for its own channel, prints, and then sends to the other one. The main goroutine starts the first and waits at the end with a WaitGroup.
How do you build a cache with expiry? :: A map with a mutex, and the expiry time stored with each value. On reading, I treat expired entries as missing, and a goroutine with a ticker removes old ones. It needs a way to stop that goroutine, for example a context.
#take
- slices, maps, strings and cmp cover most tasks.
- heap.Push, never h.Push.
- One slot for each result, no lock needed.
- A limit and a way to stop for all goroutines.
- Runes for text.
#check
Which line sorts users by age, descending? || slices.Sort(us) || *slices.SortFunc(us, func(a, b User) int { return cmp.Compare(b.Age, a.Age) }) || sort.Ints(us) || slices.Reverse(us) :: Swapping b and a gives the descending order.
What does string(65) give? || "65" || *"A" || An error at run time || 65 :: It converts a code point to text. go vet warns about it.
#cards
Number to text and back :: strconv.Itoa(n), strconv.Atoi(s)
Sort by several keys :: cmp.Or(compare1, compare2)
Words of a text :: strings.Fields(s)
Set with no memory for the values :: map[T]struct{}
