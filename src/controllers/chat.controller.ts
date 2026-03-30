// src/controllers/chat.controller.ts
import { Response, NextFunction } from 'express';
import { ChatService } from '../services/chat.service';
import { AuthenticatedRequest } from '../types/auth.types';
import { ApiResponse } from '../types/common.types';

export class ChatController {
  private chatService = new ChatService();

  startSession = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { healthWorkerId } = req.body;
      const session = await this.chatService.startSession(req.user!.userId, healthWorkerId);
      res.status(201).json(<ApiResponse>{ success: true, message: 'Chat session started', data: session });
    } catch (error) { next(error); }
  };

  sendMessage = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { sessionId } = req.params;
      const { content } = req.body;
      const message = await this.chatService.sendMessage(sessionId, req.user!.role, content);
      res.status(201).json(<ApiResponse>{ success: true, message: 'Message sent', data: message });
    } catch (error) { next(error); }
  };

  getSessionMessages = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { sessionId } = req.params;
      const messages = await this.chatService.getSessionMessages(sessionId);
      res.status(200).json(<ApiResponse>{ success: true, message: 'Messages retrieved', data: messages });
    } catch (error) { next(error); }
  };

  endSession = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { sessionId } = req.params;
      await this.chatService.endSession(sessionId);
      res.status(200).json(<ApiResponse>{ success: true, message: 'Session ended' });
    } catch (error) { next(error); }
  };

  getAvailableSpecialists = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const specialists = await this.chatService.getAvailableSpecialists();
      res.status(200).json(<ApiResponse>{ success: true, message: 'Specialists retrieved', data: specialists });
    } catch (error) { next(error); }
  };
}
