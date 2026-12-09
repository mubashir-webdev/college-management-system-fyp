# College Management System: Master Plan

**Version:** 1.0, 9 December 2026
**Owner approval:** I, the project owner, approve everything in this plan as the project scope.
This plan supersedes TASK-001 ("approve baseline") and the "needs owner decision" blocks in
older documents. Where an older document conflicts with this plan, this plan wins.

**Working time:** about 6 hours a day (19:30 to 23:40 at night, 08:00 to 10:00 in the morning).
**Targets:** working core system with frontend by 24 December 2026. Extra modules after that,
in priority order, until 7 January 2027. Whatever is not finished by then is listed honestly
as future work.

---

## 1. Owner decisions (these close the old open questions)

| Question | Decision |
|---|---|
| Admin vs Principal | One top role: `principal`. It has every permission. No separate admin role. |
| Roles | principal, hod, teacher, cr, student, parent. |
| Inactive role | A user whose role is missing or inactive is denied (403). |
| Wildcard `*` | Principal keeps `*`. No other role may have it. |
| Data scope | principal: everything. hod: own department. teacher: classes/subjects assigned to them. cr: own class. student: own records. parent: own linked children only. |
| Deleting people | Never hard-delete. Deactivate (`status: "inactive"`). |
| Student email | Optional, unique when present. |
| Semesters | 1 to 8. |
| Lists | Always paginated: `page`, `limit` (default 20, max 100), `search`, `status`. |
| Login tokens | JWT, 1 day, with `tokenVersion` so password change or deactivation kills old tokens. |
| Self-registration | None. The principal creates logins. |
| Online payment | None. The office records payments by hand. |
| Attendance threshold | 75%, stored in system settings so it can be changed. |
| Database names | Real: `college_management` (never touched by the agent). Demo: `college_management_demo`. Tests: in-memory only. |
| Frontend | React with Vite, React Router, TanStack Query, Tailwind. Responsive to phone width. |
| Mobile app | Out of scope. The API is built so one can be added later. |

Still open (the owner will answer; until then use the default in brackets):
- AI assistant provider and key (default: provider-agnostic, key from env, feature off when no key).
- Whether the supervisor requires any module from Phase 7 earlier (default: order below).

---

## 2. Phases

Each phase is one task ID and one Copilot chat. Dates are targets, not promises.

### Phase 0: close TASK-002 (9 to 10 Dec)
Security cleanup and defect fixes. Finish, verify, commit, owner pushes. Details are in the
next-step prompt. Nothing else starts until this is pushed.

### Phase 1: identity and academic structure (TASK-010, 10 to 12 Dec)
1. `backend/scripts/seed.js` (`npm run seed`): creates the six roles and their permission
   documents. With `--demo`, and only on a database whose name ends in `_demo`, creates demo
   data: 2 departments, 4 classes, 8 teachers, 60 students, 20 parents, subjects, one login per
   role with passwords read from env variables. Refuses to run on `college_management`.
2. Models and CRUD APIs: Department, AcademicSession, Class (department, session, semester,
   section, classTeacher, cr), Enrollment (student, class, session, rollNumber, status).
3. Replace the free-text `department` on Student and Teacher with a Department reference.
   Migration script that only reports unless run with `--apply`; the owner runs it.
4. Link logins to people: `userId` (unique, sparse) on Student and Teacher; Parent model with
   `userId` and `children`; SubjectAssignment (subject, class, teacher, session). Subject gains
   department, semester, credit hours.
5. User management for the principal: `POST/GET/PATCH /api/users` (create a login for an
   existing student, teacher or parent; activate/deactivate; reset password),
   `GET /api/auth/me`, `POST /api/auth/change-password`, `POST /api/auth/logout`,
   `tokenVersion`, JWT life 1 day. Role and permission read API; permission edit for principal.
6. Scope middleware `backend/src/middleware/scope.js`, applied to students, teachers, classes,
   enrollments. Integration tests proving each role cannot read another department, class,
   student or child.
7. AuditLog model + helper + read-only API (principal, hod). No edit or delete through the API.

### Phase 2: attendance with accountability, the centrepiece (TASK-020, 13 to 15 Dec)
1. AttendanceSession (class, subject, date, period, takenBy, status: draft, submitted,
   confirmed, locked) and AttendanceRecord (session, student, status: present, absent, late,
   leave). Unique index on class + subject + date + period.
2. Flow: the CR or the teacher marks a session. A CR submission stays `submitted` until the
   assigned teacher confirms or corrects it. It locks 48 hours after confirmation. Only hod or
   principal can reopen a locked session, with a reason.
3. AttendanceCorrection: a student requests a change to one of their own records with a
   reason; the subject teacher approves or rejects; approval updates the record.
4. Every attendance write goes to the audit log.
5. Reports: per-student percentage per subject, per-class daily sheet, department summary,
   students below the threshold.
6. Notification model + API (list mine, unread count, mark read). Rule: when a confirmed
   session takes a student below the threshold in a subject, create one notification for the
   student and one per linked parent, at most once per subject per week.
7. Integration tests for the whole flow as each of the six roles, including every denial.

