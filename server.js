const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

// Auto-restart enabled with nodemon for development
const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// CORS support
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? false : true,
  credentials: true
}));

// Logging
app.use(morgan('combined'));

// Cookie parsing
const cookieParser = require('cookie-parser');
app.use(cookieParser());

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));


// Static files with caching
app.use(express.static('public', {
  maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0,
  etag: true
}));

// Professional mock data with more comprehensive structure
let users = [
  {
    id: 1,
    email: 'cangebrunain@gmail.com',
    password: '12345678',
    role: 'admin',
    name: 'Cange Brunain',
    avatar: '/images/admin-avatar.jpg',
    department: 'Administration',
    joinDate: '2023-01-15',
    lastLogin: new Date().toISOString(),
    permissions: ['read', 'write', 'delete', 'manage_users']
  },
  {
    id: 2,
    email: 'admin@school.com',
    password: 'admin123',
    role: 'admin',
    name: 'System Administrator',
    avatar: '/images/admin-avatar.jpg',
    department: 'Administration',
    joinDate: '2023-01-15',
    lastLogin: new Date().toISOString(),
    permissions: ['read', 'write', 'delete', 'manage_users']
  },
  {
    id: 3,
    email: 'teacher@school.com',
    password: 'teacher123',
    role: 'teacher',
    name: 'Dr. Sarah Johnson',
    avatar: '/images/teacher-avatar.jpg',
    department: 'Mathematics',
    joinDate: '2022-08-20',
    lastLogin: new Date().toISOString(),
    permissions: ['read', 'write']
  }
];


let students = Array.from({ length: 1250 }, (_, i) => ({
  id: i + 1,
  name: `Student ${i + 1}`,
  email: `student${i + 1}@school.com`,
  grade: `Grade ${Math.floor(Math.random() * 12) + 1}`,
  attendance: Math.floor(Math.random() * 20) + 80,
  gpa: (Math.random() * 2 + 2).toFixed(2),
  enrolledDate: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0]
}));

let classes = Array.from({ length: 45 }, (_, i) => ({
  id: i + 1,
  name: `Class ${i + 1}`,
  subject: ['Mathematics', 'English', 'Science', 'History', 'Art', 'Physical Education'][Math.floor(Math.random() * 6)],
  teacher: users.find(u => u.role === 'teacher')?.name || 'Dr. Sarah Johnson',
  students: Math.floor(Math.random() * 30) + 15,
  schedule: `${['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][Math.floor(Math.random() * 5)]} ${Math.floor(Math.random() * 8) + 9}:00`,
  room: `Room ${Math.floor(Math.random() * 50) + 100}`
}));

let announcements = [
  {
    id: 1,
    title: 'Welcome Back to School!',
    content: 'We hope everyone had a great summer break. The new academic year brings exciting opportunities...',
    author: 'Principal Dr. Robert Smith',
    date: new Date().toISOString(),
    priority: 'high',
    category: 'general'
  },
  {
    id: 2,
    title: 'Parent-Teacher Conference Schedule',
    content: 'Parent-teacher conferences will be held next week. Please schedule your appointment...',
    author: 'Administration Office',
    date: new Date(Date.now() - 86400000).toISOString(),
    priority: 'medium',
    category: 'academic'
  }
];

let mockToken = 2;

// Page authentication middleware (for HTML routes)
const pageAuth = (req, res, next) => {
  const authCookie = req.headers.cookie;
  const tokenMatch = authCookie && authCookie.match(/authToken=([^;]+)/);
  const token = tokenMatch ? tokenMatch[1] : null;

  if (!token || !token.startsWith('mocktoken')) {
    return res.redirect('/login');
  }

  // Verify token exists in users
  const user = users.find(u => u.token === token);
  if (!user) {
    return res.redirect('/login');
  }

  req.user = user;
  next();
};

// API Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  if (token.startsWith('mocktoken')) {
    req.user = users.find(u => u.token === token) || users[0];
    next();
  } else {
    res.status(403).json({ error: 'Invalid token' });
  }
};


// Role-based authorization middleware
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};

// Professional API endpoints

// Authentication endpoints
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required',
        code: 'VALIDATION_ERROR'
      });
    }

    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      return res.status(401).json({
        error: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Update last login
    user.lastLogin = new Date().toISOString();
    user.token = 'mocktoken' + mockToken++;

    res.json({
      success: true,
      token: user.token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        department: user.department
      },
      message: 'Login successful'
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error', code: 'SERVER_ERROR' });
  }
});

app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password, role = 'student' } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        error: 'Name, email, and password are required',
        code: 'VALIDATION_ERROR'
      });
    }

    if (users.find(u => u.email === email)) {
      return res.status(409).json({
        error: 'Email already registered',
        code: 'EMAIL_EXISTS'
      });
    }

    const newUser = {
      id: users.length + 1,
      name,
      email,
      password, // In real app, hash this
      role,
      avatar: `/images/${role}-avatar.jpg`,
      department: role === 'student' ? 'Grade 9' : role === 'teacher' ? 'General' : 'Administration',
      joinDate: new Date().toISOString().split('T')[0],
      lastLogin: new Date().toISOString(),
      token: 'mocktoken' + mockToken++,
      permissions: role === 'admin' ? ['read', 'write', 'delete', 'manage_users'] :
                  role === 'teacher' ? ['read', 'write'] : ['read']
    };

    users.push(newUser);

    res.status(201).json({
      success: true,
      token: newUser.token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        avatar: newUser.avatar,
        department: newUser.department
      },
      message: 'Registration successful'
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error', code: 'SERVER_ERROR' });
  }
});

