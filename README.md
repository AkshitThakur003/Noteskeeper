# 📝 NoteNest

[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.3.6-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)

A modern, full-featured note-taking application built with the MERN stack. Organize your thoughts, ideas, and reminders with a beautiful, responsive interface featuring rich text editing, smart tagging, reminders, collaboration, and more.

## ✨ Features

### 🎨 User Interface
- **Modern Design** - Beautiful UI with yellow and orange gradient theme
- **Dark Mode** - Seamless dark/light mode toggle with smooth transitions
- **Responsive** - Fully responsive design that works on all devices
- **Animations** - Smooth animations powered by GSAP and Framer Motion
- **Accessibility** - WCAG compliant with ARIA labels, keyboard navigation, and screen reader support

### 📝 Note Management
- **Rich Text Editing** - Create beautiful notes with ReactQuill rich text editor
- **Color Organization** - Organize notes with custom colors
- **Smart Tagging** - Tag your notes for easy searching and filtering
- **Pin Important Notes** - Keep your most important notes at the top
- **Archive & Trash** - Keep your workspace clean with archiving and trash features
- **Drag & Drop** - Reorder notes with intuitive drag and drop functionality
- **Auto-save** - Your notes are automatically saved as you type

### 🔔 Advanced Features
- **Reminders** - Never miss important deadlines with reminders
- **Note Sharing** - Share notes with others and collaborate in real-time
- **Export Options** - Export notes as PDF or Markdown
- **Note Templates** - Create and use templates for faster note creation
- **Search & Filter** - Powerful search and tag-based filtering
- **Pagination** - Efficient pagination for large note collections

### 🔐 Security & Performance
- **JWT Authentication** - Secure authentication with access and refresh tokens
- **Protected Routes** - Secure frontend and backend routes
- **Error Handling** - Comprehensive error handling with retry logic
- **Performance Optimized** - Lazy loading, code splitting, and virtual scrolling
- **Testing** - Unit tests and integration tests included

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd Noteskeeper
   ```

2. **Install dependencies:**
   ```bash
   npm run install-all
   ```

3. **Set up environment variables**

   Create a `.env` file in the `backend` directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/noteskeeper
   JWT_SECRET=your-super-secret-jwt-key-change-this
   JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this
   JWT_EXPIRE=7d
   JWT_REFRESH_EXPIRE=30d
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   ```

   Create a `.env` file in the `frontend` directory (optional):
   ```env
   VITE_API_URL=http://localhost:5000
   ```

4. **Start MongoDB**

   Make sure MongoDB is running locally or update `MONGODB_URI` with your MongoDB Atlas connection string.

5. **Run the application:**
   ```bash
   npm run dev
   ```

   This starts both servers concurrently:
   - 🔵 **BACKEND** - http://localhost:5000
   - 🟢 **FRONTEND** - http://localhost:3000

   Or run them separately:
   ```bash
   # Terminal 1 - Backend
   npm run server
   
   # Terminal 2 - Frontend
   npm run client
   ```

## 📁 Project Structure

```
Noteskeeper/
├── backend/
│   ├── __tests__/          # Integration tests
│   ├── middleware/         # Express middleware
│   │   └── auth.js         # JWT authentication middleware
│   ├── models/             # Mongoose models
│   │   ├── Note.js         # Note model
│   │   └── User.js         # User model
│   ├── routes/             # API routes
│   │   ├── auth.js         # Authentication routes
│   │   ├── notes.js        # Notes CRUD operations
│   │   ├── export.js        # Export functionality
│   │   └── protected.js    # Protected route examples
│   ├── utils/              # Utility functions
│   │   ├── generateToken.js # JWT token generation
│   │   ├── export.js        # PDF/Markdown export
│   │   └── errorHandler.js  # Error handling
│   ├── server.js           # Express server entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   │   ├── AuthNavbar.jsx
│   │   │   ├── DarkModeToggle.jsx
│   │   │   ├── ErrorBoundary.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── NoteActions.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── pages/          # Page components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Notes.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── Signup.jsx
│   │   ├── redux/          # Redux store and slices
│   │   │   ├── slices/
│   │   │   │   └── authSlice.js
│   │   │   └── store.js
│   │   ├── utils/          # Utility functions
│   │   │   ├── axios.js     # Axios instance with interceptors
│   │   │   ├── config.js    # Configuration
│   │   │   └── retry.js     # Retry logic
│   │   ├── lib/            # Library utilities
│   │   │   └── utils.js    # Tailwind class utilities
│   │   ├── test/           # Test files
│   │   │   ├── Notes.test.jsx
│   │   │   └── setup.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── package.json            # Root package.json with concurrently
└── README.md
```

