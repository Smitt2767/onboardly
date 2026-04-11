# Onboardly — Demo Walkthrough

> A complete walkthrough of the platform using real characters, real inputs, and real states.

---

## Cast

| Person           | Role           | Details                                                                                   |
| ---------------- | -------------- | ----------------------------------------------------------------------------------------- |
| **Rahul Mehta**  | Team Lead (TL) | Frontend Engineering lead. Setting up onboarding for the first time.                      |
| **Priya Sharma** | Intern #1      | 2 years of general web experience, decent at JavaScript, new to React and team workflows. |
| **Arjun Patel**  | Intern #2      | Fresh graduate. No professional experience. Eager but nervous.                            |
| **Meera Nair**   | Intern #3      | Part-time capacity — only 2 hours a day available. Strong on design, weak on JS.          |

---

## Act 1 — Rahul Sets Up the Department

---

### 1.1 — Rahul Signs Up

Rahul visits the homepage, reads the two-world pitch (TL side vs Intern side), and clicks **"Get Started as a Team Lead"**.

He lands on the **Sign Up** page and fills in:

- Full name: `Rahul Mehta`
- Work email: `rahul@frontendteam.io`
- Password: `••••••••••`

He clicks **Create Account**. The button shows "Creating your account…" with a spinner — better-auth is hashing his password, creating a session, and writing his user row to Postgres. After ~800ms he's redirected directly to **Department Setup Step 1**.

---

### 1.2 — Setup Step 1: Create Department

The 6-step progress bar appears at the top. Step 1 is active.

Rahul fills in:

- Department Name: `Frontend Engineering`
- Department Type: `Engineering`
- Description: `We build the customer-facing web product using React, TypeScript, and TanStack. Interns here will contribute real features by the end of onboarding.`

He clicks **Continue**. The form saves, Step 1 gets a checkmark, and Step 2 activates with a smooth transition.

---

### 1.3 — Setup Step 2: Configure AI

Two sections on this page.

**Section 1 — Choose AI Models**

Rahul keeps both dropdowns at their defaults:

- Generation model: **Gemini 2.0 Flash** _(Google)_
- Embedding model: **Text Embedding 004** _(Google)_

Since both are Google models, Section 2 shows exactly one provider card.

**Section 2 — Connect API Keys**

```
Google Gemini
─────────────────────────────────────
Get your free key at aistudio.google.com/apikey

[ AIzaSy...paste key here   ] [👁]
```

Rahul pastes his Google AI Studio key. The **Verify & Continue →** button becomes active.

He clicks it. The button shows "Verifying…" and each provider gets an inline progress line:

```
Checking Google key… ✓
```

> _Behind the scenes: The server function makes a lightweight test call to the Gemini API using the pasted key. If it responds, the key is AES-256-GCM encrypted and stored in `department_provider_keys` with `keyStatus: 'active'`._

Step 2 gets a checkmark. Step 3 activates.

---

### 1.4 — Setup Step 3: Upload Knowledge Base

Rahul sees the drag-and-drop zone.

He uploads 5 files:

- `git-workflow.md`
- `react-standards.md`
- `typescript-patterns.md`
- `state-management.md`
- `code-review-and-testing.md`

Each file appears in the list immediately, showing "Uploading…" while it transfers to Netlify Blobs. Once uploaded, each transitions to a live progress bar:

```
📄 git-workflow.md
   [■■■■░░░░░░░░░░░░░░░░]  25%   Chunking content...
```

> _Behind the scenes: Each file triggers an Inngest background job. The job extracts raw text, splits it into ~500-token chunks with overlap, calls the embedding model to generate a 768-dimension vector per chunk, then inserts chunks into `document_chunks` with pgvector HNSW indexing. Progress is polled by the UI every 3 seconds._

After ~40 seconds, all five files show:

```
📄 git-workflow.md              ✅ Ready — 52 knowledge chunks indexed
📄 react-standards.md           ✅ Ready — 61 knowledge chunks indexed
📄 typescript-patterns.md       ✅ Ready — 44 knowledge chunks indexed
📄 state-management.md          ✅ Ready — 38 knowledge chunks indexed
📄 code-review-and-testing.md   ✅ Ready — 48 knowledge chunks indexed
```

The **Continue to Skill Tree →** button activates. Rahul clicks it.