### Phase 3: results, timetable, notices, leaves, fees (TASK-030, 16 to 18 Dec)
Simple and complete, not large.
1. Exams and results: Exam (class, subject, type, total marks, date). Marks entered by the
   assigned teacher. HOD publishes. Students and parents see only published results. Grade,
   percentage and GPA calculated on the server from a grade scale in system settings.
2. Timetable: weekly slots (class, day, period, subject, teacher, room). Reject a save that
   double-books a teacher, room or class, and say which slot clashes. "My timetable" for every
   role. Timetable change record (who changed what, when).
3. Notices: audience = all, department, class or role; publish and expiry dates; creates
   notifications for the audience.
4. Leaves: student and teacher leave requests with approve/reject. An approved student leave
   marks attendance as `leave` for those dates.
5. Fees: FeeStructure per class and session, Invoice per student, Payment recorded by the
   office, fine, balance and status, receipt endpoint. Students and parents see only their own.
6. SystemSetting model + API (principal only).
7. Audit log on marks, publishing, payments and leave decisions.

### Phase 4: React frontend (TASK-040, 19 to 23 Dec)
Create `frontend/`.
1. Login page; token kept in memory and restored on reload through `/api/auth/me`; automatic
   logout on 401; route guards by permission.
2. One layout with a sidebar built from the user's permissions.
3. A dashboard per role: principal (counts, attendance today, fee collection, low-attendance
   list), hod (department), teacher (today's classes, sessions waiting for confirmation),
   cr (mark attendance for own class), student (attendance %, results, timetable, fees,
   notices), parent (the same for each child, with a child switcher).
4. Screens: users, departments, classes, enrollments, students, teachers, subjects and
   assignments; attendance grid, confirmation queue, correction requests, reports; marks entry
   and printable result card; timetable grid; notices; leaves; fees and printable receipt;
   notification bell; audit log viewer; settings.
5. Every list: search, pagination, loading, empty and error states. Every form shows the
   server's validation message.
6. CORS origin for the dev server in `.env.example`. Root README section "Run the whole
   project locally" with exact commands.

### Phase 5: core hardening and demo (TASK-050, 24 Dec)
1. Run the whole flow on `college_management_demo` with seed data and fix every bug found.
2. `docs/DEMO_SCRIPT.md`: a 10-minute walkthrough, one login per role: CR marks attendance ->
   teacher confirms -> student requests a correction -> teacher approves -> parent sees the
   alert -> HOD sees the department report -> principal sees the audit log.
3. README and API documentation match the code.

**Checkpoint, 24 Dec: the core system is demo-ready. Everything after this is extra.**

### Phase 6: assignments, complaints, documents (TASK-060, 25 to 28 Dec)
1. Assignments: teacher creates for a class and subject with a due date; student submits (text
   and optional file); teacher marks and gives feedback; late flag.
2. Complaints: any user files one; category; assigned to hod or principal; status flow open ->
   in progress -> resolved/rejected; escalation to principal if not handled in N days
   (N in settings).
3. Documents: folders and files with metadata. Files saved outside the web root with random
   names; the database holds owner, type, size and who may see it. Download only through an
   API route that checks permission and scope, then streams the file. Type and size limits.
4. Frontend screens for all three.

### Phase 7: campus services (TASK-070, 29 Dec to 2 Jan)
1. Library: books, copies, issue and return, due dates, fines.
2. Laboratories: labs, equipment list, booking with clash check.
3. Lost and found: report, claim, close.
4. Events and achievements: create, audience, student achievements shown on the profile.
5. Frontend screens for all four.

### Phase 8: automation and AI assistant (TASK-080, 3 to 5 Jan)
1. Automation rules: a small fixed set of triggers (low attendance, fee overdue, leave
   pending too long, assignment due tomorrow) with on/off and parameters in the database, a
   runner (`npm run automation`), and an AutomationLog of every run.
2. AI assistant, kept thin: `POST /api/assistant/ask`. The assistant may only call a fixed
   list of internal functions (my attendance, my results, my timetable, my fees, my notices;
   for staff: class attendance summary and low-attendance list). Each function uses the same
   service code and the same scope as the normal endpoints, so the assistant can never return
   data the user could not open in the app. Questions and functions called are logged.
   Provider and key from env; with no key the endpoint returns 503 and the UI hides the chat
   button. Tests must prove a student cannot get another student's data through it.

### Phase 9: final hardening and hand-in (TASK-090, 6 to 7 Jan)
1. Full regression run on the demo database; fix bugs.
2. Deployment guide and config: backend on Render or Railway, database on MongoDB Atlas free
   tier, frontend on Vercel or Netlify. Environment variables documented by name only.
3. Final report: every module, its endpoints, its tests, and what is not built.
4. Update the demo script to include the extra modules.

---

## 3. Honest note on dates

At 6 hours a day the core (Phases 0 to 5) fits by 24 December with a little slack. Phases 6
to 9 are about three weeks of work squeezed into two. If time runs out, cut from the bottom:
Phase 7 first, then automation. Do not cut tests, the demo script, or the "explain it to me"
reviews to save time.

## 4. Definition of done for the whole project

- Every role can log in and do its real job in the browser on the demo database.
- `npm test`, `npm run lint` and `npm run format:check` pass in backend and frontend.
- No secret is tracked in Git. Old exposed secrets have been changed.
- The demo script runs start to finish without errors.
- The owner can explain every module's request flow without reading the code.
