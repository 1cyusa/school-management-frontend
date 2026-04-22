# Elite SMS - Frontend Technical Specification

## 1. System Architecture Overview

### 1.1 Tech Stack
- **Frontend Framework**: Vanilla JavaScript (ES6+)
- **Styling**: Tailwind CSS v3.4 with custom luxury design system
- **Charts**: Chart.js v4.4.4
- **Authentication**: Token-based (JWT-style mock tokens)
- **State Management**: localStorage + Cookie-based session
- **Server**: Express.js (already implemented with API routes)

### 1.2 Directory Structure
```
public/
├── pages/              # HTML pages (each route serves one HTML file)
│   ├── landing.html    # Home page
│   ├── about.html      # About page
│   ├── login.html      # Login page
│   ├── register.html   # Registration page
│   ├── forgot-password.html
│   ├── dashboard.html  # Main dashboard
│   └── notifications.html
├── js/
│   ├── app.js          # Global utilities (EliteApp class)
│   ├── api/
│   │   └── auth/
│   │       └── utils.js # AuthAPI wrapper class
│   └── pages/          # Page-specific JavaScript
│       ├── landing.js
│       ├── about.js
│       ├── login.js
│       ├── register.js
│       ├── forgot-password.js
│       ├── dashboard.js
│       ├── index.js    # Index/actors page
│       └── notifications.js
├── css/
│   └── output.css      # Compiled Tailwind CSS
```

---

## 2. Pages & Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | Landing | Public home page with hero, features, stats |
| `/about` | About | Our story + contact details |
| `/login` | Login | User authentication |
| `/register` | Register | New user registration |
| `/forgot-password` | Forgot Password | Password reset request |
| `/dashboard` | Dashboard | Main app dashboard (protected) |
| `/notifications` | Notifications | Notification center (protected) |
| `/attendance`, `/grades`, `/students`, `/teachers`, `/reports`, `/settings` | Placeholder routes | Future pages (sidebar links) |

---

## 3. Authentication Flow

### 3.1 Current Implementation (Client-Side Session)

**Token Format**: `mocktoken{number}` (e.g., `mocktoken1`, `mocktoken2`)

**Login Request** (`/api/auth/login`):
```javascript
POST /api/auth/login
Content-Type: application/json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Success Response (200)**:
```json
{
  "success": true,
  "token": "mocktoken1",
  "user": {
    "id": 1,
    "name": "Cange Brunain",
    "email": "cangebrunain@gmail.com",
    "role": "admin",
    "department": "Administration"
  },
  "message": "Login successful"
}
```

**Token Storage** (in `EliteApp.saveAuth()`):
- `localStorage.setItem('authToken', token)`
- `localStorage.setItem('user', JSON.stringify(user))`
- Cookie: `authToken={token}; path=/; max-age=86400; SameSite=strict`

**Auth Verification** (`/api/auth/verify`):
- GET request checking cookie `authToken`
- Returns `{ authenticated: true, user: {...} }` or `{ authenticated: false }`

### 3.2 Protected Routes
Routes requiring authentication use `pageAuth` middleware (server-side). Client-side also checks `window.EliteApp.isAuthenticated` before rendering.

---

## 4. Global App Class (`app.js`)

### `EliteApp` Class API

**Constructor**:
- Initializes auth state from localStorage
- Calls `init()` which sets up:
  - Notification system
  - Loading overlay
  - Mobile nav toggle
  - Auth check (`/api/auth/verify`)
  - Logout listener

**Properties**:
- `this.token` — auth token string
- `this.user` — user object `{ id, name, email, role }`
- `this.isAuthenticated` — boolean getter

**Methods**:
```javascript
// Show notification toast
EliteApp.showNotification(message, type = 'success') // types: success, error, warning, info

// Loading overlay
EliteApp.showLoading()      // Show spinner
EliteApp.hideLoading()      // Hide spinner

