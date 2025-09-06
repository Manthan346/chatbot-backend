const selfCareActivities = {
  // Immediate coping strategies for crisis situations
  crisis: [
    {
      id: 'grounding-5-4-3-2-1',
      title: '5-4-3-2-1 Grounding Technique',
      category: 'grounding',
      duration: 5,
      durationText: '5 minutes',
      description: 'Use your senses to ground yourself in the present moment',
      steps: [
        'Name 5 things you can see around you',
        'Name 4 things you can touch',
        'Name 3 things you can hear',
        'Name 2 things you can smell',
        'Name 1 thing you can taste'
      ],
      benefits: ['Reduces anxiety', 'Brings focus to present', 'Calms nervous system']
    },
    {
      id: 'box-breathing',
      title: 'Box Breathing',
      category: 'breathing',
      duration: 5,
      durationText: '3-10 minutes',
      description: 'A simple breathing technique to calm your mind and body',
      steps: [
        'Inhale slowly through your nose for 4 counts',
        'Hold your breath for 4 counts',
        'Exhale slowly through your mouth for 4 counts',
        'Hold empty lungs for 4 counts',
        'Repeat this cycle 4-8 times'
      ],
      benefits: ['Reduces stress', 'Lowers heart rate', 'Improves focus']
    },
    {
      id: 'progressive-muscle-relaxation',
      title: 'Progressive Muscle Relaxation',
      category: 'relaxation',
      duration: 15,
      durationText: '10-15 minutes',
      description: 'Systematically tense and release muscle groups',
      steps: [
        'Start with your toes - tense for 5 seconds, then release',
        'Move up to your calves, thighs, abdomen',
        'Continue with hands, arms, shoulders, neck',
        'Finally, tense and release your face muscles',
        'Notice the contrast between tension and relaxation'
      ],
      benefits: ['Physical tension relief', 'Mental relaxation', 'Better sleep']
    }
  ],

  // Anxiety management techniques
  anxiety: [
    {
      id: 'worry-time',
      title: 'Scheduled Worry Time',
      category: 'cognitive',
      duration: 15,
      durationText: '15 minutes daily',
      description: 'Set aside specific time for worrying to prevent all-day anxiety',
      steps: [
        'Choose a specific time each day for 15 minutes',
        'Write down your worries during this time only',
        'When worries arise outside this time, remind yourself to save them',
        'During worry time, problem-solve or accept what you cannot control',
        'End by doing something pleasant'
      ],
      benefits: ['Reduces constant worry', 'Improves control', 'Better daily functioning']
    },
    {
      id: 'thought-challenging',
      title: 'Challenge Anxious Thoughts',
      category: 'cognitive',
      duration: 10,
      durationText: '10 minutes',
      description: 'Question and reframe negative thought patterns',
      steps: [
        'Write down the anxious thought',
        'Ask: Is this thought realistic?',
        'Ask: What evidence supports/contradicts this?',
        'Ask: What would I tell a friend having this thought?',
        'Write a more balanced, realistic thought'
      ],
      benefits: ['Reduces catastrophic thinking', 'Improves perspective', 'Builds resilience']
    },
    {
      id: 'anxiety-toolkit',
      title: 'Anxiety Emergency Kit',
      category: 'coping',
      duration: 5,
      durationText: 'As needed',
      description: 'Quick tools for anxiety spikes',
      steps: [
        'Keep a small object to fidget with',
        'Have calming music ready on your phone',
        'Practice deep breathing (4-7-8 technique)',
        'Use a calming scent (lavender, peppermint)',
        'Have emergency contacts readily available'
      ],
      benefits: ['Immediate relief', 'Portability', 'Sense of control']
    }
  ],

  // Depression support activities  
  depression: [
    {
      id: 'behavioral-activation',
      title: 'Daily Activity Scheduling',
      category: 'behavioral',
      duration: 20,
      durationText: 'Ongoing',
      description: 'Schedule small, achievable activities to build momentum',
      steps: [
        'List 3 small activities you used to enjoy',
        'Schedule one activity for today, however small',
        'Rate your mood before and after (1-10 scale)',
        'Gradually increase activities as you feel able',
        'Celebrate completing each activity'
      ],
      benefits: ['Increased energy', 'Mood improvement', 'Sense of accomplishment']
    },
    {
      id: 'gratitude-practice',
      title: '3 Good Things',
      category: 'cognitive',
      duration: 5,
      durationText: '5 minutes daily',
      description: 'Focus on positive aspects of your day',
      steps: [
        'Before bed, write down 3 things that went well today',
        'For each item, write why it was meaningful',
        'Include small things (good coffee, sunny weather)',
        'If struggling, start with "at least" statements',
        'Read previous entries when feeling low'
      ],
      benefits: ['Improved mood', 'Better sleep', 'Positive focus']
    },
    {
      id: 'self-compassion',
      title: 'Self-Compassion Break',
      category: 'mindfulness',
      duration: 10,
      durationText: '5-10 minutes',
      description: 'Treat yourself with kindness during difficult moments',
      steps: [
        'Acknowledge: "This is a moment of suffering"',
        'Remember: "Suffering is part of human experience"',
        'Place hand on heart and say: "May I be kind to myself"',
        'Ask: "What do I need right now?"',
        'Offer yourself the same kindness you would give a friend'
      ],
      benefits: ['Reduced self-criticism', 'Emotional healing', 'Increased resilience']
    }
  ],

  // Stress management techniques
  stress: [
    {
      id: 'time-management',
      title: 'Priority Matrix',
      category: 'organizational',
      duration: 15,
      durationText: '15 minutes',
      description: 'Organize tasks by urgency and importance',
      steps: [
        'List all your current tasks',
        'Create 4 categories: Urgent+Important, Important+Not Urgent, Urgent+Not Important, Neither',
        'Place each task in appropriate category',
        'Focus on Important+Not Urgent to prevent stress',
        'Delegate or eliminate low-priority items'
      ],
      benefits: ['Better organization', 'Reduced overwhelm', 'Clearer priorities']
    },
    {
      id: 'mindful-break',
      title: 'Mindful Micro-Break',
      category: 'mindfulness',
      duration: 2,
      durationText: '2 minutes',
      description: 'Quick mindfulness practice for busy schedules',
      steps: [
        'Set a timer for 2 minutes',
        'Close your eyes or soften your gaze',
        'Take 3 deep breaths',
        'Notice physical sensations without judgment',
        'Return to your breath when mind wanders'
      ],
      benefits: ['Stress reduction', 'Improved focus', 'Mental clarity']
    },
    {
      id: 'boundary-setting',
      title: 'Healthy Boundaries Practice',
      category: 'interpersonal',
      duration: 20,
      durationText: 'Ongoing',
      description: 'Learn to protect your energy and time',
      steps: [
        'Identify one area where you need better boundaries',
        'Practice saying "No" to low-priority requests',
        'Communicate your limits clearly and kindly',
        'Start with small boundaries before bigger ones',
        'Remember: boundaries are self-care, not selfish'
      ],
      benefits: ['Reduced stress', 'Better relationships', 'More personal time']
    }
  ],

  // Sleep improvement activities
  sleep: [
    {
      id: 'sleep-hygiene',
      title: 'Sleep Environment Optimization',
      category: 'behavioral',
      duration: 30,
      durationText: 'Evening routine',
      description: 'Create ideal conditions for restful sleep',
      steps: [
        'Keep bedroom cool (60-67°F), dark, and quiet',
        'Remove screens 1 hour before bedtime',
        'Create a consistent bedtime routine',
        'Use comfortable, breathable bedding',
        'Try white noise or earplugs if needed'
      ],
      benefits: ['Better sleep quality', 'Faster sleep onset', 'More restful nights']
    },
    {
      id: 'body-scan',
      title: 'Progressive Body Scan for Sleep',
      category: 'relaxation',
      duration: 15,
      durationText: '10-20 minutes',
      description: 'Systematic relaxation to prepare for sleep',
      steps: [
        'Lie in bed and close your eyes',
        'Start with your toes - notice and release tension',
        'Slowly move up through each body part',
        'Spend 30 seconds on each area',
        'End with your head and face muscles',
        'Let your whole body sink into the bed'
      ],
      benefits: ['Muscle relaxation', 'Mind quieting', 'Sleep preparation']
    }
  ],

  // Relationship and social activities
  relationships: [
    {
      id: 'active-listening',
      title: 'Active Listening Practice',
      category: 'communication',
      duration: 20,
      durationText: 'During conversations',
      description: 'Improve connection through better listening',
      steps: [
        'Put away distractions (phone, TV)',
        'Make eye contact and face the speaker',
        'Listen without planning your response',
        'Reflect back what you heard: "So you feel..."',
        'Ask open-ended questions to understand more'
      ],
      benefits: ['Stronger relationships', 'Better communication', 'Deeper connections']
    },
    {
      id: 'social-connection',
      title: 'Daily Social Connection',
      category: 'social',
      duration: 15,
      durationText: '10-30 minutes',
      description: 'Maintain meaningful social connections',
      steps: [
        'Reach out to one person each day',
        'Share something meaningful, not just surface-level',
        'Ask about their wellbeing and really listen',
        'Schedule regular check-ins with close friends',
        'Join groups or activities aligned with your interests'
      ],
      benefits: ['Reduced loneliness', 'Better mood', 'Support network']
    }
  ],

  // Physical wellness activities
  physical: [
    {
      id: 'gentle-movement',
      title: 'Gentle Daily Movement',
      category: 'exercise',
      duration: 15,
      durationText: '10-30 minutes',
      description: 'Low-impact movement for mental health benefits',
      steps: [
        'Start with just 5-10 minutes daily',
        'Choose activities you enjoy (walking, stretching, dancing)',
        'Focus on how movement makes you feel',
        'Gradually increase duration and intensity',
        'Celebrate consistency over perfection'
      ],
      benefits: ['Improved mood', 'Better sleep', 'Increased energy']
    },
    {
      id: 'nutrition-mood',
      title: 'Mood-Supporting Nutrition',
      category: 'nutrition',
      duration: 10,
      durationText: 'Daily habits',
      description: 'Simple nutritional changes to support mental health',
      steps: [
        'Eat regular meals to stabilize blood sugar',
        'Include omega-3 rich foods (fish, walnuts, flax)',
        'Stay hydrated with water throughout the day',
        'Limit caffeine and alcohol',
        'Include colorful fruits and vegetables'
      ],
      benefits: ['Stable energy', 'Better mood', 'Improved focus']
    }
  ]
};

