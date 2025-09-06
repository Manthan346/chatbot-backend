const natural = require('natural');
const Sentiment = require('sentiment');

const sentiment = new Sentiment();

// Crisis keywords and phrases with severity levels
const crisisIndicators = {
  critical: [
    // Suicide indicators
    'kill myself', 'end my life', 'want to die', 'better off dead',
    'suicide', 'suicidal', 'end it all', 'not worth living',
    'no point in living', 'want to disappear forever',

    // Self-harm indicators
    'hurt myself', 'cut myself', 'harm myself', 'self harm',
    'cutting', 'burning myself', 'overdose',

    // Crisis language
    'can\'t go on', 'can\'t take it anymore', 'no way out',
    'nothing left', 'give up completely', 'hopeless completely'
  ],

  high: [
    // Severe distress
    'hopeless', 'worthless', 'useless', 'failure',
    'hate myself', 'hate my life', 'life is pointless',
    'nobody cares', 'alone forever', 'can\'t cope',
    'breaking down', 'falling apart', 'losing control',
    'panic attack', 'mental breakdown', 'crisis',

    // Isolation indicators
    'pushing everyone away', 'don\'t want to be here',
    'tired of everything', 'exhausted mentally',
    'can\'t handle', 'too much pain'
  ],

  medium: [
    // Depression indicators
    'depressed', 'sad', 'empty', 'numb', 'lonely',
    'anxious', 'worried', 'stressed', 'overwhelmed',
    'tired all the time', 'no energy', 'can\'t sleep',
    'sleeping too much', 'no appetite', 'eating too much',

    // Negative thought patterns
    'nothing good', 'always fails', 'never works',
    'can\'t do anything right', 'disappointed',
    'frustrated', 'angry at myself'
  ],

  low: [
    // General mental health concerns
    'struggling', 'difficult', 'hard time', 'challenging',
    'upset', 'bothered', 'concerned', 'worried about',
    'stressed about', 'having trouble', 'not sure',
    'confused', 'uncertain', 'need help'
  ]
};

// Positive indicators (reduce risk level)
const positiveIndicators = [
  'grateful', 'thankful', 'hopeful', 'optimistic',
  'better', 'improving', 'progress', 'proud',
  'accomplished', 'happy', 'content', 'peaceful',
  'support', 'family', 'friends', 'help',
  'therapy', 'counseling', 'medication', 'treatment'
];

// Self-care activities mentioned
const selfCareIndicators = [
  'exercise', 'meditation', 'yoga', 'breathing',
  'walk', 'music', 'art', 'reading', 'journal',
  'sleep', 'rest', 'nature', 'friends', 'hobby'
];

class CrisisDetector {

  static analyzeCrisisRisk(message) {
    const text = message.toLowerCase();
    const words = natural.WordTokenizer().tokenize(text);

    let riskScore = 0;
    let indicators = [];
    let riskLevel = 'none';
    let detectedConcerns = [];

    // Check for crisis indicators
    for (const [severity, keywords] of Object.entries(crisisIndicators)) {
      for (const keyword of keywords) {
        if (text.includes(keyword.toLowerCase())) {
          const severityScore = this.getSeverityScore(severity);
          riskScore += severityScore;
          indicators.push({
            keyword,
            severity,
            score: severityScore
          });

          // Add to detected concerns
          if (keyword.includes('suicide') || keyword.includes('kill')) {
            detectedConcerns.push('suicide-risk');
          } else if (keyword.includes('harm') || keyword.includes('cut')) {
            detectedConcerns.push('self-harm');
          } else if (keyword.includes('hopeless') || keyword.includes('worthless')) {
            detectedConcerns.push('depression');
          } else if (keyword.includes('panic') || keyword.includes('anxious')) {
            detectedConcerns.push('anxiety');
          }
        }
      }
    }

    // Check for positive indicators (reduce risk)
    let positiveScore = 0;
    for (const keyword of positiveIndicators) {
      if (text.includes(keyword.toLowerCase())) {
        positiveScore += 1;
      }
    }

    // Check for self-care mentions (reduce risk)
    let selfCareScore = 0;
    for (const keyword of selfCareIndicators) {
      if (text.includes(keyword.toLowerCase())) {
        selfCareScore += 0.5;
        detectedConcerns.push('self-care-aware');
      }
    }

    // Adjust risk score based on positive indicators
    riskScore = Math.max(0, riskScore - (positiveScore * 2) - selfCareScore);

    // Determine risk level
    if (riskScore >= 20) {
      riskLevel = 'critical';
    } else if (riskScore >= 10) {
      riskLevel = 'high';
    } else if (riskScore >= 5) {
      riskLevel = 'medium';
    } else if (riskScore > 0) {
      riskLevel = 'low';
    }

    // Sentiment analysis
    const sentimentAnalysis = sentiment.analyze(message);
    const sentimentScore = sentimentAnalysis.score;

    // Adjust risk based on sentiment
    if (sentimentScore < -10 && riskLevel === 'none') {
      riskLevel = 'low';
      riskScore = 1;
    } else if (sentimentScore < -20 && riskLevel === 'low') {
      riskLevel = 'medium';
      riskScore = Math.max(riskScore, 5);
    }

    return {
      riskLevel,
      riskScore,
      indicators: indicators.map(i => i.keyword),
      detectedConcerns: [...new Set(detectedConcerns)],
      sentiment: {
        score: sentimentScore,
        magnitude: Math.abs(sentimentScore),
        label: this.getSentimentLabel(sentimentScore)
      },
      requiresIntervention: riskLevel === 'critical' || riskLevel === 'high',
      emergencyResponse: riskLevel === 'critical'
    };
  }

