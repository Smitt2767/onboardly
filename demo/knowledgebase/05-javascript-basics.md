# JavaScript Basics

**Week 2 · Days 1–2 · Category: JavaScript**

---

## What is JavaScript?

JavaScript (JS) makes web pages interactive. HTML is structure, CSS is style, JavaScript is behavior — form validation, animations, API calls, everything dynamic.

JS runs in the browser (no install needed) and also on the server via Node.js.

---

## Variables

```js
// let — can be reassigned
let score = 0;
score = 10;

// const — cannot be reassigned (use by default)
const name = "Jane";
// name = "Bob"; // Error!

// var — old, avoid it. Scoping issues.
```

**Rule of thumb:** use `const` always. Switch to `let` only when you need to reassign.

---

## Data Types

```js
// String
const greeting = "Hello, World!";
const name = 'Jane';
const message = `Hi, ${name}!`; // Template literal — use backticks

// Number
const age = 25;
const price = 19.99;

// Boolean
const isLoggedIn = true;
const hasError = false;

// Null (intentional "no value")
const user = null;

// Undefined (declared but not assigned)
let result;
console.log(result); // undefined

// Array (ordered list)
const skills = ["HTML", "CSS", "JavaScript"];

// Object (key-value pairs)
const intern = {
  name: "Jane",
  age: 25,
  department: "Frontend",
};
```

---

## Operators

```js
// Arithmetic
5 + 3   // 8
10 - 4  // 6
3 * 4   // 12
10 / 2  // 5
10 % 3  // 1  (remainder/modulo)
2 ** 3  // 8  (exponent)

// Comparison (always use === not ==)
5 === 5   // true  (strict equality — same type AND value)
5 === "5" // false (different types)
5 == "5"  // true  (loose equality — avoid this!)
5 !== 3   // true
5 > 3     // true
5 >= 5    // true

// Logical
true && false  // false (AND — both must be true)
true || false  // true  (OR — at least one must be true)
!true          // false (NOT)
```

---

## Conditionals

```js
const age = 20;

if (age >= 18) {
  console.log("Adult");
} else if (age >= 13) {
  console.log("Teenager");
} else {
  console.log("Child");
}

// Ternary (one-liner for simple conditions)
const label = age >= 18 ? "Adult" : "Minor";
```

### Nullish Coalescing & Optional Chaining

```js
// ?? returns right side only if left is null/undefined
const displayName = user.name ?? "Guest";

// ?. safely access nested properties
const city = user?.address?.city; // undefined instead of crash
```

---

## Functions

```js
// Declaration
function greet(name) {
  return `Hello, ${name}!`;
}

// Arrow function (modern, preferred)
const greet = (name) => `Hello, ${name}!`;

// With multiple statements
const add = (a, b) => {
  const result = a + b;
  return result;
};

// Default parameters
const greet = (name = "stranger") => `Hello, ${name}!`;
greet();          // "Hello, stranger!"
greet("Jane");    // "Hello, Jane!"

// Rest parameters
const sum = (...numbers) => numbers.reduce((a, b) => a + b, 0);
sum(1, 2, 3, 4); // 10
```

---

## Arrays

```js
const fruits = ["apple", "banana", "cherry"];

// Access
fruits[0];      // "apple"
fruits.length;  // 3

// Add / Remove
fruits.push("date");        // add to end
fruits.pop();               // remove from end
fruits.unshift("avocado");  // add to start
fruits.shift();             // remove from start

// Find
fruits.indexOf("banana");   // 1
fruits.includes("cherry");  // true

// The Big Three — create new arrays, never mutate
const upper = fruits.map(f => f.toUpperCase());
// ["APPLE", "BANANA", "CHERRY"]

const long = fruits.filter(f => f.length > 5);
// ["banana", "cherry"]

const total = [1, 2, 3, 4].reduce((sum, n) => sum + n, 0);
// 10

// Spread — copy or merge
const moreFruits = [...fruits, "elderberry"];
```

---

## Objects

```js
const intern = {
  name: "Jane",
  age: 25,
  skills: ["HTML", "CSS"],
};

// Access
intern.name;          // "Jane"
intern["age"];        // 25 (bracket notation for dynamic keys)

// Add / Update
intern.department = "Frontend";
intern.age = 26;

// Destructuring
const { name, age, department = "Unknown" } = intern;

// Spread — copy or merge
const updated = { ...intern, age: 27, city: "Mumbai" };

// Object methods
Object.keys(intern);    // ["name", "age", "skills"]
Object.values(intern);  // ["Jane", 25, ["HTML", "CSS"]]
Object.entries(intern); // [["name", "Jane"], ["age", 25], ...]
```

---

## Loops

```js
// for loop
for (let i = 0; i < 5; i++) {
  console.log(i); // 0, 1, 2, 3, 4
}

// for...of (arrays)
const skills = ["HTML", "CSS", "JS"];
for (const skill of skills) {
  console.log(skill);
}

// forEach
skills.forEach((skill, index) => {
  console.log(`${index + 1}. ${skill}`);
});

// while
let count = 0;
while (count < 3) {
  count++;
}
```

---

## Demo: Simple Score Tracker

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Score Tracker</title>
</head>
<body>
  <h1>Score: <span id="score">0</span></h1>
  <button id="add">+10</button>
  <button id="subtract">-5</button>
  <button id="reset">Reset</button>

  <script>
    let score = 0;
    const scoreEl = document.getElementById("score");

    const updateDisplay = () => {
      scoreEl.textContent = score;
      scoreEl.style.color = score < 0 ? "red" : "green";
    };

    document.getElementById("add").addEventListener("click", () => {
      score += 10;
      updateDisplay();
    });

    document.getElementById("subtract").addEventListener("click", () => {
      score -= 5;
      updateDisplay();
    });

    document.getElementById("reset").addEventListener("click", () => {
      score = 0;
      updateDisplay();
    });
  </script>
</body>
</html>
```

---

## Quiz

1. What is the difference between `===` and `==`?
2. When should you use `let` vs `const`?
3. What does `map()` return?
4. What does the `?.` operator do?
5. Write an arrow function that takes a number and returns whether it is even.

**Answers:**
1. `===` checks value AND type; `==` coerces types before comparing (can give surprising results).
2. Use `const` by default. Use `let` only when you need to reassign the variable later.
3. A new array — it never mutates the original.
4. Optional chaining — safely accesses a property; returns `undefined` instead of throwing if the object is `null` or `undefined`.
5. `const isEven = (n) => n % 2 === 0;`
