# Onboardly — Designer Handoff

> Everything you need to know about what users see, when they see it, and every possible state of every screen.
> Reflects all final decisions. No code. Just the full picture.

---

## What Is Onboardly?

Onboardly is a two-sided web platform for **Team Leads (TL)** and **Interns**.

A Team Lead sets up their department's onboarding once — uploads documentation, defines skills, builds a skill tree. Every intern that joins gets an AI-generated learning path built specifically for their experience level and daily schedule. An AI tutor powered by the team's own documentation answers questions in real time. The TL gets full visibility into every intern's progress, mood, and blockers without doing any extra work.

---

## The Two Worlds

- **TL World** — Setting up, managing, monitoring
- **Intern World** — Learning, generating content, progressing

Both share the same login page but land on completely different dashboards after signing in.

---

## Important Concepts for Designers

**TLs bring their own API keys — one per AI provider they use.** The platform supports models from multiple providers (Google and Anthropic). The TL selects a generation model and an embedding model from a curated list. The platform automatically determines which providers are required based on those selections and prompts the TL to supply an API key for each required provider. Keys are stored encrypted per provider. If any key is invalid or hits quota, only that provider's features are affected — other providers continue working. The TL is notified on the AI Configuration settings tab.

**Everything heavy runs in the background.** Curriculum generation, lesson generation, quiz generation — all happen asynchronously. The user never stares at a blank screen. They always see a progress bar and a step-by-step status.

**Content is generated on demand, not upfront.** When an intern joins, only the curriculum outline is generated. Lessons and quizzes are generated individually when the intern is ready for them — triggered by pressing a button. This makes every generation feel intentional.

**Four completion types exist.** Each skill is assigned one: Quiz (AI-generated, auto-graded), Code Submission (GitHub or GitLab link + written explanation, TL reviews), Written Explanation (text only, TL reviews), or Working Demo (deployed URL or video link, TL reviews).

**Polling drives all async UX.** Any background job shows a live progress bar with step names updating every few seconds. Never a spinner with no information.

---

## PART 1 — MARKETING & AUTH PAGES

---

### Page: Homepage (Marketing)

Static page. Fastest loading in the entire app.

**What's on this page:**

- Hero: product name, tagline, single CTA "Get Started as a Team Lead"
- Two-user explanation: what TLs do vs what interns experience
- 6-step process: Create Department → Configure AI → Upload Knowledge → Build Skill Tree → Build Intake Form → Invite Interns
- Features: personalized learning paths, AI tutor, manual daily generation, progress tracking, four completion types
- Footer with basic links

**Important:** No intern signup button. Interns join via invite link only.

---

### Page: Sign Up (Team Lead)

**What's on this page:**

- Full name, work email, password, confirm password
- "Create Account" button
- "Already have an account? Sign in" link at bottom

**States:**

_Default:_ All empty. Button active.

_Validation errors:_ Red message under each failed field only. Others untouched.

_Loading:_ Button shows spinner, text changes to "Creating your account…" Fields uneditable.

_Success:_ Redirect to Department Setup Step 1. No confirmation screen.

_Email exists:_ Red banner at top — "An account with this email already exists. Sign in instead?" with link.

---

### Page: Sign In

**What's on this page:**

- Email, password fields
- "Sign In" button
- "Forgot password?" link — greyed out, not functional in V1
- "Don't have an account? Get started" at bottom

**States:**

_Default:_ Empty fields, active button.

_Loading:_ Spinner, fields uneditable.

_Wrong credentials:_ Red banner at top. Fields stay filled.

_Success:_ TL → TL Dashboard. Intern → Intern Dashboard.

---

### Page: Intern Invite Landing

URL contains a unique token. Example: `/join/a9f3k2m8p4x7...`

**What's on this page:**

- "You've been invited to join"
- Department name (large)
- Team Lead name
- Department description (if TL added one)
- "Create your account to get started" CTA

**States:**

_Valid:_ Everything above. CTA active.

_Expired:_ "This invite link has expired. Ask your Team Lead to send a new one." No CTA.

_Invalid:_ "This link is not valid. Please check the link and try again."

_At capacity:_ "This invite is no longer accepting new members. Contact your Team Lead."

---

### Page: Intern Sign Up

Reached from Invite Landing page.

**What's on this page:**

- Context banner: "You're joining Frontend Engineering"
- Full name, work email, password, confirm password
- "Join Department" button

**States:** Same as TL Sign Up.

_Success:_ Redirect to Intake Form — not the dashboard. Intern must complete intake before anything else.

---

## PART 2 — TEAM LEAD EXPERIENCE

---

### Page: Department Setup — 5 Steps (First Time Only)

A newly signed-up TL lands here. This flow is shown once. After completion, TL always lands on the dashboard.

**Progress indicator at top — 6 steps:**

```
① Create Department → ② Configure AI → ③ Upload Knowledge → ④ Build Skill Tree → ⑤ Build Intake Form → ⑥ Invite Interns
```

Active step is highlighted. Completed steps show a checkmark. Future steps are muted.

---

#### Setup Step 1 — Create Department

**What's on this page:**

- Step 1 active in progress indicator
- Department Name (text field, required)
- Department Type (dropdown): Engineering, Design, Marketing, Sales, HR, Finance, Product, Other
- Description (text area, optional)
- "Continue" button

**States:**

_Default:_ Empty fields. Continue active.

_Name missing:_ Field highlights red — "Please enter a department name."

_Loading:_ "Saving…" spinner on button.

_Success:_ Step 1 gets a checkmark. Step 2 activates. Smooth transition.

---

#### Setup Step 2 — Configure AI

**What's on this page:**

- Step 2 active

**Section 1 — AI Models**

Heading: "Choose your AI models"
Helper text: "Different providers may give different results — pick what works best for your team."

- **Generation model** dropdown (grouped by provider):

  ```
  — Google —
    Gemini 2.0 Flash  (default, recommended)
    Gemini 1.5 Flash
    Gemini 1.5 Pro
  — Anthropic —
    Claude Sonnet 4.6
    Claude Opus 4.6
    Claude Haiku 4.5
  ```

  Helper text below: "Powers lessons, quizzes, curriculum, and the AI tutor."

- **Embedding model** dropdown (grouped by provider):
  ```
  — Google —
    Text Embedding 004  (default)
  ```
  Helper text below: "Powers document indexing and search."

Both dropdowns pre-selected to defaults. As soon as the TL changes a selection, Section 2 updates immediately to reflect newly required providers.

**Section 2 — API Keys (dynamic — reflects required providers based on model selections)**

Heading: "Connect your AI providers"
Subtext: "Required for your current model selections."

One card per required provider. Example if TL selects Gemini 2.0 Flash + Text Embedding 004 (both Google — one provider required):

```
Google Gemini
─────────────────────────────────────────────────────
Get your free key at aistudio.google.com/apikey
(takes about 30 seconds)

[ Paste your Google Gemini API key   ] [👁]
```

If TL selects Claude Sonnet 4.6 (Anthropic) + Text Embedding 004 (Google) — two providers required:

```
Google Gemini
─────────────────────────────────────────────────────
Get your free key at aistudio.google.com/apikey

[ Paste your Google Gemini API key   ] [👁]


Anthropic Claude
─────────────────────────────────────────────────────
Get your key at console.anthropic.com

[ Paste your Anthropic API key       ] [👁]
```

