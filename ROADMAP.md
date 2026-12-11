# CashFlow Roadmap

Checklist of what we planned for the CashFlow project and what is already done.
A ticked box `[x]` means done, an empty box `[ ]` means still to do.

**Team:** Ioana (backend, API, database) · Cezara (design, UI)

Feature numbers (F01–F20) come from our feature plan.

---

## Phase 1 – Setup and Initialization

- [x] Choose the tech stack (React + Vite, FastAPI, PostgreSQL)
- [x] Create the GitHub repository
- [x] Set up the backend project (FastAPI) – *Ioana*
- [x] Set up the frontend project (React + Vite)
- [x] Create the PostgreSQL database with `users` and `transactions` tables – *Ioana*
- [x] Connect the frontend to the backend (Vite proxy for `/api`)
- [x] UI mockups and style guide – *Cezara*

## Phase 2 – Backend (REST API) – *Ioana*

- [x] F01 – Register (`POST /api/auth/register`, password hashed with bcrypt)
- [x] F02 – Login (`POST /api/auth/login`, returns a JWT)
- [x] F03 – Logout (`POST /api/auth/logout`)
- [x] F04 – Add transaction (`POST /api/transactions`)
- [x] F07 – Read transactions, newest first (`GET /api/transactions`)
- [x] F05 – Update transaction (`PUT /api/transactions/{id}`)
- [x] F06 – Delete transaction (`DELETE /api/transactions/{id}`)
- [x] F08 / F09 – Dashboard summary: total income, total expenses, balance (`GET /api/summary`)
- [x] F10 – Only logged-in users, each user sees only their own transactions
- [x] F11 – Input validation on the backend
- [x] F12 – Clear error messages (wrong password, not found, unauthorized...)
- [x] Login rate limit (blocks password guessing)
- [x] Demo data script (`seed_demo.py`)

## Phase 3 – Frontend

- [x] F01 / F02 – Register and Login pages with validation messages
- [x] F03 – Logout button, goes back to Login
- [x] F10 – Protected pages redirect to Login when not logged in
- [x] F04 / F05 / F06 – Add, edit and delete transactions (form + confirm dialog)
- [x] F07 – Transaction history page, grouped by month
- [x] F08 – Dashboard with summary cards and recent transactions
- [x] F11 / F12 – Form validation and error / success messages
- [x] F13 – Responsive layout (desktop, tablet, phone)
- [x] Dark & gold design from the mockups – *Cezara*

## Phase 4 – Refinement and Optional Features

- [x] F18 – Charts: Income vs Expenses (bar) and Spending by Category (donut)
- [x] Monthly totals API (`GET /api/summary/monthly`), used by the bar chart
- [x] Code cleanup and shorter comments
- [ ] F14 – Filter by category (backend ready, UI missing)
- [ ] F15 – Filter by date (backend ready, UI missing)
- [ ] F16 – Sorting (backend has newest / oldest, UI missing)
- [ ] F17 – Export to CSV
- [ ] F19 – Monthly summary on the dashboard (pick a month)
- [ ] F20 – Colour for each category in the transaction list

## Testing

- [ ] Test register / login / logout
- [ ] Test add / edit / delete transactions
- [ ] Check the totals are calculated correctly
- [ ] Security test with two accounts (one can't see the other's data)
- [ ] Test wrong inputs and error messages
- [ ] Test on phone, tablet and desktop
- [ ] Test all API endpoints in Postman

## Documentation (PDF to upload)

- [x] README with setup steps and project structure
- [ ] Title page (project, names, faculty, specialization, year)
- [ ] Table of contents (auto-generated)
- [ ] Application description
- [ ] User interface – screenshots of each page with a short explanation
- [ ] Technologies / tools and what each was used for
- [ ] App structure – backend, frontend, database schema, Git repo
- [ ] How to configure and run the app
- [ ] Conclusions / lessons learned
- [ ] Export as PDF and upload

## Final

- [ ] Change the old database password (it is in old Git history)
- [ ] Prepare the presentation / demo
