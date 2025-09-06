const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Check if JWT_SECRET exists
if (!process.env.JWT_SECRET) {
  console.error('❌ FATAL ERROR: JWT_SECRET environment variable is not set!');
  process.exit(1);
}

// Rate limiting for auth routes (increased from 5 to 10)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // increased limit for better user experience
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in 15 minutes.',
    error: 'RATE_LIMIT_EXCEEDED'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Sanitization function
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input
    .replace(/<script[^>]*>.*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim();
};

// Enhanced registration validation rules
const registerValidation = [
  body('firstName')
    .trim()
    .customSanitizer(sanitizeInput)
    .isLength({ min: 1, max: 50 })
    .withMessage('First name is required and must be 1-50 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('First name can only contain letters, spaces, hyphens, and apostrophes'),

  body('lastName')
    .optional()
    .trim()
    .customSanitizer(sanitizeInput)
    .isLength({ max: 50 })
    .withMessage('Last name must be less than 50 characters')
    .matches(/^[a-zA-Z\s'-]*$/)
    .withMessage('Last name can only contain letters, spaces, hyphens, and apostrophes'),

  body('username')
    .trim()
    .customSanitizer(sanitizeInput)
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be 3-30 characters')
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('Username can only contain letters, numbers, hyphens, and underscores')
    .custom(async (value) => {
      // Check if username is reserved
      const reservedUsernames = ['admin', 'root', 'api', 'www', 'support', 'help', 'bot'];
      if (reservedUsernames.includes(value.toLowerCase())) {
        throw new Error('This username is reserved');
      }
      return true;
    }),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email address')
    .isLength({ max: 320 }) // RFC 5321 limit
    .withMessage('Email address is too long')
    .custom(async (value) => {
      // Additional email validation
      const emailRegex = /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
      if (!emailRegex.test(value)) {
        throw new Error('Please enter a valid email address');
      }
      return true;
    }),

  body('password')
    .isLength({ min: 6, max: 128 })
    .withMessage('Password must be 6-128 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/)
    .withMessage('Password must contain at least: 1 lowercase, 1 uppercase, 1 number, and 1 special character')
];

// Login validation rules
const loginValidation = [
  body('login')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Username or email is required'),

  body('password')
    .isLength({ min: 1 })
    .withMessage('Password is required')
];

// Helper function to format validation errors
const formatValidationErrors = (errors) => {
  const formattedErrors = {};
  errors.array().forEach(error => {
    if (!formattedErrors[error.path]) {
      formattedErrors[error.path] = error.msg;
    }
  });
  return formattedErrors;
};

// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', authLimiter, registerValidation, async (req, res) => {
  try {
    // Check validation results
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Please fix the following errors:',
        errors: formatValidationErrors(errors)
      });
    }

    const { firstName, lastName, username, email, password } = req.body;

    // Sanitize inputs
    const sanitizedData = {
      firstName: sanitizeInput(firstName?.trim()),
      lastName: sanitizeInput(lastName?.trim() || ''),
      username: username.toLowerCase().trim(),
      email: email.toLowerCase().trim()
    };

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        { email: sanitizedData.email },
        { username: sanitizedData.username }
      ]
    });

    if (existingUser) {
      const field = existingUser.email === sanitizedData.email ? 'email' : 'username';
      const message = field === 'email' 
        ? 'An account with this email already exists' 
        : 'This username is already taken';

      return res.status(400).json({
        success: false,
        message,
        errors: { [field]: message }
      });
    }

    // Hash password with higher salt rounds for better security
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = new User({
      firstName: sanitizedData.firstName,
      lastName: sanitizedData.lastName,
      username: sanitizedData.username,
      email: sanitizedData.email,
      password: hashedPassword,
      mentalHealthProfile: {
        currentMood: 'okay',
        concerns: [],
        goals: [],
        lastMoodUpdate: new Date()
      },
      preferences: {
        theme: 'light',
        notifications: true,
        language: 'en'
      }
    });

    await user.save();

    // Create JWT payload
    const payload = {
      user: {
        id: user._id,
        username: user.username,
        email: user.email
      }
    };

    // Generate JWT token
    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { 
        expiresIn: '7d',
        issuer: 'mental-health-chatbot',
        audience: user._id.toString()
      }
    );

    // Return user data (without password)
    const userResponse = {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
      email: user.email,
      mentalHealthProfile: user.mentalHealthProfile,
      preferences: user.preferences,
      createdAt: user.createdAt
    };

    // Log successful registration (without sensitive data)
    console.log(`✅ User registered successfully: ${user.username} (${user.email})`);

    res.status(201).json({
      success: true,
      message: 'Account created successfully! Welcome to your mental health support community.',
      token,
      user: userResponse
    });

  } catch (error) {
    console.error('Registration error:', error);

    // Handle specific MongoDB errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      const message = field === 'email' 
        ? 'This email is already registered' 
        : 'This username is already taken';

      return res.status(400).json({
        success: false,
        message,
        errors: { [field]: message }
      });
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = {};
      Object.keys(error.errors).forEach(key => {
        validationErrors[key] = error.errors[key].message;
      });

      return res.status(400).json({
        success: false,
        message: 'Please fix the following errors:',
        errors: validationErrors
      });
    }

    // Generic error
    res.status(500).json({
      success: false,
      message: 'Unable to create account. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', authLimiter, loginValidation, async (req, res) => {
  try {
    // Check validation results
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid credentials',
        errors: formatValidationErrors(errors)
      });
    }

    const { login, password } = req.body;
    const sanitizedLogin = login.toLowerCase().trim();

    // Find user by email or username
    const user = await User.findOne({
      $or: [
        { email: sanitizedLogin },
        { username: sanitizedLogin }
      ],
      isActive: true // Only allow active users to login
    }).select('+password');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid username/email or password'
      });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Invalid username/email or password'
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Create JWT payload
    const payload = {
      user: {
        id: user._id,
        username: user.username,
        email: user.email
      }
    };

    // Generate JWT token
    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { 
        expiresIn: '7d',
        issuer: 'mental-health-chatbot',
        audience: user._id.toString()
      }
    );

    // Return user data (without password)
    const userResponse = {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
      email: user.email,
      mentalHealthProfile: user.mentalHealthProfile,
      preferences: user.preferences,
      conversationStats: user.conversationStats,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt
    };

    // Log successful login (without sensitive data)
    console.log(`✅ User logged in: ${user.username}`);

    res.json({
      success: true,
      message: `Welcome back, ${user.firstName || user.username}!`,
      token,
      user: userResponse
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to process login. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/auth/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const userResponse = {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
      email: user.email,
      mentalHealthProfile: user.mentalHealthProfile,
      preferences: user.preferences,
      conversationStats: user.conversationStats,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt
    };

    res.json({
      success: true,
      user: userResponse
    });

  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to fetch profile. Please try again.'
    });
  }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, [
  body('firstName')
    .optional()
    .trim()
    .customSanitizer(sanitizeInput)
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be 1-50 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('First name can only contain letters, spaces, hyphens, and apostrophes'),

  body('lastName')
    .optional()
    .trim()
    .customSanitizer(sanitizeInput)
    .isLength({ max: 50 })
    .withMessage('Last name must be less than 50 characters')
    .matches(/^[a-zA-Z\s'-]*$/)
    .withMessage('Last name can only contain letters, spaces, hyphens, and apostrophes'),

  body('mentalHealthProfile.currentMood')
    .optional()
    .isIn(['excellent', 'good', 'okay', 'struggling', 'crisis'])
    .withMessage('Invalid mood selection'),

  body('preferences.theme')
    .optional()
    .isIn(['light', 'dark', 'auto'])
    .withMessage('Invalid theme selection')
], async (req, res) => {
  try {
    // Check validation results
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Please fix the following errors:',
        errors: formatValidationErrors(errors)
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const { firstName, lastName, mentalHealthProfile, preferences } = req.body;

    // Update fields with sanitization
    if (firstName !== undefined) {
      user.firstName = sanitizeInput(firstName.trim());
    }
    if (lastName !== undefined) {
      user.lastName = sanitizeInput(lastName.trim());
    }

    if (mentalHealthProfile) {
      if (mentalHealthProfile.currentMood) {
        user.mentalHealthProfile.currentMood = mentalHealthProfile.currentMood;
        user.mentalHealthProfile.lastMoodUpdate = new Date();
      }
      if (Array.isArray(mentalHealthProfile.concerns)) {
        user.mentalHealthProfile.concerns = mentalHealthProfile.concerns;
      }
      if (Array.isArray(mentalHealthProfile.goals)) {
        user.mentalHealthProfile.goals = mentalHealthProfile.goals.map(goal => 
          typeof goal === 'string' ? sanitizeInput(goal.trim()) : goal
        ).filter(goal => goal);
      }
    }

    if (preferences) {
      if (preferences.theme) {
        user.preferences.theme = preferences.theme;
      }
      if (preferences.notifications !== undefined) {
        user.preferences.notifications = preferences.notifications;
      }
    }

    await user.save();

    const userResponse = {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
      email: user.email,
      mentalHealthProfile: user.mentalHealthProfile,
      preferences: user.preferences,
      conversationStats: user.conversationStats,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt
    };

    console.log(`✅ Profile updated: ${user.username}`);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: userResponse
    });

  } catch (error) {
    console.error('Profile update error:', error);

    if (error.name === 'ValidationError') {
      const validationErrors = {};
      Object.keys(error.errors).forEach(key => {
        validationErrors[key] = error.errors[key].message;
      });

      return res.status(400).json({
        success: false,
        message: 'Please fix the following errors:',
        errors: validationErrors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Unable to update profile. Please try again.'
    });
  }
});

module.exports = router;