- "Verify & Continue →" button — disabled until all required key fields are non-empty.

**How verify works:** Verifies each required provider key independently with a lightweight test call. Both must pass for the step to complete.

**States:**

_Default:_ Models pre-selected to defaults. One Google key card shown (only Google required by defaults). Button disabled.

_Model selection changes:_ Provider card list in Section 2 updates instantly. If TL switches generation model to Claude, an Anthropic key card appears. If they switch back to a Google model, the Anthropic card disappears (unless the embedding model still requires it).

_All required key fields filled:_ "Verify & Continue →" becomes active.

_Verifying:_ Button shows "Verifying…" spinner. All inputs and dropdowns disabled. Per-provider inline progress: "Checking Google key… ✓" / "Checking Anthropic key…"

_Error — one provider invalid:_ Red inline error appears below that provider's key input only: "This key doesn't appear to be valid. Check it and try again." Other provider inputs re-enabled. Only the failed provider needs correcting.

_Error — quota already exceeded:_ Red inline error: "This key has no remaining quota. Try a different key or wait for your quota to reset."

_Success:_ Step 2 gets a checkmark. Step 3 activates. Smooth transition.

---

#### Setup Step 3 — Upload Knowledge Base

**What's on this page:**

- Step 3 active
- Heading: "Upload your team's documentation"
- Helper text: "Upload Markdown (.md) or plain text (.txt) files. These become the AI's knowledge base. Use headings in your markdown — it helps the AI understand structure and give better answers."
- Large drag-and-drop zone with dashed border:
  - File icon with upward arrow
  - "Drag files here or click to browse"
  - "Supports .md and .txt files only"
- File list below (empty at first)
- "Continue to Skill Tree →" button — disabled until at least one file reaches Ready state
- "Skip for now" small text link below the button

**File list states:**

_Empty:_ List hidden. Only upload zone visible.

_File uploading:_

```
📄 git-workflow.md    [file icon]   ⏳ Uploading...
```

_File processing — shows live step name + progress bar:_

```
📄 git-workflow.md
   [■■■■░░░░░░░░░░░░░░░░]  25%   Chunking content...
```

Progress bar fills as steps complete. Step names cycle through:

- Extracting text (10–25%)
- Chunking content (25–55%)
- Generating embeddings (55–85%)
- Indexing knowledge base (85–92%)
- Complete (100%)

Each file has its own independent progress bar. Multiple files process in parallel. Progress updates every 3 seconds via polling.

_File ready:_

```
📄 git-workflow.md    ✅ Ready — 52 knowledge chunks indexed
```

Green checkmark. File name becomes a clickable link to preview raw content.

_File failed:_

```
📄 git-workflow.md    ✗ Failed to process    [Retry]
```

Red X. Retry button re-queues the processing job.
If file appears empty: "This file appears to be empty. Check the contents and try again."
If wrong file type somehow slips through: "Only .md and .txt files are supported."

_Multiple files — all statuses independent:_

```
📄 git-workflow.md              ✅ Ready — 52 chunks
📄 react-standards.md           [■■■■■■■■■░░░░░░░░░░░]  65%   Generating embeddings...
📄 typescript-patterns.md       ✅ Ready — 44 chunks
📄 state-management.md          [■■░░░░░░░░░░░░░░░░░░]  25%   Chunking content...
📄 code-review-and-testing.md   ✅ Ready — 48 chunks
```

Continue button activates when ALL files reach Ready.

_Maximum files:_ If TL uploads more than 20 files — "You've reached the file limit. Remove a file to upload a new one."

_File deletion:_ Trash icon appears on hover for each row. Confirmation: "Remove this file from the knowledge base? This cannot be undone." Cancel / Remove buttons.

_Skip warning modal:_ "Without documentation, the AI tutor won't be able to answer team-specific questions. You can upload files later from your dashboard." Options: Go Back / Skip Anyway.

---

#### Setup Step 4 — Build Skill Tree

**What's on this page:**

- Step 4 active
- Heading: "Define what your interns need to learn"
- Helper text: "Organize skills into weekly categories. AI will use this to build each intern's personalized learning path — paced across 5 working days per week."
- "Add Category" button — top right
- Skill tree builder (empty at first)
- "Continue to Invite Interns →" button — disabled until at least one category and one skill exist
- "Save and finish later" small link

**Empty state:** Centered illustration + "No skills added yet. Click 'Add Category' to get started." + "Add Your First Category" button.

**Adding a category:**
Inline form (not a modal) appears:

- Category name field — example: "Week 1 — Team Foundations"
- Colour picker with 6 preset colours (to visually distinguish weeks)
- "Add" and "Cancel" buttons

**Category added:**

- Coloured left border
- Category name as section heading
- "Add Skill" button inside it
- Edit (pencil) and delete (trash) icons next to heading
- Empty state inside: "No skills yet. Click 'Add Skill'."

**Adding a skill:**
Inline form appears below the category header:

- Skill name (text) — e.g. "Git Workflow & Branch Strategy"
- Description (text area) — brief summary of what this covers
- Estimated hours (number) — e.g. 3
- Completion type (radio buttons):
  - **Quiz** — "Intern passes an AI-generated quiz personalized to their level"
  - **Code Submission** — "Intern submits a GitHub or GitLab link + written explanation. You review."
  - **Written Explanation** — "Intern submits a written explanation of what they learned. You review."
  - **Working Demo** — "Intern submits a deployed URL or video recording. You review."
  - **Self-mark** — "Intern marks this done themselves. No review needed."
- TL Note (text area, optional) — "What specifically should interns pay attention to?"
- "Add Skill" and "Cancel"

**Skill added state — card inside the category:**

- Skill name
- Estimated hours badge: "3h"
- Completion type badge: "Quiz" / "Code" / "Written" / "Demo" / "Self-mark"
- If Quiz: small muted tag "AI quiz generated per intern"
- Edit and delete icons on hover
- If TL Note exists: small note icon on hover showing preview

**Reordering:** Skills within a category drag to reorder. Categories drag to reorder. Shadow + highlighted gap shows where it will land.

**Quiz generation notice at bottom:**

```
AI will generate personalized quizzes for each intern when they're ready
to take them — based on their experience level and the documentation
you've uploaded. No action needed from you.
```

---

#### Setup Step 5 — Build Intern Intake Form

This is new. The TL designs the questions interns answer when they join. This form drives the personalized curriculum — the richer and more relevant the questions, the better the AI can tailor the learning path.

**What's on this page:**

- Step 5 active, Steps 1–4 complete
- Heading: "Design your intern intake form"
- Helper text: "Interns fill this form when they join. Their answers are used by the AI to build their personalized learning path. Add questions that tell the AI what each intern already knows and what they need."
- "Add Field" button — top right
- Field builder list (empty at first)
- "Continue to Invite Interns →" button — disabled until at least 2 fields added, at least one of which has `schedulingRole: hoursPerDay`
- "Save and finish later" small link

**Empty state:**
Centered illustration + "No questions yet. Click 'Add Field' to start building your intake form." + "Add Your First Field" button.

