import express from 'express';
import { PrismaClient } from '@prisma/client';
import { ChatService } from '../../infrastructure/llm/ChatService';
import { LangchainService } from '../../infrastructure/llm/LangchainService';
import { ContextOptimizationService } from '../../infrastructure/llm/ContextOptimizationService';
import { OpenAIService } from '../../infrastructure/llm/OpenAIService';
import { PromptService } from '../../infrastructure/llm/PromptService';

const router = express.Router();
const prisma = new PrismaClient();
const promptService = new PromptService(prisma);
const openAIService = new OpenAIService(promptService, prisma);
const langchainService = new LangchainService();
const contextOptimizer = openAIService.getContextOptimizer();
const chatService = new ChatService(
  prisma,
  langchainService,
  contextOptimizer,
  openAIService
);

// Создать новую беседу
router.post('/conversation', async (req, res) => {
  try {
    const { entityType, entityId, title } = req.body;
    
    if (!entityType || !entityId) {
      return res.status(400).json({ 
        error: 'entityType and entityId are required' 
      });
    }

    const conversation = await chatService.createConversation({
      entityType,
      entityId,
      title,
    });

    res.json(conversation);
  } catch (error: any) {
    console.error('Error creating conversation:', error);
    res.status(500).json({
      error: 'Ошибка при создании беседы',
      message: error.message
    });
  }
});

// Получить беседу с сообщениями
router.get('/conversation/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const conversation = await chatService.getConversation(id);
    
    if (!conversation) {
      return res.status(404).json({ error: 'Беседа не найдена' });
    }

    res.json(conversation);
  } catch (error: any) {
    console.error('Error fetching conversation:', error);
    res.status(500).json({
      error: 'Ошибка при получении беседы',
      message: error.message
    });
  }
});

// Получить все беседы для сущности
router.get('/entity/:entityType/:entityId', async (req, res) => {
  try {
    const { entityType, entityId } = req.params;
    const conversations = await chatService.getEntityConversations(
      entityType,
      entityId
    );

    res.json(conversations);
  } catch (error: any) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({
      error: 'Ошибка при получении бесед',
      message: error.message
    });
  }
});

// Отправить сообщение в беседу
router.post('/message', async (req, res) => {
  try {
    const { conversationId, userMessage, context } = req.body;
    
    if (!conversationId || !userMessage) {
      return res.status(400).json({ 
        error: 'conversationId and userMessage are required' 
      });
    }

    if (!context) {
      return res.status(400).json({ 
        error: 'context is required' 
      });
    }

    const result = await chatService.sendMessage({
      conversationId,
      userMessage,
      context,
    });

    res.json({
      message: result.message,
      assistantResponse: result.assistantResponse,
    });
  } catch (error: any) {
    console.error('Error sending message:', error);
    res.status(500).json({
      error: 'Ошибка при отправке сообщения',
      message: error.message
    });
  }
});

// Удалить беседу
router.delete('/conversation/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await chatService.deleteConversation(id);
    res.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting conversation:', error);
    res.status(500).json({
      error: 'Ошибка при удалении беседы',
      message: error.message
    });
  }
});

// Редактировать текст через LLM
router.post('/edit-text', async (req, res) => {
  try {
    const { text, instruction, context } = req.body;
    
    if (!text || !instruction || !context) {
      return res.status(400).json({ 
        error: 'text, instruction, and context are required' 
      });
    }

    const editedText = await openAIService.editTextWithLLM(
      text,
      instruction,
      context
    );

    res.json({ editedText });
  } catch (error: any) {
    console.error('Error editing text:', error);
    res.status(500).json({
      error: 'Ошибка при редактировании текста',
      message: error.message
    });
  }
});

export { router as chatRoutes };
