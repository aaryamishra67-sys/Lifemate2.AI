# LifeMate AI

**Your Personal Staff. One Platform. Everyone.**

> Hackathon problem statement: **A Personal Staff for Everyone**

![Status](https://img.shields.io/badge/status-hackathon_prototype-blue) ![Frontend](https://img.shields.io/badge/frontend-HTML%20%2B%20JavaScript-orange)

## Problem

Managing everyday responsibilities (assignments, deadlines, household tasks, client work, money) is hard. People who can afford personal staff get help. Most people do not.

## Solution

LifeMate AI is one platform that acts as a personal digital staff. It combines an AI assistant with a task manager, study planner and expense tracker, and adapts to who you are: **Student, Working Professional, Freelancer or Homemaker**.

## Objectives

- Give everyone access to planning and organisation support.
- Keep tasks, studies and spending in one place.
- Personalise advice to the user's lifestyle.

## Features

- **Landing page** with features, how it works and target audiences.
- **Dashboard:** personalised greeting, total / completed / pending tasks, overdue count, monthly expenses, upcoming activities, productivity chart, quick AI access.
- **AI Assistant:** live AI replies, conversation history, suggested prompts, clear chat, loading state, error bubble with Retry (no fake replies on failure). Replies adapt to the selected profile and include your open tasks and monthly spending as context.
- **Task Manager:** add, edit, delete, complete, change priority, due dates, filters, completion %, overdue indicator.
- **Study Planner:** subjects with weekly hours and progress, AI-generated weekly timetable (exam date, hours per day, session length, difficult subjects, breaks), save timetable.
- **Expense Manager:** add / delete expenses, categories, monthly total, 6-month chart, this-month category breakdown, ₹ formatting.
- **Profiles:** four profiles in one unified app.
- **Light / dark mode** and mobile navigation.

## Technology (this prototype)

| Layer | Used |
|---|---|
| UI | HTML, CSS, vanilla JavaScript (single file), inline SVG charts |
| AI | Claude, called through the Claude artifact runtime (no API key in the page) |
| Storage | Browser localStorage + private per-account store from the artifact runtime |
| Hosting | Claude artifact link |

<!-- If your repository contains a React/Vite frontend, Express backend, Gemini and Supabase, replace this table with what is actually deployed and tested. Do not list technologies that are not in the repo. -->

## Architecture

```
Browser (single page app)
  ├─ Views: Landing, Dashboard, Assistant, Tasks, Study, Expenses, Profile
  ├─ State object S ── localStorage (fallback) + runtime db (private per user)
  └─ AI calls ── runtime "sample" capability (chat + JSON study plan)
```

## Run it

Open `index.html` in a browser for the UI. The AI and cloud sync only work inside the Claude artifact runtime; elsewhere the assistant shows an error bubble and data stays in localStorage.

## Environment variables

None for this prototype. No API keys are stored in the code.

## Live demo

`https://claude.ai/artifact/Php4JbPCtUtk6N8c7QQVNJ` (set sharing so judges can open it)

## Demo data

The app ships with sample student data (Mathematics exam, DSA assignment, OS revision, three project tasks, Food / Transport / Stationery expenses). It is **sample data, not real user records**.

## Known limitations

- Not a multi-user authentication system; data is private per Claude account only.
- No Express / Supabase backend in this prototype.
- AI quality and speed depend on the runtime; no offline AI.
- Productivity chart on the dashboard uses sample focus hours.

## Future scope

Supabase auth and database with row-level security, Express API layer, reminders and notifications, calendar sync, voice input, multilingual support.

## Team

<!-- Add real team member names and contributions here. -->

## Screenshots

<!-- Add genuine screenshots of the running app in /screenshots and link them here. -->
