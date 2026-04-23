# HTML Basics

**Week 1 · Days 1–2 · Category: HTML**

---

## What is HTML?

HTML (HyperText Markup Language) is the skeleton of every webpage. It defines structure and meaning — not style or behavior. A browser reads HTML and renders it as visible content.

Every HTML document follows this template:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My First Page</title>
  </head>
  <body>
    <h1>Hello, World!</h1>
  </body>
</html>
```

- `<!DOCTYPE html>` — tells the browser this is HTML5
- `<head>` — metadata not visible to users
- `<body>` — everything visible on screen

---

## Core Tags

### Headings

```html
<h1>Page Title</h1>
<h2>Section Title</h2>
<h3>Sub-section</h3>
```

Use only **one** `<h1>` per page. Headings communicate hierarchy to browsers and screen readers.

### Paragraphs & Text

```html
<p>This is a paragraph.</p>
<strong>Bold text</strong>
<em>Italic text</em>
<br />
<!-- line break -->
```

### Links

```html
<a href="https://example.com">Visit Example</a> <a href="/about">About Page</a>
<!-- relative link -->
<a href="#section-id">Jump to section</a>
<!-- anchor link -->
```

### Images

```html
<img src="photo.jpg" alt="A description of the photo" width="400" />
```

The `alt` attribute is required for accessibility. Never leave it empty on meaningful images.

### Lists

```html
<!-- Unordered (bulleted) -->
<ul>
  <li>HTML</li>
  <li>CSS</li>
  <li>JavaScript</li>
</ul>

<!-- Ordered (numbered) -->
<ol>
  <li>Install VS Code</li>
  <li>Create index.html</li>
  <li>Write your first tag</li>
</ol>
```

---

## Semantic HTML

Semantic tags tell browsers and assistive tools _what_ a section is, not just how it looks.

```html
<header>
  <nav>
    <a href="/">Home</a>
    <a href="/about">About</a>
  </nav>
</header>

<main>
  <article>
    <h1>Blog Post Title</h1>
    <p>Content here...</p>
  </article>

  <aside>
    <p>Related links...</p>
  </aside>
</main>

<footer>
  <p>&copy; 2024 My Company</p>
</footer>
```

| Tag         | Purpose                        |
| ----------- | ------------------------------ |
| `<header>`  | Top of page or section         |
| `<nav>`     | Navigation links               |
| `<main>`    | Primary content (one per page) |
| `<article>` | Self-contained content         |
| `<section>` | Thematic grouping              |
| `<aside>`   | Supplementary content          |
| `<footer>`  | Bottom of page or section      |

**Avoid using `<div>` and `<span>` when a semantic tag exists.** Divs and spans carry no meaning.

---

## Block vs Inline Elements

| Type   | Behavior                         | Examples                             |
| ------ | -------------------------------- | ------------------------------------ |
| Block  | Starts on a new line, full width | `<p>`, `<h1>`, `<div>`, `<ul>`       |
| Inline | Flows within text                | `<a>`, `<strong>`, `<span>`, `<img>` |

---

## Demo: Build a Profile Card

Create `profile.html` and add this content:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Profile Card</title>
  </head>
  <body>
    <main>
      <article>
        <img src="https://i.pravatar.cc/100" alt="Profile photo" />
        <h1>Jane Doe</h1>
        <p><em>Frontend Intern</em></p>
        <p>Passionate about building great user experiences. Currently learning HTML and CSS.</p>
        <ul>
          <li>📍 Mumbai, India</li>
          <li>📧 jane@example.com</li>
          <li><a href="https://github.com">GitHub Profile</a></li>
        </ul>
      </article>
    </main>
  </body>
</html>
```

Open this file in a browser. You should see a simple but structured profile.

---

## Quiz

1. What does `<!DOCTYPE html>` do?
2. What is the difference between `<strong>` and `<b>`?
3. Why should you use `<article>` instead of `<div>` for blog posts?
4. What attribute makes `<img>` accessible?
5. Which element should appear only once per page — `<header>` or `<main>`?

**Answers:**

1. Declares the document as HTML5 so browsers render it in standards mode.
2. `<strong>` has semantic meaning (important text); `<b>` is purely visual.
3. `<article>` tells search engines and screen readers the content is self-contained.
4. The `alt` attribute.
5. `<main>` — only one per page. Multiple `<header>` elements are valid (page header + section headers).