A helper notice below the empty state:

```
💡 At minimum, include a "Hours per day" question so the AI
   can calculate each intern's learning schedule.
```

---

**Clicking "Add Field" — field type picker modal:**

A simple modal with 5 options shown as large clickable cards:

```
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   Short Text    │  │   Long Text     │  │  Radio / Pick   │
│                 │  │                 │  │      One        │
│  Single-line    │  │  Multi-line     │  │                 │
│  text input     │  │  text area      │  │  Mutually       │
│                 │  │                 │  │  exclusive      │
└─────────────────┘  └─────────────────┘  └─────────────────┘

┌─────────────────┐  ┌─────────────────┐
│    Checkbox     │  │    Dropdown     │
│  Multi-select   │  │   Select one    │
│                 │  │  from a list    │
│  Pick multiple  │  │                 │
└─────────────────┘  └─────────────────┘
```

Clicking a card closes the modal and opens the field editor inline in the list.

---

**Field Editor — Short Text:**

```
Question Label (required)
[What is your name?                                            ]

Placeholder text (optional)
[e.g. Jane Smith                                               ]

☑ Required field

AI Hint (optional) — what should the AI understand from this answer?
[The intern's name for personalized messages.                  ]

[Add Field]  [Cancel]
```

---

**Field Editor — Long Text (Textarea):**

```
Question Label (required)
[What do you most want to achieve by the end of onboarding?   ]

Placeholder text (optional)
[Be as specific as you like...                                 ]

☑ Required field

AI Hint
[The intern's main goal. Reflect this in encouragement messages
 and week completion summaries.                                ]

[Add Field]  [Cancel]
```

---

**Field Editor — Radio (Pick One):**

```
Question Label (required)
[What is your experience with React?                           ]

Options (add one per line, press Enter to add another)
[Never used it                     ] [value: none      ] [×]
[Tried it briefly                  ] [value: beginner  ] [×]
[Used it on projects               ] [value: intermediate] [×]
[2+ years experience               ] [value: advanced  ] [×]
[+ Add Option]

☑ Required field

AI Hint
[Use this to compress React-heavy skills for 'advanced' interns
 and expand + simplify them for 'none'.                        ]

Scheduling field?  ○ No  ○ Yes — this maps to: [select role ▼]
  (roles: Hours per day / Onboarding weeks)

[Add Field]  [Cancel]
```

The "Scheduling field?" toggle is important — it appears on radio and select fields only. TL checks this for the "hours per day" question. Without at least one scheduling field, the Continue button stays disabled with a tooltip: "Add a question that captures daily learning hours so the AI can calculate each intern's schedule."

---

**Field Editor — Checkbox (Multi-select):**

```
Question Label (required)
[Which tools are you already comfortable with?                 ]

Options
[Git                               ] [value: git       ] [×]
[TypeScript                        ] [value: typescript ] [×]
[Tailwind CSS                      ] [value: tailwind  ] [×]
[SQL / databases                   ] [value: sql       ] [×]
[Testing frameworks                ] [value: testing   ] [×]
[+ Add Option]

○ Required   ● Optional

AI Hint
[Tools the intern already knows. Skip or compress skills that
 cover these areas.                                            ]

[Add Field]  [Cancel]
```

---

**Field Editor — Select (Dropdown):**

Same as Radio but renders as a dropdown. Use when options list is long (6+ items).

---

**Field list — after fields are added:**

Each field appears as a card in the list:

```
[≡] 1.  Radio          "What is your experience with React?"          ⏰  [✏️] [🗑]
         4 options · Required · Scheduling: hoursPerDay

[≡] 2.  Radio          "How many hours per day can you dedicate..."   ⏰  [✏️] [🗑]
         6 options · Required · Scheduling: hoursPerDay ✓

[≡] 3.  Checkbox       "Which tools are you already comfortable with?"    [✏️] [🗑]
         5 options · Optional

[≡] 4.  Textarea       "What do you most want to achieve..."              [✏️] [🗑]
         Required

[≡] 5.  Textarea       "Is there anything you are worried about?"         [✏️] [🗑]
         Optional
```

`[≡]` is a drag handle for reordering. ⏰ icon marks scheduling fields (shown only when schedulingRole is set). Edit and delete icons on the right.

**Delete confirmation:** "Remove this question? Interns who have already submitted their form are not affected." Cancel / Remove.

---

**Preview button (top right next to Add Field):**
Opens a modal showing exactly what the intern will see when they fill in the form. Live preview — updates as TL edits. TL can spot awkward wording before interns see it.

---

**Scheduling field warning:**

If TL tries to continue without a scheduling field:

```
⚠️ Missing required scheduling question

The AI needs to know how many hours per day each intern can
dedicate to learning in order to build their schedule.

Add a Radio or Select question and mark it as
"Hours per day" scheduling field.

[Go Back]
```

---

**After setup — editing the form:**

The intake form is editable post-setup from `/dashboard/intake`. Same editor UI.

If TL edits the form after some interns have already submitted:

```
⚠️ Interns who have already submitted their form are not affected.
   Only new interns joining from now will see the updated form.
```

No retroactive re-collection of answers.

---

#### Setup Step 6 — Invite Interns

**What's on this page:**

- Step 6 active, Steps 1–5 all complete with checkmarks
- Heading: "Invite your interns"
- Invite link in a read-only field (masked by default)
- Controls: Reveal (eye icon, shows for 10 seconds), Copy button
- Max uses field (number, optional — blank means unlimited, but defaults to 10)
- Expiry dropdown: 3 days / 7 days / 14 days / 30 days / Never
- "Generate New Link" button with warning tooltip: "This invalidates the current link immediately"
- "Go to Dashboard →" button

**States:**

_Link copied:_ Button changes to "Copied ✓" in green for 2 seconds.

_New link generated:_ Field updates. Notice: "Previous link is now invalid."

_Go to Dashboard:_ Redirect to TL Dashboard. Confetti animation plays once on landing.

---

### Page: TL Dashboard (Main)

Home base for TLs after setup. Every sign-in after the first time lands here.

**Top bar:**

- Onboardly logo left
- Department name — "Frontend Engineering"
- Notification bell with unread count badge
- TL avatar / initials with dropdown (Settings, Sign Out)

**Left sidebar navigation:**

- Dashboard (home icon)
- Knowledge Base (document icon)
- Skill Tree (branch icon)
- Intake Form (form icon) — red dot badge if no form created yet
- Interns (people icon)
- Announcements (megaphone icon)
- Reviews (checkmark icon) — badge showing pending count
- Settings (gear icon) — red dot badge if AI not yet confirmed working

**Main content:**

_Setup incomplete banners (yellow, stack if multiple):_

- "Your knowledge base is empty. The AI tutor has nothing to work from." → Upload Documents →
- "Your skill tree is empty. Interns cannot be assigned a learning path." → Build Skill Tree →
- "Your intake form is not set up. Interns cannot join until this is done." → Build Intake Form →

_Cohort overview card:_

- Cohort name: "Batch 3 — April 2026"
- Total interns, average progress %, average score, days since start

_Stuck intern alert (highest priority — shown above intern grid):_

```
⚠️ Priya Sharma has been on "React Component Standards" for 3 days
   (estimated 1 day). Consider reaching out.    [View Profile]
```

