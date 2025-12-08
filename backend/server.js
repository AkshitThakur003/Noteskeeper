const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load .env file from backend directory regardless of where server.js is called from
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// CORS configuration
// Normalize origin URL by removing trailing slashes
const normalizeOrigin = (url) => {
  if (!url) return url;
  return url.replace(/\/+$/, ''); // Remove trailing slashes
};

// Get allowed origins from environment variable
const getAllowedOrigins = () => {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const normalizedUrl = normalizeOrigin(frontendUrl);
  
  // Support multiple origins if comma-separated
  if (frontendUrl.includes(',')) {
    return frontendUrl.split(',').map(url => normalizeOrigin(url.trim()));
  }
  
  // Return array with normalized URL and also allow with/without trailing slash
  return [normalizedUrl, `${normalizedUrl}/`];
};

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, Postman, etc.)
    if (!origin) {
      return callback(null, true);
    }
    
    const allowedOrigins = getAllowedOrigins();
    const normalizedOrigin = normalizeOrigin(origin);
    
    // Check if origin matches (with or without trailing slash)
    if (allowedOrigins.includes(normalizedOrigin) || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      // Log for debugging
      console.log('CORS blocked origin:', origin);
      console.log('Allowed origins:', allowedOrigins);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/protected', require('./routes/protected'));
app.use('/api/test', require('./routes/test'));
app.use('/api/notes', require('./routes/notes'));
app.use('/api/export', require('./routes/export'));

// MongoDB Connection
const connectDB = async () => {
  try {
    // Get MongoDB URI from environment variables
    const mongoURI = process.env.MONGODB_URI || process.env.MONGO_URI;
    
    if (!mongoURI) {
      console.error('❌ MongoDB URI is not configured!');
      console.error('   Please create a backend/.env file and set MONGODB_URI');
      console.error('   Example: MONGODB_URI=mongodb://localhost:27017/noteskeeper');
      console.error('   Or for MongoDB Atlas: MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/noteskeeper');
      process.exit(1);
    }
    
    if (mongoURI.includes('your-') || mongoURI.includes('username') || mongoURI.includes('password@')) {
      console.error('❌ MongoDB URI contains placeholder values!');
      console.error('   Please update MONGODB_URI in backend/.env file with your actual MongoDB connection string');
      process.exit(1);
    }

    // For MongoDB Atlas: Add database name if not present
    let connectionURI = mongoURI;
    const dbName = process.env.MONGODB_DB_NAME || 'noteskeeper';
    if (mongoURI.includes('mongodb+srv://') && !mongoURI.includes('?') && !mongoURI.match(/\/[^\/]+\?/)) {
      // Add database name before query parameters if not already present
      if (!mongoURI.match(/\/[a-zA-Z]/)) {
        connectionURI = mongoURI.replace('mongodb.net/', `mongodb.net/${dbName}?`);
      }
    }

    // Mongoose 8.x: useNewUrlParser and useUnifiedTopology are no longer needed
    // Add connection timeout for better error handling
    await mongoose.connect(connectionURI, {
      serverSelectionTimeoutMS: 10000, // 10 seconds
    });
    
    console.log('✅ MongoDB Connected successfully');
    console.log(`   Database: ${mongoose.connection.name}`);
    console.log(`   Host: ${mongoose.connection.host}`);
    if (mongoose.connection.port) {
      console.log(`   Port: ${mongoose.connection.port}`);
    }
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    console.error('\n📝 Troubleshooting tips:');
    
    // Specific error handling
    if (error.message.includes('ENOTFOUND') || error.message.includes('getaddrinfo')) {
      console.error('   🔍 DNS Resolution Failed:');
      console.error('      - Check internet connection');
      console.error('      - Verify MongoDB Atlas cluster URL');
    } else if (error.message.includes('authentication failed')) {
      console.error('   🔍 Authentication Failed:');
      console.error('      - Check username/password in connection string');
      console.error('      - Verify database user exists in MongoDB Atlas');
    } else if (error.message.includes('IP') || error.message.includes('whitelist')) {
      console.error('   🔍 IP Address Not Whitelisted:');
      console.error('      1. Go to MongoDB Atlas → Network Access');
      console.error('      2. Click "Add IP Address"');
      console.error('      3. Add your IP or use 0.0.0.0/0 (dev only)');
    } else if (error.message.includes('timeout')) {
      console.error('   🔍 Connection Timeout:');
      console.error('      - Check IP whitelist in MongoDB Atlas');
      console.error('      - Verify cluster is not paused');
      console.error('      - Check firewall settings');
    }
    
    console.error('\n   General checks:');
    console.error('   1. Verify MONGODB_URI in backend/.env file');
    console.error('   2. Ensure database name is in connection string');
    console.error('   3. Check MongoDB Atlas cluster status');
    console.error('   4. Run: node backend/test-mongo-connection.js (for detailed test)\n');
    process.exit(1);
  }
};

// Handle MongoDB connection events
mongoose.connection.on('disconnected', () => {
  console.log('⚠️  MongoDB disconnected');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB error:', err);
});

connectDB();

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Export app for testing
module.exports = app;

