# Onboardly — Google Stitch Prompts

## Design System (include in every prompt)

**Base design language for all screens:**
- Component library: ReUI (built on shadcn/ui) — use ReUI components exclusively, not raw shadcn
- Border radius: 2px across all elements — sharp, near-square corners everywhere (buttons, cards, inputs, badges, modals)
- Font: Inter
- Primary: #2563EB (blue)
- Background: #FFFFFF
- Surface / card background: #F8FAFC
- Border: #E2E8F0
- Text primary: #0F172A
- Text muted: #64748B
- Success: #16A34A
- Warning: #D97706 (amber)
- Danger: #DC2626
- Dark sidebar: #1E293B
- Subtle shadows only — one elevation level
- Spacing: generous internal padding, clean whitespace

---

## Page 1 — Homepage (Marketing)

Design a clean, professional SaaS marketing homepage for "Onboardly" — an AI-powered intern onboarding platform. Sharp 2px border radius throughout. White background with slate-50 section alternates. Inter font.

**Top nav:** Logo left ("Onboardly"), "Sign In" ghost button and "Get Started" solid blue button right-aligned.

**Hero section:** Large center-aligned headline "Set up once. Onboard forever." Subheadline: "AI-generated learning paths for every intern, powered by your team's own documentation." Single blue CTA button: "Get Started as a Team Lead". No intern signup button. Clean illustration or abstract graphic on the right side showing a learning path / skill tree.

**Two-column explainer section:** "For Team Leads" vs "For Interns" — two cards side by side with icon, 3-bullet summary each. Slate-50 background.

**6-step process section:** Horizontal numbered steps with icons: ① Create Department → ② Configure AI → ③ Upload Knowledge → ④ Build Skill Tree → ⑤ Build Intake Form → ⑥ Invite Interns. Connected by a subtle horizontal line. Light blue active color for the numbers.

**Features grid:** 4 feature cards in a 2×2 grid. Features: Personalized Learning Paths, AI Tutor grounded in your docs, Progress & Mood Tracking, Four completion types. Each card: icon, title, 2-line description.

**Footer:** Simple single-row — logo left, minimal links right.

---

## Page 2 — Sign In

Design a centered authentication page for "Onboardly". White card on a slate-50 background. Sharp 2px border radius. ReUI form components.

**Layout:** Centered card, max-width 420px, vertically centered on the full screen.

**Inside the card:**
- "Onboardly" logo at top center
- Heading: "Welcome back" (slate-900, 24px semibold)
- Subtext: "Sign in to your account" (muted, 14px)
- Email input field with label "Email"
- Password input field with label "Password" and eye toggle icon on the right
- "Forgot password?" muted small link right-aligned below the password field (greyed out — not functional yet)
- Solid blue "Sign In" button, full width
- Divider or subtle separator
- "Don't have an account? Get started" muted link centered below

**Error state:** Red alert banner at the very top of the card (before the heading) reading "Invalid email or password." with a warning icon. Fields remain filled. Button returns to default.

**Loading state:** Sign In button shows a spinner icon and label "Signing in…" — all fields disabled.

---

## Page 3 — Sign Up (Team Lead)

Design a centered sign-up page for Team Leads on "Onboardly". White card, slate-50 page background. Sharp 2px border radius. ReUI form components.

**Layout:** Centered card, max-width 440px.

**Inside the card:**
- "Onboardly" logo at top center
- Heading: "Create your account" (24px semibold)
- Subtext: "Set up your team's onboarding in minutes." (muted)
- Four form fields stacked: Full Name, Work Email, Password, Confirm Password — each with a label and ReUI input
- Solid blue "Create Account" button full width
- "Already have an account? Sign in" muted link centered below

**Validation error state:** Red inline message under any failed field (e.g. "Please enter a valid email"). Other fields untouched.

**Email exists error:** Red alert banner at the top of the card: "An account with this email already exists. Sign in instead?" — with an inline "Sign in" hyperlink.

**Loading state:** Button shows spinner + "Creating your account…" Fields all disabled.

---

## Page 4 — Intern Invite Landing

Design a clean full-page invite landing for Onboardly. Centered layout, white background, minimal decorative elements. Sharp 2px border radius.

**Layout:** Full viewport, centered content card on white/slate-50 background.

**Card content:**
- Small muted label at top: "You've been invited to join"
- Department name in large bold text: "Frontend Engineering" (32px, slate-900)
- Team lead attribution: "By Rahul Mehta" (muted, 16px)
- Department description in a subtle slate-50 info box if present: one paragraph of text
- Solid blue CTA button: "Create your account to get started"
- Muted helper text below: "Already have an account? Sign in"

**Expired state variant:** Same layout but CTA button replaced with a muted amber notice card: "This invite link has expired. Ask your Team Lead to send a new one." No button.

**Invalid state variant:** Red notice card: "This link is not valid. Please check the link and try again."

**At capacity state:** Amber notice: "This invite is no longer accepting new members. Contact your Team Lead."

---

## Page 5 — Intern Sign Up

Design an intern sign-up page for Onboardly. Same style as the Team Lead sign up — centered card, white, slate-50 background, 2px border radius.

**Difference from TL sign up:** A context banner at the very top of the card (above the heading) showing a blue-tinted info bar: "You're joining Frontend Engineering" with a small team icon.

