# UAT Checklist - COMP_1640 UniIdeas

Use this checklist to verify the project against assignment requirements.

## Test Setup

- Backend running (`backend`): `npm start`
- Frontend running (`frontend`): `npm run dev`
- Seeded users available:
  - `ADMIN`
  - `QA_MANAGER`
  - `QA_COORDINATOR`
  - `STAFF`
- Active academic year configured with:
  - `closureDate`
  - `finalClosureDate`
- SMTP configured if email verification is required:
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`

## Core Role & Access

- [ ] Login as `QA_MANAGER` succeeds.
- [ ] Login as `QA_COORDINATOR` succeeds.
- [ ] Login as `STAFF` succeeds.
- [ ] Role-based route protection works:
  - [ ] `ADMIN` can open `/admin/config`
  - [ ] `QA_MANAGER` can open `/categories`, `/reports/export`, `/analytics`
  - [ ] `STAFF` cannot access admin-only routes and is redirected.

## Ideas Submission Flow

- [ ] Staff can submit one or more ideas.
- [ ] Terms & Conditions must be accepted before submission.
- [ ] Idea submission supports optional anonymous flag.
- [ ] Idea submission supports optional file attachments.
- [ ] Idea submission requires selecting a category.

## Categories

- [ ] QA Manager can create new category.
- [ ] QA Manager can delete unused category.
- [ ] Deleting a used category fails with conflict (in-use protection).

## Interactions

- [ ] All staff can view submitted ideas.
- [ ] All staff can comment on ideas.
- [ ] Comments support anonymous posting.
- [ ] Vote thumbs up/down works.
- [ ] Same user cannot create duplicate vote records for one idea (vote is single effective vote).

## Anonymous Handling

- [ ] Anonymous idea/comment hides author identity for normal staff viewers.
- [ ] Author identity is still stored in database.
- [ ] Elevated roles (admin/QA roles) can investigate author details when needed.

## Closure Date Rules

- [ ] Before `closureDate`: idea submission is allowed.
- [ ] After `closureDate`: new idea submission is blocked.
- [ ] Before `finalClosureDate`: comments still allowed.
- [ ] After `finalClosureDate`: comments blocked.

## Email Notifications

- [ ] On new idea submit, department QA Coordinator receives email notification.
- [ ] On new comment, idea author receives email notification.
- [ ] If SMTP is missing, system fails gracefully without crashing.

## Feed Lists & Pagination

- [ ] Most Popular Ideas list available.
- [ ] Most Viewed Ideas list available.
- [ ] Latest Ideas list available.
- [ ] Latest Comments list available.
- [ ] Idea lists are paginated at 5 items/page.

## Export

- [ ] Before `finalClosureDate`, export is blocked.
- [ ] After `finalClosureDate`, QA Manager can export:
  - [ ] CSV for ideas data
  - [ ] ZIP for uploaded documents

## Administration

- [ ] Admin can manage system data:
  - [ ] Update academic year closure dates
  - [ ] Manage staff records/status
- [ ] Department statistics (ideas per department) are available in analytics.

## Responsive UI

Test at common breakpoints (e.g., 375px, 768px, 1280px):
- [ ] Login page usable.
- [ ] Idea feed usable.
- [ ] Submit idea flow usable.
- [ ] Admin pages usable (`AdminConfig`, `CategoryManagement`, `DataExport`, `AnalyticsDashboard`).

## Evidence for Submission

Capture screenshots / short videos for:
- [ ] Role-based access control
- [ ] Terms enforcement
- [ ] Anonymous posting behavior
- [ ] Closure date blocking
- [ ] Feed lists + pagination
- [ ] Export success (CSV/ZIP)
- [ ] Admin configuration and analytics
- [ ] Responsive layouts on mobile/tablet/desktop

