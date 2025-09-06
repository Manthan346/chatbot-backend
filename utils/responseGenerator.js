const CrisisDetector = require('./crisisDetection');
const { SelfCareRecommendation } = require('./selfCareActivities');

class ResponseGenerator {

  static generateResponse(message, userContext = {}) {
    const text = message.toLowerCase();
    const analysis = CrisisDetector.analyzeCrisisRisk(message);

    // Handle crisis situations first
    if (analysis.emergencyResponse || analysis.riskLevel === 'critical') {
      return this.generateCrisisResponse(analysis, userContext);
    }

    if (analysis.requiresIntervention || analysis.riskLevel === 'high') {
      return this.generateSupportiveResponse(analysis, userContext);
    }

    // Intent detection for regular conversations
    const intent = this.detectIntent(text);

    switch (intent.category) {
      case 'greeting':
        return this.generateGreetingResponse(userContext);
      case 'mood':
        return this.generateMoodResponse(message, analysis, userContext);
      case 'anxiety':
        return this.generateAnxietyResponse(analysis, userContext);
      case 'depression':
        return this.generateDepressionResponse(analysis, userContext);
      case 'stress':
        return this.generateStressResponse(analysis, userContext);
      case 'sleep':
        return this.generateSleepResponse(userContext);
      case 'relationships':
        return this.generateRelationshipResponse(userContext);
      case 'self-care':
        return this.generateSelfCareResponse(analysis, userContext);
      case 'gratitude':
        return this.generateGratitudeResponse(userContext);
      case 'coping':
        return this.generateCopingResponse(analysis, userContext);
      case 'help':
        return this.generateHelpResponse(userContext);
      default:
        return this.generateEmpathicResponse(message, analysis, userContext);
    }
  }

  static detectIntent(text) {
    const intents = {
      greeting: [
        'hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening',
        'how are you', 'what\'s up', 'greetings'
      ],
      mood: [
        'feeling', 'feel', 'mood', 'emotion', 'how am i', 'i am', 'today i',
        'right now i', 'currently i'
      ],
      anxiety: [
        'anxious', 'anxiety', 'worried', 'worry', 'nervous', 'panic', 'panicking',
        'restless', 'on edge', 'tense', 'overwhelmed'
      ],
      depression: [
        'depressed', 'depression', 'sad', 'sadness', 'down', 'low', 'empty',
        'hopeless', 'worthless', 'lonely', 'isolated'
      ],
      stress: [
        'stressed', 'stress', 'pressure', 'overwhelmed', 'burned out', 'exhausted',
        'too much', 'can\'t handle', 'breaking point'
      ],
      sleep: [
        'sleep', 'sleeping', 'insomnia', 'tired', 'fatigue', 'rest', 'bed',
        'nightmare', 'can\'t sleep', 'wake up'
      ],
      relationships: [
        'relationship', 'friend', 'family', 'partner', 'boyfriend', 'girlfriend',
        'marriage', 'conflict', 'argument', 'breakup', 'divorce'
      ],
      'self-care': [
        'self care', 'self-care', 'take care', 'help myself', 'what can i do',
        'coping', 'strategies', 'techniques', 'activities'
      ],
      gratitude: [
        'grateful', 'thankful', 'appreciate', 'gratitude', 'blessed', 'fortunate',
        'good things', 'positive'
      ],
      coping: [
        'cope', 'coping', 'deal with', 'handle', 'manage', 'get through',
        'strategies', 'tools', 'techniques'
      ],
      help: [
        'help', 'support', 'assistance', 'guidance', 'advice', 'resources',
        'don\'t know what to do', 'need help'
      ]
    };

    for (const [category, keywords] of Object.entries(intents)) {
      for (const keyword of keywords) {
        if (text.includes(keyword)) {
          return { category, confidence: 0.8 };
        }
      }
    }

    return { category: 'general', confidence: 0.5 };
  }

  static generateCrisisResponse(analysis, userContext) {
    const crisisResponse = CrisisDetector.generateCrisisResponse(analysis);

    return {
      message: crisisResponse.message,
      tone: 'urgent-supportive',
      priority: 'crisis',
      quickReplies: [
        { text: 'I need immediate help', action: 'emergency' },
        { text: 'Talk to someone now', action: 'crisis-chat' },
        { text: 'Coping techniques', action: 'crisis-coping' }
      ],
      resources: crisisResponse.resources,
      followUp: 'crisis',
      metadata: {
        riskLevel: analysis.riskLevel,
        interventionTriggered: true
      }
    };
  }

