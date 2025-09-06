const express = require('express');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const nodemailer = require('nodemailer');

const router = express.Router();

// Emergency contact information
const emergencyResources = {
  crisis: [
    {
      id: 'suicide-lifeline',
      name: '988 Suicide & Crisis Lifeline',
      phone: '988',
      text: null,
      website: 'https://988lifeline.org',
      available: '24/7',
      description: 'Free and confidential emotional support for people in suicidal crisis or emotional distress',
      services: ['Crisis counseling', 'Suicide prevention', 'Mental health support'],
      languages: ['English', 'Spanish']
    },
    {
      id: 'crisis-text-line',
      name: 'Crisis Text Line',
      phone: null,
      text: '741741',
      textKeyword: 'HOME',
      website: 'https://www.crisistextline.org',
      available: '24/7',
      description: 'Free, 24/7 support for those in crisis via text message',
      services: ['Text-based crisis support', 'Active listening', 'Safety planning'],
      languages: ['English', 'Spanish']
    },
    {
      id: 'emergency-services',
      name: 'Emergency Services',
      phone: '911',
      text: null,
      website: null,
      available: '24/7',
      description: 'For immediate medical emergencies and life-threatening situations',
      services: ['Medical emergencies', 'Police', 'Fire services'],
      languages: ['Multiple languages available']
    },
    {
      id: 'veterans-crisis',
      name: 'Veterans Crisis Line',
      phone: '1-800-273-8255',
      text: '838255',
      website: 'https://www.veteranscrisisline.net',
      available: '24/7',
      description: 'Crisis support specifically for veterans and their families',
      services: ['Veterans crisis support', 'PTSD resources', 'Military family support'],
      languages: ['English', 'Spanish']
    }
  ],
  mental_health: [
    {
      id: 'nami-helpline',
      name: 'NAMI National Helpline',
      phone: '1-800-950-6264',
      text: null,
      website: 'https://www.nami.org',
      available: 'Monday-Friday 10am-6pm ET',
      description: 'Information, referrals, and support for mental health conditions',
      services: ['Mental health information', 'Treatment referrals', 'Support groups'],
      languages: ['English', 'Spanish']
    },
    {
      id: 'samhsa-helpline',
      name: 'SAMHSA National Helpline',
      phone: '1-800-662-4357',
      text: null,
      website: 'https://www.samhsa.gov',
      available: '24/7',
      description: 'Treatment referral and information service for mental health and substance abuse',
      services: ['Treatment referrals', 'Mental health resources', 'Substance abuse help'],
      languages: ['English', 'Spanish']
    },
    {
      id: 'psychology-today',
      name: 'Psychology Today Therapist Directory',
      phone: null,
      text: null,
      website: 'https://www.psychologytoday.com',
      available: '24/7 (online)',
      description: 'Find mental health professionals in your area',
      services: ['Therapist directory', 'Mental health articles', 'Treatment information'],
      languages: ['English']
    }
  ],
  specialized: [
    {
      id: 'trans-lifeline',
      name: 'Trans Lifeline',
      phone: '877-565-8860',
      text: null,
      website: 'https://translifeline.org',
      available: '24/7',
      description: 'Crisis support for transgender and gender non-conforming individuals',
      services: ['Trans-specific crisis support', 'Peer support', 'Resources'],
      languages: ['English', 'Spanish']
    },
    {
      id: 'lgbt-hotline',
      name: 'LGBT National Hotline',
      phone: '1-888-843-4564',
      text: null,
      website: 'https://www.lgbthotline.org',
      available: 'Daily 4pm-12am ET',
      description: 'Support for LGBTQ+ individuals and their families',
      services: ['LGBTQ+ support', 'Information', 'Local resources'],
      languages: ['English', 'Spanish']
    },
    {
      id: 'eating-disorders',
      name: 'NEDA Eating Disorders Helpline',
      phone: '1-800-931-2237',
      text: '741741 (keyword NEDA)',
      website: 'https://www.nationaleatingdisorders.org',
      available: 'Monday-Thursday 9am-9pm ET, Friday 9am-5pm ET',
      description: 'Support for eating disorders and body image concerns',
      services: ['Eating disorder support', 'Treatment referrals', 'Recovery resources'],
      languages: ['English', 'Spanish']
    },
    {
      id: 'domestic-violence',
      name: 'National Domestic Violence Hotline',
      phone: '1-800-799-7233',
      text: '88788 (keyword START)',
      website: 'https://www.thehotline.org',
      available: '24/7',
      description: 'Support for domestic violence survivors',
      services: ['Crisis support', 'Safety planning', 'Local resources'],
      languages: ['English', 'Spanish', '200+ languages via interpreter']
    }
  ]
};

