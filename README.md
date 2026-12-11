# CareerTrack – Job Application Tracker

> Track Your Applications. Manage Your Career. Achieve Your Goals.

## 1. Project Overview

CareerTrack is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application built to help students and job seekers organize internship and full-time job applications in one centralized dashboard.

## 2. Problem Statement

Candidates applying across dozens of job boards and company portals frequently lose track of company names, roles, application dates, coding assessments, interview stages, and follow-up notes. CareerTrack replaces scattered spreadsheets with a structured dashboard backed by REST APIs and persistent storage.

## 3. Project Objectives

- Create, view, edit, and delete job applications through RESTful APIs.
- Compute real-time dashboard statistics directly from stored records.
- Visualize application status distribution and job type breakdowns with Recharts.
- Provide instant search, status filtering, sorting, and CSV export.
- Enforce both frontend and backend input validation with consistent JSON error responses.

## 4. Features

- **Dashboard**: Six live metric cards (Total Applications, Applied, Assessments, Interviews, Selected, Rejected), progression summary, Recharts donut and bar charts, and a Recent Applications table.
- **Add & Edit Application Forms**: All 8 fields (Company Name, Job Role, Location, Job Type, Application Status, Applied Date, Job Description, Notes) with client and server validation.
- **Application Management Table**: View details modal, edit page, delete confirmation dialog, search by company/role/location, filter by status with one-click reset, sort by newest/oldest/company name, and CSV export.
- **Responsive Design**: Works across desktop, tablet, and mobile screens with a collapsible sidebar drawer and mobile card layout.

## 5. Technologies Used

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS, React Router DOM, Axios, Lucide React, Recharts
- **Backend**: Node.js, Express.js, CORS, dotenv
- **Database**: MongoDB Atlas & Mongoose (with automatic local JSON persistence fallback when `MONGODB_URI` is not yet configured)

## 6. Folder Structure

```text
├── server.ts                            # Main Express + Vite full-stack entry point
├── server/
│   ├── config/db.ts                     # MongoDB Atlas Mongoose connection
│   ├── models/Application.ts            # Mongoose schema with validation & timestamps
│   ├── controllers/applicationController.ts
│   ├── routes/applicationRoutes.ts
│   ├── middleware/
│   │   ├── errorHandler.ts
│   │   └── notFound.ts
│   ├── data/store.ts                    # Mongoose + local JSON persistence layer
│   └── utils/
│       ├── validation.ts                # Input validation & stats calculation
│       └── validation.test.ts           # Unit tests
├── src/
│   ├── components/
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   ├── StatCard.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── StatusCharts.tsx
│   │   ├── ApplicationTable.tsx
│   │   ├── ApplicationForm.tsx
│   │   ├── ApplicationDetailModal.tsx
│   │   ├── SearchBar.tsx
│   │   └── ConfirmDialog.tsx
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── Applications.tsx
│   │   ├── AddApplication.tsx
│   │   ├── EditApplication.tsx
│   │   └── About.tsx
│   ├── services/api.ts                  # Axios API client
│   ├── types/application.ts
│   ├── utils/
│   │   ├── formatters.ts
│   │   └── formatters.test.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .env.example
└── package.json
```

## 7. Database Schema (`Application`)

| Field         | Type   | Validation / Notes                                                      |
| ------------- | ------ | ----------------------------------------------------------------------- |
| `company`     | String | Required, trimmed, max 120 characters                                   |
| `role`        | String | Required, trimmed, max 120 characters                                   |
| `location`    | String | Trimmed, default `"Remote"`, max 120 characters                         |
| `jobType`     | String | Enum: `Internship`, `Full-time`, `Part-time`, `Contract`                |
| `status`      | String | Enum: `Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`      |
| `appliedDate` | Date   | Valid ISO date, defaults to current date                                |
| `description` | String | Optional, max 3,000 characters                                          |
| `notes`       | String | Optional, max 2,000 characters                                          |
| `createdAt`   | Date   | Automatically managed by Mongoose `timestamps: true`                    |
| `updatedAt`   | Date   | Automatically managed by Mongoose `timestamps: true`                    |

## 8. API Documentation

| Method   | Endpoint                  | Description                                            |
| -------- | ------------------------- | ------------------------------------------------------ |
| `GET`    | `/api/applications`       | Fetch all applications (`?search=&status=&sort=`)      |
| `POST`   | `/api/applications`       | Create a new job application (`201 Created`)           |
| `GET`    | `/api/applications/:id`   | Fetch a single application by ObjectId                 |
| `PUT`    | `/api/applications/:id`   | Update an existing application by ObjectId             |
| `DELETE` | `/api/applications/:id`   | Delete an application by ObjectId                      |
| `GET`    | `/api/applications/stats` | Fetch live counts, status/job-type charts, and recents |

## 9. Installation & Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your MongoDB Atlas connection string:
   ```env
   MONGODB_URI="mongodb+srv://<username>:<password>@<cluster>.mongodb.net/careertrack?retryWrites=true&w=majority"
   PORT=3000
   ```
3. Start the full-stack server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser.
5. Run unit tests:
   ```bash
   npx tsx --test server/utils/validation.test.ts src/utils/formatters.test.ts
   ```

