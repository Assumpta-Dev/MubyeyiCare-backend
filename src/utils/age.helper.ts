// src/utils/age.helper.ts
import { ChildAgeGroup } from '../types/child.types';
import { PregnancyStage } from '../types/mother.types';

export class AgeHelper {
  static computeChildAgeGroup(dateOfBirth: Date): ChildAgeGroup {
    const months = Math.floor(
      (Date.now() - dateOfBirth.getTime()) / (1000 * 60 * 60 * 24 * 30.44)
    );
    if (months < 1)  return 'NEWBORN';
    if (months < 6)  return 'INFANT';
    if (months < 12) return 'EARLY_INFANT';
    if (months < 36) return 'TODDLER';
    return 'PRESCHOOL';
  }

  static computePregnancyStage(lastMenstrualPeriod: Date): PregnancyStage {
    const weeks = Math.floor(
      (Date.now() - lastMenstrualPeriod.getTime()) / (1000 * 60 * 60 * 24 * 7)
    );
    if (weeks <= 13) return 'FIRST_TRIMESTER';
    if (weeks <= 26) return 'SECOND_TRIMESTER';
    return 'THIRD_TRIMESTER';
  }

  static getAgeInMonths(dateOfBirth: Date): number {
    return Math.floor(
      (Date.now() - dateOfBirth.getTime()) / (1000 * 60 * 60 * 24 * 30.44)
    );
  }

  static getAgeInWeeks(lastMenstrualPeriod: Date): number {
    return Math.floor(
      (Date.now() - lastMenstrualPeriod.getTime()) / (1000 * 60 * 60 * 24 * 7)
    );
  }
}