class SelfCareRecommendation {
  static getRecommendations(concerns = [], mood = 'okay', availableTime = 10) {
    try {
      let recommendations = [];

      // Ensure concerns is an array
      if (!Array.isArray(concerns)) {
        concerns = typeof concerns === 'string' ? [concerns] : [];
      }

      // Crisis situation - priority recommendations
      if (concerns.includes('crisis') || concerns.includes('suicide-risk')) {
        const crisisActivities = this.filterActivitiesByTime(selfCareActivities.crisis, availableTime);
        return {
          priority: 'crisis',
          urgent: true,
          message: 'I am concerned about your safety. Here are some immediate techniques that might help:',
          activities: crisisActivities.slice(0, 2)
        };
      }

      // High anxiety
      if (concerns.includes('anxiety') || concerns.includes('panic')) {
        const anxietyActivities = this.filterActivitiesByTime(selfCareActivities.anxiety, availableTime);
        recommendations.push(...anxietyActivities.slice(0, 2));
      }

      // Depression
      if (concerns.includes('depression') || mood === 'struggling') {
        const depressionActivities = this.filterActivitiesByTime(selfCareActivities.depression, availableTime);
        recommendations.push(...depressionActivities.slice(0, 2));
      }

      // Stress
      if (concerns.includes('stress') || concerns.includes('work')) {
        const stressActivities = this.filterActivitiesByTime(selfCareActivities.stress, availableTime);
        recommendations.push(...stressActivities.slice(0, 2));
      }

      // Sleep issues
      if (concerns.includes('sleep')) {
        const sleepActivities = this.filterActivitiesByTime(selfCareActivities.sleep, availableTime);
        recommendations.push(...sleepActivities);
      }

      // Relationship concerns
      if (concerns.includes('relationships') || concerns.includes('family')) {
        const relationshipActivities = this.filterActivitiesByTime(selfCareActivities.relationships, availableTime);
        recommendations.push(...relationshipActivities.slice(0, 1));
      }

      // Default recommendations for general wellbeing
      if (recommendations.length === 0) {
        const defaultActivities = [
          selfCareActivities.anxiety[1], // thought challenging
          selfCareActivities.depression[1], // gratitude practice
          selfCareActivities.stress[1], // mindful break
          selfCareActivities.physical[0] // gentle movement
        ].filter(Boolean);

        recommendations = this.filterActivitiesByTime(defaultActivities, availableTime);
      }

      // Remove duplicates and limit to 3 activities
      const uniqueRecommendations = this.removeDuplicates(recommendations)
        .slice(0, 3);

      return {
        priority: 'standard',
        urgent: false,
        message: 'Here are some self-care activities that might help based on what you have shared:',
        activities: uniqueRecommendations
      };
    } catch (error) {
      console.error('Error getting recommendations:', error);

      // Fallback recommendations
      return {
        priority: 'standard',
        urgent: false,
        message: 'Here are some general self-care activities:',
        activities: [
          selfCareActivities.crisis[0], // grounding technique
          selfCareActivities.anxiety[1], // thought challenging
          selfCareActivities.stress[1] // mindful break
        ].filter(Boolean)
      };
    }
  }