_Intern progress grid — one card per intern:_

- Name + avatar/initials
- Current week + skill — "Week 1 · React Component Standards"
- Progress bar (overall %)
- Score
- Last active — "2 hours ago" / "Active today" / "Last seen 3 days ago"
- Today's mood emoji (from daily check-in)
- "Stuck" warning badge if applicable

_Recent activity feed (right column):_

- Chronological events: quiz completed, submission received, lesson generated, intern joined

_AI usage summary card:_

- Questions asked today across all interns
- Most asked topic
- Average tutor response time

**Empty states:**

_No interns yet:_ Grid shows illustration + "No interns have joined yet. Share your invite link." + Copy Invite Link button.

_No activity yet:_ Feed shows "Activity will appear here once interns start their learning."

---

### Page: TL — Knowledge Base

**What's on this page:**

- "Upload Files" button top right
- Full list of uploaded documents

**Document list — populated:**

Each row:

- File icon (.md or .txt)
- File name
- Upload date
- Chunk count — "52 chunks"
- Status badge — Ready (green) / Processing (yellow with step name) / Failed (red)
- Version history — "v2 — Updated today" with a "View previous versions" option
- Delete button

_After uploading a new version of an existing file:_
Row shows "v2 — Updated today" with note: "Interns who already completed skills using this document have been notified that documentation was updated."

_Empty state:_ "No documents uploaded yet." + Upload Files button.

---

### Page: TL — Skill Tree

Same tree interface as Setup Step 4 — fully editable post-setup.

_Quiz regeneration notice:_ When TL edits a quiz-type skill — "Updating this skill will not affect quizzes already generated for interns. New interns will receive updated quizzes." Confirm / Cancel.

_Pending review badge:_ Task/Code/Written/Demo skills with pending submissions show orange count badge — "2 pending reviews."

---

### Page: TL — Intake Form Editor

Accessible from the sidebar (Intake Form icon) and from `/dashboard/intake`. Same editor as Setup Step 5 — fully editable post-setup.

**What's on this page:**

- Heading: "Intern Intake Form"
- Helper text: "This is the form interns fill when they join. Their answers power the AI curriculum. Drag to reorder, click edit to change any field."
- "Add Field" button — top right
- "Preview Form" button — shows what interns will see
- Field list with all existing fields

**Editing behaviour post-setup:**

Any changes saved here apply only to interns who join from now on. A notice at the top of the page:

```
ℹ️ Interns who have already submitted this form are not affected.
   Changes apply to new interns joining after you save.
```

**Empty state (no form created yet):**

```
No intake form yet.

Without an intake form, interns cannot start their onboarding.
The AI needs their answers to build a personalized learning path.

[Create Your Intake Form →]
```

**Scheduling field missing warning:**

If TL deletes the scheduling field or tries to save without one:

```
⚠️  Missing required scheduling question

The AI needs to know how many hours per day each intern can
dedicate to learning. Add a Radio or Select field and mark
it as the "Hours per day" scheduling role.
```

Save button remains disabled until resolved.

**Field list states, field type picker, and all field editors are identical to Setup Step 5.**

---

### Page: TL — Intern Profile

Reached by clicking any intern card from the dashboard.

**Header:**

- Intern name, avatar, join date
- Cohort badge
- Overall progress bar + score
- Mood history last 7 days as a row of emojis: 😐 😊 😊 😊 🚀

**Tabs:** Progress · Quiz Results · Submissions · AI Tutor Activity · Notes (private)

**Progress tab:**
Full skill tree shown per-intern. Each skill:

- Status: Not started / Lesson not generated / Lesson ready / In progress / Awaiting review / Completed / Stuck / Overridden
- For quiz skills: completion date + score
- For submission skills: submission date + status + link to submission
- Time spent per skill (tracked automatically)
- Manual override button → "Mark as complete" requires a reason note

**Quiz Results tab:**

- All quiz attempts listed
- Each row: skill name, date, score %, passed/failed, attempt number
- Expandable row showing question-by-question breakdown

**Submissions tab:**
All task/code/written/demo submissions:

- Skill name, submission type badge (Code / Written / Demo)
- Submission date, status (Pending / Approved / Changes Requested), attempt number
- For code submissions: GitHub/GitLab link shown with [Open ↗] button
- For demo submissions: URL or recording link with [Open ↗] button
- TL feedback note if changes were requested

**AI Tutor Activity tab:**

- Total questions asked (all time + today)
- Last 20 questions the intern asked
- Each: question text, which skill it was asked from, timestamp
- No answers shown — just questions, to help TL understand struggles

**Notes tab (private — never visible to intern):**

- Markdown text editor
- Auto-saves as TL types
- Shows "Last saved: 2 minutes ago"
- Disclaimer at top: "These notes are private and never visible to this intern."

**Empty states per tab:** Each tab shows a gentle "nothing yet" message specific to that tab. No blank screens.

---

### Page: TL — Reviews Inbox

**What's on this page:**

- Filter tabs: All · Pending · Approved · Changes Requested
- Each pending submission as a card

**Submission card — Code Submission:**

```
Priya Sharma · Opening Your First Pull Request
Code Submission · Submitted 3 hours ago · Attempt 1 of 3

Written explanation:
"I created branch feature/FE-001-practice-pr. Made a small
 change to the README fixing a typo in the setup section..."

GitHub PR: github.com/priya-sharma/onboarding-practice/pull/1  [Open ↗]

[Request Changes ↩]    [Approve ✓]
```

**Submission card — Written Explanation:**

```
Arjun Patel · Codebase Exploration
Written Explanation · Submitted 1 hour ago · Attempt 1 of 3

"I spent time exploring the /components and /server folders.
 Data flows from the DB through server functions using Drizzle,
 then to the client via TanStack Query..."

[Request Changes ↩]    [Approve ✓]
```

**Submission card — Working Demo:**

```
Priya Sharma · First Feature Implementation
Working Demo · Submitted 30 mins ago · Attempt 1 of 3

"I built the user avatar upload feature end-to-end. The form
 accepts an image, sends it to a server function, stores in
 Netlify Blobs, and updates the user profile..."

Demo URL: priya-feature-demo.netlify.app  [Open ↗]
GitHub:   github.com/priya-sharma/frontend-work  [Open ↗]

[Request Changes ↩]    [Approve ✓]
```

**Request Changes flow:**
Text area expands: "Explain what needs to be improved" — required. "Send Feedback" button. Intern notified via in-app notification.

**Approve flow:**
Confirmation: "Mark this as approved? The intern will be notified." Confirm / Cancel.

**Empty states:**

- All tab empty: "No submissions yet. They appear here when interns submit skills."
- Pending empty: "No pending reviews — you're all caught up ✓"

---

### Page: TL — Announcements

**What's on this page:**

- "New Announcement" button top right
- List of past announcements

**New announcement composer (inline form):**

- Title field
- Message text area
- Pin toggle — pinned announcements always show at top for interns
- "Post Announcement" button

**Announcement card:**

- Title + full message
- Posted timestamp
- "Pinned" badge if pinned
- View count — "Seen by 1 of 2 interns"
- Edit and delete icons