  static getSeverityScore(severity) {
    switch (severity) {
      case 'critical': return 25;
      case 'high': return 10;
      case 'medium': return 3;
      case 'low': return 1;
      default: return 0;
    }
  }

  static getSentimentLabel(score) {
    if (score >= 5) return 'very-positive';
    if (score >= 1) return 'positive';
    if (score >= -1) return 'neutral';
    if (score >= -5) return 'negative';
    return 'very-negative';
  }

  static generateCrisisResponse(analysis) {
    if (analysis.emergencyResponse) {
      return {
        message: "I'm very concerned about what you've shared. Your safety is important, and I want to connect you with someone who can provide immediate support. Please consider reaching out to a crisis hotline or emergency services.",
        actions: [
          {
            type: 'emergency',
            text: 'Get Emergency Help',
            data: 'emergency-resources'
          },
          {
            type: 'crisis-chat',
            text: 'Talk to Crisis Counselor',
            data: 'crisis-hotline'
          }
        ],
        resources: this.getEmergencyResources()
      };
    }

    if (analysis.requiresIntervention) {
      return {
        message: "I can hear that you're going through a really difficult time. You don't have to face this alone. Would you like me to share some resources that might help, or would you prefer to talk about what you're feeling?",
        actions: [
          {
            type: 'coping',
            text: 'Coping Strategies',
            data: 'coping-techniques'
          },
          {
            type: 'talk',
            text: 'Keep Talking',
            data: 'continue-conversation'
          },
          {
            type: 'resources',
            text: 'Find Resources',
            data: 'mental-health-resources'
          }
        ],
        resources: this.getSupportResources()
      };
    }

    return null;
  }

  static getEmergencyResources() {
    return [
      {
        type: 'hotline',
        name: '988 Suicide & Crisis Lifeline',
        phone: '988',
        text: '741741',
        available: '24/7',
        description: 'Free and confidential emotional support'
      },
      {
        type: 'emergency',
        name: 'Emergency Services',
        phone: '911',
        available: '24/7',
        description: 'For immediate medical emergencies'
      },
      {
        type: 'text',
        name: 'Crisis Text Line',
        text: '741741',
        keyword: 'HOME',
        available: '24/7',
        description: 'Text-based crisis support'
      }
    ];
  }

  static getSupportResources() {
    return [
      {
        type: 'therapy',
        name: 'Psychology Today',
        url: 'https://www.psychologytoday.com',
        description: 'Find therapists and mental health professionals'
      },
      {
        type: 'support',
        name: 'NAMI Support',
        url: 'https://www.nami.org/Support-Education',
        description: 'Support groups and educational resources'
      },
      {
        type: 'app',
        name: 'Mindfulness Apps',
        description: 'Headspace, Calm, Insight Timer for meditation'
      }
    ];
  }
}

module.exports = CrisisDetector;
