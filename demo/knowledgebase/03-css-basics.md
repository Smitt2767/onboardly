# CSS Basics

**Week 1 · Day 3 · Category: CSS**

---

## What is CSS?

CSS (Cascading Style Sheets) controls how HTML looks. It handles colors, fonts, spacing, layout, and animations. Without CSS, every page looks like a text document.

---

## Three Ways to Add CSS

```html
<!-- 1. External stylesheet (preferred) -->
<link rel="stylesheet" href="styles.css" />

<!-- 2. Internal (inside <head>) -->
<style>
  p { color: red; }
</style>

<!-- 3. Inline (avoid — hard to maintain) -->
<p style="color: red;">Text</p>
```

Always use an external stylesheet for real projects.

---

## Selectors

Selectors target which HTML elements to style.

```css
/* Element selector */
p { color: gray; }

/* Class selector (reusable) */
.card { background: white; }

/* ID selector (unique per page) */
#header { background: navy; }

/* Descendant: any <p> inside .card */
.card p { font-size: 14px; }

/* Direct child: <p> directly inside .card only */
.card > p { font-weight: bold; }

/* Multiple selectors */
h1, h2, h3 { font-family: sans-serif; }

/* Attribute selector */
input[type="email"] { border-color: blue; }

/* Pseudo-class (state) */
a:hover { color: orange; }
button:focus { outline: 2px solid blue; }
li:first-child { font-weight: bold; }
```

---

## The Box Model

Every element is a rectangular box with four layers:

```
┌──────────────────────────────┐
│           MARGIN             │  ← space outside the border
│  ┌────────────────────────┐  │
│  │        BORDER          │  │  ← the visible edge
│  │  ┌──────────────────┐  │  │
│  │  │     PADDING      │  │  │  ← space inside the border
│  │  │  ┌────────────┐  │  │  │
│  │  │  │  CONTENT   │  │  │  │  ← actual text/image
│  │  │  └────────────┘  │  │  │
│  │  └──────────────────┘  │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
```

```css
.box {
  width: 200px;
  height: 100px;
  padding: 16px;          /* inside space */
  border: 2px solid black;
  margin: 24px;           /* outside space */
}
```

**Shorthand order — Top Right Bottom Left (TRBL / "trouble"):**
```css
margin: 10px 20px 10px 20px; /* top right bottom left */
margin: 10px 20px;           /* top/bottom  left/right */
margin: 10px;                /* all sides */
```

### box-sizing

By default, `width` does not include padding or border, which is surprising. Fix this globally:

```css
*, *::before, *::after {
  box-sizing: border-box;
}
```

Now `width: 200px` means the full box is 200px — padding and border included.

---

## Colors

```css
.example {
  color: red;                /* named color */
  color: #e53e3e;            /* hex */
  color: rgb(229, 62, 62);   /* RGB */
  color: rgba(229, 62, 62, 0.5); /* RGB + alpha (transparency) */
  color: hsl(0, 75%, 57%);   /* hue saturation lightness */
}
```

---

## Typography

```css
body {
  font-family: 'Inter', sans-serif;
  font-size: 16px;       /* base size */
  line-height: 1.6;      /* spacing between lines — use unitless */
  color: #1a1a1a;
}

h1 {
  font-size: 2rem;       /* 2x the base = 32px */
  font-weight: 700;      /* bold */
  letter-spacing: -0.02em;
  text-align: center;
}

.muted {
  color: #666;
  font-size: 0.875rem;
}

.link {
  text-decoration: none;
  text-transform: uppercase;
}
```

**rem vs px vs em:**
- `px` — fixed pixels
- `rem` — relative to root font size (scales with user preferences)
- `em` — relative to parent font size

Use `rem` for font sizes and spacing in real projects.

---

## Backgrounds

```css
.hero {
  background-color: #1a1a2e;
  background-image: url('hero.jpg');
  background-size: cover;        /* fill the box */
  background-position: center;
  background-repeat: no-repeat;
}

.gradient {
  background: linear-gradient(135deg, #667eea, #764ba2);
}
```

---

## Borders & Shadows

```css
.card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;            /* rounded corners */

  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  /* offset-x  offset-y  blur  color */
}
```

---

## Demo: Style the Profile Card

Add `styles.css` to the profile card from the HTML lesson:

```css
/* styles.css */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Segoe UI', sans-serif;
  background: #f0f4f8;
  display: flex;
  justify-content: center;
  padding: 40px 16px;
  min-height: 100vh;
}

article {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  padding: 32px;
  text-align: center;
  max-width: 320px;
  width: 100%;
}

img {
  border-radius: 50%;
  width: 96px;
  height: 96px;
  object-fit: cover;
  margin-bottom: 16px;
}

h1 {
  font-size: 1.5rem;
  color: #1a1a2e;
  margin-bottom: 4px;
}

em {
  color: #667eea;
  font-size: 0.9rem;
}

p:last-of-type {
  color: #555;
  font-size: 0.9rem;
  line-height: 1.6;
  margin: 12px 0;
}

ul {
  list-style: none;
  font-size: 0.875rem;
  color: #444;
  text-align: left;
}

ul li {
  padding: 4px 0;
}

a {
  color: #667eea;
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}
```

Link it in the HTML `<head>`: `<link rel="stylesheet" href="styles.css" />`

---

## Quiz

1. What is the difference between a class selector and an ID selector?
2. What does `box-sizing: border-box` change?
3. Why should you prefer `rem` over `px` for font sizes?
4. What does the `a:hover` pseudo-class target?
5. What is the shorthand order for `margin: 10px 20px 15px 5px`?

**Answers:**
1. Classes (`.name`) are reusable across multiple elements; IDs (`#name`) must be unique per page.
2. `width` and `height` now include padding and border — the element won't grow beyond the declared size.
3. `rem` respects user browser font-size preferences, making sites more accessible.
4. An `<a>` element while the user's cursor is hovering over it.
5. Top 10px, Right 20px, Bottom 15px, Left 5px.
