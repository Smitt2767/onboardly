# Git & GitHub

**Week 2 · Day 5 · Category: Git/GitHub**

---

## Why Git?

Git is version control — it tracks every change you make to code. You can:

- See what changed and when
- Undo mistakes
- Work on features without breaking main code
- Collaborate without overwriting each other

GitHub hosts Git repositories online and adds collaboration features (pull requests, issues, reviews).

---

## Core Concepts

| Term                  | Meaning                                     |
| --------------------- | ------------------------------------------- |
| **Repository (repo)** | A project folder tracked by Git             |
| **Commit**            | A saved snapshot of your changes            |
| **Branch**            | A parallel line of development              |
| **Merge**             | Combining one branch into another           |
| **Remote**            | The repo hosted online (e.g., on GitHub)    |
| **Clone**             | Download a repo from remote to your machine |
| **Push**              | Upload your commits to the remote           |
| **Pull**              | Download new commits from the remote        |

---

## One-Time Setup

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global core.editor "code --wait"  # VS Code as editor
```

---

## Starting a Project

### New project

```bash
git init                  # initialize git in current folder
git add .                 # stage all files
git commit -m "Initial commit"
```

### Existing project from GitHub

```bash
git clone https://github.com/username/repo-name.git
cd repo-name
```

---

## The Daily Workflow

```bash
# 1. Check what changed
git status

# 2. See the actual diff
git diff

# 3. Stage changes
git add index.html          # specific file
git add src/               # entire folder
git add .                  # everything (use carefully)

# 4. Commit with a message
git commit -m "Add navigation bar"

# 5. Push to GitHub
git push origin main
```

### Good Commit Messages

```bash
# Bad
git commit -m "fix"
git commit -m "changes"
git commit -m "WIP"

# Good
git commit -m "Fix nav bar overlap on mobile screens"
git commit -m "Add email validation to signup form"
git commit -m "Update hero section copy for launch"
```

Format: **imperative mood, present tense** — "Add feature" not "Added feature".

---

## Branching

Work on features in isolation so `main` stays stable.

```bash
# Create and switch to a new branch
git checkout -b feature/profile-page

# Modern syntax (Git 2.23+)
git switch -c feature/profile-page

# List branches
git branch
git branch -a   # including remote branches

# Switch branch
git checkout main
git switch main

# Push branch to GitHub
git push origin feature/profile-page

# Delete branch (after merging)
git branch -d feature/profile-page
```

---

## Merging

```bash
# Switch to the branch you want to merge INTO
git switch main

# Merge your feature branch
git merge feature/profile-page
```

### Merge Conflicts

When two branches changed the same line, Git can't decide automatically:

```
<<<<<<< HEAD
  <h1>Welcome!</h1>
=======
  <h1>Hello, World!</h1>
>>>>>>> feature/profile-page
```

- Everything between `<<<<<<` and `=======` is your current branch
- Everything between `=======` and `>>>>>>>` is the incoming branch
- Edit the file to keep what you want, remove the markers, then commit

---

## GitHub Pull Request Workflow

This is how teams collaborate:

```
main ──────────────────────────────► main
          │                  ▲
          │ git switch -c    │ Merge PR
          ▼                  │
      feature/my-feature ────┘
```

1. **Create a branch** for your feature
2. **Make commits** on that branch
3. **Push** the branch to GitHub
4. **Open a Pull Request (PR)** on GitHub — this is a request to merge your branch into `main`
5. **Team reviews** the code, leaves comments
6. **Address feedback** with new commits
7. **PR is merged** — your code is now in `main`

---

## Viewing History

```bash
# Log of all commits
git log
git log --oneline          # compact view
git log --oneline --graph  # branch visualization

# Who changed what line (blame)
git blame src/index.html

# See changes in a specific commit
git show abc1234

# Compare branches
git diff main..feature/profile-page
```

---

## Undoing Things

```bash
# Unstage a file (before commit)
git restore --staged index.html

# Discard local changes (irreversible!)
git restore index.html

# Undo last commit but keep the changes
git reset --soft HEAD~1

# See stash (save unfinished work temporarily)
git stash
git stash pop    # restore stashed changes
```

---

## .gitignore

Tell Git which files to never track:

```gitignore
# .gitignore
node_modules/
.env
.env.local
dist/
build/
.DS_Store
*.log
```

Create this file in your project root. If you accidentally committed `node_modules`, ask your team lead.

---

## Demo: Full Team Workflow

Simulate working on a team:

```bash
# 1. Clone the team repo
git clone https://github.com/your-org/onboardly-frontend.git
cd onboardly-frontend

# 2. Create your feature branch
git switch -c feature/add-profile-page

# 3. Make changes, then stage and commit
# ... edit some files ...
git add src/pages/Profile.jsx
git commit -m "Add intern profile page with skills display"

# 4. Push your branch
git push origin feature/add-profile-page

# 5. Open a Pull Request on GitHub
# Go to the repo on github.com → "Compare & pull request"
# Add a description of what you did and why

# 6. After review and merge, update your local main
git switch main
git pull origin main
git branch -d feature/add-profile-page
```

---

## Quiz

1. What is the difference between `git add` and `git commit`?
2. Why do we work in branches instead of directly on `main`?
3. What is a Pull Request?
4. What does `git pull` do?
5. What should you put in `.gitignore` and why?

**Answers:**

1. `git add` stages changes (marks them to be included in the next commit). `git commit` saves those staged changes as a permanent snapshot.
2. Branches let you develop features in isolation. If something breaks, `main` stays stable. Other team members aren't blocked.
3. A request to merge your branch into another branch (usually `main`). It triggers code review before the code is accepted.
4. Downloads new commits from the remote and merges them into your current branch. It combines `git fetch` + `git merge`.
5. Files that should never be in version control: secrets (`.env`), auto-generated files (`node_modules`, `dist`), OS files (`.DS_Store`). Committing them wastes space and can expose sensitive data.
