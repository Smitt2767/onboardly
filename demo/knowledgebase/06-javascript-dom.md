# JavaScript: DOM & Events

**Week 2 · Day 3 · Category: JavaScript**

---

## The DOM

The DOM (Document Object Model) is a tree representation of your HTML that JavaScript can read and modify. Every tag becomes a "node" you can access, change, add, or remove with JS.

```
document
└── html
    ├── head
    │   └── title
    └── body
        ├── h1
        ├── p
        └── div
            ├── button
            └── span
```

---

## Selecting Elements

```js
// Single element — returns first match
const title = document.querySelector('h1')
const btn = document.querySelector('#submit-btn')
const card = document.querySelector('.card')

// Multiple elements — returns NodeList (like an array)
const items = document.querySelectorAll('li')
const buttons = document.querySelectorAll('.btn')

// Loop over NodeList
items.forEach((item) => {
  console.log(item.textContent)
})
```

**Prefer `querySelector` / `querySelectorAll` over `getElementById` / `getElementsByClassName` — they use CSS selectors you already know.**

---

## Reading & Modifying Content

```js
const heading = document.querySelector('h1')

// Read text
heading.textContent // "Hello" — plain text, no HTML

// Write text (safe — won't parse HTML)
heading.textContent = 'Updated Title'

// Write HTML (careful — XSS risk with user input)
heading.innerHTML = '<em>Updated</em> Title'
```

---

## Modifying Attributes & Classes

```js
const img = document.querySelector('img')

// Attributes
img.getAttribute('src')
img.setAttribute('src', 'new-photo.jpg')
img.setAttribute('alt', 'Updated photo')

const input = document.querySelector('input')
input.value // get current value
input.placeholder // get placeholder

// Classes
const card = document.querySelector('.card')
card.classList.add('active')
card.classList.remove('hidden')
card.classList.toggle('dark') // add if absent, remove if present
card.classList.contains('active') // true or false
```

---

## Modifying Styles

```js
const box = document.querySelector('.box')

// Inline styles (use sparingly — prefer classes)
box.style.color = 'red'
box.style.backgroundColor = '#fff' // camelCase for CSS properties
box.style.display = 'none'
box.style.display = '' // remove inline style
```

---

## Creating & Inserting Elements

```js
// Create
const newItem = document.createElement('li')
newItem.textContent = 'New skill'
newItem.classList.add('skill-item')

// Insert
const list = document.querySelector('ul')
list.appendChild(newItem) // add to end
list.prepend(newItem) // add to start
list.insertAdjacentElement('beforeend', newItem)

// Remove
const oldItem = document.querySelector('.old')
oldItem.remove()
```

---

## Events

Events are things that happen: clicks, key presses, form submissions, mouse movements.

```js
const btn = document.querySelector('button')

// Add event listener
btn.addEventListener('click', function (event) {
  console.log('Clicked!')
  console.log(event.target) // the element that was clicked
})

// Arrow function (common style)
btn.addEventListener('click', (e) => {
  e.target.textContent = 'Clicked!'
})
```

### Common Events

| Event              | Trigger                               |
| ------------------ | ------------------------------------- |
| `click`            | Mouse click                           |
| `dblclick`         | Double click                          |
| `submit`           | Form submitted                        |
| `input`            | Input value changes (every keystroke) |
| `change`           | Input value committed (blur or Enter) |
| `keydown`          | Key pressed                           |
| `keyup`            | Key released                          |
| `mouseover`        | Cursor enters element                 |
| `mouseout`         | Cursor leaves element                 |
| `focus`            | Element gains focus                   |
| `blur`             | Element loses focus                   |
| `DOMContentLoaded` | HTML parsed (before images load)      |
| `load`             | Page fully loaded                     |

### Form Events

```js
const form = document.querySelector('form')

form.addEventListener('submit', (e) => {
  e.preventDefault() // stop page reload!

  const name = form.querySelector('#name').value.trim()

  if (!name) {
    alert('Name is required')
    return
  }

  console.log('Submitted:', name)
})

// Live input validation
const emailInput = document.querySelector('#email')
emailInput.addEventListener('input', (e) => {
  const valid = e.target.value.includes('@')
  e.target.style.borderColor = valid ? 'green' : 'red'
})
```

### Event Delegation

Attach ONE listener to a parent instead of many listeners to each child:

```js
// Instead of adding a listener to every button:
const list = document.querySelector('#task-list')

list.addEventListener('click', (e) => {
  if (e.target.matches('.delete-btn')) {
    e.target.closest('li').remove()
  }
})
```

This also works for dynamically added elements.

---

## Demo: Interactive Task List

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Task List</title>
    <style>
      body {
        font-family: sans-serif;
        max-width: 480px;
        margin: 40px auto;
        padding: 0 16px;
      }
      .task {
        display: flex;
        gap: 8px;
        align-items: center;
        padding: 8px;
        border-bottom: 1px solid #eee;
      }
      .task.done span {
        text-decoration: line-through;
        color: #999;
      }
      input {
        flex: 1;
        padding: 8px;
        border: 1px solid #ccc;
        border-radius: 4px;
      }
      button {
        padding: 8px 12px;
        cursor: pointer;
        border: none;
        border-radius: 4px;
      }
      .add-btn {
        background: #667eea;
        color: white;
      }
      .del-btn {
        background: #fc5c65;
        color: white;
        font-size: 12px;
      }
    </style>
  </head>
  <body>
    <h1>Task List</h1>
    <div style="display:flex;gap:8px;margin-bottom:16px">
      <input type="text" id="task-input" placeholder="Add a task..." />
      <button class="add-btn" id="add-btn">Add</button>
    </div>
    <ul id="task-list" style="list-style:none;padding:0"></ul>

    <script>
      const input = document.querySelector('#task-input')
      const list = document.querySelector('#task-list')

      const addTask = () => {
        const text = input.value.trim()
        if (!text) return

        const li = document.createElement('li')
        li.className = 'task'
        li.innerHTML = `
        <span>${text}</span>
        <button class="del-btn">Delete</button>
      `

        li.querySelector('span').addEventListener('click', () => {
          li.classList.toggle('done')
        })

        list.appendChild(li)
        input.value = ''
        input.focus()
      }

      document.querySelector('#add-btn').addEventListener('click', addTask)

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addTask()
      })

      // Event delegation for delete
      list.addEventListener('click', (e) => {
        if (e.target.matches('.del-btn')) {
          e.target.closest('li').remove()
        }
      })
    </script>
  </body>
</html>
```

---

## Quiz

1. What is the difference between `textContent` and `innerHTML`?
2. What does `e.preventDefault()` do on a form submit?
3. What is event delegation and why is it useful?
4. How do you check if an element has a class?
5. What event fires every time the user types in an input?

**Answers:**

1. `textContent` returns/sets plain text (safe from XSS). `innerHTML` parses HTML tags but can expose XSS vulnerabilities if used with user input.
2. Stops the browser's default behavior — preventing the page from reloading and the form data from being sent to `action` URL.
3. Attaching a single listener to a parent that handles events from its children. Useful because it works on dynamically added elements and is more efficient.
4. `element.classList.contains("class-name")` returns `true` or `false`.
5. The `input` event.