  static filterActivitiesByTime(activities, availableTime) {
    if (!Array.isArray(activities) || !availableTime) {
      return [];
    }

    return activities.filter(activity => {
      if (!activity || typeof activity.duration !== 'number') {
        return true; // Include activities with undefined duration
      }
      return activity.duration <= availableTime;
    });
  }

  static removeDuplicates(activities) {
    if (!Array.isArray(activities)) return [];

    return activities.filter((activity, index, arr) => 
      activity && arr.findIndex(a => a && a.id === activity.id) === index
    );
  }

  static getActivityById(activityId) {
    try {
      if (!activityId) return null;

      for (const categoryName of Object.keys(selfCareActivities)) {
        const category = selfCareActivities[categoryName];
        if (Array.isArray(category)) {
          const activity = category.find(a => a && a.id === activityId);
          if (activity) return activity;
        }
      }
      return null;
    } catch (error) {
      console.error('Error finding activity by ID:', error);
      return null;
    }
  }

  static getRandomActivity(categoryName = null) {
    try {
      if (categoryName && selfCareActivities[categoryName]) {
        const activities = selfCareActivities[categoryName];
        if (Array.isArray(activities) && activities.length > 0) {
          return activities[Math.floor(Math.random() * activities.length)];
        }
      }

      // Get random activity from all categories
      const allActivities = [];
      for (const category of Object.values(selfCareActivities)) {
        if (Array.isArray(category)) {
          allActivities.push(...category);
        }
      }

      if (allActivities.length === 0) return null;

      return allActivities[Math.floor(Math.random() * allActivities.length)];
    } catch (error) {
      console.error('Error getting random activity:', error);
      return null;
    }
  }