// Auth
EliteApp.saveAuth(token, user)  // Save session
EliteApp.clearAuth()            // Logout (clear storage, redirect)
EliteApp.getAuthHeaders()       // Returns { Authorization: `Bearer ${token}` }

// UI updates
EliteApp.updateUIForAuth()  // Updates nav with user name/initial
```

**Global Exports**:
- `window.EliteApp` — global app instance
- `window.apiFetch(url, options)` — authenticated fetch wrapper

---

## 5. API Endpoints Reference

### Authentication
| Endpoint | Method | Description | Request Body | Response |
|----------|--------|-------------|--------------|----------|
| `/api/auth/login` | POST | User login | `{ email, password }` | `{ success, token, user }` |
| `/api/auth/register` | POST | Create account | `{ name, email, password, role }` | `{ success, token, user }` |
| `/api/auth/logout` | POST | Invalidate session | (auth header only) | `{ success }` |
| `/api/auth/forgot-password` | POST | Request reset | `{ email }` | `{ success, message }` |
| `/api/auth/verify` | GET | Check auth status | (cookie) | `{ authenticated, user? }` |

### Dashboard Data
| Endpoint | Method | Auth Required | Description | Response |
|----------|--------|---------------|-------------|----------|
| `/api/dashboard/stats` | GET | ✅ | Stats (students, classes, attendance, GPA) | `{ success, data: { totalStudents, totalClasses, averageAttendance, averageGPA, recentActivity[] } }` |
| `/api/dashboard/charts` | GET | ✅ | Chart data (attendance, grades, enrollment) | `{ success, data: { attendanceTrend, gradeDistribution, enrollmentByGrade, subjectPerformance } }` |

### Student Data
| Endpoint | Method | Auth Required | Query Params | Response |
|----------|--------|---------------|--------------|----------|
| `/api/students` | GET | ✅ (admin/teacher) | `page, limit, grade, search` | `{ success, data: [...], pagination }` |
| `/api/students/:id` | GET | ✅ | — | `{ success, data: { ...detailedStudent } }` |

### Classes
| Endpoint | Method | Auth Required | Query Params | Response |
|----------|--------|---------------|--------------|----------|
| `/api/classes` | GET | ✅ | `page, limit, subject, teacher` | `{ success, data: [...], pagination }` |

### Announcements
| Endpoint | Method | Auth Required | Query Params | Response |
|----------|--------|---------------|--------------|----------|
| `/api/announcements` | GET | ✅ | `page, limit, category` | `{ success, data: [...], pagination }` |

### Profile
| Endpoint | Method | Auth Required | Body | Response |
|----------|--------|---------------|------|----------|
| `/api/profile` | GET | ✅ | — | `{ success, data: { userProfile } }` |
| `/api/profile` | PUT | ✅ | `{ name, email }` | `{ success, data: { updatedUser } }` |

### Health Check
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Returns `{ status: 'healthy', version, environment }` |

---

## 6. User Flow & Navigation

### 6.1 Public (Unauthenticated) Flow
```
Landing (/) 
  ├─> Register (/register) — create account
  ├─> Login (/login) — authenticate
  └─> About (/about) — info page

Login Page:
  - Click credentials box → auto-fill demo credentials
  - Submit → POST /api/auth/login → redirect to /dashboard

Register Page:
  - Form validation (password strength meter)
  - Submit → POST /api/auth/register → show success → redirect to /login

Forgot Password:
  - Email validation
  - Submit → POST /api/auth/forgot-password → show success message
```

### 6.2 Authenticated Flow
```
Dashboard (/dashboard) — main hub
  ├─ Sidebar navigation to:
  │   ├─ /dashboard (Overview) — active
  │   ├─ /attendance — placeholder
  │   ├─ /grades — placeholder
  │   ├─ /students — placeholder
  │   ├─ /teachers — placeholder
  │   ├─ /reports — placeholder
  │   ├─ /notifications — notification center
  │   └─ /settings — placeholder
  │
  ├─ Logout button → POST /api/auth/logout → clear auth → redirect to /
  └─ Notifications page accessible via sidebar

