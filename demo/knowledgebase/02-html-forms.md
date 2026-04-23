# HTML Forms

**Week 1 · Day 2 · Category: HTML**

---

## Why Forms Matter

Forms are how users interact with your app — login, signup, search, checkout. Understanding form elements is essential before touching any JavaScript or framework.

---

## Basic Form Structure

```html
<form action="/submit" method="POST">
  <!-- inputs go here -->
  <button type="submit">Send</button>
</form>
```

- `action` — URL where data is sent
- `method` — `GET` (data in URL) or `POST` (data in request body)

---

## Input Types

```html
<!-- Text -->
<input type="text" name="username" placeholder="Enter username" />

<!-- Email (validates format) -->
<input type="email" name="email" placeholder="you@example.com" />

<!-- Password (hides characters) -->
<input type="password" name="password" />

<!-- Number -->
<input type="number" name="age" min="18" max="99" />

<!-- Checkbox -->
<input type="checkbox" name="agree" id="agree" />
<label for="agree">I agree to the terms</label>

<!-- Radio buttons (pick one) -->
<input type="radio" name="role" value="intern" id="intern" />
<label for="intern">Intern</label>

<input type="radio" name="role" value="lead" id="lead" />
<label for="lead">Team Lead</label>

<!-- File upload -->
<input type="file" name="resume" accept=".pdf,.doc" />

<!-- Hidden field -->
<input type="hidden" name="csrf_token" value="abc123" />
```

---

## Labels

Always pair every input with a `<label>`. This is required for accessibility.

```html
<!-- Method 1: for + id linking -->
<label for="email">Email Address</label>
<input type="email" id="email" name="email" />

<!-- Method 2: wrapping -->
<label>
  Email Address
  <input type="email" name="email" />
</label>
```

---

## Select & Textarea

```html
<!-- Dropdown -->
<label for="department">Department</label>
<select id="department" name="department">
  <option value="">-- Select --</option>
  <option value="frontend">Frontend</option>
  <option value="backend">Backend</option>
  <option value="design">Design</option>
</select>

<!-- Multi-line text -->
<label for="bio">Bio</label>
<textarea id="bio" name="bio" rows="4" placeholder="Tell us about yourself..."></textarea>
```

---

## Validation Attributes

HTML provides built-in validation before JavaScript even runs.

```html
<input type="text" name="username" required minlength="3" maxlength="20" />
<input type="email" name="email" required />
<input type="number" name="score" min="0" max="100" />
<input type="text" name="zip" pattern="[0-9]{6}" title="6-digit ZIP code" />
```

| Attribute                 | Purpose                 |
| ------------------------- | ----------------------- |
| `required`                | Field must not be empty |
| `minlength` / `maxlength` | Character limits        |
| `min` / `max`             | Number/date range       |
| `pattern`                 | Regex pattern to match  |

---

## Fieldset & Legend

Group related inputs visually and semantically:

```html
<fieldset>
  <legend>Personal Information</legend>

  <label for="first-name">First Name</label>
  <input type="text" id="first-name" name="first_name" required />

  <label for="last-name">Last Name</label>
  <input type="text" id="last-name" name="last_name" required />
</fieldset>
```

---

## Demo: Intern Intake Form

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Intern Intake Form</title>
  </head>
  <body>
    <main>
      <h1>Welcome! Tell us about yourself</h1>

      <form action="/submit" method="POST">
        <fieldset>
          <legend>Basic Info</legend>

          <label for="name">Full Name</label>
          <input type="text" id="name" name="name" required />

          <label for="email">Work Email</label>
          <input type="email" id="email" name="email" required />

          <label for="role">What are you most interested in?</label>
          <select id="role" name="interest">
            <option value="">-- Select --</option>
            <option value="ui">UI & Styling</option>
            <option value="js">JavaScript & Logic</option>
            <option value="react">React & Components</option>
          </select>
        </fieldset>

        <fieldset>
          <legend>Experience</legend>

          <label for="experience">Brief background</label>
          <textarea
            id="experience"
            name="experience"
            rows="4"
            placeholder="Any prior coding experience?"
          ></textarea>

          <input type="checkbox" id="terms" name="terms" required />
          <label for="terms">I agree to the learning commitment</label>
        </fieldset>

        <button type="submit">Submit</button>
      </form>
    </main>
  </body>
</html>
```

Try submitting with empty required fields — the browser blocks it automatically.

---

## Quiz

1. What is the difference between `method="GET"` and `method="POST"`?
2. Why must every `<input>` have a `<label>`?
3. What does the `required` attribute do?
4. When would you use `<fieldset>` and `<legend>`?
5. What input type validates email format automatically?

**Answers:**

1. GET appends data to the URL (visible, bookmarkable). POST sends data in the body (private, for mutations).
2. Labels connect text to inputs — clicking the label focuses the input; screen readers read the label.
3. The browser prevents form submission if the field is empty.
4. To group logically related fields with a title — improves structure and accessibility.
5. `type="email"`.
