# Finance Dashboard — Frontend

A responsive, React-based Single Page Application (SPA) built to serve as the user interface for the multi-role Finance Dashboard system. It communicates with the Spring Boot backend via a REST API, utilizing JWT for secure, stateless authentication.


## Features

* **Role-Based UI:** Dynamic rendering of components based on user roles (`ADMIN`, `ANALYST`, `VIEWER`). Admins see data-entry forms and user management panels; Analysts see view-only analytics.
* **Secure Authentication:** JWT-based login system managed via React Context API, with automatic session expiration handling.
* **Interactive Analytics:** Dashboard summary with visual representations of income, expenses, and monthly trends.
* **Record Management:** Paginated data tables for viewing, filtering, and managing financial records.

---

## Technology Stack

* **Core:** React 18
* **Build Tool & Dev Server:** Vite (for fast Hot Module Replacement and optimized builds)
* **Routing:** React Router DOM (v6)
* **State Management:** React Context API (`AuthContext`)
* **Network Requests:** Native Fetch API wrapper (`client.js`)
* **Recharts:** (area + bar charts)

---

## Prerequisites

Before running this project, ensure you have the following installed on your local machine:
* **Node.js:** v18.0.0 or higher
* **npm:** v9.0.0 or higher (comes with Node.js)
* **Backend:** The Spring Boot backend must be running on `localhost:8080` for data to load.

App runs at **http://localhost:5173**  
Backend must be running at **http://localhost:8080**

---

## Pages

| Route | Access | Description |
|-------|--------|-------------|
| `/login` | Public | Sign in with JWT |
| `/register` | Public | Self-register (VIEWER / ANALYST) |
| `/dashboard` | All roles | Summary stats + charts + recent activity |
| `/records` | ANALYST, ADMIN | Financial records table with filters + CRUD |
| `/users` | ADMIN only | User management CRUD |

## Installation & Setup

Follow these steps to get the development environment running.

**1. Clone the repository**
```bash
git clone [https://github.com/tanishkapatidar/finance_dashboard_FE.git](https://github.com/tanishkapatidar/finance_dashboard_FE.git)
cd finance_dashboard_FE

npm install
npm run dev
http://localhost:5173