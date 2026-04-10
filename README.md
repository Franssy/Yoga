# Yoga Booking System

A full-stack web application for managing yoga course bookings, built with Node.js, Express, and NeDB.

## How to Run

### Prerequisites
- Node.js (v16 or higher)
- npm

### Installation
1. Clone or download the project
2. Navigate to the project directory
3. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application
Start the development server with automatic reloading:
```bash
npm run dev
```

Or start the production server:
```bash
npm start
```

The application will be available at `http://localhost:3000`

### Database
The app uses NeDB (a file-based database) and automatically initializes with demo data on startup, including:
- Sample instructor accounts
- Pre-seeded courses and sessions
- Demo student account

### Testing
Run the test suite:
```bash
npm test
```

## Features Implemented

### User Authentication
- User registration and login
- Session-based authentication
- Password hashing with bcrypt
- Role-based access control (student, instructor, organizer)

### Course Management
- Browse available courses with filtering (level, search)
- View course details including sessions and pricing
- Course booking system with session selection
- Support for different course types (weekly blocks, weekend workshops)
- Drop-in session booking

### Instructor Features
- Dedicated instructor dashboard
- View assigned courses and sessions
- Instructor-specific navigation

### Admin/Organizer Features
- Admin dashboard with statistics
- Course management (create, edit, delete courses)
- Session management within courses
- User management (promote users to organizers)
- Class list viewing for sessions

### Technical Features
- Server-side rendering with Mustache templates
- RESTful API endpoints for courses, sessions, and bookings
- Responsive design with CSS
- Comprehensive test coverage with Jest and Supertest
- Error handling and validation
- Database seeding for development

### API Endpoints
- `GET /api/courses` - List courses
- `GET /api/courses/:id` - Get course details
- `GET /api/sessions` - List sessions
- `GET /api/sessions/:id` - Get session details
- `POST /api/bookings` - Create bookings

### Demo Accounts
- **Student**: fiona@student.local / Mypassword1
- **Instructors**:
  - francisj@yoga.local / Mypassword1
  - ben@yoga.local / password123
  - lisa@yoga.local / Mypassword1
  - maya@yoga.local / password123
  - elena@yoga.local / password123
- **Organizer**: instructor@test.local / password123 (from tests)

## Project Structure
- `controllers/` - Route handlers
- `models/` - Data models and database setup
- `routes/` - Express routes
- `views/` - Mustache templates
- `public/` - Static assets (CSS, images)
- `tests/` - Test files
- `seed/` - Database seeding scripts
- `services/` - Business logic (booking service)