Notifies user via toast messages on actions
```

---

## 7. Page-Specific Functionality

### 7.1 Landing Page (`landing.js`)
- Scroll animations (IntersectionObserver)
- Hero button hover effects
- Feature card hover (scale, lift)

### 7.2 About Page (`about.js`)
- Mission/Vision/Values cards
- Contact form (currently static; needs backend endpoint)

### 7.3 Login Page (`login.js`)
**State**: Unauthenticated only (redirects if already logged in)

**Elements**:
- Email input (type="email", required)
- Password input (type="password", required)
- Remember me checkbox (not persisted yet)
- Demo credentials box (auto-fills on click)
- Submit button

**Flow**:
1. User enters credentials
2. Form prevents default submission
3. POST to `/api/auth/login`
4. On 200: call `EliteApp.saveAuth(token, user)`, show success toast, redirect to `/dashboard`
5. On error: show error toast

### 7.4 Register Page (`register.js`)
**State**: Unauthenticated only

- Real-time password strength meter (weak/fair/good/strong)
- Confirm password validation
- Role selection dropdown (student, teacher, admin)
- Terms checkbox
- Submit: validates all fields → `AuthAPI.register()` → success toast → redirect to login

### 7.5 Forgot Password (`forgot-password.js`)
**State**: Unauthenticated only

- Email validation
- POST `/api/auth/forgot-password`
- Shows inline success message on success

### 7.6 Dashboard (`dashboard.js`)
**State**: Authenticated required (redirects to login if not)

**Dashboard Initialization**:
1. Check auth (already done by pageAuth middleware)
2. `loadStats()` — fetch `/api/dashboard/stats`, update DOM counters
3. `initCharts()` — fetch `/api/dashboard/charts`, render 3 Chart.js charts:
   - Attendance (line chart)
   - Grade Distribution (doughnut)
   - Enrollment Trends (bar)
4. `loadRecentActivity()` — currently static; could fetch from stats API
5. Sidebar navigation — active state toggling

**Current Hardcoded Values** (fallback if API fails):
- Total Students: 1,250
- Active Classes: 45
- Attendance Rate: 98%
- Average Grade: A-

### 7.7 Notifications (`notifications.js`)
**State**: Authenticated required

- On init: generates mock notifications array
- Separates into unread and all sections
- Mark-as-read functionality (individual + "Mark All Read")
- Refresh button reloads mock data

**Notification Object Structure**:
```javascript
{
  id: number,
  type: 'announcement' | 'grade' | 'attendance' | 'assignment' | 'event' | 'system',
  title: string,
  message: string,
  timestamp: ISO string,
  read: boolean,
  icon: emoji string
}
```

---

## 8. Data Models

### User
```javascript
{
  id: number,
  name: string,
  email: string,
  role: 'admin' | 'teacher' | 'student',
  department: string,
  avatar: string,
  joinDate: string (YYYY-MM-DD),
  lastLogin: ISO string,
  permissions: string[],
  token?: string  // assigned on login
}
```

### Student (for API)
```javascript
{
  id: number,
  name: string,
  email: string,
  grade: string,        // e.g., "Grade 10"
  attendance: number,   // percentage 0-100
  gpa: string,         // e.g., "3.75"
  enrolledDate: string  // YYYY-MM-DD
}
```

### Class
```javascript
{
  id: number,
  name: string,
  subject: string,
  teacher: string,
  students: number,
  schedule: string,  // e.g., "Mon 9:00"
  room: string       // e.g., "Room 101"
}
```

### Notification (mock)
```javascript
{
  id: number,
  type: string,
  title: string,
  message: string,
  timestamp: ISO string,
  read: boolean,
  icon: string  // emoji
}
```

---

## 9. CSS & Design System

### All CSS is in `output.css` (auto-generated from Tailwind).

**Custom Classes Defined in `input.css`**:
- `.nav-luxury` — top navigation bar
- `.nav-brand` — logo text (gradient)
- `.nav-link-luxury` — nav links with underline animation
- `.btn-luxury` — primary button (black gradient)
- `.btn-secondary-luxury` — secondary button (white/gray outline)
- `.btn-black` — black button for nav Login link
- `.card-glass` — glassmorphism card
- `.card-premium` — card with top accent line
- `.hero-luxury` — hero section
- `.feature-luxury` — feature card container
- `.stat-card-luxury` — stats box
- `.testimonial-luxury` — testimonial wrapper
- `.testimonial-card` — testimonial content
- `.sidebar-luxury` — dashboard sidebar
- `.sidebar-link-luxury` — sidebar navigation item
- `.dash-header-luxury` — dashboard header
- `.chart-card-luxury` — chart container
- `.activity-card-luxury` — activity feed
- `.activity-item` — single activity row
- `.loading-luxury` / `.spinner-luxury` — loading indicator
- `.notification-luxury` — toast notifications
- `.actor-card-luxury` — roles page cards

**Animations**:
- `.animate-float` — floating up/down
- `.animate-glow` — glowing shadow pulse
- `.animate-slide-in-up` — fade in from bottom
- `.animate-fade-in-scale` — scale + fade in

**Color Palette (Black/White Luxury Theme)**:
- Primary: `#000000` → `#2d3748` gradient
- Text: `#1a202c`, `#2d3748`, `#4a5568`
- Background gradients: white to light gray
- Accent: green (success), red (error), yellow (warning), blue (info)