**Card content:**
- "Create your account" heading
- Full Name, Work Email, Password, Confirm Password fields
- "Join Department" solid blue button, full width
- Same validation/loading/error states as TL sign up

---

## Page 6 — Department Setup Step 1 — Create Department

Design a multi-step onboarding setup page for a Team Lead completing Step 1 of 6. White background with a subtle top progress indicator. Sharp 2px border radius throughout. ReUI form components.

**Progress indicator (top of page):** Horizontal stepper with 6 labeled steps. Step 1 "Create Department" is active (blue). Steps 2–6 are muted. No checkmarks yet.

**Page layout:** Centered content column, max-width 600px, with clear top/bottom padding.

**Step content:**
- Step label: "Step 1 of 6" (muted small text)
- Heading: "Set up your department" (28px bold)
- Form:
  - Department Name field (required) — label + ReUI input, full width
  - Department Type — ReUI select dropdown with options: Engineering, Design, Marketing, Sales, HR, Finance, Product, Other
  - Description — optional multiline textarea
- "Continue →" solid blue button, right-aligned

**Error state:** Department Name field gets a red border and inline message "Please enter a department name."

**Loading state:** Continue button shows spinner + "Saving…"

---

## Page 7 — Department Setup Step 2 — Configure AI

Design Setup Step 2 of 6 for Onboardly's department setup flow. White background, centered layout (max 640px), sharp 2px border radius. ReUI components.

**Progress stepper:** Step 1 has a checkmark (completed). Step 2 "Configure AI" is active (blue).

**Section 1 — AI Models:**
- Section heading: "Choose your AI models" (18px semibold)
- Helper text: "Different providers may give different results — pick what works best for your team." (muted, 14px)
- Generation model: ReUI select dropdown labeled "Generation model" with grouped options — group header "Google" (Gemini 2.0 Flash selected by default, Gemini 1.5 Flash, Gemini 1.5 Pro) and group header "Anthropic" (Claude Sonnet 4.6, Claude Opus 4.6, Claude Haiku 4.5). Helper text below: "Powers lessons, quizzes, curriculum, and the AI tutor."
- Embedding model: ReUI select with group "Google" (Text Embedding 004 selected). Helper text: "Powers document indexing and search."

**Section 2 — API Keys (dynamic):**
- Section heading: "Connect your AI providers" with subtext "Required for your current model selections." (muted)
- One provider card per required provider. Card has: provider name ("Google Gemini") as heading, muted link text "Get your free key at aistudio.google.com/apikey", password input with eye-toggle icon
- If two providers required: show two stacked cards (Google Gemini card + Anthropic Claude card)

**Bottom:** "Verify & Continue →" blue button disabled (greyed) until all key fields are non-empty.

**Verifying state:** Button shows "Verifying…" spinner. Per-card inline progress text: "Checking Google key… ✓" in green. Failed card: red inline error below the key input.

---

## Page 8 — Department Setup Step 3 — Upload Knowledge Base

Design Setup Step 3 of 6 for Onboardly. White background, centered layout (max 680px), sharp 2px border radius. Steps 1–2 have checkmarks.

**Step heading:** "Upload your team's documentation" (28px bold). Helper text below: "Upload Markdown (.md) or plain text (.txt) files. These become the AI's knowledge base."

**Drop zone:** Large dashed-border rectangle (slate-200 dash, slate-50 fill), roughly 200px tall. Centered inside: file upload icon, "Drag files here or click to browse" in medium weight, "Supports .md and .txt files only" in muted small text. Hover state: border turns blue, background turns light blue tint.

**File list (below drop zone):** Each file is a single row card:
- File icon (document icon, slate color)
- Filename (medium weight)
- Right side: status
  - Uploading: muted "Uploading…" with a spinner
  - Processing: progress bar (blue fill) + percentage + step name (e.g. "Chunking content…")
  - Ready: green checkmark + "Ready — 52 knowledge chunks indexed" in green
  - Failed: red X icon + "Failed to process" + small "Retry" outline button
- Trash icon appears on row hover (right side)

Show 4 files in different states simultaneously to illustrate all variants.

**Bottom:** "Continue to Skill Tree →" blue button (disabled until at least one file is Ready). "Skip for now" small text link below.

---

## Page 9 — Department Setup Step 4 — Build Skill Tree

Design Setup Step 4 of 6 for Onboardly's TL setup. White background, full-width layout with a centered max-width. Steps 1–3 complete. Sharp 2px border radius.

**Header row:** "Define what your interns need to learn" heading left. "Add Category" outline button top right.

**Helper text:** "Organize skills into weekly categories. AI will use this to build each intern's personalized learning path — paced across 5 working days per week."

**Skill tree (populated state):**
Show one fully expanded category:
- Category header row: coloured left border (blue), category name "Week 1 — Team Foundations" in semibold, drag handle icon (≡) on the far left, pencil edit and trash icons on the right
- Inside the category: 3 skill cards in a vertical list

Each skill card (inside the category):
- Drag handle (≡) left
- Skill name (medium weight): e.g. "Git Workflow & Branch Strategy"
- Badge cluster right side: "3h" (estimated hours, muted outlined badge) + "Quiz" (blue filled badge) + small muted tag "AI quiz generated per intern"
- Edit and delete icons on hover