app.post('/api/auth/forgot-password', (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        error: 'Email is required',
        code: 'VALIDATION_ERROR'
      });
    }

    const user = users.find(u => u.email === email);

    // Always return success for security (don't reveal if email exists)
    res.json({
      success: true,
      message: 'If an account with this email exists, a password reset link has been sent.'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Internal server error', code: 'SERVER_ERROR' });
  }
});

app.post('/api/auth/logout', authenticateToken, (req, res) => {
  // In a real app, you might blacklist the token
  res.json({ success: true, message: 'Logged out successfully' });
});

// Auth verify endpoint (for client-side checks)
app.get('/api/auth/verify', (req, res) => {
  const authCookie = req.headers.cookie;
  const tokenMatch = authCookie && authCookie.match(/authToken=([^;]+)/);
  const token = tokenMatch ? tokenMatch[1] : null;

  if (!token || !token.startsWith('mocktoken')) {
    return res.json({ authenticated: false });
  }

  const user = users.find(u => u.token === token);
  if (!user) {
    return res.json({ authenticated: false });
  }

  res.json({ 
    authenticated: true, 
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
});


// Dashboard endpoints
app.get('/api/dashboard/stats', authenticateToken, (req, res) => {
  try {
    const stats = {
      totalStudents: students.length,
      totalClasses: classes.length,
      averageAttendance: Math.round(students.reduce((sum, s) => sum + s.attendance, 0) / students.length),
      averageGPA: parseFloat((students.reduce((sum, s) => sum + parseFloat(s.gpa), 0) / students.length).toFixed(2)),
      totalTeachers: users.filter(u => u.role === 'teacher').length,
      totalAdmins: users.filter(u => u.role === 'admin').length,
      recentActivity: [
        { id: 1, type: 'grade', message: 'Grade updated for John Doe (Math - A)', timestamp: new Date().toISOString() },
        { id: 2, type: 'attendance', message: 'Attendance marked for Class 10A (100% present)', timestamp: new Date(Date.now() - 3600000).toISOString() },
        { id: 3, type: 'enrollment', message: 'New student registered - Jane Smith', timestamp: new Date(Date.now() - 7200000).toISOString() },
        { id: 4, type: 'announcement', message: 'New announcement posted by Administration', timestamp: new Date(Date.now() - 10800000).toISOString() }
      ]
    };

    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Internal server error', code: 'SERVER_ERROR' });
  }
});

app.get('/api/dashboard/charts', authenticateToken, (req, res) => {
  try {
    const chartData = {
      attendanceTrend: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        data: [95, 96, 94, 97, 98, 97]
      },
      gradeDistribution: {
        labels: ['A', 'B', 'C', 'D', 'F'],
        data: [450, 380, 280, 120, 20]
      },
      enrollmentByGrade: {
        labels: ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'],
        data: [320, 310, 295, 325]
      },
      subjectPerformance: {
        labels: ['Mathematics', 'English', 'Science', 'History', 'Art'],
        data: [88, 85, 87, 83, 90]
      }
    };

    res.json({ success: true, data: chartData });
  } catch (error) {
    console.error('Dashboard charts error:', error);
    res.status(500).json({ error: 'Internal server error', code: 'SERVER_ERROR' });
  }
});

// Students endpoints
app.get('/api/students', authenticateToken, authorizeRoles('admin', 'teacher'), (req, res) => {
  try {
    const { page = 1, limit = 20, grade, search } = req.query;
    let filteredStudents = [...students];

    if (grade) {
      filteredStudents = filteredStudents.filter(s => s.grade === grade);
    }

    if (search) {
      filteredStudents = filteredStudents.filter(s =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase())
      );
    }

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedStudents = filteredStudents.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: paginatedStudents,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: filteredStudents.length,
        pages: Math.ceil(filteredStudents.length / limit)
      }
    });
  } catch (error) {
    console.error('Students list error:', error);
    res.status(500).json({ error: 'Internal server error', code: 'SERVER_ERROR' });
  }
});