---

## 10. Server Middleware & Security

### Existing Middleware (server.js)
- `helmet()` — security headers
- `cors()` — CORS enabled for dev
- `morgan()` — request logging
- `cookieParser()` — parse cookies
- `express.json()` — body parser

### Auth Middleware
1. **pageAuth** — for HTML routes (checks cookie, redirects if invalid)
2. **authenticateToken** — for API routes (checks Authorization header)
3. **authorizeRoles(...roles)** — role-based access control

---

## 11. Error Handling Strategy

**Client-side**:
- `apiFetch()` wrapper catches 401/403 → clears auth → redirects to `/login`
- Notifications displayed via `EliteApp.showNotification()`
- Dashboard gracefully degrades if API fails (shows hardcoded stats)

**Server-side**:
- API errors return JSON `{ error, code, details? }`
- Error codes: `VALIDATION_ERROR`, `INVALID_CREDENTIALS`, `NOT_FOUND`, `SERVER_ERROR`, `INSUFFICIENT_PERMISSIONS`

---

## 12. API Integration Checklist for Backend

### Required Endpoints (already implemented in server.js, ensure they work):
✅ `/api/auth/login` — POST
✅ `/api/auth/register` — POST
✅ `/api/auth/logout` — POST
✅ `/api/auth/forgot-password` — POST
✅ `/api/auth/verify` — GET
✅ `/api/dashboard/stats` — GET (protected)
✅ `/api/dashboard/charts` — GET (protected)
✅ `/api/students` — GET (protected, admin/teacher)
✅ `/api/students/:id` — GET (protected)
✅ `/api/classes` — GET (protected)
✅ `/api/announcements` — GET (protected)
✅ `/api/profile` — GET & PUT (protected)
✅ `/api/health` — GET

### Future Endpoints Needed (backend to implement):
- `GET /api/notifications` — fetch user notifications
- `PATCH /api/notifications/:id/read` — mark single as read
- `POST /api/notifications/mark-all-read` — mark all as read
- `GET /api/attendance` — student/class attendance
- `GET /api/grades` — gradebook data
- `GET /api/reports` — downloadable reports
- `GET /api/settings` — user settings
- `PUT /api/settings` — update settings