**Add skill inline form (shown open below a category):** Skill name input, description textarea, estimated hours number input, completion type radio group (Quiz / Code Submission / Written Explanation / Working Demo / Self-mark), TL Note textarea, "Add Skill" blue button + "Cancel" link.

**Bottom:** "Continue to Invite Interns →" disabled button. "Save and finish later" small text link.

---

## Page 10 — Department Setup Step 5 — Build Intake Form

Design Setup Step 5 of 6. White background, centered max-width 700px. Steps 1–4 complete with checkmarks. Sharp 2px border radius.

**Header row:** "Design your intern intake form" heading. "Preview Form" ghost button + "Add Field" blue button — top right.

**Helper text:** "Interns fill this form when they join. Their answers are used by the AI to build their personalized learning path."

**Info notice (yellow/amber tint, subtle):** "At minimum, include a 'Hours per day' question so the AI can calculate each intern's learning schedule."

**Field list (populated state):** 5 fields as drag-reorderable cards:
- Each card: drag handle (≡) left, field type badge (Radio / Checkbox / Textarea), question label text, metadata below (e.g. "4 options · Required · Scheduling: hoursPerDay"), clock icon if scheduling field, pencil and trash icons right

**Add Field modal:** Simple modal with 5 large clickable option cards in a 3+2 grid: Short Text, Long Text, Radio / Pick One, Checkbox Multi-select, Dropdown. Each card has icon + label + brief description.

**Field editor inline (open, showing Radio type):** Question Label input, Options list (each option is an input row with a value field and delete × icon), "+ Add Option" link, Required checkbox, AI Hint textarea, "Scheduling field?" toggle showing "Hours per day" / "Onboarding weeks" options, "Add Field" blue button + Cancel link.

**Bottom:** "Continue to Invite Interns →" blue button. "Save and finish later" small text link.

---

## Page 11 — Department Setup Step 6 — Invite Interns

Design Setup Step 6 of 6, the final setup step. All prior steps show checkmarks. White background, centered max-width 560px. Sharp 2px border radius.

**Heading:** "Invite your interns" (28px bold).

**Invite link section:**
- Label: "Your invite link" (muted small text)
- Read-only text input showing a masked link "https://onboardly.app/join/••••••••••••••"
- Two icon buttons inline right: eye icon (Reveal) + copy icon (Copy)
- Copy button changes to a green "Copied ✓" state for 2 seconds

**Settings below the link:**
- Max uses: number input labeled "Max uses" with helper "Leave blank for unlimited" — pre-filled 10
- Expiry: ReUI select dropdown labeled "Link expires" — options: 3 days / 7 days / 14 days / 30 days / Never
- "Generate New Link" small ghost button with a warning tooltip (icon badge ⚠) "This invalidates the current link immediately"

**Bottom CTA:** Large "Go to Dashboard →" solid blue button, full width. Confetti or subtle celebration note below: "You're all set! Your department is ready for interns."

---

## Page 12 — TL Dashboard (Main)

Design the main Team Lead dashboard for Onboardly. Dark sidebar layout. Sharp 2px border radius throughout. ReUI components.