---

### 1.5 — Setup Step 4: Build Skill Tree

Rahul clicks **Add Category** and creates:

**Category 1:** `Week 1 — Team Foundations` (blue)
**Category 2:** `Week 2 — React & Component Design` (purple)
**Category 3:** `Week 3 — Data & State Management` (green)
**Category 4:** `Week 4 — Shipping & Code Review` (orange)

Inside **Week 1**, he adds 3 skills:

| Skill                           | Est. Hours | Completion Type     |
| ------------------------------- | ---------- | ------------------- |
| Git Workflow & Branch Strategy  | 3h         | Quiz                |
| Codebase Exploration            | 2h         | Written Explanation |
| Opening Your First Pull Request | 3h         | Code Submission     |

For **Git Workflow** he adds a TL Note:

> _"Branch naming is the first thing I check in every intern's first PR. Get this right from day one."_

He adds 3–4 skills to each remaining week. When done, the skill tree shows all 4 categories with skills inside, each with a completion type badge. The quiz skills show a small muted tag: "AI quiz generated per intern".

---

### 1.6 — Setup Step 5: Build Intake Form

Rahul clicks **Add Field** and the field type picker modal opens with 5 large cards. He creates 5 questions:

**Field 1 — Radio:** `What is your experience with React?`
Options: Never used it / Tried it briefly / Used it on projects / 2+ years experience
AI Hint: _"Compress React skills for 'advanced', expand and simplify for 'none'."_

**Field 2 — Radio:** `How many hours per day can you dedicate to learning?`
Options: 1h / 2h / 3h / 4h / 5h / 6h
Scheduling role: **Hours per day** _(marked as scheduling field — required for curriculum calculation)_

**Field 3 — Checkbox:** `Which tools are you already comfortable with?`
Options: Git / TypeScript / Tailwind CSS / SQL / Testing frameworks
AI Hint: _"Skip or compress skills covering tools the intern already knows."_

**Field 4 — Long Text:** `What do you most want to achieve by the end of onboarding?`
AI Hint: _"Reflect this goal in encouragement messages throughout the curriculum."_

**Field 5 — Long Text:** `Is there anything you're worried or nervous about?`
AI Hint: _"Acknowledge these worries in week encouragement messages — don't ignore them."_

With at least 2 fields and a scheduling field present, the **Continue to Invite Interns →** button activates.

---

### 1.7 — Setup Step 6: Invite Interns

Rahul sees the generated invite link:

```
https://onboardly.app/join/a9f3k2m8p4x7n1b6q2r8

Max uses: 10
Expires: 30 days from today
```

He copies the link and sends it to Priya, Arjun, and Meera over Slack.

Setup complete. All 6 steps show checkmarks. Rahul is redirected to his **TL Dashboard**.

---

## Act 2 — The Interns Join

---

### 2.1 — Priya Opens the Invite Link

Priya clicks the link in Slack and lands on the **Invite Landing** page:

```
You've been invited to join

Frontend Engineering

Led by Rahul Mehta

We build the customer-facing web product using React, TypeScript,
and TanStack. Interns here will contribute real features by the end.

[ Create your account to get started → ]
```

She clicks the CTA and lands on the **Intern Sign Up** page. A context banner at the top confirms: "You're joining Frontend Engineering". She fills in her name, email, and password and clicks **Join Department**.

---

### 2.2 — Priya Fills the Intake Form

After signup, Priya is redirected directly to the **Intake Form** — not the dashboard. She can't skip this.

The form title reads: `Joining Frontend Engineering`

She answers all 5 questions:

- React experience → **Used it on projects** (intermediate)
- Hours per day → **4 hours**
- Comfortable tools → **Git, TypeScript** (checked)
- Goal → _"I want to contribute a real feature to the product by week 3 — not just toy projects."_
- Worries → _"I'm nervous about being too slow compared to other interns."_

She clicks **Submit**. The form disappears and the waiting screen appears.

---

### 2.3 — Priya's Curriculum Generates

```
We're building your personalized learning path ✨

✅  Loading your profile
✅  Calculating your schedule (4 hours × 5 days × 4 weeks = 80 hours)
⚙️  AI building your curriculum outline...
○   Saving your learning path
○   Done

[■■■■■■■░░░░░░░░░░░░░]  45%

This usually takes under a minute.
You can safely close this tab — your plan will be ready when you return.
```