// Email transporter for emergency notifications
const createEmailTransporter = () => {
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('Email configuration not found. Emergency notifications will be logged only.');
    return null;
  }

  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Trigger emergency alert
router.post('/alert', auth, [
  body('level')
    .isIn(['high', 'critical'])
    .withMessage('Alert level must be high or critical'),
  body('message')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Message cannot exceed 500 characters')
    .trim(),
  body('location')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Location cannot exceed 200 characters')
    .trim(),
  body('contactEmergencyServices')
    .optional()
    .isBoolean()
    .withMessage('Contact emergency services must be true or false')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { level, message, location, contactEmergencyServices } = req.body;
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Log emergency alert
    const alertData = {
      userId,
      username: user.username,
      level,
      message: message || 'Emergency alert triggered',
      location,
      timestamp: new Date(),
      userDetails: {
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        emergencyContacts: user.mentalHealthProfile.emergencyContacts
      },
      contactEmergencyServices: contactEmergencyServices || false
    };

    console.error('🚨 EMERGENCY ALERT:', JSON.stringify(alertData, null, 2));

    // Send emergency email notification if configured
    const emailTransporter = createEmailTransporter();
    if (emailTransporter && user.mentalHealthProfile.emergencyContacts.length > 0) {
      try {
        const emergencyContact = user.mentalHealthProfile.emergencyContacts[0];

        const emailContent = `
EMERGENCY ALERT - Mental Health Crisis

User: ${user.firstName} ${user.lastName} (${user.username})
Email: ${user.email}
Alert Level: ${level.toUpperCase()}
Time: ${alertData.timestamp.toISOString()}

Message: ${message || 'User has triggered an emergency alert through the mental health chatbot.'}

${location ? `Location: ${location}` : ''}

Emergency Contact Information:
- Name: ${emergencyContact.name}
- Phone: ${emergencyContact.phone}
- Relationship: ${emergencyContact.relationship}

${contactEmergencyServices ? 
  'USER HAS REQUESTED TO CONTACT EMERGENCY SERVICES - IMMEDIATE ACTION REQUIRED' : 
  'User has not requested emergency services contact at this time'
}

Available Resources:
- 988 Suicide & Crisis Lifeline: 988
- Crisis Text Line: Text HOME to 741741
- Emergency Services: 911

This is an automated alert from the Mental Health Chatbot system.
Please follow up with the user immediately.
        `;

        await emailTransporter.sendMail({
          from: process.env.EMAIL_USER,
          to: process.env.EMAIL_USER, // Send to admin/monitor email
          subject: `🚨 EMERGENCY ALERT - ${level.toUpperCase()} - ${user.username}`,
          text: emailContent
        });

      } catch (emailError) {
        console.error('Failed to send emergency email:', emailError);
      }
    }

    // Real-time notification via Socket.io
    const io = req.app.get('io');
    if (io) {
      io.to(userId.toString()).emit('emergency-response', {
        level,
        message: 'Emergency alert processed. Help is available.',
        resources: emergencyResources.crisis,
        timestamp: new Date()
      });
    }

    // Return immediate resources
    res.json({
      alert: {
        level,
        processed: true,
        timestamp: new Date(),
        message: 'Emergency alert has been processed. Immediate resources are available below.'
      },
      immediateHelp: {
        crisis: '988 - Suicide & Crisis Lifeline (24/7)',
        text: 'Text HOME to 741741 - Crisis Text Line',
        emergency: '911 - Emergency Services',
        message: 'You are not alone. Help is available right now.'
      },
      resources: emergencyResources.crisis,
      followUp: {
        message: 'Please consider reaching out to one of these resources or a trusted person in your life.',
        safetyPlanning: 'Would you like help creating a safety plan?',
        continuousSupport: 'I\'m here to continue supporting you through this difficult time.'
      }
    });

  } catch (error) {
    console.error('Emergency alert error:', error);
    res.status(500).json({
      error: 'Failed to process emergency alert',
      message: 'An error occurred, but help is still available',
      immediateHelp: {
        crisis: '988',
        emergency: '911',
        text: 'Text HOME to 741741'
      }
    });
  }
});

