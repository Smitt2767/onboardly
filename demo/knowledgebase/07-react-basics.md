# React Basics

**Week 2 · Day 4 · Category: React**

---

## Why React?

Manually updating the DOM with `document.querySelector` and `innerHTML` gets messy fast. React solves this with a component model: you describe *what* the UI should look like for given data, and React handles *how* to update the DOM efficiently.

**Core idea:** UI = f(state). Your UI is a function of your data.

---

## Setup with Vite

```bash
npm create vite@latest my-app -- --template react
cd my-app
npm install
npm run dev
```

This gives you a React app at `http://localhost:5173`.

---

## JSX

JSX looks like HTML but it's actually JavaScript. React uses it to describe UI.

```jsx
// This is JSX — not HTML
const element = <h1 className="title">Hello, World!</h1>;

// HTML vs JSX differences
// HTML: class="title"     → JSX: className="title"
// HTML: for="input"       → JSX: htmlFor="input"
// HTML: onclick="..."     → JSX: onClick={handler}
// HTML: style="color:red" → JSX: style={{ color: "red" }}

// JSX is transpiled to:
// React.createElement("h1", { className: "title" }, "Hello, World!")
```

JSX rules:
1. Return a single root element (or use `<>...</>` fragment)
2. All tags must be closed: `<br />`, `<img />`
3. Use `{}` to embed JavaScript expressions

```jsx
const name = "Jane";
const element = <h1>Hello, {name}!</h1>;
const result = <p>{2 + 2}</p>;       // renders: 4
const upper = <p>{name.toUpperCase()}</p>;
```

---

## Components

A component is a function that returns JSX. Name it with a capital letter.

```jsx
// Simple component
function Greeting() {
  return <h1>Welcome to Onboardly!</h1>;
}

// Arrow function style (common)
const Greeting = () => (
  <h1>Welcome to Onboardly!</h1>
);

// Use it like an HTML tag
function App() {
  return (
    <main>
      <Greeting />
      <Greeting />
    </main>
  );
}
```

---

## Props

Props are how you pass data into a component. Like HTML attributes, but for components.

```jsx
// Define component with props
function ProfileCard({ name, role, avatarUrl }) {
  return (
    <div className="card">
      <img src={avatarUrl} alt={name} />
      <h2>{name}</h2>
      <p>{role}</p>
    </div>
  );
}

// Pass props when using it
function App() {
  return (
    <main>
      <ProfileCard
        name="Jane Doe"
        role="Frontend Intern"
        avatarUrl="https://i.pravatar.cc/100"
      />
      <ProfileCard
        name="Bob Smith"
        role="Team Lead"
        avatarUrl="https://i.pravatar.cc/101"
      />
    </main>
  );
}
```

Props are **read-only** inside the component. Never modify them.

### Default Props

```jsx
function Badge({ label, color = "blue" }) {
  return <span style={{ background: color }}>{label}</span>;
}
```

### Children

```jsx
function Card({ children }) {
  return <div className="card">{children}</div>;
}

// Use it
<Card>
  <h2>Title</h2>
  <p>Content here</p>
</Card>
```

---

## State with useState

State is data that changes over time. When state changes, React re-renders the component.

```jsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0); // initial value = 0

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+</button>
      <button onClick={() => setCount(count - 1)}>-</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
```

**Rules of state:**
1. Never mutate state directly — always use the setter: `setCount(...)`, not `count = 5`
2. State updates trigger a re-render
3. State is local to the component by default

### State with Objects

```jsx
function ProfileForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,                        // spread existing state
      [e.target.name]: e.target.value, // update changed field
    });
  };

  return (
    <form>
      <input name="name" value={form.name} onChange={handleChange} />
      <input name="email" value={form.email} onChange={handleChange} />
      <p>Name: {form.name}</p>
    </form>
  );
}
```

---

## Rendering Lists

```jsx
const skills = ["HTML", "CSS", "JavaScript", "React"];

function SkillList() {
  return (
    <ul>
      {skills.map((skill) => (
        <li key={skill}>{skill}</li>  {/* key is required — must be unique */}
      ))}
    </ul>
  );
}
```

The `key` prop helps React identify which items changed. Use a unique ID when available, not the array index.

---

## Conditional Rendering

```jsx
function StatusBadge({ isOnline }) {
  return (
    <span className={isOnline ? "green" : "gray"}>
      {isOnline ? "Online" : "Offline"}
    </span>
  );
}

// Short-circuit rendering
function Notification({ message }) {
  return (
    <div>
      {message && <p className="alert">{message}</p>}
    </div>
  );
}
```

---

## useEffect

Run code after a render — for fetching data, timers, subscriptions.

```jsx
import { useState, useEffect } from "react";

function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // runs after every render where userId changed
    fetch(`/api/users/${userId}`)
      .then((res) => res.json())
      .then((data) => {
        setUser(data);
        setLoading(false);
      });
  }, [userId]); // dependency array — re-run when userId changes

  if (loading) return <p>Loading...</p>;
  return <h1>{user.name}</h1>;
}
```

**Dependency array:**
- `[]` — run once after first render (like componentDidMount)
- `[value]` — run when `value` changes
- No array — run after every render (usually a bug)

---

## Demo: Task Manager

```jsx
import { useState } from "react";

function TaskItem({ task, onToggle, onDelete }) {
  return (
    <li style={{ display: "flex", gap: "8px", alignItems: "center", padding: "8px 0" }}>
      <input
        type="checkbox"
        checked={task.done}
        onChange={() => onToggle(task.id)}
      />
      <span style={{ textDecoration: task.done ? "line-through" : "none", flex: 1 }}>
        {task.text}
      </span>
      <button onClick={() => onDelete(task.id)}>Delete</button>
    </li>
  );
}

let nextId = 1;

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState("");

  const addTask = () => {
    if (!input.trim()) return;
    setTasks([...tasks, { id: nextId++, text: input.trim(), done: false }]);
    setInput("");
  };

  const toggleTask = (id) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const remaining = tasks.filter((t) => !t.done).length;

  return (
    <div style={{ maxWidth: "480px", margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>Tasks ({remaining} remaining)</h1>

      <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          placeholder="Add a task..."
          style={{ flex: 1, padding: "8px" }}
        />
        <button onClick={addTask}>Add</button>
      </div>

      {tasks.length === 0 && <p style={{ color: "#999" }}>No tasks yet. Add one above!</p>}

      <ul style={{ listStyle: "none", padding: 0 }}>
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={toggleTask}
            onDelete={deleteTask}
          />
        ))}
      </ul>
    </div>
  );
}
```

---

## Quiz

1. What is the difference between props and state?
2. Why must list items have a `key` prop?
3. What does `useState(0)` return?
4. When does `useEffect` with `[]` run?
5. Why shouldn't you mutate state directly (e.g., `count = 5`)?

**Answers:**
1. Props are data passed *in* from a parent — read-only. State is data managed *inside* the component — can change, triggers re-renders.
2. React uses `key` to identify which items changed, were added, or removed, enabling efficient DOM updates.
3. An array: `[currentValue, setterFunction]` — here `[0, setCount]`.
4. Once, after the component's first render. Equivalent to mounting.
5. React doesn't know the state changed, so it won't re-render the component — the UI stays stale.