> _Behind the scenes: An Inngest job constructs a structured prompt block from Priya's answers + the `aiHint` metadata on each field. It calls the Gemini 2.0 Flash generation model to build a full curriculum outline — ordered skills, per-week goals, encouragement messages, and a daily schedule that fits exactly 4 hours/day. Because Priya flagged intermediate React experience and knows Git + TypeScript, the AI compresses those skills and allocates more time to advanced patterns and code submission tasks._

After ~45 seconds:

```
Your learning path is ready! 🎉

[ View My Learning Path → ]
```

Priya clicks through to her dashboard.

---

### 2.4 — Arjun and Meera Also Join

Arjun opens the same invite link. On the intake form he answers:

- React experience → **Never used it** (none)
- Hours per day → **3 hours**
- Comfortable tools → _(none selected)_
- Goal → _"I want to understand what professional frontend code looks like and be able to read it confidently."_
- Worries → _"Everything honestly. I've never worked in a real team before."_

> _Arjun's curriculum comes back expanded — React basics get more time, encouragement messages directly acknowledge his nervousness, and Quiz completion types are prioritized over Code Submissions in early weeks._

Meera answers:

- React experience → **Tried it briefly** (beginner)
- Hours per day → **2 hours** ← only 2 hours/day
- Comfortable tools → **Tailwind CSS** (checked)
- Goal → _"Get confident enough with React to start contributing to front-end styling tickets."_

> _Meera's schedule is tighter — the AI compresses the curriculum to fit 2h × 5 days × 4 weeks = 40 hours. Some supplementary skills are deferred. Her learning path note reads: "Tailwind compressed — you're already comfortable here. Extra time shifted to React fundamentals."_

---

## Act 3 — Rahul's Dashboard View

---

### 3.1 — TL Dashboard

Rahul's dashboard shows a 3-column layout with all 3 interns:

```
Frontend Engineering · 3 Interns Active

┌─────────────────────────────────────┐
│  Priya Sharma         ● Day 3       │
│  Progress: ██████░░░░  Week 1 · 2/3 │
│  Mood: 😊 😊 😊                     │
│  Completion type: Mixed             │
│  Last active: Today                 │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  Arjun Patel          ● Day 3       │
│  Progress: ████░░░░░░  Week 1 · 1/3 │
│  Mood: 😐 😐 😰  ← Stuck alert     │
│  Last active: Yesterday             │
│  ⚠️  Arjun may need support         │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  Meera Nair           ● Day 2       │
│  Progress: ██░░░░░░░░  Week 1 · 1/3 │
│  Mood: 😊 😊                       │
│  Last active: Today                 │
└─────────────────────────────────────┘
```

> _The "stuck alert" on Arjun's card is triggered because he logged 😰 (Lost) on the check-in. Rahul sees this at a glance without the intern needing to message him._

---

### 3.2 — Rahul Views Arjun's Profile

Rahul clicks Arjun's card. The **Intern Profile** page opens.

**Header:**

```
Arjun Patel · Joined April 7
Cohort: Batch 1 — April 2026
Overall Progress: ████░░░░░░  28%
Mood last 7 days: 😐 😐 😰
```

**Progress Tab:**

```
Week 1 — Team Foundations
  ✅ Git Workflow & Branch Strategy    Quiz · 78%  (Completed Apr 9)
  📖 Codebase Exploration              Written · Lesson ready, not submitted
  ⬜ Opening Your First Pull Request   Code · Not started
```

Rahul checks the **AI Tutor Activity** tab:

```
Last 20 questions asked by Arjun:

"What does HEAD mean in Git?"                 Git Workflow  ·  Apr 9, 10:14am
"Why do we use feature branches?"             Git Workflow  ·  Apr 9, 10:31am
"I don't understand what the index folder is" Codebase     ·  Apr 10, 2:05pm
"What is a server function in TanStack?"      Codebase     ·  Apr 10, 3:22pm
"How do I find where a component is used?"    Codebase     ·  Apr 10, 3:45pm
```

Arjun is clearly stuck on codebase exploration — asked 3 questions on the same topic. Rahul opens the **Notes tab** and writes a private note:

> _"Arjun is struggling with codebase structure. Consider pairing him with Priya for a quick 30-min walkthrough. Not behind yet — just needs guidance."_

The note auto-saves. Arjun never sees this.

---

## Act 4 — The Interns Learn

---

### 4.1 — Priya's Morning — Daily Check-in

Priya logs in on Day 4. The daily check-in overlay appears before the dashboard:

```
Good morning Priya 👋

Quick check-in — how are you feeling today?

😰 Lost   😐 Getting there   😊 Confident   🚀 Flying

Is anything blocking you today? (optional)
[I'm a bit unsure about the PR review process]

[Done]  [Skip]
```

She selects **🚀 Flying** and fills in her blocker. Rahul will see the emoji on his dashboard and the blocker note on her profile.

---

### 4.2 — Priya on the Intern Dashboard

After dismissing the check-in, the dashboard appears:

```
Today — Thursday, April 10

📚 Opening Your First Pull Request
   Week 1 · Core · Code Submission · 3 hours planned today

No lesson generated yet.

[Generate Today's Content →]
```

She clicks **Generate Today's Content →**. The button updates to "Generating…" A subtle progress bar appears in the today's focus card.

---

### 4.3 — Priya's Learning Path

While the lesson generates, Priya navigates to **My Learning Path**:

```
Your Personalized Learning Path
4 hours per day · 5 working days · 4 weeks · 80 hours

Week 1 — Team Foundations                         ▼ (expanded)
Goal: Get comfortable with the team's tools, processes, and codebase.
"You've already used Git and TypeScript — Week 1 will feel familiar. Use that
 confidence to go deeper, not just faster." — your AI

  ✅ Git Workflow & Branch Strategy   Core · Quiz · Done
  ✅ Codebase Exploration             Core · Written · Done
  🔵 Opening Your First PR           Core · Code · In progress

  Week 1 Daily Plan ▼
  Monday     Git Workflow — Lesson (2h) + begin quiz (1h)
  Tuesday    Git Workflow — Complete quiz (1h) · Codebase Exploration — Lesson (2h)
  Wednesday  Codebase Exploration — Submit written (1h) · First PR — Lesson (2h)
  Thursday   First PR — Continue lesson (2h) + draft submission (2h)   ← today highlighted
  Friday     First PR — Submit (1h) · Week review (1h)

  Weekend    Rest

Week 2 — React & Component Design                  ▶ (collapsed)

Skills scheduled for after onboarding (if time permits):
  · Folder Structure & File Naming — Week 1 time constraints
```

---

### 4.4 — Priya on Skill Detail — Learn Tab

Priya navigates to the **Opening Your First Pull Request** skill. The lesson finishes generating.

> _Behind the scenes: The lesson generation job retrieved the 8 most semantically relevant chunks from `document_chunks` using a cosine similarity search against Priya's query vector, then passed those chunks + her profile (intermediate React, knows Git) to Gemini 2.0 Flash to write a personalized lesson. The raw AI output is validated against a Zod schema before saving._

The **Learn tab** shows the lesson with clear visual sections:

```
📚 Opening Your First Pull Request

───── Context ─────────────────────────────────────────────
You already know Git. This skill builds on that — you'll learn
how Rahul's team specifically structures pull requests, what
reviewers look for, and how to write descriptions that get
approved faster.

───── Core Concept ──────────────────────────────────────────
A pull request is a formal request to merge your branch into
main. At Frontend Engineering, every change — no matter how
small — goes through a PR...

───── ⚠️ Watch Out ─────────────────────────────────────────
The most common mistake is pushing directly to main. Even a
typo fix should go through a PR. Rahul's branch protection
rules will reject any direct push — don't fight it.

───── Example ──────────────────────────────────────────────
Here's what a good PR description looks like...
[code block]

───── Exercise ─────────────────────────────────────────────
Before moving on:
1. Create a branch named feat/[your-initials]-practice-pr
2. Make a small change to the README
3. Push and open a PR
4. Write a description following the template above

───── Takeaways ────────────────────────────────────────────
• Branch naming format: feat/ fix/ chore/ docs/
• PR descriptions should explain the "why", not just the "what"
• Request review from Rahul using the team review template
```