**Empty state:** "No announcements yet. Post an update to keep your interns informed."

---

### Page: TL — Settings (4 Tabs)

---

#### Settings Tab 1 — Department

- Department name (editable)
- Department type (editable)
- Description (editable)
- "Save Changes" button

_Unsaved changes:_ Small dot on tab label "Department •"
_Saving:_ "Saving…" spinner
_Saved:_ "Saved ✓" briefly in green

---

#### Settings Tab 2 — AI Configuration

Two independent sections: **AI Models** (what models to use) and **Provider Keys** (one key per required provider). Changing models and updating keys are completely separate actions.

---

**AI Models section:**

```
AI Models
─────────────────────────────────────────────────────
Generation model
[ Gemini 2.0 Flash ▼ ]
Powers lessons, quizzes, curriculum, and the AI tutor.

Embedding model
[ Text Embedding 004 ▼ ]
Powers document indexing and search.

Required providers: Google Gemini          ← auto-updates as selections change

[Save Model Settings]
```

Both dropdowns use the same grouped layout as Setup Step 2 (grouped by provider). The "Required providers" line updates in real time as the TL changes selections — e.g. switching generation to Claude Sonnet adds "Anthropic Claude" to the list.

No re-verification of any key when saving model settings — new models take effect on the next AI call. "Saved ✓" confirmation appears briefly on success.

_Changing the embedding model:_ Yellow advisory appears below the embedding dropdown:

```
⚠️ Changing the embedding model will not re-index existing documents.
   New uploads will use the new model. Old documents will remain indexed
   with the previous model — this may affect search quality.
   Re-upload documents to reindex them with the new model.
```

_After saving new model settings that add a new required provider:_ A yellow notice appears at the top of the Provider Keys section: "Your model selections now require an Anthropic Claude key. Add it below to restore full AI functionality."

---

**Provider Keys section:**

One card per provider. Cards shown: every provider that has a key configured + any provider that is currently required but not yet configured.

_Active provider card:_

```
Google Gemini
─────────────────────────────────────────────────────
● Connected and working
Last verified: 2 hours ago

Current key: AIza...****
[Update Key]
```

_Quota exceeded provider card:_

```
Google Gemini
─────────────────────────────────────────────────────
● Quota exceeded — AI features using this provider are paused.
  Update your key or wait for quota to reset.

Current key: AIza...****
[Update Key]
```

_Invalid key provider card:_

```
Google Gemini
─────────────────────────────────────────────────────
● Key invalid — AI features using this provider are off.
  Update your key to restore.

Current key: AIza...****
[Update Key]
```

_Required but not yet configured (appears after TL switches to a model from a new provider):_

```
Anthropic Claude                              ⚠️ Required — not yet configured
─────────────────────────────────────────────────────
Your current model selection requires an Anthropic API key.
Get your key at console.anthropic.com

[ Paste your Anthropic API key      ] [👁]  [Verify & Save]
```

**Update Key flow (for already-configured provider):**
"Update Key" button opens an inline form replacing the masked key row:

```
[ Paste new API key    ] [👁]  [Verify & Save]  [Cancel]
```

Same verify-then-save flow — lightweight test call before storing. On success: masked key and "Last verified: just now" refresh. Key update does NOT affect model selections.

_Status dot legend:_

- Green dot — Connected and working
- Yellow dot — Quota exceeded
- Red dot — Key invalid
- Grey dot — Not yet configured

_When any provider status is not active:_ Interns only see a neutral banner: "AI features are temporarily unavailable for your department. Your team lead has been notified." — never a raw error message.

---

#### Settings Tab 3 — Cohort & Invites

_Current cohort section:_

- Cohort name, start date, active intern count
- "Archive Current Cohort & Start New One" button → confirmation modal:

```
Archive Batch 3 — April 2026?

This will:
✓ Preserve all intern data and scores from this cohort
✓ Create a fresh cohort for incoming interns
✓ Move current interns to archived status

Current interns will lose access to the platform.
This cannot be undone.

New cohort name:
[Batch 4 — October 2026          ]

[Cancel]    [Archive & Start New Cohort]
```

_Invite link section:_

- Current link shown masked
- Reveal (10 seconds) / Copy buttons
- Max uses (editable)
- Expiry (editable)
- Regenerate button with warning tooltip
- "Save Invite Settings" button

---

#### Settings Tab 4 — Danger Zone

Red-bordered section at the bottom.

```
Delete Department

This permanently deletes your department, all uploaded documents,
skill tree, intern data, and scores. Cannot be undone.

                                              [Delete]
```

Delete button → confirmation modal requiring TL to type department name exactly:

```
To confirm, type "Frontend Engineering" below:
[text field]

[Cancel]    [Permanently Delete Department]   ← red, only active when name matches
```

---

## PART 3 — INTERN EXPERIENCE

---

### Page: Intake Form (First Time Only — Dynamic)

Interns land here immediately after signup. Cannot skip — required before seeing anything else.

The form is entirely generated from the TL's intake form schema. Every field, every question, every option was defined by the TL in Setup Step 5. No two departments have the same intake form.

**What's on this page:**

- Department name at the top: "Joining Frontend Engineering"
- Progress bar showing how far through the form they are
- Fields rendered based on what the TL configured — in the exact order the TL set
- If fewer than 8 fields: all shown at once on one page
- If 8 or more fields: split across multiple pages with Next / Back navigation
- "Submit" button at the bottom — disabled until all required fields have answers

**How each field type renders:**

_Text field:_

```
Question label *
[single-line text input                    ]
```

_Textarea:_

```
Question label *
[                                          ]
[  Multi-line text area                    ]
[  with placeholder if TL set one         ]
```

_Radio (pick one):_

```
Question label *
  ○ Option 1
  ○ Option 2
  ○ Option 3
  ○ Option 4
```

_Checkbox (pick multiple):_

```
Question label  (select all that apply)
  ☐ Option 1
  ☐ Option 2
  ☐ Option 3
  ☐ Option 4
```

_Select (dropdown):_

```
Question label *
[Choose an option ▼]
```

Required fields show a red asterisk. Optional fields show "(optional)" in muted text.

**States:**

_Default:_ All fields empty or unselected. Submit button disabled.

_Partially filled:_ Required fields with answers show a soft green border. Submit still disabled until all required fields are answered.

_Validation error (on submit attempt with empty required fields):_
Each empty required field highlights red with an inline message: "This field is required." No full-page error — just inline. Page scrolls to the first error.

_Submit loading:_ Button shows spinner "Submitting…" — unclickable.

_Success:_ Form disappears. Full-page waiting screen appears.

**What if the TL hasn't built the intake form yet:**

```
🔧 Setup not complete

Your Team Lead is still finishing the onboarding
setup for this department. Check back soon or let
Rahul know you've joined.
```

The intern's account exists — they are signed in — but they cannot fill the form or see anything else until the TL completes the intake form setup.

---

**After submitting — full-page waiting screen:**

Form disappears. Waiting screen appears:

```
We're building your personalized learning path ✨

✅  Loading your profile
⚙️  Calculating your schedule (4 hours × 5 days × 4 weeks = 80 hours)
○   AI building your curriculum outline
○   Saving your learning path
○   Done

[■■■■■■░░░░░░░░░░░░░░]  35%

This usually takes under a minute.
You can safely close this tab — your plan will be ready when you return.

[Checking status…]   ← auto-refreshes every 4 seconds
```