## 🔑 API Endpoints

### Authentication Routes (`/api/auth`)
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user (Protected)
- `POST /api/auth/logout` - Logout user (Protected)

### Notes Routes (`/api/notes`)
- `GET /api/notes` - Get all notes (with pagination, filtering)
- `POST /api/notes` - Create a new note
- `GET /api/notes/:id` - Get a specific note
- `PUT /api/notes/:id` - Update a note
- `DELETE /api/notes/:id` - Delete a note
- `PATCH /api/notes/:id/pin` - Pin/unpin a note
- `PATCH /api/notes/:id/archive` - Archive/unarchive a note
- `PATCH /api/notes/:id/trash` - Move to trash/restore
- `PATCH /api/notes/reorder` - Reorder notes
- `PATCH /api/notes/:id/share` - Share a note
- `GET /api/notes/templates` - Get note templates

### Export Routes (`/api/export`)
- `GET /api/export/notes/:id/pdf` - Export note as PDF
- `GET /api/export/notes/:id/markdown` - Export note as Markdown

All protected routes require a Bearer token:
```
Authorization: Bearer <your-access-token>
```

## 📝 Available Scripts

### Root Level
- `npm run dev` - Run both backend and frontend concurrently
- `npm run server` - Run backend only
- `npm run client` - Run frontend only
- `npm run install-all` - Install dependencies for all projects

### Backend (`backend/`)
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage

### Frontend (`frontend/`)
- `npm start` / `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run tests with Vitest
- `npm run test:ui` - Run tests with UI
- `npm run test:coverage` - Run tests with coverage

## 🎯 Key Features Explained

### Authentication Flow
1. User signs up or logs in → receives access token and refresh token
2. Tokens are stored in localStorage
3. Access token is included in Authorization header for protected routes
4. When access token expires, axios interceptor automatically refreshes it
5. If refresh fails, user is logged out and redirected to login

### Note Management
- Create notes with rich text formatting
- Organize with colors, tags, and categories
- Pin important notes to keep them at the top
- Archive notes you don't need frequently
- Trash and permanently delete notes
- Drag and drop to reorder notes

### Sharing & Collaboration
- Share notes with other users
- Set permissions (read, write)
- Generate public share links
- Export notes in multiple formats

### Performance Optimizations
- Lazy loading for route components
- Code splitting for smaller bundle sizes
- Pagination for large note lists
- Virtual scrolling for better performance
- Optimized images and assets

## 🛠️ Technologies

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **Jest** - Testing framework
- **Supertest** - API testing

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Redux Toolkit** - State management
- **React Router DOM** - Routing
- **Axios** - HTTP client
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **GSAP** - Advanced animation library
- **Lucide React** - Icon library
- **ReactQuill** - Rich text editor
- **@dnd-kit** - Drag and drop
- **Recharts** - Chart library
- **react-hot-toast** - Toast notifications
- **Vitest** - Testing framework
- **React Testing Library** - Component testing

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
npm run test:watch
npm run test:coverage
```

### Frontend Tests
```bash
cd frontend
npm test
npm run test:ui
npm run test:coverage
```

## 🎨 Customization

### Changing Colors
Edit `frontend/tailwind.config.js` to customize the color scheme:
```javascript
colors: {
  primary: { /* orange colors */ },
  accent: { /* yellow colors */ }
}
```

### Adding Features
1. **Backend:** Create new routes in `backend/routes/`
2. **Frontend:** Add pages in `frontend/src/pages/` and routes in `App.jsx`
3. **Components:** Create reusable components in `frontend/src/components/`

## 📄 License

ISC

## 🤝 Contributing

Found a bug or want to add a feature? Feel free to open an issue or submit a pull request!

## 🙏 Acknowledgments

- Built with modern web technologies
- Inspired by popular note-taking applications
- Designed for productivity and ease of use

---

**Ready to organize your thoughts?** Start the app and begin taking notes! 🚀