  static getDailyRecommendation() {
    try {
      const today = new Date();
      const dayOfWeek = today.getDay();

      // Different focus for each day of the week
      const weeklyFocus = {
        0: 'physical', // Sunday - physical wellness
        1: 'stress', // Monday - stress management
        2: 'anxiety', // Tuesday - anxiety relief
        3: 'relationships', // Wednesday - social connection
        4: 'depression', // Thursday - mood boosting
        5: 'sleep', // Friday - rest and relaxation
        6: 'crisis' // Saturday - grounding and mindfulness
      };

      const focusCategory = weeklyFocus[dayOfWeek] || 'stress';
      const activity = this.getRandomActivity(focusCategory);

      return {
        dailyFocus: focusCategory,
        activity: activity || this.getRandomActivity(), // Fallback to any activity
        motivation: this.getDailyMotivation(focusCategory)
      };
    } catch (error) {
      console.error('Error getting daily recommendation:', error);

      // Fallback recommendation
      return {
        dailyFocus: 'stress',
        activity: selfCareActivities.stress[1], // mindful break
        motivation: 'Take care of yourself today - you are worth it.'
      };
    }
  }

  static getDailyMotivation(category) {
    const motivations = {
      physical: "Your body and mind are connected. A little movement can brighten your whole day.",
      stress: "Today is a chance to practice managing stress with kindness toward yourself.",
      anxiety: "Anxiety is temporary. You have tools to navigate through difficult feelings.",
      relationships: "Connection with others nourishes your soul. Reach out today.",
      depression: "Small steps count. Every moment of self-care is a victory.",
      sleep: "Rest is not laziness - it is essential self-care that you deserve.",
      crisis: "You are stronger than you know. Ground yourself in this moment."
    };

    return motivations[category] || "Take care of yourself today - you are worth it.";
  }

  // Helper method to get all activities by category
  static getActivitiesByCategory(categoryName) {
    try {
      if (categoryName && selfCareActivities[categoryName]) {
        return selfCareActivities[categoryName] || [];
      }
      return [];
    } catch (error) {
      console.error('Error getting activities by category:', error);
      return [];
    }
  }

  // Helper method to get all available categories
  static getCategories() {
    try {
      return Object.keys(selfCareActivities);
    } catch (error) {
      console.error('Error getting categories:', error);
      return [];
    }
  }

  // Helper method to get activity statistics
  static getStatistics() {
    try {
      const stats = {
        totalActivities: 0,
        categoryCounts: {},
        averageDuration: 0,
        totalDuration: 0
      };

      let totalDuration = 0;
      let activityCount = 0;

      for (const [categoryName, activities] of Object.entries(selfCareActivities)) {
        if (Array.isArray(activities)) {
          stats.categoryCounts[categoryName] = activities.length;
          stats.totalActivities += activities.length;

          activities.forEach(activity => {
            if (activity && typeof activity.duration === 'number') {
              totalDuration += activity.duration;
              activityCount++;
            }
          });
        }
      }

      stats.totalDuration = totalDuration;
      stats.averageDuration = activityCount > 0 ? Math.round(totalDuration / activityCount) : 0;

      return stats;
    } catch (error) {
      console.error('Error getting statistics:', error);
      return {
        totalActivities: 0,
        categoryCounts: {},
        averageDuration: 0,
        totalDuration: 0
      };
    }
  }
}

module.exports = {
  selfCareActivities,
  SelfCareRecommendation
};