The schedule line is calculated dynamically from the intern's answer to the scheduling field (hoursPerDay × 5 × onboardingWeeks). If the TL did not include an onboarding weeks question the default of 4 weeks is assumed.

Completed steps show ✅. Current step shows ⚙️ spinning. Future steps show ○. Progress bar fills as steps complete.

_If intern closes the tab and returns:_
Dashboard shows the same waiting screen if still generating. If done, redirects straight to the learning path. Nothing is lost.

_When complete:_
Transition to: "Your learning path is ready! 🎉" with a "View My Learning Path →" button and a subtle celebration animation.

---

### Page: Intern Dashboard (Main)

Home every time the intern logs in.

**Top bar:**

- Onboardly logo
- Department name — "Frontend Engineering"
- Notification bell with unread count
- Intern name + avatar with dropdown (Settings, Sign Out)

**Left sidebar:**

- Dashboard (home icon)
- My Learning Path (map icon)
- AI Tutor (chat icon)
- My Notes (notebook icon)
- Announcements (megaphone icon)

**Main content:**

---

_Daily check-in (overlay — appears once per day before dashboard is visible):_

```
Good morning Priya 👋

Quick check-in — how are you feeling today?

😰 Lost    😐 Getting there    😊 Confident    🚀 Flying

Is anything blocking you today? (optional)
[text field — "I'm nervous about starting Git"]

[Done]  [Skip]
```

After Done or Skip — overlay disappears, dashboard is visible. "Done" resets the consecutive skip counter to 0. "Skip" explicitly clicked increments it. Not logging in at all does not increment it — only an explicit Skip click counts. If skipped 3 days in a row: gentle nudge — "Quick check-ins help Rahul support you better. Takes 5 seconds." Still skippable.

---

_Today's focus card (top of main content, most prominent):_

Based on the curriculum schedule, shows today's planned skill. Sized to the intern's daily hours — never more than they said they have available.

```
Today — Monday, April 7

📚 Git Workflow & Branch Strategy
   Week 1 · Core · Quiz · 3 hours planned today

No lesson generated yet.

[Generate Today's Content →]
```

If today's content is already generated and lesson is unread:

```
Today — Monday, April 7

📚 Git Workflow & Branch Strategy
   Lesson ready to read · 35 minutes estimated

[Continue Learning →]
```

If today's skill is already completed:

```
You're done for today ✓
Come back tomorrow for React Component Standards.
```

If intern is ahead of schedule:

```
You're ahead of schedule! Today's task is already done.
[Jump to next skill →]  or  Come back tomorrow.
```

If today is a weekend:

```
It's the weekend — no learning scheduled.
Enjoy your time off. See you Monday. 🌿
```

---

_Weekly progress card:_

- Week number + theme — "Week 1 — Team Foundations"
- Progress bar (how far through this week)
- Skill list with status icons:
  - ⬜ Not started
  - ✨ Lesson generating (with spinner)
  - 📖 Lesson ready — not yet read
  - 🔵 In progress — lesson read, quiz/task not yet done
  - ⏳ Awaiting review
  - ✅ Completed
- Weekly goal
- Encouragement message from the AI (from curriculum outline)

_Announcements preview:_
Latest 2 TL announcements. "View all" link. Hidden entirely if no announcements.

_Overall score card (small):_
Total points. Rank within cohort if TL has enabled it.

---

**Dashboard empty states:**

_Curriculum not yet ready:_ Full waiting screen with progress bar — same as intake form waiting screen.

_No announcements:_ Announcements section simply hidden.

---

### Page: Intern — Learning Path

Full overview of the entire curriculum outline.

**What's on this page:**

- Heading: "Your Personalized Learning Path"
- Subheading: "4 hours per day · 5 working days per week · 4 weeks · 80 hours available"
- Week sections (expandable/collapsible)

**Deferred skills section (if any skills were deferred due to time):**

```
Skills scheduled for after onboarding (if time permits):
· Folder Structure & File Naming — time constraints in Week 1
· URL State with TanStack Router — supplementary, week 5+
```

**Each week section:**

- Week number + theme + total hours
- Weekly goal
- Encouragement message
- Skills list per week:
  - Skill name
  - Priority badge: Core (solid) / Supplementary (outlined)
  - Completion type badge: Quiz / Code / Written / Demo / Self-mark
  - Status icon (5 states as above)
  - AI personalized note in italic below skill name
- Daily breakdown toggle (expand to see day-by-day):

  ```
  Week 1 Daily Plan  ▼

  Monday     Git Workflow — Read lesson (2 hours)
  Tuesday    Git Workflow — Complete quiz (1 hour)
  Wednesday  React Standards — Read lesson (2 hours)
  Thursday   React Standards — Read lesson continued (2 hours)
  Friday     React Standards — Complete quiz (1 hour)

  Weekend    Rest — no learning scheduled
  ```

  Today's row is highlighted. Completed days show ✅.

---

### Page: Intern — Skill Detail

Where the intern does the actual learning work for each skill.

**Header:**

- Skill name + Week badge + Core/Supplementary badge
- Estimated hours + Completion type
- Status badge
- TL Note (if added) in a highlighted info box:
  ```
  💬 Note from Rahul:
  "Branch naming is the first thing I check in every intern's first PR. Get this right from day one."
  ```

**Tabs:** Learn · [Quiz / Submit / Mark Complete] · My Notes · Ask AI Tutor

The second tab is locked with a lock icon until the lesson checkbox is checked. Tooltip on hover: "Complete the lesson first."

---

**Learn Tab**

---

_State A — No lesson generated yet:_

```
📚 Git Workflow & Branch Strategy

No lesson generated yet. Click Generate to create your
personalized lesson based on your experience level.

[Generate My Lesson →]

Scheduled: Monday + Tuesday · 2 hours today, 1 hour tomorrow
```

---

_State B — Lesson generating (polling every 3 seconds):_

```
📚 Git Workflow & Branch Strategy

Generating your personalized lesson...

✅ Retrieving team documentation
⚙️  Building lesson at your level...
○   Preparing your content

[■■■■■░░░░░░░░░░░░░░]  35%
```

---

_State C — Lesson ready and unread:_

Full lesson renders. Structure:

```
📖 Git Workflow & Branch Strategy
   Estimated reading: 35 minutes

Your note: "You mentioned wanting to understand Git workflow first —
            great instinct. This is exactly where to start."

──────────────────────────────────
EXPLANATION
[Heading]
[Prose content written at intern's level using team docs as source]

──────────────────────────────────
EXAMPLE  [distinct tinted background]
[Heading]
[Concrete team-specific example]

──────────────────────────────────
⚠️ WARNING  [amber left border]
[Heading]
[Specific thing to avoid — from team docs]

──────────────────────────────────
EXERCISE  [distinct background, action items]
[Heading]
[Step-by-step exercise the intern can actually do]

──────────────────────────────────
✅ KEY TAKEAWAYS  [green left border]
· [specific rule from docs]
· [specific rule from docs]
· [specific rule from docs]
· [etc.]

Further Reading:
· git-workflow.md — Branch Naming section
· git-workflow.md — Pull Requests section
```