  static generateSupportiveResponse(analysis, userContext) {
    const responses = [
      "I can hear that you're going through a really tough time right now. That takes courage to share, and I want you to know that you're not alone in this.",
      "It sounds like you're dealing with some heavy feelings. These experiences can be incredibly difficult, and your feelings are completely valid.",
      "Thank you for trusting me with what you're experiencing. What you're feeling is real and important, and there are ways to work through this together."
    ];

    const recommendations = SelfCareRecommendation.getRecommendations(
      analysis.detectedConcerns,
      userContext.currentMood || 'struggling',
      10
    );

    return {
      message: this.selectRandomResponse(responses),
      tone: 'supportive',
      priority: 'high',
      quickReplies: [
        { text: 'I want to talk more', action: 'continue' },
        { text: 'Show me coping strategies', action: 'coping' },
        { text: 'I need resources', action: 'resources' }
      ],
      selfCareActivities: recommendations.activities?.slice(0, 2),
      followUp: 'supportive',
      metadata: {
        riskLevel: analysis.riskLevel,
        concerns: analysis.detectedConcerns
      }
    };
  }

  static generateMoodResponse(message, analysis, userContext) {
    if (analysis.sentiment.score < -3) {
      return {
        message: "I notice you might be having a difficult day. Sometimes just acknowledging our feelings can be the first step. Would you like to tell me more about what's on your mind?",
        tone: 'gentle',
        quickReplies: [
          { text: 'Tell you more', action: 'elaborate' },
          { text: 'I need cheering up', action: 'mood-boost' },
          { text: 'Suggest activities', action: 'self-care' }
        ]
      };
    } else if (analysis.sentiment.score > 3) {
      return {
        message: "I'm glad to hear there are some positive things happening for you! It's wonderful when we can recognize and appreciate the good moments. What's been going well?",
        tone: 'encouraging',
        quickReplies: [
          { text: 'Share more good news', action: 'positive' },
          { text: 'Practice gratitude', action: 'gratitude' },
          { text: 'Help maintain this mood', action: 'maintain-positive' }
        ]
      };
    } else {
      return {
        message: "Thank you for sharing how you're feeling. Sometimes our emotions can be complex - a mix of different things. I'm here to listen and support you however you need.",
        tone: 'neutral-supportive',
        quickReplies: [
          { text: 'Explore feelings more', action: 'elaborate' },
          { text: 'Mood check-in', action: 'mood-check' },
          { text: 'Daily self-care', action: 'daily-care' }
        ]
      };
    }
  }

  static generateAnxietyResponse(analysis, userContext) {
    const responses = [
      "Anxiety can feel overwhelming, but you're not powerless against it. Let's explore some techniques that might help you feel more grounded right now.",
      "I understand how uncomfortable anxiety can be. The good news is there are effective ways to manage these feelings, both in the moment and long-term.",
      "Anxiety often tries to convince us that we're in danger when we're actually safe. Let's work on some strategies to help calm your mind and body."
    ];

    const anxietyActivities = SelfCareRecommendation.getRecommendations(['anxiety'], 'struggling', 15);

    return {
      message: this.selectRandomResponse(responses),
      tone: 'calming',
      quickReplies: [
        { text: 'Breathing exercises', action: 'breathing' },
        { text: 'Grounding techniques', action: 'grounding' },
        { text: 'Challenge worried thoughts', action: 'thought-challenge' }
      ],
      selfCareActivities: anxietyActivities.activities,
      followUp: 'anxiety-support'
    };
  }

  static generateDepressionResponse(analysis, userContext) {
    const responses = [
      "Depression can make everything feel heavy and difficult. I want you to know that what you're experiencing is real, and there are gentle ways to start feeling a bit better.",
      "When we're feeling depressed, it can be hard to see hope or find motivation. Let's start with some very small, manageable steps that might help lift your mood even slightly.",
      "Depression often tells us lies about ourselves and our future. You're valuable and worthy of care, especially from yourself."
    ];

    const depressionActivities = SelfCareRecommendation.getRecommendations(['depression'], 'struggling', 20);

    return {
      message: this.selectRandomResponse(responses),
      tone: 'gentle-hopeful',
      quickReplies: [
        { text: 'Small daily activities', action: 'behavioral-activation' },
        { text: 'Practice self-compassion', action: 'self-compassion' },
        { text: 'Find reasons for gratitude', action: 'gratitude' }
      ],
      selfCareActivities: depressionActivities.activities,
      followUp: 'depression-support'
    };
  }