app.get('/api/students/:id', authenticateToken, (req, res) => {
  try {
    const student = students.find(s => s.id === parseInt(req.params.id));

    if (!student) {
      return res.status(404).json({ error: 'Student not found', code: 'NOT_FOUND' });
    }

    // Add more detailed student info
    const detailedStudent = {
      ...student,
      contactInfo: {
        phone: `+1-555-${String(student.id).padStart(4, '0')}`,
        address: `${student.id} School Street, Education City, EC 12345`
      },
      academicInfo: {
        enrolledSubjects: ['Mathematics', 'English', 'Science', 'History'],
        extracurricular: ['Basketball', 'Debate Club'][Math.floor(Math.random() * 2)],
        achievements: Math.random() > 0.5 ? ['Honor Roll', 'Perfect Attendance'] : []
      },
      attendanceHistory: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (i * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
        status: Math.random() > 0.1 ? 'present' : 'absent'
      }))
    };

    res.json({ success: true, data: detailedStudent });
  } catch (error) {
    console.error('Student detail error:', error);
    res.status(500).json({ error: 'Internal server error', code: 'SERVER_ERROR' });
  }
});

// Classes endpoints
app.get('/api/classes', authenticateToken, (req, res) => {
  try {
    const { page = 1, limit = 20, subject, teacher } = req.query;
    let filteredClasses = [...classes];

    if (subject) {
      filteredClasses = filteredClasses.filter(c => c.subject === subject);
    }

    if (teacher) {
      filteredClasses = filteredClasses.filter(c => c.teacher === teacher);
    }

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedClasses = filteredClasses.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: paginatedClasses,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: filteredClasses.length,
        pages: Math.ceil(filteredClasses.length / limit)
      }
    });
  } catch (error) {
    console.error('Classes list error:', error);
    res.status(500).json({ error: 'Internal server error', code: 'SERVER_ERROR' });
  }
});

// Announcements endpoints
app.get('/api/announcements', authenticateToken, (req, res) => {
  try {
    const { page = 1, limit = 10, category } = req.query;
    let filteredAnnouncements = [...announcements];

    if (category) {
      filteredAnnouncements = filteredAnnouncements.filter(a => a.category === category);
    }

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedAnnouncements = filteredAnnouncements.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: paginatedAnnouncements,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: filteredAnnouncements.length,
        pages: Math.ceil(filteredAnnouncements.length / limit)
      }
    });
  } catch (error) {
    console.error('Announcements error:', error);
    res.status(500).json({ error: 'Internal server error', code: 'SERVER_ERROR' });
  }
});

// User profile endpoints
app.get('/api/profile', authenticateToken, (req, res) => {
  try {
    const user = users.find(u => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found', code: 'NOT_FOUND' });
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        department: user.department,
        joinDate: user.joinDate,
        lastLogin: user.lastLogin,
        permissions: user.permissions
      }
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ error: 'Internal server error', code: 'SERVER_ERROR' });
  }
});

app.put('/api/profile', authenticateToken, (req, res) => {
  try {
    const user = users.find(u => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found', code: 'NOT_FOUND' });
    }

    const { name, email } = req.body;
    if (name) user.name = name;
    if (email) user.email = email;

    res.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        department: user.department
      },
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Internal server error', code: 'SERVER_ERROR' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

// Protected page routes
app.get('/dashboard', pageAuth, (req, res) => {
  try {
    res.sendFile(path.join(__dirname, 'public/pages', 'dashboard.html'));
  } catch (error) {
    console.error('Error serving dashboard:', error);
    res.status(500).send('Internal server error');
  }
});

app.get('/logout', pageAuth, (req, res) => {
  // Clear auth cookie and redirect
  res.clearCookie('authToken');
  res.redirect('/');
});

// Public page routes
const publicPageRoutes = [
  { path: '/', file: 'landing.html' },
  { path: '/login', file: 'login.html' },
  { path: '/register', file: 'register.html' },
  { path: '/forgot-password', file: 'forgot-password.html' },
  { path: '/about', file: 'about.html' },
  { path: '/finance', file: 'finance.html' },
  { path: '/attendance', file: 'attendance.html' },
  { path: '/grades', file: 'grades.html' },
  { path: '/students', file: 'students.html' },
  { path: '/teachers', file: 'teachers.html' },
  { path: '/classes', file: 'classes.html' },
  { path: '/subjects', file: 'subjects.html' },
  { path: '/schedule', file: 'schedule.html' },
  { path: '/exams', file: 'exams.html' },
  { path: '/assignments', file: 'assignments.html' },
  { path: '/calendar', file: 'calendar.html' },
  { path: '/messages', file: 'messages.html' },
  { path: '/library', file: 'library.html' },
  { path: '/transport', file: 'transport.html' },
  { path: '/announcements', file: 'announcements.html' },
  { path: '/reports', file: 'reports.html' },
  { path: '/notifications', file: 'notifications.html' },
  { path: '/settings', file: 'settings.html' }
];

publicPageRoutes.forEach(({ path: routePath, file }) => {
  app.get(routePath, (req, res) => {
    try {
      res.sendFile(path.join(__dirname, 'public/pages', file));
    } catch (error) {
      console.error(`Error serving ${file}:`, error);
      res.status(500).send('Internal server error');
    }
  });
});


// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    code: 'NOT_FOUND',
    path: req.path,
    method: req.method
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    error: 'Internal server error',
    code: 'SERVER_ERROR',
    message: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`🚀 School Management System v1.0.0 running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔒 Security: Helmet enabled, CORS configured`);
  console.log(`📝 Logging: Morgan combined logging active`);
});