// Get emergency resources
router.get('/resources', async (req, res) => {
  try {
    const { category } = req.query;

    let resources = emergencyResources;

    if (category && emergencyResources[category]) {
      resources = { [category]: emergencyResources[category] };
    }

    res.json({
      resources,
      quickAccess: {
        crisis: '988',
        emergency: '911',
        text: 'Text HOME to 741741'
      },
      categories: Object.keys(emergencyResources),
      lastUpdated: new Date().toISOString()
    });

  } catch (error) {
    console.error('Get emergency resources error:', error);
    res.status(500).json({
      error: 'Failed to get emergency resources',
      fallbackResources: {
        crisis: '988 - Suicide & Crisis Lifeline',
        emergency: '911 - Emergency Services',
        text: 'Text HOME to 741741 - Crisis Text Line'
      }
    });
  }
});

// Get resources by category
router.get('/resources/:category', async (req, res) => {
  try {
    const { category } = req.params;

    if (!emergencyResources[category]) {
      return res.status(404).json({
        error: 'Category not found',
        availableCategories: Object.keys(emergencyResources)
      });
    }

    res.json({
      category,
      resources: emergencyResources[category],
      quickAccess: {
        crisis: '988',
        emergency: '911',
        text: 'Text HOME to 741741'
      }
    });

  } catch (error) {
    console.error('Get emergency resources by category error:', error);
    res.status(500).json({
      error: 'Failed to get emergency resources',
      message: 'An error occurred while retrieving emergency resources'
    });
  }
});

// Create safety plan
router.post('/safety-plan', auth, [
  body('triggers')
    .isArray({ min: 1 })
    .withMessage('At least one trigger must be specified'),
  body('warningSignals')
    .isArray({ min: 1 })
    .withMessage('At least one warning signal must be specified'),
  body('copingStrategies')
    .isArray({ min: 1 })
    .withMessage('At least one coping strategy must be specified'),
  body('supportContacts')
    .isArray({ min: 1 })
    .withMessage('At least one support contact must be specified'),
  body('professionalContacts')
    .optional()
    .isArray()
    .withMessage('Professional contacts must be an array'),
  body('safeEnvironment')
    .isString()
    .isLength({ min: 10, max: 500 })
    .withMessage('Safe environment description must be 10-500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { 
      triggers, 
      warningSignals, 
      copingStrategies, 
      supportContacts, 
      professionalContacts,
      safeEnvironment 
    } = req.body;

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Create safety plan
    const safetyPlan = {
      triggers,
      warningSignals,
      copingStrategies,
      supportContacts,
      professionalContacts: professionalContacts || [],
      safeEnvironment,
      emergencyContacts: [
        { name: '988 Crisis Lifeline', phone: '988', available: '24/7' },
        { name: 'Crisis Text Line', phone: '741741', available: '24/7', method: 'text' },
        { name: 'Emergency Services', phone: '911', available: '24/7' }
      ],
      createdAt: new Date(),
      userId: req.user.userId
    };

    // In a production app, you might store this in a separate SafetyPlan model
    // For now, we'll add it to the user's mental health profile
    user.mentalHealthProfile.safetyPlan = safetyPlan;
    await user.save();

    res.json({
      message: 'Safety plan created successfully',
      safetyPlan,
      resources: {
        crisis: emergencyResources.crisis.slice(0, 3),
        reminders: [
          'Keep this safety plan accessible',
          'Review and update regularly',
          'Share with trusted support people',
          'Use before a crisis becomes severe'
        ]
      }
    });

  } catch (error) {
    console.error('Create safety plan error:', error);
    res.status(500).json({
      error: 'Failed to create safety plan',
      message: 'An error occurred while creating your safety plan'
    });
  }
});

// Get user's safety plan
router.get('/safety-plan', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const safetyPlan = user.mentalHealthProfile.safetyPlan;

    if (!safetyPlan) {
      return res.status(404).json({
        error: 'Safety plan not found',
        message: 'No safety plan has been created yet'
      });
    }

    res.json({
      safetyPlan,
      lastUpdated: safetyPlan.createdAt,
      quickAccess: {
        crisis: '988',
        emergency: '911',
        text: 'Text HOME to 741741'
      }
    });

  } catch (error) {
    console.error('Get safety plan error:', error);
    res.status(500).json({
      error: 'Failed to get safety plan',
      message: 'An error occurred while retrieving your safety plan'
    });
  }
});

module.exports = router;