**Left sidebar (dark, #1E293B, full height):** Logo at top. Nav items with icons: Dashboard (active, highlighted blue), Knowledge Base, Skill Tree, Intake Form (red dot badge), Interns, Announcements, Reviews (orange badge "3"), Settings (red dot). User avatar + name at bottom with dropdown.

**Top bar:** Department name "Frontend Engineering" (semibold). Notification bell with unread count badge (right). Breadcrumb / page title.

**Main content (3-column layout for the active state):**

Left + center (2/3 width):
- Yellow setup banner: "Your intake form is not set up. Interns cannot join until this is done." with "Build Intake Form →" link — dismissable.
- Stuck intern alert card (amber left border, high priority): "⚠ Priya Sharma has been on 'React Component Standards' for 3 days (estimated 1 day). Consider reaching out." [View Profile] button.
- Cohort overview card: "Batch 3 — April 2026" heading, 4 stat chips: "5 Interns" / "62% avg progress" / "76% avg score" / "14 days since start"
- Intern progress grid (2-column card grid): Each card shows intern name + initials avatar, "Week 1 · React Component Standards" subtitle, blue progress bar, score, "Last active 2 hours ago", today's mood emoji (😊), "Stuck" red badge on one card.

Right column (1/3 width):
- Recent activity feed: vertical list of timestamped events (quiz completed, submission received, intern joined) with icon + text
- AI usage summary card: "47 questions asked today", "Most asked: Git workflows", small stat chips

---

## Page 13 — TL Knowledge Base

Design the Knowledge Base page for the TL side of Onboardly. Same dark sidebar navigation as the dashboard (Knowledge Base item active). Sharp 2px border radius. White main area.

**Header row:** "Knowledge Base" heading (24px bold) left. "Upload Files" blue button right.

**Document table (ReUI table component):** Columns: File (icon + name), Uploaded, Chunks, Status, Version, Actions

Rows showing different states:
1. `git-workflow.md` — "Apr 5" — "52 chunks" — green "Ready" badge — "v2 — Updated today" — trash icon
2. `react-standards.md` — "Apr 5" — "44 chunks" — yellow "Processing" badge with step name "Generating embeddings…" — "v1" — trash icon (dimmed during processing)
3. `state-management.md` — "Apr 4" — "—" — red "Failed" badge — "v1" — "Retry" outline button + trash icon

**Version history inline disclosure:** For the first file, show a collapsed "View previous versions" disclosure arrow after the version text.

**Empty state:** When no docs — centered illustration + "No documents uploaded yet." text + "Upload Files" blue button.

---

## Page 14 — TL Skill Tree (Post-Setup)

Design the post-setup Skill Tree page for Team Leads. Same dark sidebar (Skill Tree item active). White main area. Sharp 2px border radius.

**Header row:** "Skill Tree" heading. "Add Category" outline button right.

**Full skill tree — 2 categories expanded:**

Category 1: "Week 1 — Team Foundations" (blue left border)
- 3 skill cards:
  - "Git Workflow & Branch Strategy" — "3h" — "Quiz" badge — "AI quiz per intern" tag — pending reviews orange badge "2 pending reviews"
  - "React Component Standards" — "4h" — "Code Submission" badge
  - "Codebase Exploration" — "2h" — "Written" badge

Category 2: "Week 2 — TypeScript & State" (purple left border)
- 2 skill cards:
  - "TypeScript Fundamentals" — "5h" — "Quiz" badge
  - "State Management with TanStack Query" — "4h" — "Self-mark" badge

Each category header has: drag handle, coloured left border, name, edit + delete icons.

Each skill card has: drag handle, name, hours badge, completion type badge, AI tag if quiz, edit/delete on hover, orange "2 pending reviews" badge where applicable.

**Quiz regeneration modal (floating on top):** Simple confirmation dialog showing "Updating this skill will not affect quizzes already generated for interns. New interns will receive updated quizzes." with Confirm and Cancel buttons. 2px radius.

---

## Page 15 — TL Intake Form Editor (Post-Setup)

Design the Intake Form editor page for a Team Lead post-setup. Dark sidebar (Intake Form item active). White main area. Sharp 2px border radius.

**Info banner at top (blue-tinted):** "ℹ Interns who have already submitted this form are not affected. Changes apply to new interns joining after you save."

**Header row:** "Intern Intake Form" heading. "Preview Form" ghost button + "Add Field" blue button right.

**Helper text:** "This is the form interns fill when they join. Their answers power the AI curriculum. Drag to reorder, click edit to change any field."

**Field list (5 fields, same drag-reorderable card style as Setup Step 5):**
Show all 5 fields in their resting (non-editing) state. One field (Radio type) showing an open inline editor beneath it.

**Scheduling field missing warning (bottom, amber tinted):**
"⚠ Missing required scheduling question — The AI needs to know how many hours per day each intern can dedicate to learning. Add a Radio or Select field and mark it as the 'Hours per day' scheduling role." Save button disabled.

---

## Page 16 — TL Intern Profile

Design the Intern Profile page for Team Leads on Onboardly. Dark sidebar (Interns item active). White main area. Sharp 2px border radius.

**Profile header (top section):**
- Intern name "Priya Sharma" (28px bold) + circular avatar with initials
- "Batch 3 — April 2026" cohort badge
- Join date muted: "Joined April 1, 2026"
- Blue progress bar with "62% overall progress" label
- Score chip: "76% avg score"
- Mood row: "Last 7 days" label + 7 emoji in a horizontal row: 😐 😊 😊 😊 🚀 😊 😊

**Tab row (ReUI tabs):** Progress · Quiz Results · Submissions · AI Tutor Activity · Notes

**Progress tab content (active):**
Full skill tree view per-intern. Show 2 categories:
- Category 1: Week 1. Skills:
  - "Git Workflow & Branch Strategy" — ✅ Completed badge, "Apr 3 · Score: 94%"
  - "React Component Standards" — ⏳ Awaiting Review badge, "Submitted Apr 8"
  - "Codebase Exploration" — orange "Stuck" badge, "3 days on this skill", "Manual Override" link
- Category 2: Week 2. Skills:
  - "TypeScript Fundamentals" — blue "In Progress" badge
  - "State Management" — grey "Not Started" badge

---

## Page 17 — TL Reviews Inbox

Design the Reviews Inbox page for Team Leads on Onboardly. Dark sidebar (Reviews item active with "3" badge). White main area. Sharp 2px border radius.

**Filter tabs (top):** All (3) · Pending (2) · Approved · Changes Requested

**Submission cards (vertical list):**

Card 1 — Code Submission:
- Header row: intern avatar + name "Priya Sharma" · "Opening Your First Pull Request" (skill name)
- Metadata row: "Code Submission" blue badge · "Submitted 3 hours ago" · "Attempt 1 of 3"
- Written explanation block (slate-50 background, slightly inset): excerpt of intern's explanation text
- GitHub PR link row: "GitHub PR:" label + link "github.com/priya-sharma/onboarding-practice/pull/1" + "Open ↗" small outline button
- Action row: "Request Changes ↩" outline button + "Approve ✓" green solid button

Card 2 — Written Explanation:
- "Arjun Patel" · "Codebase Exploration"
- "Written Explanation" badge · "Submitted 1 hour ago"
- Written explanation block with text excerpt
- Action row: Request Changes + Approve buttons

**Request Changes expanded state (on Card 1):** Text area appearing below the card: "Explain what needs to be improved" label + multiline textarea + "Send Feedback" blue button.

**Empty pending state:** "No pending reviews — you're all caught up ✓" centered in muted text with a checkmark icon.

---

## Page 18 — TL Announcements

Design the Announcements page for Team Leads. Dark sidebar (Announcements active). White main area. Sharp 2px border radius.

**Header row:** "Announcements" heading. "New Announcement" blue button right.

**New announcement composer (inline, open at top):**
- Title field: input labeled "Title"
- Message field: textarea labeled "Message"
- Pin toggle: "Pin announcement" toggle switch (ReUI toggle) with label "Pinned announcements always show at top for interns"
- "Post Announcement" blue button + "Cancel" link

**Announcement cards (2 existing):**

Card 1 (pinned):
- "📌 Pinned" yellow badge top right
- Title: "Stand-up time change — 10am starting Monday" (semibold)
- Full message text
- "Posted Apr 8, 10:30 AM" muted
- "Seen by 5 of 5 interns" muted
- Edit (pencil) and delete (trash) icon buttons

Card 2 (unpinned):
- Title: "Code review guidelines updated"
- Message excerpt
- "Posted Apr 6" muted
- "Seen by 4 of 5 interns"
- Edit and delete icons

**Empty state:** "No announcements yet. Post an update to keep your interns informed." centered with a megaphone illustration.

---

## Page 19 — TL Settings

Design the Settings page for Team Leads on Onboardly. Dark sidebar (Settings active). White main area. Sharp 2px border radius.

**Page heading:** "Settings" (24px bold).

**ReUI tabs (4 tabs):** Department · AI Configuration · Cohort & Invites · Danger Zone

**Tab 1 — Department (active):**
- Department Name field (editable, pre-filled "Frontend Engineering")
- Department Type select (pre-selected "Engineering")
- Description textarea (optional, pre-filled with a short paragraph)
- "Save Changes" blue button right-aligned
- Unsaved change dot on the tab label "Department •"

**Tab 2 — AI Configuration (show in a second variant):**
Two stacked sections:

Section A — "AI Models" card:
- Generation model grouped select (Gemini 2.0 Flash selected)
- Embedding model grouped select (Text Embedding 004)
- "Required providers: Google Gemini" muted auto-updating line
- "Save Model Settings" blue button

Section B — "Provider Keys" card:
- Google Gemini provider card: green dot "Connected and working", "Last verified: 2 hours ago", masked key "AIza...****", "Update Key" outline button
- Anthropic Claude provider card: grey dot "⚠ Required — not yet configured", descriptive text + key input + "Verify & Save" button

**Tab 4 — Danger Zone (show in a third variant):**
Red-bordered card section. "Delete Department" heading. Descriptive warning text. Red "Delete" button right-aligned.

---

## Page 20 — Intern Intake Form

Design the Intern Intake Form page — the first page interns see after signing up, before they can access anything else. White background, clean centered layout (max 640px), minimal, focused. No sidebar. Sharp 2px border radius.

**Top header (minimal):** Onboardly logo + department name "Joining Frontend Engineering" (centered heading, 20px medium).

**Progress bar (top of form):** Thin blue progress bar showing 40% completion. "Question 3 of 5" small muted label beside it.

**Form fields (stacked):**
1. Radio group — "What is your experience with React?" — 4 radio options as a vertical list: Never used it / Tried it briefly / Used it on projects / 2+ years experience. Required asterisk.
2. Checkbox group — "Which tools are you already comfortable with?" — 5 checkbox items. "(select all that apply)" muted label. Optional.
3. Short text input — "What is your preferred name?" — Required asterisk. Currently filled with a soft green border (answered state).
4. Select dropdown — "How many hours per day can you dedicate to learning?" — "Choose an option ▼" placeholder. Required asterisk.

**Bottom:** "Next →" blue button right-aligned. "← Back" ghost button left. "Submit" on final page.

**Validation error state on one field:** One radio group with a red border and "This field is required." inline message below it.

---

## Page 21 — Curriculum Generation Waiting Screen

Design a full-page waiting/progress screen shown to interns after they submit their intake form and the AI builds their curriculum. No sidebar. Centered layout. White background. Sharp 2px border radius.

**Centered card content (no card outline — just centered on white):**
- Sparkle icon or subtle animation placeholder
- Large heading: "We're building your personalized learning path ✨" (24px bold, center-aligned)
- Schedule calculation line: "4 hours × 5 days × 4 weeks = 80 hours" in a slate-100 pill/chip (muted, 14px)

**Step list (vertical, left-aligned within the centered block):**
- ✅ Loading your profile (green, completed)
- ✅ Calculating your schedule (green, completed)
- ⚙ AI building your curriculum outline (blue with subtle spinning icon, active)
- ○ Saving your learning path (muted grey, not started)
- ○ Done (muted grey)

**Progress bar below the steps:** Wide blue bar filled to ~45%, smooth, 6px height.

**Helper text below bar:** "This usually takes under a minute." (muted, 14px, centered). "You can safely close this tab — your plan will be ready when you return." (muted, 13px)

**Auto-refresh indicator:** Small "Checking status…" text with a tiny spinner at the very bottom.

---

## Page 22 — Intern Dashboard (Main)

Design the main Intern Dashboard for Onboardly. Light sidebar (white/slate-50 background). Sharp 2px border radius throughout. Supportive, forward-looking tone.

**Left sidebar (white, border-right):** Onboardly logo + department name "Frontend Engineering" at top. Nav items: Dashboard (active), My Learning Path, AI Tutor (chat icon), My Notes, Announcements. User avatar + name "Priya Sharma" at bottom.

**Top bar:** Department name, notification bell, intern avatar dropdown.

**Daily check-in overlay (shown on top of dashboard once per day):**
Modal overlay, centered. Greeting "Good morning, Priya 👋". Question "Quick check-in — how are you feeling today?". Four large emoji mood buttons in a row: 😰 Lost / 😐 Getting there / 😊 Confident / 🚀 Flying. Optional blocker text field. Done + Skip buttons.

**Main content (under the overlay, slightly dimmed):**

Top card — "Today's focus" (most prominent card, blue-tinted border left):
- "Today — Monday, April 7" date
- "📚 Git Workflow & Branch Strategy" skill name (18px bold)
- "Week 1 · Core · Quiz · 3 hours planned today" metadata (muted)
- "No lesson generated yet." muted notice
- "Generate Today's Content →" blue button

Second card — "Week 1 Progress" (lighter card):
- "Week 1 — Team Foundations" heading + progress bar (40%)
- Skill list with status icons:
  - ✅ Git Workflow & Branch Strategy (completed)
  - 📖 React Component Standards (lesson ready)
  - ⬜ Codebase Exploration (not started)

Sidebar right: Announcements preview (2 items), overall score chip "250 pts".

---

## Page 23 — Intern Learning Path

Design the full Learning Path overview page for interns on Onboardly. Light sidebar (My Learning Path active). White main content area. Sharp 2px border radius.

**Page heading:** "Your Personalized Learning Path" (24px bold). Subheading row: "4 hours per day · 5 working days per week · 4 weeks · 80 hours available" (muted chips or a subtle info bar).

**Week sections (2 visible, collapsible):**

Week 1 expanded:
- Week header bar: "Week 1 — Team Foundations" (semibold) · "14 hours" · blue progress bar chip "3/5 skills · 60%" · expand/collapse chevron
- Weekly goal text: italic, muted — "Build confidence with the team's core tools and workflows"
- Encouragement message (muted, italic): short AI-generated sentence
- Skill list:
  - "Git Workflow & Branch Strategy" — "Core" solid badge + "Quiz" badge — ✅ status — "Completed · Apr 3 · 94%"
  - "React Component Standards" — "Core" + "Code" badges — ⏳ "Awaiting Review" status — personalized AI note in italic below the skill name
  - "Codebase Exploration" — "Core" + "Written" badge — 🔵 "In Progress" status
  - "TypeScript Fundamentals" (supplementary) — "Supplementary" outlined badge + "Quiz" badge — ⬜ "Not Started"
- Daily breakdown row (collapsed): "Week 1 Daily Plan ▼" toggle link

Week 2 collapsed:
- Collapsed header bar: "Week 2 — TypeScript & State" · total hours · progress chip — expand chevron

**Deferred skills section (bottom):** Subtle grey section: "Skills scheduled for after onboarding (if time permits):" with 2 bullet items in muted text.

---

## Page 24 — Intern Skill Detail — Learn Tab

Design the Skill Detail page, Learn tab, showing a fully generated lesson for an intern on Onboardly. Light sidebar (My Learning Path active). White main content area. Sharp 2px border radius.

**Skill header:**
- Breadcrumb: "Learning Path / Week 1" (muted, small)
- Skill name: "Git Workflow & Branch Strategy" (28px bold)
- Badge row: "Week 1" muted badge · "Core" blue badge · "Quiz" badge · "3 hours" badge · "In Progress" status badge
- TL Note box (blue-tinted, left border): "💬 Note from Rahul:" label + quoted text: "Branch naming is the first thing I check in every intern's first PR. Get this right from day one."

**Tabs:** Learn (active) · Quiz (locked — padlock icon) · My Notes · Ask AI Tutor

**Lesson content (scrollable):**
- Estimated reading header: "📖 Estimated reading: 35 minutes"
- Personalized note (italic, blue-tinted): "You mentioned wanting to understand Git workflow first — great instinct. This is exactly where to start."
- Horizontal divider labeled "EXPLANATION" (muted small caps). White background prose content below.
- Horizontal divider labeled "EXAMPLE" (muted small caps). Slate-50 tinted background section below.
- Warning block: amber left border (4px solid amber), "⚠ WARNING" label, warning text inside.
- Exercise block: distinct slate-100 background, "EXERCISE" label, bulleted action steps.
- Key Takeaways block: green left border (4px solid green), "✅ KEY TAKEAWAYS" label, bullet list.
- "Further Reading:" section with linked source filenames.

**Below lesson:**
- Regenerate row: "🔄 Regenerate Lesson" ghost button + "✏ Regenerate with a note" ghost button
- Completion checkbox at very bottom: "☐ I've read and understood this lesson" in a subtle bottom-sticky bar or inline at end.

---

## Page 25 — Intern Skill Detail — Quiz Tab

Design the Skill Detail page Quiz tab — showing a quiz in progress. Light sidebar. White main area. Sharp 2px border radius.

**Skill header:** Same as Skill Detail header. Tab row with "Quiz" tab now active (Learn tab shows green "Ready" badge indicating lesson complete).

**Quiz header:**
- "Quiz — Git Workflow & Branch Strategy" (20px semibold)
- Metadata: "5 questions · Passing score: 70% · Personalized to your level"
- Thin progress bar across full width showing question 2 of 5 (40%)

**Question block:**
- "Question 2 of 5" (small muted label)
- Question text (16px): "What is the correct format for a feature branch name according to your team's conventions?"
- 4 answer options as large selectable cards (not radio buttons) in a vertical list:
  - Option A: `feature/ticket-name` — default unselected state
  - Option B: `feat/FE-123-short-description` — selected and correct state (green border, green background tint, ✓ icon)
  - Option C: `feature_ticket_name` — wrong selected state (red border, red background tint, ✗ icon)
  - Option D: `new-feature-branch` — unselected

Show options B and C in their post-answer revealed state simultaneously for visual contrast. Correct answer explanation block below: "📄 Source: git-workflow.md" citation, one sentence explanation.

**Results screen variant (below):** "Quiz Complete — 4/5 · 80% · Passed ✓" green heading. Missed question summary block (slate-50). "Ask AI Tutor about merge conflicts →" link. "Continue to next skill →" blue button.

---

## Page 26 — Intern Skill Detail — Submit Tab

Design the Skill Detail page Submit tab for a Code Submission skill. Light sidebar. White main area. Sharp 2px border radius.

**Skill header:** "Opening Your First Pull Request". Badge row. "Learn" tab shows green "Ready" badge. "Submit" tab is active.

**Submission form:**
- "Submit — Opening Your First Pull Request" (20px semibold)
- Task description block (slate-50 card): "Task: Create a feature branch from main, make a small change, and open a real PR using the team's PR template."
- Acceptance Criteria (slate-50 card, green checkmarks): ✓ Branch follows naming convention · ✓ PR title matches required format · ✓ PR description uses the template · ✓ All checklist items completed

- "Written Explanation" textarea (required) — large, with placeholder "Describe what you did, what decisions you made, and any challenges you faced."
- "GitHub / GitLab Link" URL input (required) — placeholder "https://github.com/username/repo/pull/1"
- Note text (muted): "Make sure your repository or PR is set to public, or add Rahul as a collaborator before submitting."
- "Submit for Review" blue button

**Pending review state (second variant):**
Orange-tinted banner card: "Submitted · Awaiting review from Rahul". Submitted date + attempt count. Read-only explanation and PR link shown. "Ask AI Tutor while you wait →" blue link.

**Changes requested state (third variant):**
Orange banner: "Rahul requested changes". Rahul's feedback note in a quoted block. Pre-filled textarea + "Resubmit" button.

---

## Page 27 — Intern AI Tutor (Full Page)

Design the full-page AI Tutor for interns on Onboardly. Light sidebar (AI Tutor active). Two-column layout. Sharp 2px border radius.

**Left panel (chat, ~70% width):**
- Heading: "AI Tutor" with "Answered using your team's documentation only." muted label
- Chat history:
  - AI first message (left-aligned, slate-50 bubble): "Hi Priya! I'm your AI tutor for the Frontend Engineering team. I have access to your team's documentation and I'm here to help you understand anything about how this team works."
  - Suggested question chips below: "What is the branch naming format?" / "How do PRs work on this team?"
  - Intern message (right-aligned, blue bubble): "What is the correct branch naming convention?"
  - AI response (left-aligned, white bubble with border): Answer text. "📄 Source: git-workflow.md" citation in small muted text at bottom of bubble.
  - "I don't know" response variant (left-aligned, amber-tinted bubble): "I don't have that in the provided documentation — ask Rahul directly."
- Bottom input bar: "Ask anything about your team's docs…" text input + blue "Send ↑" button. Message count: "47 / 50 messages used today" (small muted).

**Right panel (collapsible, ~30% width):**
- "Current skill" section: "Git Workflow & Branch Strategy — Week 1" card
- "Documentation access" section: "Tutor has access to:" followed by a vertical list of filenames (each as a small badge/chip): git-workflow.md, react-standards.md, typescript-patterns.md, state-management.md
- "Suggested questions" section: 3 question chips based on current skill

---

## Page 28 — Intern My Notes

Design the My Notes page for interns on Onboardly. Light sidebar (My Notes active). White main area. Sharp 2px border radius.

**Header row:** "My Notes" heading. Search bar (ReUI input, "Search notes…" placeholder) right-aligned.

**Notes grouped by skill (vertical list with group headers):**

Group header: "Week 1 — Git Workflow & Branch Strategy" (muted small caps divider)
- Note card 1: "My notes on branch naming…" (first 3 lines preview). "Last edited: 2 hours ago". No "Shared" badge.
- Note card 2: "Key takeaways from the lesson:..." preview. "Last edited: Apr 8". "Shared with Rahul" green badge.

Group header: "Week 1 — React Component Standards"
- Note card: "Things to remember about component architecture…" preview. "Last edited: Apr 9."

Each note card: white card with hover state (slight shadow lift). Click to open full editor.

**Note editor (open, overlaid or full-width replacement):**
- "Git Workflow & Branch Strategy" heading above editor
- Markdown-supported textarea (monospace hint for markdown, auto-saves)
- "Last saved: just now" muted top right
- "Share these notes with Rahul:" toggle (Off currently)

**Empty state:** "No notes yet. Take notes inside any skill module — they'll all appear here." + "Go to Learning Path" blue button. Centered, muted illustration above.

---

## Page 29 — Intern Announcements

Design the Announcements page for interns. Light sidebar (Announcements active). White main area. Sharp 2px border radius.

**Page heading:** "Announcements" (24px bold).

**Announcement cards (vertical list):**

Card 1 (pinned, unread):
- "📌 Pinned" yellow badge + "New" blue badge — top right
- Title: "Stand-up time change — 10am starting Monday" (18px semibold)
- Full message text (2–3 sentences)
- "Posted by Rahul · Apr 8, 10:30 AM" muted
- Card has a blue-tinted left border (unread)

Card 2 (read):
- Title: "Code review guidelines updated"
- Full message excerpt
- "Posted by Rahul · Apr 6" muted
- No left border accent (read state)

Card 3 (unread, not pinned):
- "New" badge top right, blue left border
- Title + message + timestamp

**Empty state:** "No announcements yet. Check back later." — centered, muted megaphone icon.

---

## Page 30 — Intern Settings

Design the Intern Settings page. No sidebar shown — accessible from avatar dropdown. White centered card layout (max 520px). Sharp 2px border radius.

**Page heading:** "Account Settings" (24px bold).

**Profile section:**
- "Display name" text input, pre-filled "Priya Sharma"
- "Email" text input, disabled/read-only, pre-filled "priya@company.com", with a muted "(read-only)" label or lock icon

**Password section (below a divider):**
- "Change Password" section heading (16px semibold)
- Current password input
- New password input
- Confirm new password input

**Save button:** "Save Changes" blue button right-aligned.

**Error states:**
- "Current password is incorrect" — red inline message below current password field
- "Passwords do not match" — red inline message below confirm field

**Success state:** "Saved ✓" green inline text momentarily appears next to the button.

---

## Page 31 — Week Complete Celebration

Design a full-page celebration moment for interns completing a week on Onboardly. No sidebar. Centered layout, white background. Sharp 2px border radius. Festive but professional.

**Confetti overlay:** Subtle confetti particles (SVG-style) scattered in the upper portion of the screen.

**Centered content (card or just centered block):**
- Large celebration emoji or icon: 🎉
- Large heading: "Week 1 Complete!" (32px bold, slate-900)
- AI-generated subheading (blue accent): "Right on schedule, Priya!"

- Personal summary text block (slate-50, rounded 2px, padding): 3–4 sentences of AI-written performance summary. References specific metrics: scores, time spent, mood trend. Example: "You completed all 3 core skills in 4 days — right on schedule. Your strongest moment was the Git Workflow quiz where you scored 94%. TypeScript basics took a bit longer but you pushed through…"

- "Strongest skill" chip: a green-tinted badge "React Component Standards — 90%"

- Stats row (3 chips inline): "3/5 core skills" · "250 points this week" · "250 total points"

- AI-generated week preview sentence (italic, muted): "Week 2 starts with TypeScript Fundamentals — you'll build on what you already know about types."

- "Start Week 2 →" solid blue button, centered, prominent.

---

## Page 32 — Session Expired Overlay

Design a session expired overlay for Onboardly. This appears as a full-screen overlay on top of whatever page the user was on (which is dimmed/blurred behind it). Sharp 2px border radius.

**Overlay backdrop:** Semi-transparent dark overlay (#0F172A at 70% opacity) covering the entire screen. Underlying page content (dashboard or skill detail) visible but blurred.

**Centered modal card (white, max 400px):**
- Lock icon (slate color, medium size)
- Heading: "Your session has expired" (20px semibold)
- Subtext: "For security, you've been signed out after a period of inactivity." (muted, 14px)
- Email input (pre-filled if possible)
- Password input
- "Sign back in" blue button, full width
- After signing in: overlay disappears, user is exactly where they were.

---

## Page 33 — Skill Flag Modal

Design a skill flagging modal for interns. Appears as a centered modal dialog on top of the Skill Detail page (background dimmed). Sharp 2px border radius. ReUI Dialog component.

**Modal content:**
- Heading: "Flag this skill for your Team Lead" (18px semibold)
- "Why are you flagging this?" label (14px medium)
- 4 radio options (vertical list):
  - ○ This resource seems outdated
  - ○ I need more examples to understand this
  - ○ This is too advanced without more context first
  - ○ Something else
- "Additional details (optional)" label + multiline textarea with placeholder "Add any details that might help Rahul understand the issue"
- Footer: "Cancel" ghost button + "Submit Flag" blue button

**Post-submit inline confirmation (replaces the radio group):** "Thanks for the feedback. Rahul will be notified." with a green checkmark. Close button.

---

*End of Stitch prompts. Total: 33 prompts covering every unique screen and key variant in the Onboardly platform.*
