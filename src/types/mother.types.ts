// src/types/mother.types.ts

export type PregnancyStage =
  | 'FIRST_TRIMESTER'
  | 'SECOND_TRIMESTER'
  | 'THIRD_TRIMESTER'
  | 'POSTPARTUM';

export type MoodType = 'HAPPY' | 'SAD' | 'STRESSED' | 'ANXIOUS' | 'NEUTRAL';

export interface CreateMotherProfileDto {
  firstName: string;
  lastName: string;
  dateOfBirth: string; // ISO date string
  district: string;
  sector?: string;
  isAdolescent?: boolean;
  isUnplannedPreg?: boolean;
}

export interface UpdateMotherProfileDto extends Partial<CreateMotherProfileDto> {}

export interface CreatePregnancyDto {
  estimatedDueDate: string;
  lastMenstrualPeriod?: string;
  isHighRisk?: boolean;
}

export interface CreateANCVisitDto {
  pregnancyId: string;
  visitNumber: number;
  visitDate: string;
  facilityName?: string;
  notes?: string;
}

export interface LogMoodDto {
  mood: MoodType;
  notes?: string;
}

export interface MotherProfileResponse {
  id: string;
  firstName: string;
  lastName: string;
  district: string;
  isAdolescent: boolean;
  pregnancies: PregnancySummary[];
  children: ChildSummary[];
  subscription?: SubscriptionSummary;
}

export interface PregnancySummary {
  id: string;
  estimatedDueDate: string;
  currentStage: PregnancyStage;
  isActive: boolean;
  isHighRisk: boolean;
  ancVisitsCount: number;
}

export interface ChildSummary {
  id: string;
  firstName: string;
  ageGroup: string;
}

export interface SubscriptionSummary {
  planType: string;
  expiryDate?: string;
}