Section types and visual treatment:

- **Explanation** — white background, normal text
- **Example** — softly tinted background, distinct from prose
- **Warning** — amber/yellow left border, draws attention without alarming
- **Exercise** — distinct background, bulleted action steps
- **Key Takeaways** — green left border, bullet list, always last

Below the lesson — regenerate controls:

```
[🔄 Regenerate Lesson]    [✏️ Regenerate with a note]
```

"Regenerate with a note" opens a small input:

```
Tell us what to change:
[text area — "I already know basic Git. Focus more on the
              team's PR process and conventions."]

[Regenerate →]
```

Maximum 3 regenerations per skill. After limit: "You've regenerated this lesson the maximum number of times. Ask the AI Tutor if something is still unclear." Retry button removed. Tutor link shown prominently.

**Previous versions:** Small "View previous version" link below current lesson. Opens a read-only overlay of the archived lesson. Cannot revert — view only.

**Completion checkbox — at the very bottom:**

```
☐ I've read and understood this lesson
```

Checking this unlocks the second tab. A subtle green "Ready" badge appears on the tab.

_State D — Completed skill (returned to review):_

Lesson shows in read-only mode. Checkbox is already checked. Banner at top:

```
You completed this skill on April 9 · Score: 80%
```

All lesson content still readable for reference.

_State E — Lesson generation failed:_

```
We had trouble preparing your lesson. This usually resolves on retry.

[Try Again →]

In the meantime, you can read the source documentation:
· git-workflow.md
· react-standards.md
```

Source doc links always available as fallback — intern is never completely blocked.

---

**Quiz Tab (Quiz-type skills)**

_Locked state (lesson not yet read):_
Lock icon visible on tab. Tooltip: "Complete the lesson first."

_Unlocked — no quiz generated yet:_

```
Quiz — Git Workflow & Branch Strategy

5 questions · Passing score: 70%
Your quiz is personalized to your experience level —
generated from your team's documentation.

[Generate My Quiz →]
```

_Quiz generating:_
Small inline spinner + "Generating your quiz…"

_Quiz ready — before starting:_

```
5 questions · Passing score: 70% · Ready

[Start Quiz]
```

_During quiz — one question at a time:_

- Question number + total — "Question 2 of 5"
- Progress bar at top
- Question text
- 4 options as selectable cards (not radio buttons — larger tap targets)
- No back button

_After selecting an option — immediate feedback before moving on:_

- Correct: card turns green, ✓ icon, explanation appears below
- Wrong: selected card turns red, correct card turns green, explanation appears

_Quiz results screen:_

```
Quiz Complete — 4/5 · 80% · Passed ✓

You missed Question 3:
"What should you do if your PR has merge conflicts?"
Correct answer: Rebase your branch on main and resolve
conflicts locally before re-requesting review.
📄 Source: git-workflow.md

[Ask AI Tutor about merge conflicts →]   [Continue to next skill →]
```

_Failed (below 70%):_

```
You scored 3/5 · 60% · Not passed

Weak areas:
→ You missed 2 questions on type narrowing with unknown
→ You missed 1 question on Zod safeParse vs parse

Review: typescript-patterns.md — type narrowing section

[Ask AI Tutor about type narrowing →]    [Retry Quiz]
```

Retry generates a fresh quiz biased toward weak areas. New questions every time — never the same ones. After 3 failed attempts: "Consider asking Rahul for help before retrying." Retry still available.

---

**Submit Tab (Code Submission skills)**

```
Submit — Opening Your First Pull Request

Task: Create a feature branch from main, make a small change,
and open a real PR using the team's PR template.

Acceptance Criteria:
✓ Branch follows naming convention
✓ PR title matches required format
✓ PR description uses the template
✓ All checklist items completed

Written Explanation (required)
[large text area]
Placeholder: "Describe what you did, what decisions you made,
              and any challenges you faced."

GitHub / GitLab Link (required)
[url input]
Placeholder: "https://github.com/username/repo/pull/1"

Note: "Make sure your repository or PR is set to public,
      or add Rahul as a collaborator before submitting."

[Submit for Review]
```

_Validation:_ Link must start with `github.com` or `gitlab.com`. Both fields required for Code type.

_Pending review state:_

```
Submitted · Awaiting review from Rahul
Submitted Apr 8, 2:30 PM · Attempt 1 of 3

Your explanation:
"I created branch feature/FE-001-practice-pr..."

Your PR: github.com/priya/onboarding-practice/pull/1

[Ask AI Tutor while you wait →]
```

_Changes requested state:_
Orange banner + Rahul's feedback + text area pre-filled for editing + Resubmit button. Attempt counter shown.

_Approved state:_
Green banner "Approved by Rahul ✓" + celebration micro-animation + "Continue →" button.

---

**Submit Tab (Written Explanation skills)**

Same layout as Code Submission but:

- No GitHub/GitLab link field
- Written explanation is the only required field

---

**Submit Tab (Working Demo skills)**

```
Written Explanation (required)
[text area]

Deployed URL or Recording Link (required)
[url input]
Placeholder: "https://your-deploy.netlify.app or Loom link"

GitHub Repository (optional but recommended)
[url input]
Placeholder: "https://github.com/username/repo"

[Submit for Review]
```

---

**Mark Complete Tab (Self-mark skills)**

```
Mark this skill as complete

Self-mark skills are based on your own judgment.
Only mark complete if you genuinely feel ready.

[Mark as Complete]
```

Clicking shows confirmation: "Mark 'Code Review — Receiving Feedback' as complete? This cannot be undone." Confirm / Cancel.

---

**My Notes Tab**

```
These notes are private — only you can see them.
Last saved: just now

[markdown-supported editor — auto-saves as you type]

Share these notes with Rahul:  ○ Off  ○ On
```

When shared, TL can see them on the intern's profile under the Notes tab (clearly marked as "Shared by intern").

---

**Ask AI Tutor Tab**

Chat interface within the skill context. AI knows which skill the intern is on.

_First time in tutor (empty):_

```
Hi Priya! I'm your AI tutor for the Frontend Engineering team.

I have access to your team's documentation and I'm here to
help you understand anything about how this team works.

Suggested questions:
[What is the branch naming format?]
[How do PRs work on this team?]
[What's the difference between Quiz and Task skills?]

────────────────────────────────────────
[Ask anything about your team's docs…]          [Send ↑]

Answered using your team's documentation only.
```

_Conversation in progress:_

- Intern messages right-aligned
- AI responses left-aligned, stream word by word
- Source citation at bottom of each AI response: "📄 Source: git-workflow.md"
- "I don't know" responses in amber colour: "I don't have that in the provided documentation — ask Rahul directly."

_AI thinking state:_ Three animated dots in a bubble. Appears immediately (under 200ms). Disappears when first word arrives.

_Daily limit reached:_
Banner above input: "You've reached today's message limit. Come back tomorrow." Input disabled. Count shown subtly: "47 / 50 messages used today."

_When AI is unavailable:_

```
🔧 AI Tutor temporarily unavailable

Your Team Lead has been notified. Check back in a few minutes.
```

---

### Page: Intern — AI Tutor (Full Page)

