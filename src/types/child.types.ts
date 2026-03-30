// src/types/child.types.ts

export type ChildAgeGroup =
  | 'NEWBORN'
  | 'INFANT'
  | 'EARLY_INFANT'
  | 'TODDLER'
  | 'PRESCHOOL';

export interface CreateChildDto {
  firstName: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE';
}

export interface RecordGrowthDto {
  childId: string;
  recordedAt?: string;
  weightKg?: number;
  heightCm?: number;
  headCircumferenceCm?: number;
  muacCm?: number;
  notes?: string;
}

export interface LogFeedingDto {
  childId: string;
  feedingType: 'BREASTFEED' | 'FORMULA' | 'COMPLEMENTARY';
  durationMinutes?: number;
  foodItems?: string[];
  notes?: string;
}

export interface LogActivityDto {
  childId: string;
  activityType: 'SLEEP' | 'PLAY' | 'CRY' | 'BATH';
  durationMins?: number;
  notes?: string;
}

export interface SubmitCryAnalysisDto {
  childId: string;
  rawAudioRef?: string;
  detectedPattern?: 'HUNGRY' | 'PAIN' | 'TIRED' | 'UNKNOWN';
  confidence?: number;
  notes?: string;
}

export interface GrowthSummaryResponse {
  child: {
    id: string;
    firstName: string;
    ageGroup: ChildAgeGroup;
  };
  latestGrowth?: {
    weightKg?: number;
    heightCm?: number;
    isStunted?: boolean;
    isWasted?: boolean;
    recordedAt: string;
  };
  growthTrend: Array<{
    recordedAt: string;
    weightKg?: number;
    heightCm?: number;
  }>;
}