## 10. Screenshots

Add your real local screenshots inside the `screenshots/` folder and link them here:

- `screenshots/dashboard.png` – Dashboard statistics and charts
- `screenshots/applications.png` – Applications table with search, filter, and sort
- `screenshots/add-application.png` – Add Application form with validation
- `screenshots/mobile-view.png` – Responsive mobile layout

## 11. Testing Documentation

Run each manual test case locally (using Postman and your browser) and record your actual results before submission:

| Test ID | Feature | Input | Expected Result | Actual Result | Status |
| ------- | ------- | ----- | --------------- | ------------- | ------ |
| TC-01 | Add valid application | Valid company, role, status, date | `201 Created`, row appears in table | _Run locally and record_ | Pending |
| TC-02 | Missing company name | Empty `company` field | Inline validation error + `400 Bad Request` | _Run locally and record_ | Pending |
| TC-03 | Missing job role | Empty `role` field | Inline validation error + `400 Bad Request` | _Run locally and record_ | Pending |
| TC-04 | Fetch all applications | `GET /api/applications` | `200 OK` with JSON array | _Run locally and record_ | Pending |
| TC-05 | Fetch single application | `GET /api/applications/:id` | `200 OK` with matching record | _Run locally and record_ | Pending |
| TC-06 | Edit application & status | `PUT /api/applications/:id` | `200 OK`, updated fields persisted | _Run locally and record_ | Pending |
| TC-07 | Delete application | `DELETE /api/applications/:id` + confirm | Record removed, dashboard counts update | _Run locally and record_ | Pending |
| TC-08 | Search & status filter | Search company/role + status filter | Matching rows displayed, reset clears filters | _Run locally and record_ | Pending |
| TC-09 | Invalid ObjectId | `GET /api/applications/invalid-id` | `400 Bad Request` JSON error | _Run locally and record_ | Pending |
| TC-10 | Persistence on reload | Create record, refresh browser | Record persists from database | _Run locally and record_ | Pending |

## 12. Code0 AI Development Experience

Install the official **Code0** extension in VS Code (`https://marketplace.visualstudio.com/items?itemName=frigga.code0`), run 3–5 real development activities locally on this repository, and fill in your actual observations below:

### Activity 1: Project Architecture Review
- **What I asked Code0:** Analyze the CareerTrack MERN folder structure and explain each module's responsibility.
- **How Code0 assisted:** _Fill in after running Code0 in VS Code._
- **Changes implemented:** _Fill in any structural refinements you made._
- **What I independently verified:** _Fill in what you checked yourself._

### Activity 2: MongoDB Atlas Integration
- **What I asked Code0:** Help configure `MONGODB_URI` with Mongoose in `server/config/db.ts` and verify Atlas connectivity.
- **How Code0 assisted:** _Fill in after running Code0 in VS Code._
- **Changes implemented:** _Fill in._
- **What I independently verified:** _Verified live connection in terminal logs and MongoDB Atlas Collections._

### Activity 3: REST API Validation & Error Handling
- **What I asked Code0:** Review `server/controllers/applicationController.ts` and `server/utils/validation.ts` for edge cases and HTTP status codes.
- **How Code0 assisted:** _Fill in after running Code0 in VS Code._
- **Changes implemented:** _Fill in._
- **What I independently verified:** _Tested endpoints in Postman._

### Activity 4: React Dashboard & Component Refinement
- **What I asked Code0:** Review reusable React components (`ApplicationForm`, `ApplicationTable`, `StatusCharts`) and Axios integration.
- **How Code0 assisted:** _Fill in after running Code0 in VS Code._
- **Changes implemented:** _Fill in._
- **What I independently verified:** _Tested UI workflows across desktop and mobile._

### Activity 5: Debugging & Unit Testing
- **What I asked Code0:** Review tests and check for bugs, missing validations, or refactoring opportunities.
- **How Code0 assisted:** _Fill in after running Code0 in VS Code._
- **Changes implemented:** _Fill in._
- **What I independently verified:** _Ran `npx tsx --test` and confirmed all tests pass._

## 13. Deployment Guide

- **Database**: MongoDB Atlas (configure IP access list and database user, copy `MONGODB_URI`).
- **Backend (Render)**: Deploy as a Node Web Service with `MONGODB_URI`, `NODE_ENV=production`, and `CLIENT_ORIGIN` set in environment variables.
- **Frontend (Vercel)**: Deploy Vite build (`npm run build`, output `dist`) with `VITE_API_BASE_URL` pointing to your Render backend `/api` URL.

## 14. Known Limitations & Future Enhancements

- **Known Limitations**: Single-user workspace without authentication; falls back to local JSON storage if `MONGODB_URI` is omitted.
- **Future Enhancements**: User authentication (JWT/OAuth), email interview reminders, resume attachment links, and Kanban drag-and-drop pipeline view.

## 15. Author

- **Name**: Shaik Dilshan Irfan
- **GitHub**: https://github.com/ShaikDilshanIrfan/Career-Track.git
- **Assessment**: Frigga Cloud Labs – Software Developer Intern Technical Assessment