Same chat interface as the tab but full-screen. Accessible from sidebar.

Right panel (collapsible on mobile):

- Current module: "Git Workflow & Branch Strategy — Week 1"
- Source documents listed: "Tutor has access to: git-workflow.md, react-standards.md, typescript-patterns.md, state-management.md, code-review-and-testing.md"
- Quick prompts suggested based on current skill

---

### Page: Intern — My Notes

All notes across all skills in one place.

- Search bar at top
- Notes grouped by skill
- Each note card: skill name, first 3 lines preview, last edited timestamp, "Shared" badge if shared with TL
- Clicking opens the full note editor

**Empty state:** "No notes yet. Take notes inside any skill module — they'll all appear here." + "Go to Learning Path" button.

---

### Page: Intern — Announcements

- Pinned announcements always at top with pin icon
- Each card: title, full message, posted timestamp, "New" badge (disappears once viewed)

**Empty state:** "No announcements yet. Check back later."

---

### Page: Intern — Settings

Accessible from the avatar dropdown in the top bar.

**What's on this page:**

- Display name (editable text field)
- Email (read-only — shown for reference)
- Change password section: current password, new password, confirm new password
- "Save Changes" button

**States:** Same save/spinner/saved pattern as TL settings.

_Password change errors:_ "Current password is incorrect" or "Passwords do not match" shown inline under relevant fields.

---

### Page: Week Complete Celebration

Full-page moment triggered automatically when all core skills in a week are completed and approved.

```
🎉 Week 1 Complete!

[Headline from AI — e.g. "Week 1 Complete — Right on schedule"]

[3-4 sentence personal AI summary based on actual performance data
 — not a template. References specific scores, time spent, mood
 trend, what went well, what took longer than expected.]

Strongest skill: React Component Standards — 90%

Week 2 starts with TypeScript. [One-sentence preview from AI.]

Skills completed: 3/5 (core) · Points this week: 250 · Total: 250

[Start Week 2 →]
```

Confetti animation — brief, not overwhelming.

---

## PART 4 — SHARED STATES & NOTIFICATIONS

---

### Notification System

Bell icon in top bar for both TL and Intern.

**TL notifications:**

- "Priya submitted 'Opening Your First Pull Request' — code review needed" → Reviews inbox
- "Arjun completed Git Workflow quiz — 94%" → Arjun's profile
- "Priya flagged React Component Standards — Resource seems outdated" → Knowledge Base
- "Priya has been on the same skill for 3 days" → Priya's profile
- "AI temporarily unavailable — check your company's API status" → Settings AI tab

**Intern notifications:**

- "Your personalized learning path is ready! Time to get started." → Learning Path
- "Your lesson for 'Git Workflow' is ready to read" → skill detail
- "Your quiz for 'React Component Standards' is ready" → skill quiz tab
- "Rahul approved your 'Opening Your First Pull Request' submission ✓" → skill
- "Rahul requested changes on your submission" → skill
- "New announcement from Rahul: Stand-up time change" → Announcements
- "You completed Week 1! See your summary." → Week complete page
- "Your Week 2 lesson for 'TypeScript Fundamentals' is ready" → skill

**Notification panel (bell dropdown):**

- Unread at top with blue left border
- Read below in muted style
- "Mark all as read" button
- One line per notification with icon, message, timestamp
- Click marks as read and navigates
- "You're all caught up ✓" when empty
- Max 50 shown — "View all" link for full history

---

### Skill Flagging

Flag icon on every skill card and inside every skill detail page.

```
Flag this skill for your Team Lead

Why are you flagging this?
○ This resource seems outdated
○ I need more examples to understand this
○ This is too advanced without more context first
○ Something else

Additional details (optional):
[text area]

[Submit Flag]    [Cancel]
```

After submitting: "Thanks for the feedback. Rahul will be notified." Flag icon turns orange.

---

### Session Expired

Full-screen overlay (not a redirect — intern doesn't lose their place):

```
Your session has expired

For security, you've been signed out after a period of inactivity.

[Sign back in]
```

Sign-in form appears within the overlay. After signing in, overlay disappears and they're exactly where they were.

---

### General Loading States

**Page navigation:** Thin progress bar at very top of screen (like YouTube's red bar). Never blank screen.

**Component loading:** Skeleton screens in the layout shape of the incoming content. Never blank white boxes or spinners inside content areas.

**Background job progress:** Progress bar with step name. Updates every 3-4 seconds via polling. Always shows a human-readable step name — never just a percentage.

**Button actions:** Button shows spinner + in-progress label. Unclickable during action. Nearby content does not shift or flash.

---

### Error States

**Unexpected error:** Red banner at top of relevant section — "Something went wrong. Please try again." with Retry button. Never a blank screen.

**Network offline:** Persistent banner at top — "You appear to be offline. Some features may not work." Disappears when connection returns.

**AI generation failed:**

- Curriculum waiting screen: "Something went wrong. Click to try again." + "Try Again" button that re-queues the job.
- Lesson Learn tab: "We had trouble preparing your lesson. Click to retry." + "Try Again" button + raw source doc links as fallback.
- Quiz tab: "We had trouble generating your quiz. Click to try again." + "Try Again" button.
- AI Tutor: "AI Tutor temporarily unavailable. Your Team Lead has been notified." No chat interface.

All failures: always show a clear message and an actionable next step. Never an endless spinner.

---

## PART 5 — KEY DESIGN PRINCIPLES

**For the intern experience:**

- Always feel supportive, never like surveillance. Progress = growth, not judgment.
- Interns must always know what to do next. Never leave them without a clear next action.
- Generated content feels personal — not like a template. Personalized notes, encouragement, lesson tone all reflect what the intern shared in their intake form.
- Generating content feels intentional. The "Generate" button is a moment — not a waiting screen they're forced into.
- Empty states are directional. "No quiz yet" is cold. "Complete the lesson to unlock your quiz" is directional.
- Weekends always show a rest message. Never schedule anything on a weekend.

**For the TL experience:**

- Information density is fine. TLs are power users looking for signals.
- Stuck interns and pending reviews are the highest-priority visual elements on the dashboard.
- The setup flow feels like progress, not bureaucracy. Each step is an accomplishment.
- Code submission review is simple: see the explanation, open the GitHub link, approve or request changes. No AI in the way.

**For both:**

- Background jobs always have visible status. Never wonder if something is working.
- Polling is transparent — progress bars show step names, not just percentages.
- The AI is grounded. It never invents information. When it doesn't know, it says so clearly.
- One model, company-managed. TLs don't need to understand AI infrastructure to use Onboardly.

---

## FUTURE SCOPE

- Email notifications via Resend — welcome, approval, weekly TL digest
- Self-directed learning mode — interns create their own learning tracks
- Cohort-vs-cohort analytics — compare onboarding effectiveness across batches
- Multi-TL per department
- Peer code review — interns reviewing each other's submissions
- Mobile app
- Slack / Teams integration for notifications
- PDF document support
- AI code review (optional TL-enabled feature)
- Leaderboard (optional TL-enabled feature)
- SSO / Google sign-in
- Department onboarding templates for common team types

---

_End of designer handoff._
_Questions? The technical scenario document mirrors every interaction described here with full implementation detail._
