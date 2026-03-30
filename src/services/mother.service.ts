// src/services/mother.service.ts
import { prisma } from '../config/prisma';
import { AppError } from '../utils/errors';
import {
  CreateMotherProfileDto,
  UpdateMotherProfileDto,
  CreatePregnancyDto,
  CreateANCVisitDto,
  LogMoodDto,
} from '../types/mother.types';

export class MotherService {
  async createProfile(userId: string, dto: CreateMotherProfileDto) {
    const existing = await prisma.mother.findUnique({ where: { userId } });
    if (existing) throw new AppError('Profile already exists', 409);

    const dob = new Date(dto.dateOfBirth);
    const age = new Date().getFullYear() - dob.getFullYear();
    const isAdolescent = dto.isAdolescent ?? age < 19;

    return prisma.mother.create({
      data: { userId, ...dto, dateOfBirth: dob, isAdolescent },
    });
  }

  async getProfile(userId: string) {
    const mother = await prisma.mother.findUnique({
      where: { userId },
      include: {
        pregnancies: { where: { isActive: true } },
        children: true,
        subscription: true,
        ancVisits: { orderBy: { visitDate: 'desc' }, take: 5 },
      },
    });
    if (!mother) throw new AppError('Profile not found', 404);
    return mother;
  }

  async updateProfile(userId: string, dto: UpdateMotherProfileDto) {
    const mother = await prisma.mother.findUnique({ where: { userId } });
    if (!mother) throw new AppError('Profile not found', 404);
    return prisma.mother.update({
      where: { userId },
      data: { ...dto, dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined },
    });
  }

  async createPregnancy(userId: string, dto: CreatePregnancyDto) {
    const mother = await prisma.mother.findUnique({ where: { userId } });
    if (!mother) throw new AppError('Mother profile not found', 404);

    // Deactivate previous active pregnancies
    await prisma.pregnancy.updateMany({
      where: { motherId: mother.id, isActive: true },
      data: { isActive: false },
    });

    return prisma.pregnancy.create({
      data: {
        motherId: mother.id,
        estimatedDueDate: new Date(dto.estimatedDueDate),
        lastMenstrualPeriod: dto.lastMenstrualPeriod ? new Date(dto.lastMenstrualPeriod) : undefined,
        isHighRisk: dto.isHighRisk ?? false,
      },
    });
  }

  async getPregnancies(userId: string) {
    const mother = await prisma.mother.findUnique({ where: { userId } });
    if (!mother) throw new AppError('Profile not found', 404);
    return prisma.pregnancy.findMany({
      where: { motherId: mother.id },
      include: { ancVisits: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async logANCVisit(userId: string, dto: CreateANCVisitDto) {
    const mother = await prisma.mother.findUnique({ where: { userId } });
    if (!mother) throw new AppError('Profile not found', 404);
    return prisma.aNCVisit.create({
      data: {
        motherId: mother.id,
        pregnancyId: dto.pregnancyId,
        visitNumber: dto.visitNumber,
        visitDate: new Date(dto.visitDate),
        facilityName: dto.facilityName,
        notes: dto.notes,
      },
    });
  }

  async getANCVisits(pregnancyId: string) {
    return prisma.aNCVisit.findMany({
      where: { pregnancyId },
      orderBy: { visitDate: 'asc' },
    });
  }

  async logMood(userId: string, dto: LogMoodDto) {
    const mother = await prisma.mother.findUnique({ where: { userId } });
    if (!mother) throw new AppError('Profile not found', 404);
    return prisma.moodLog.create({
      data: { motherId: mother.id, mood: dto.mood, notes: dto.notes },
    });
  }

  async getMoodHistory(userId: string) {
    const mother = await prisma.mother.findUnique({ where: { userId } });
    if (!mother) throw new AppError('Profile not found', 404);
    return prisma.moodLog.findMany({
      where: { motherId: mother.id },
      orderBy: { loggedAt: 'desc' },
      take: 30,
    });
  }
}
