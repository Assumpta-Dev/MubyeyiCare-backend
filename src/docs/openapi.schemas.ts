export const schemas = {
  UserRole: {
    type: 'string',
    description: 'Account role.',
    enum: ['MOTHER', 'HEALTH_WORKER', 'ADMIN', 'NGO_PARTNER'],
  },
  Language: {
    type: 'string',
    description: 'Preferred language.',
    enum: ['KINYARWANDA', 'ENGLISH', 'FRENCH'],
  },
  AlertLevel: {
    type: 'string',
    description: 'Severity level.',
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
  },
  MoodType: {
    type: 'string',
    description: 'Mood value.',
    enum: ['HAPPY', 'SAD', 'STRESSED', 'ANXIOUS', 'NEUTRAL'],
  },
  PaymentGateway: {
    type: 'string',
    description: 'Payment provider.',
    enum: ['MTN_MOMO', 'AIRTEL_MONEY', 'CARD'],
  },
  PaymentFeature: {
    type: 'string',
    description: 'Feature to unlock.',
    enum: ['SPECIALIST_CHAT', 'VIDEO_TUTORIAL', 'DETAILED_NUTRITION_PLAN', 'PREMIUM_TIPS'],
  },
  AuthTokens: {
    type: 'object',
    properties: {
      accessToken: {
        type: 'string',
        description: 'Use as Bearer token.',
        example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      },
      refreshToken: {
        type: 'string',
        description: 'Use to get a new access token.',
        example: 'refresh-token-value',
      },
    },
    required: ['accessToken', 'refreshToken'],
  },
  AuthUser: {
    type: 'object',
    properties: {
      id: { type: 'string', format: 'uuid', description: 'User ID.' },
      phone: { type: 'string', description: 'Login phone number.', example: '+250788123456' },
      email: { type: 'string', format: 'email', nullable: true, description: 'Email address.' },
      role: { $ref: '#/components/schemas/UserRole' },
      preferredLang: { $ref: '#/components/schemas/Language' },
      isVerified: { type: 'boolean', description: 'Verification status.' },
    },
    required: ['id', 'phone', 'role', 'preferredLang', 'isVerified'],
  },
  AuthResponseData: {
    type: 'object',
    properties: {
      user: { $ref: '#/components/schemas/AuthUser' },
      tokens: { $ref: '#/components/schemas/AuthTokens' },
    },
    required: ['user', 'tokens'],
  },
  RegisterRequest: {
    type: 'object',
    properties: {
      phone: { type: 'string', description: 'Phone number.', example: '+250788123456' },
      password: { type: 'string', description: 'Password.', example: 'StrongPass1' },
      email: { type: 'string', format: 'email', description: 'Email.', example: 'user@example.com' },
      preferredLang: { $ref: '#/components/schemas/Language' },
      role: { $ref: '#/components/schemas/UserRole' },
    },
    required: ['phone', 'password'],
  },
  LoginRequest: {
    type: 'object',
    properties: {
      phone: { type: 'string', description: 'Registered phone number.', example: '+250788123456' },
      password: { type: 'string', description: 'Account password.', example: 'StrongPass1' },
    },
    required: ['phone', 'password'],
  },
  VerifyOtpRequest: {
    type: 'object',
    properties: {
      phone: { type: 'string', description: 'Phone number.', example: '+250788123456' },
      otp: { type: 'string', description: '4-digit code.', example: '1234' },
    },
    required: ['phone', 'otp'],
  },
  TokenRequest: {
    type: 'object',
    properties: {
      refreshToken: {
        type: 'string',
        description: 'Refresh token.',
        example: 'refresh-token-value',
      },
    },
    required: ['refreshToken'],
  },
  MotherProfileCreateRequest: {
    type: 'object',
    properties: {
      firstName: { type: 'string', description: 'First name.', example: 'Aline' },
      lastName: { type: 'string', description: 'Last name.', example: 'Mukamana' },
      dateOfBirth: { type: 'string', format: 'date', description: 'Date of birth.', example: '1998-04-11' },
      district: { type: 'string', description: 'District.', example: 'Gasabo' },
      sector: { type: 'string', description: 'Sector.', example: 'Kimironko' },
      isAdolescent: { type: 'boolean', description: 'Is adolescent.', example: false },
      isUnplannedPreg: { type: 'boolean', description: 'Pregnancy was unplanned.', example: false },
    },
    required: ['firstName', 'lastName', 'dateOfBirth', 'district'],
  },
  PregnancyRequest: {
    type: 'object',
    properties: {
      estimatedDueDate: {
        type: 'string',
        format: 'date',
        description: 'Expected delivery date.',
        example: '2026-11-10',
      },
      lastMenstrualPeriod: {
        type: 'string',
        format: 'date',
        description: 'First day of last period.',
        example: '2026-02-01',
      },
      isHighRisk: {
        type: 'boolean',
        description: 'High-risk pregnancy.',
        example: false,
      },
    },
    required: ['estimatedDueDate'],
  },
  AncVisitRequest: {
    type: 'object',
    properties: {
      pregnancyId: {
        type: 'string',
        format: 'uuid',
        description: 'Pregnancy ID.',
        example: '11111111-1111-1111-1111-111111111111',
      },
      visitNumber: { type: 'integer', description: 'Visit number.', example: 2 },
      visitDate: { type: 'string', format: 'date', description: 'Visit date.', example: '2026-04-10' },
      facilityName: { type: 'string', description: 'Clinic or hospital.', example: 'Kimironko Health Center' },
      notes: { type: 'string', description: 'Extra note.', example: 'Vitals stable' },
    },
    required: ['pregnancyId', 'visitNumber', 'visitDate'],
  },
  MoodRequest: {
    type: 'object',
    properties: {
      mood: { $ref: '#/components/schemas/MoodType' },
      notes: { type: 'string', description: 'Optional note.', example: 'Feeling calm today' },
    },
    required: ['mood'],
  },
  ChildCreateRequest: {
    type: 'object',
    properties: {
      firstName: { type: 'string', description: 'Child first name.', example: 'Ineza' },
      dateOfBirth: { type: 'string', format: 'date', description: 'Child birth date.', example: '2025-12-12' },
      gender: { type: 'string', description: 'Child gender.', enum: ['MALE', 'FEMALE'] },
    },
    required: ['firstName', 'dateOfBirth', 'gender'],
  },
  GrowthRecordRequest: {
    type: 'object',
    properties: {
      childId: {
        type: 'string',
        format: 'uuid',
        description: 'Child ID.',
        example: '22222222-2222-2222-2222-222222222222',
      },
      recordedAt: { type: 'string', format: 'date-time', description: 'When measured.' },
      weightKg: { type: 'number', description: 'Weight in kg.', example: 6.4 },
      heightCm: { type: 'number', description: 'Height in cm.', example: 61.2 },
      headCircumferenceCm: { type: 'number', description: 'Head size in cm.', example: 40.1 },
      muacCm: { type: 'number', description: 'Upper arm size in cm.', example: 13.3 },
      notes: { type: 'string', description: 'Optional note.', example: 'Routine check' },
    },
    required: ['childId'],
  },
  FeedingLogRequest: {
    type: 'object',
    properties: {
      childId: {
        type: 'string',
        format: 'uuid',
        description: 'Child ID.',
        example: '22222222-2222-2222-2222-222222222222',
      },
      feedingType: { type: 'string', description: 'How the child was fed.', enum: ['BREASTFEED', 'FORMULA', 'COMPLEMENTARY'] },
      durationMinutes: { type: 'integer', description: 'Minutes spent feeding.', example: 20 },
      foodItems: {
        type: 'array',
        description: 'Foods given.',
        items: { type: 'string' },
        example: ['porridge', 'banana'],
      },
      notes: { type: 'string', description: 'Optional note.', example: 'Fed well' },
    },
    required: ['childId', 'feedingType'],
  },
  ActivityLogRequest: {
    type: 'object',
    properties: {
      childId: {
        type: 'string',
        format: 'uuid',
        description: 'Child ID.',
        example: '22222222-2222-2222-2222-222222222222',
      },
      activityType: { type: 'string', description: 'Activity type.', enum: ['SLEEP', 'PLAY', 'CRY', 'BATH'] },
      durationMins: { type: 'integer', description: 'Minutes.', example: 45 },
      notes: { type: 'string', description: 'Optional note.', example: 'Afternoon nap' },
    },
    required: ['childId', 'activityType'],
  },
  CryAnalysisRequest: {
    type: 'object',
    properties: {
      childId: {
        type: 'string',
        format: 'uuid',
        description: 'Child ID.',
        example: '22222222-2222-2222-2222-222222222222',
      },
      rawAudioRef: { type: 'string', description: 'Saved audio file link.', example: 'https://res.cloudinary.com/demo/video/upload/cry-001.mp3' },
      detectedPattern: { type: 'string', description: 'Selected cry pattern.', enum: ['HUNGRY', 'PAIN', 'TIRED', 'UNKNOWN'] },
      confidence: { type: 'number', minimum: 0, maximum: 1, description: 'Optional confidence for the selected pattern.', example: 0.84 },
      notes: { type: 'string', description: 'Optional note about the cry.', example: 'Crying before feeding' },
    },
    required: ['childId', 'detectedPattern'],
  },
  SymptomRequest: {
    type: 'object',
    properties: {
      pregnancyId: {
        type: 'string',
        format: 'uuid',
        description: 'Pregnancy ID.',
        example: '11111111-1111-1111-1111-111111111111',
      },
      symptoms: {
        type: 'array',
        description: 'Symptoms list.',
        items: { type: 'string' },
        example: ['headache', 'dizziness'],
      },
      severity: { $ref: '#/components/schemas/AlertLevel' },
      notes: { type: 'string', description: 'Optional note.', example: 'Started this morning' },
    },
    required: ['pregnancyId', 'symptoms'],
  },
  MentalHealthRequest: {
    type: 'object',
    properties: {
      trigger: {
        type: 'string',
        description: 'Reason for support.',
        enum: ['UNPLANNED_PREGNANCY', 'HIGH_STRESS', 'ADOLESCENT_RISK', 'GRIEF'],
      },
      preferredLang: { $ref: '#/components/schemas/Language' },
    },
    required: ['trigger'],
  },
  HeartRateRequest: {
    type: 'object',
    properties: {
      bpm: { type: 'number', minimum: 30, maximum: 220, description: 'Beats per minute.', example: 82 },
      method: { type: 'string', description: 'How measured.', enum: ['CAMERA_FLASH', 'MANUAL'] },
    },
    required: ['bpm'],
  },
  PaymentInitiateRequest: {
    type: 'object',
    properties: {
      amount: { type: 'number', description: 'Amount in RWF.', example: 500 },
      gateway: { $ref: '#/components/schemas/PaymentGateway' },
      featureToUnlock: { $ref: '#/components/schemas/PaymentFeature' },
      phone: { type: 'string', description: 'Phone to charge.', example: '+250788123456' },
    },
    required: ['amount', 'gateway', 'featureToUnlock', 'phone'],
  },
  PaymentCallbackRequest: {
    type: 'object',
    properties: {
      externalRef: { type: 'string', description: 'Provider transaction reference.', example: 'txn-12345' },
      status: { type: 'string', description: 'Payment result.', enum: ['SUCCESS', 'FAILED'] },
      gateway: { $ref: '#/components/schemas/PaymentGateway' },
      amount: { type: 'number', description: 'Confirmed amount.', example: 500 },
    },
    required: ['externalRef', 'status', 'gateway', 'amount'],
  },
  ChatSessionRequest: {
    type: 'object',
    properties: {
      healthWorkerId: {
        type: 'string',
        format: 'uuid',
        description: 'Health worker ID.',
        example: '33333333-3333-3333-3333-333333333333',
      },
    },
    required: ['healthWorkerId'],
  },
  ChatMessageRequest: {
    type: 'object',
    properties: {
      content: { type: 'string', description: 'Message text.', example: 'I need help understanding these symptoms.' },
    },
    required: ['content'],
  },
  InsightReportRequest: {
    type: 'object',
    properties: {
      regionId: { type: 'string', description: 'Region code.', example: 'rw-kgl-gasabo' },
      regionName: { type: 'string', description: 'Region name.', example: 'Gasabo' },
      trendType: {
        type: 'string',
        description: 'Issue being reported.',
        enum: [
          'HIGH_NAUSEA',
          'POOR_FEEDING',
          'LOW_WEIGHT_GAIN',
          'HIGH_STRESS',
          'MISSED_ANC',
          'MALNUTRITION_RISK',
        ],
      },
    },
    required: ['regionId', 'regionName', 'trendType'],
  },
};
