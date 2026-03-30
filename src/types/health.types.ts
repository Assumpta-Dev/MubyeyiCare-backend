// src/types/health.types.ts
import { AlertLevel } from './common.types';

export interface LogSymptomDto {
  pregnancyId: string;
  symptoms: string[];
  severity?: AlertLevel;
  notes?: string;
}

export interface RuleEngineInput {
  symptoms: string[];
  pregnancyStage?: string;
  mood?: string;
  childAgeGroup?: string;
}

export interface RuleEngineOutput {
  alertLevel: AlertLevel;
  message: string;
  triggerMentalHealth: boolean;
  triggerSpecialist: boolean;
  nutritionTip?: string;
}

export interface HeartRateDto {
  motherId: string;
  bpm: number;
  method?: 'CAMERA_FLASH' | 'MANUAL';
}

export interface MentalHealthTriggerDto {
  motherId: string;
  trigger: 'UNPLANNED_PREGNANCY' | 'HIGH_STRESS' | 'ADOLESCENT_RISK' | 'GRIEF';
  preferredLang?: string;
}

export interface HealthAlertResponse {
  id: string;
  alertLevel: AlertLevel;
  message: string;
  isResolved: boolean;
  createdAt: string;
}

export interface NutritionTipResponse {
  id: string;
  title: string;
  content: string;
  ageGroup?: string;
  stage?: string;
}
