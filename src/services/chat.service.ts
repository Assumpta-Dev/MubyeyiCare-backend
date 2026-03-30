// src/services/chat.service.ts
import { prisma } from "../config/prisma";
import { AppError } from "../utils/errors";
import { Role } from "@prisma/client";

export class ChatService {
  async startSession(userId: string, healthWorkerId: string) {
    const mother = await prisma.mother.findUnique({ where: { userId } });
    if (!mother) throw new AppError("Mother profile not found", 404);

    // Verify premium subscription
    const subscription = await prisma.subscriptionRecord.findUnique({
      where: { motherId: mother.id },
    });
    const isPremium =
      subscription?.planType === "PREMIUM" &&
      subscription?.feature === "SPECIALIST_CHAT" &&
      !!subscription?.expiryDate &&
      subscription.expiryDate > new Date();

    if (!isPremium)
      throw new AppError(
        "Premium subscription required for specialist chat",
        403,
      );

    const worker = await prisma.healthWorker.findUnique({
      where: { id: healthWorkerId },
    });
    if (!worker || !worker.isAvailable)
      throw new AppError("Specialist not available", 404);

    return prisma.chatSession.create({
      data: {
        motherId: mother.id,
        healthWorkerId,
        isPremium: true,
      },
      include: {
        healthWorker: { include: { user: { select: { phone: true } } } },
      },
    });
  }

  async sendMessage(sessionId: string, senderRole: string, content: string) {
    const session = await prisma.chatSession.findUnique({
      where: { id: sessionId },
    });
    if (!session) throw new AppError("Chat session not found", 404);
    if (session.endedAt) throw new AppError("Session has ended", 400);

    return prisma.chatMessage.create({
      data: { sessionId, senderRole: senderRole as Role, content },
    });
  }

  async getSessionMessages(sessionId: string) {
    const session = await prisma.chatSession.findUnique({
      where: { id: sessionId },
    });
    if (!session) throw new AppError("Session not found", 404);

    return prisma.chatMessage.findMany({
      where: { sessionId },
      orderBy: { sentAt: "asc" },
    });
  }

  async endSession(sessionId: string) {
    const session = await prisma.chatSession.findUnique({
      where: { id: sessionId },
    });
    if (!session) throw new AppError("Session not found", 404);
    return prisma.chatSession.update({
      where: { id: sessionId },
      data: { endedAt: new Date() },
    });
  }

  async getAvailableSpecialists() {
    return prisma.healthWorker.findMany({
      where: { isAvailable: true },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        specialization: true,
        facilityName: true,
        district: true,
      },
    });
  }
}