At the bottom: **[ ✓ I've finished reading the lesson ]** checkbox.

Priya ticks it. The **Submit** tab unlocks (the lock icon disappears).

---

### 4.5 — Priya Submits the Code Submission

Priya switches to the **Submit** tab:

```
Code Submission

GitHub or GitLab link to your PR:
[ https://github.com/priya-sharma/onboarding-practice/pull/1 ]

Written explanation (required):
[
  I created branch feat/PS-practice-pr and made a small change
  to the README — fixed a typo in the Getting Started section.

  I used the PR template Rahul shared in the lesson and requested
  his review. The branch follows the feat/ naming convention.
  Felt natural after reading the lesson — turns out I'd been doing
  this half-correctly in my last job.
]

[Submit for Review →]
```

She submits. The status badge on the skill updates to **⏳ Awaiting review**. An in-app notification is sent to Rahul.

---

### 4.6 — Arjun Asks the AI Tutor

Arjun is stuck on the **Codebase Exploration** skill. He clicks **Ask AI Tutor** from the skill detail page.

The full-page AI Tutor opens in two columns: the chat on the left, a context panel on the right showing which skill he's on and the 3 most relevant documentation chunks loaded into context.

Arjun types:

> _"I don't understand what the /server folder is for. Why is there a folder just for functions?"_

> _Behind the scenes: The AI Tutor performs a vector similarity search against `document_chunks` scoped to Rahul's department (departmentId filter on the pgvector HNSW index), retrieving the top-5 most relevant chunks from Rahul's uploaded documentation. It then streams a response using Gemini 2.0 Flash via SSE — the answer arrives word by word._

The AI responds with a grounded answer based specifically on Rahul's `typescript-patterns.md` doc, referencing TanStack server functions in the exact way Rahul's team uses them. Arjun sees the source document cited inline: _"From typescript-patterns.md"_.

He follows up three more times. Every answer comes from Rahul's documentation — not generic internet knowledge.

---

### 4.7 — Meera Takes a Quiz

Meera completes her lesson on **Git Workflow & Branch Strategy** and switches to the **Quiz** tab.

> _The quiz was generated the moment she clicked the tab for the first time — personalized to her profile (beginner, knows Tailwind, limited hours). The AI made questions simpler and more conceptual rather than syntax-heavy._

She sees 8 questions, one at a time:

```
Question 1 of 8

What is the main purpose of a feature branch?

  ○ To store backup copies of code
  ○ To keep experimental work isolated from the main codebase ← correct
  ○ To speed up deployments
  ○ To track which team member wrote which line

[Next →]
```

After answering question 4 incorrectly, it shows immediately:

```
✗ That's not quite right.

You selected: "To keep history clean"
Correct answer: "To allow parallel work without blocking each other"

A branch lets multiple people work on different features at
the same time. Keeping history clean is a bonus, not the goal.
```

At question 8 — the quiz auto-submits. Results screen:

```
Git Workflow & Branch Strategy — Quiz Results

Score: 7/8    87.5%    ✅ Passed

Well done Meera! You got the core concepts solid.
The one you missed was about merge conflicts — revisit the
"Merge Conflicts" section of the lesson if you want to
sharpen that.

+50 points
```

---

## Act 5 — Rahul Reviews and Manages

---

### 5.1 — Rahul Reviews Priya's PR Submission

Rahul gets an in-app notification: _"Priya Sharma submitted Opening Your First Pull Request for review."_

He navigates to **Reviews Inbox → Pending**:

```
Priya Sharma · Opening Your First Pull Request
Code Submission · Submitted 1 hour ago · Attempt 1 of 3

Written explanation:
"I created branch feat/PS-practice-pr and made a small change to the
 README — fixed a typo in the Getting Started section. I used the PR
 template and requested Rahul's review..."

GitHub PR: github.com/priya-sharma/onboarding-practice/pull/1  [Open ↗]

[Request Changes ↩]    [Approve ✓]
```

Rahul opens the PR, reads it, and approves:

```
Mark this as approved? The intern will be notified.

[Cancel]    [Confirm Approval]
```

He confirms. Priya's skill status updates to **✅ Completed**. She receives an in-app notification: "Rahul Mehta approved your Pull Request submission."

---

### 5.2 — Rahul Posts an Announcement

After noticing Arjun's AI Tutor questions, Rahul posts an announcement to all interns:

On **Announcements → New Announcement**:

```
Title: Codebase Tour Recording

Message: Hey team — I recorded a quick 20-minute tour of the
/server folder and how our server functions are organized. Watch
this before attempting Codebase Exploration — it'll save you a lot
of confusion. Link: [loom.com/share/abc123]

📌 Pin this announcement
```

He toggles the pin on. The announcement appears pinned at the top of every intern's Announcements page with an unread badge on the bell icon.

---

### 5.3 — Week 1 Complete — Priya Celebrates

Priya completes her last Week 1 skill. The **Week Complete** screen appears:

```
🎉 Week 1 Complete!

Week 1 — Team Foundations

                    ✨ confetti animation ✨

"You crushed it, Priya. You came in knowing Git — and you proved it.
Your PR was clean, your written explanation was sharp, and you hit
87% on Git Workflow. You're already ahead of pace.

Week 2 is all about React and component design. You've used React
before — this week we'll push you past familiar patterns into how
we think about components at scale."

Skills completed: 3/3   Total points: 185   Time: 11.5h

[View Week 2 →]
```

> _The AI-generated summary references her specific quiz scores, her goal from the intake form ("contribute real features"), and her encouragement message is tailored to an intermediate learner who finished ahead of schedule._

---

## Act 6 — Settings and Ongoing Management

---

### 6.1 — Rahul Updates the Intake Form

A new cohort is joining next month. Rahul adds a 6th question to the intake form:

**Announcements Settings → Intake Form Editor**

He clicks **Add Field → Radio**:

```
Question Label: What is your preferred learning style?
Options:
  · Read documentation first, then try it
  · Try it first, then read when stuck
  · Prefer video / visual explanations
  · Mix of everything

AI Hint: "Tailor the lesson structure to this preference — more
 reference-style explanations for readers, more exercise-first
 for hands-on learners."
```

A notice at the top of the editor reminds him:

```
ℹ️ Interns who have already submitted this form are not affected.
   Changes apply to new interns joining after you save.
```

Priya, Arjun, and Meera are unaffected.

---

### 6.2 — Rahul's API Key Hits Quota

Mid-month, the Google API key exceeds its free tier quota. Rahul receives an in-app notification. The AI Configuration tab in Settings shows:

```
Google Gemini
─────────────────────────────────────────────────────
● Quota exceeded — AI features using this provider are paused.
  Update your key or wait for quota to reset.

Current key: AIza...****
[Update Key]
```

Interns see a neutral banner (no raw errors):

```
AI features are temporarily unavailable for your department.
Your team lead has been notified.
```

Rahul clicks **Update Key**, pastes a new key from a different project, and the verify-then-save flow runs. Status dot goes green. Lesson generation resumes for all interns without any interruption to their progress state.

---

### 6.3 — Meera's Session Expires

Meera leaves her laptop idle for 6 hours. When she returns and clicks something, the **Session Expired** modal appears on top of a blurred, dimmed dashboard:

```
┌─────────────────────────────────────┐
│  Your session has expired           │
│                                     │
│  For your security, you've been     │
│  signed out after a period of       │
│  inactivity. Sign in again to       │
│  continue where you left off.       │
│                                     │
│  [Sign In Again]                    │
└─────────────────────────────────────┘
```

She signs back in and returns to exactly where she was.

---

## Summary

| What happened                                      | Where                          |
| -------------------------------------------------- | ------------------------------ |
| Rahul signed up and completed the 6-step setup     | Auth + Setup Flow              |
| 3 interns joined via the same invite link          | Invite Landing + Intern Signup |
| Each intern filled a custom intake form            | Intake Form                    |
| 3 unique personalized curricula were generated     | Curriculum Waiting Screen      |
| Priya learned, submitted, and got approved         | Skill Detail → Reviews Inbox   |
| Arjun got stuck and used the AI Tutor              | AI Tutor                       |
| Meera took a quiz personalized to her level        | Skill Detail → Quiz            |
| Rahul spotted Arjun's struggle from the dashboard  | TL Dashboard + Intern Profile  |
| Rahul posted a pinned announcement                 | TL Announcements               |
| Priya completed Week 1 with a celebration          | Week Complete                  |
| Rahul rotated a quota-exceeded API key             | TL Settings → AI Configuration |
| Meera's session expired and she resumed seamlessly | Session Expired Modal          |