  static generateStressResponse(analysis, userContext) {
    const responses = [
      "Stress is your body's way of responding to challenges, but chronic stress can be exhausting. Let's look at some ways to manage and reduce what you're experiencing.",
      "It sounds like you're dealing with a lot right now. Stress management is a skill we can develop - let's explore some techniques that might help.",
      "When we're stressed, everything can feel urgent and overwhelming. Let's break things down into manageable pieces and find some relief."
    ];

    const stressActivities = SelfCareRecommendation.getRecommendations(['stress'], 'okay', 15);

    return {
      message: this.selectRandomResponse(responses),
      tone: 'practical-supportive',
      quickReplies: [
        { text: 'Quick stress relief', action: 'stress-relief' },
        { text: 'Organize priorities', action: 'time-management' },
        { text: 'Set boundaries', action: 'boundaries' }
      ],
      selfCareActivities: stressActivities.activities,
      followUp: 'stress-management'
    };
  }

  static generateGreetingResponse(userContext) {
    const greetings = [
      `Hello! I'm here to listen and support you. How are you feeling today?`,
      `Hi there! I'm glad you reached out. What's on your mind right now?`,
      `Welcome! I'm here to provide a safe space for you to share whatever you're experiencing. How can I support you today?`
    ];

    const userName = userContext.firstName || 'there';
    const personalizedGreeting = `Hello ${userName}! ${this.selectRandomResponse(greetings).replace('Hello!', '').replace('Hi there!', '').trim()}`;

    return {
      message: userContext.firstName ? personalizedGreeting : this.selectRandomResponse(greetings),
      tone: 'welcoming',
      quickReplies: [
        { text: 'I\'m doing well', action: 'positive-mood' },
        { text: 'I\'m struggling', action: 'support-needed' },
        { text: 'Mixed feelings', action: 'complex-mood' },
        { text: 'Just need to talk', action: 'conversation' }
      ],
      followUp: 'initial-assessment'
    };
  }

  static generateHelpResponse(userContext) {
    return {
      message: "I'm here to help in whatever way I can. I can listen, provide coping strategies, share resources, or just be here while you work through your thoughts and feelings. What kind of support would be most helpful right now?",
      tone: 'helpful',
      quickReplies: [
        { text: 'Just need to talk', action: 'conversation' },
        { text: 'Coping strategies', action: 'coping' },
        { text: 'Mental health resources', action: 'resources' },
        { text: 'Emergency help', action: 'emergency' }
      ],
      followUp: 'help-navigation'
    };
  }

  static generateEmpathicResponse(message, analysis, userContext) {
    const empathicStarters = [
      "I hear what you're saying",
      "That sounds really difficult",
      "Thank you for sharing that with me",
      "I can imagine that must be hard",
      "It makes sense that you'd feel that way"
    ];

    const supportiveEndings = [
      "I'm here to listen and support you through this.",
      "You don't have to face this alone.",
      "Your feelings are valid and important.",
      "Would you like to explore this further together?",
      "What would feel most helpful right now?"
    ];

    const response = `${this.selectRandomResponse(empathicStarters)}. ${this.selectRandomResponse(supportiveEndings)}`;

    return {
      message: response,
      tone: 'empathic',
      quickReplies: [
        { text: 'Tell you more', action: 'elaborate' },
        { text: 'I need advice', action: 'advice' },
        { text: 'Suggest coping strategies', action: 'coping' },
        { text: 'Change topic', action: 'new-topic' }
      ],
      followUp: 'empathic-listening'
    };
  }

  static selectRandomResponse(responses) {
    return responses[Math.floor(Math.random() * responses.length)];
  }

  static generateFollowUpQuestions(category) {
    const followUps = {
      'crisis': [
        "Are you in a safe place right now?",
        "Is there someone you trust who could be with you?",
        "Would it help to talk about what led to these feelings?"
      ],
      'anxiety-support': [
        "What tends to trigger your anxiety most?",
        "Have you tried any relaxation techniques before?",
        "How is your anxiety affecting your daily life?"
      ],
      'depression-support': [
        "How long have you been feeling this way?",
        "What activities used to bring you joy?",
        "How is your sleep and energy level?"
      ],
      'stress-management': [
        "What's contributing most to your stress right now?",
        "How do you currently handle stressful situations?",
        "What would need to change to reduce your stress?"
      ]
    };

    return followUps[category] || [
      "How are you feeling about what we've discussed?",
      "What would be most helpful to explore next?",
      "Is there anything else on your mind?"
    ];
  }
}

module.exports = ResponseGenerator;