### Token Strategy Notes:
- Frontend sends token as: `Authorization: Bearer {token}` header
- Also sends as cookie: `authToken={token}`
- Server currently uses `mocktoken*` prefix to identify mock tokens
- Token stored in localStorage + cookie (for server-side pageAuth)

---

## 13. Development Workflow

### Frontend Development
1. **Run server**: `npm run dev` (nodemon auto-restarts on changes)
2. **Watch CSS**: `npm run build:css` (Tailwind watch mode)
3. Access app at `http://localhost:3001`

### CSS Changes
- Edit `src/input.css` (add custom classes, Tailwind directives)
- Run `npm run build:css` or keep watch running
- Output goes to `public/css/output.css`

### Backend Changes
- Edit `server.js` — nodemon auto-restarts
- API routes are at the bottom; page routes in `publicPageRoutes` array

---

## 14. Existing Mock Data

### Users (server.js, lines 50-87)
- `cangebrunain@gmail.com` / `12345678` (admin, id: 1)
- `admin@school.com` / `admin123` (admin, id: 2)
- `teacher@school.com` / `teacher123` (teacher, id: 3)

### Mock Data Arrays
- `students` — 1250 generated records
- `classes` — 45 generated records
- `announcements` — 2 sample entries

---

## 15. Key Client-Side Patterns

### Using apiFetch
```javascript
const data = await apiFetch('/api/dashboard/stats', {
  method: 'GET',
  // headers auto-injected with auth
});
```

### Showing Notifications
```javascript
EliteApp.showNotification('Success message', 'success'); // or 'error', 'warning', 'info'
```

### Loading State
```javascript
EliteApp.showLoading(); // before async operation
try {
  await someApiCall();
} finally {
  EliteApp.hideLoading();
}
```

### Auth Check (in page constructors)
```javascript
if (!window.EliteApp.isAuthenticated) {
  window.location.href = '/login';
  return;
}
```

---

## 16. Known Issues & TODOs

- [ ] Notifications page currently uses mock data; needs real API
- [ ] About page contact form is static (no submit handler)
- [ ] `/attendance`, `/grades`, `/students`, `/teachers`, `/reports`, `/settings` routes return 404 — placeholder pages needed
- [ ] Password hashing not implemented on server (plain text only)
- [ ] Token validation logic can be improved (current mocktoken matching)
- [ ] API error handling could be more granular
- [ ] Responsive mobile menu not fully implemented in some nav bars

---

## 17. Questions for Backend Developer

1. Should the `/api/notifications` endpoint support pagination, filtering (read/unread), and real-time updates (WebSockets)?
2. What is the expected notification schema in the database?
3. Should the About page contact form POST to a specific endpoint? If so, what's the expected payload?
4. What are the exact role permissions for each user role (admin/teacher/student) on the student/class endpoints?
5. Should password reset involve email delivery? The frontend only sends a request now.
6. Do you plan to implement refresh tokens, or is the current session cookie + localStorage token sufficient?
7. Are there any CORS restrictions beyond localhost:3001 that need to be configured?
8. Should the dashboard stats and charts endpoints support date-range filtering?

---

## Appendix A: Complete Page List

**Public Pages** (accessible without auth):
- `/` — Landing (`landing.html`)
- `/about` — About (`about.html`)
- `/login` — Login (`login.html`)
- `/register` — Register (`register.html`)
- `/forgot-password` — Forgot Password (`forgot-password.html`)

**Protected Pages** (auth required):
- `/dashboard` — Dashboard (`dashboard.html`)
- `/notifications` — Notifications (`notifications.html`)
- `/attendance` — (pending)
- `/grades` — (pending)
- `/students` — (pending)
- `/teachers` — (pending)
- `/reports` — (pending)
- `/settings` — (pending)

---

**Document Version**: 1.0  
**Last Updated**: April 20, 2026  
**Maintained By**: Frontend Team
