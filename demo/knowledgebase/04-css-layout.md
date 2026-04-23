# CSS Layout: Flexbox & Grid

**Week 1 · Day 4–5 · Category: CSS**

---

## The Old Problem

Before Flexbox and Grid, centering things vertically in CSS was notoriously difficult. Floats were hacked to create columns. Those days are over.

Today: **Flexbox** for one-dimensional layouts (row OR column), **Grid** for two-dimensional layouts (rows AND columns simultaneously).

---

## Flexbox

Make any element a flex container with `display: flex`. Its direct children become flex items.

```css
.container {
  display: flex;
}
```

### Direction & Wrapping

```css
.container {
  flex-direction: row; /* default: left to right */
  flex-direction: column; /* top to bottom */
  flex-direction: row-reverse;

  flex-wrap: nowrap; /* default: all on one line */
  flex-wrap: wrap; /* items wrap to next line if needed */
}
```

### Alignment — the Two Axes

Flexbox has a **main axis** (direction of flow) and a **cross axis** (perpendicular).

```css
.container {
  /* Main axis */
  justify-content: flex-start; /* default */
  justify-content: center;
  justify-content: flex-end;
  justify-content: space-between; /* items spread out, no gaps at edges */
  justify-content: space-around;
  justify-content: space-evenly;

  /* Cross axis */
  align-items: stretch; /* default: fill height */
  align-items: center; /* vertically centered */
  align-items: flex-start;
  align-items: flex-end;
  align-items: baseline;
}
```

**Center anything:**

```css
.center {
  display: flex;
  justify-content: center;
  align-items: center;
}
```

### Gap

```css
.container {
  gap: 16px; /* all gaps */
  row-gap: 16px;
  column-gap: 24px;
}
```

### Flex Items

```css
.item {
  flex: 1; /* grow to fill available space equally */
  flex: 2; /* grow twice as much as flex: 1 siblings */
  flex: none; /* don't grow or shrink */

  align-self: center; /* override align-items for this item only */
  order: -1; /* reorder visually without changing HTML */
}
```

### Common Flexbox Patterns

```css
/* Navigation bar */
.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  height: 64px;
}

/* Card row that wraps */
.card-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.card {
  flex: 1 1 280px; /* grow, shrink, min-width */
}
```

---

## CSS Grid

Grid lets you define a full two-dimensional layout — rows and columns together.

```css
.container {
  display: grid;
  grid-template-columns: 200px 1fr 1fr; /* 3 columns */
  grid-template-rows: auto;
  gap: 16px;
}
```

### The `fr` Unit

`fr` means "fraction of available space". It's like `flex: 1` but for grid.

```css
/* 3 equal columns */
grid-template-columns: 1fr 1fr 1fr;

/* Shorthand with repeat() */
grid-template-columns: repeat(3, 1fr);

/* Sidebar + main */
grid-template-columns: 240px 1fr;

/* Responsive: fill columns as wide as possible, min 200px */
grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
```

### Placing Items

By default, items fill left-to-right, top-to-bottom. You can override:

```css
.hero {
  grid-column: 1 / -1; /* span all columns */
  grid-row: 1 / 3; /* span 2 rows */
}

.sidebar {
  grid-column: 1;
  grid-row: 2 / 4;
}
```

### Named Areas (most readable)

```css
.layout {
  display: grid;
  grid-template-areas:
    'header header'
    'sidebar main'
    'footer footer';
  grid-template-columns: 240px 1fr;
  grid-template-rows: 64px 1fr 48px;
  min-height: 100vh;
}

header {
  grid-area: header;
}
aside {
  grid-area: sidebar;
}
main {
  grid-area: main;
}
footer {
  grid-area: footer;
}
```

---

## Responsive Design

### Viewport Meta Tag

Always include in `<head>`:

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
```

### Media Queries

```css
/* Mobile first — base styles apply to all sizes */
.card-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Tablet and up */
@media (min-width: 640px) {
  .card-grid {
    flex-direction: row;
    flex-wrap: wrap;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .card-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }
}
```

**Mobile-first means:** write default styles for small screens, then add overrides for larger screens with `min-width`. This is easier to maintain than the reverse.

---

## Demo: Full Page Layout

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Dashboard Layout</title>
    <style>
      *,
      *::before,
      *::after {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }

      body {
        font-family: sans-serif;
        background: #f8fafc;
        color: #1a1a2e;
      }

      .layout {
        display: grid;
        grid-template-areas:
          'header header'
          'sidebar main';
        grid-template-columns: 200px 1fr;
        grid-template-rows: 56px 1fr;
        min-height: 100vh;
      }

      header {
        grid-area: header;
        background: #1a1a2e;
        color: white;
        display: flex;
        align-items: center;
        padding: 0 24px;
        font-weight: bold;
        font-size: 1.1rem;
      }

      aside {
        grid-area: sidebar;
        background: #e8edf5;
        padding: 24px 16px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      aside a {
        text-decoration: none;
        color: #444;
        padding: 8px 12px;
        border-radius: 6px;
      }

      aside a:hover {
        background: #d0d9e8;
      }

      main {
        grid-area: main;
        padding: 32px;
      }

      .cards {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
        gap: 16px;
        margin-top: 24px;
      }

      .card {
        background: white;
        border-radius: 8px;
        padding: 20px;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
        text-align: center;
      }

      .card h3 {
        font-size: 1.8rem;
        color: #667eea;
      }
    </style>
  </head>
  <body>
    <div class="layout">
      <header>Onboardly</header>
      <aside>
        <a href="#">Dashboard</a>
        <a href="#">Curriculum</a>
        <a href="#">Progress</a>
        <a href="#">Team</a>
      </aside>
      <main>
        <h1>Welcome back, Jane!</h1>
        <div class="cards">
          <div class="card">
            <h3>3</h3>
            <p>Modules Done</p>
          </div>
          <div class="card">
            <h3>12</h3>
            <p>Days Active</p>
          </div>
          <div class="card">
            <h3>85%</h3>
            <p>Quiz Score</p>
          </div>
        </div>
      </main>
    </div>
  </body>
</html>
```

---

## Quiz

1. What is the difference between `justify-content` and `align-items` in Flexbox?
2. What does `grid-template-columns: repeat(3, 1fr)` create?
3. How do you make a flex item take up twice the space of its siblings?
4. What does `mobile-first` mean in responsive design?
5. When would you choose Grid over Flexbox?

**Answers:**

1. `justify-content` aligns along the main axis (row direction by default); `align-items` aligns along the cross axis (perpendicular).
2. Three equal-width columns that share available space.
3. Give it `flex: 2` while siblings have `flex: 1`.
4. Writing base CSS for small screens, then using `min-width` media queries to enhance for larger screens.
5. Grid when you need control over both rows and columns simultaneously (page layouts, dashboards). Flexbox for single-axis layouts (navbars, card rows).
