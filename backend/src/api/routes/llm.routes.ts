import express from 'express';
import { PrismaClient } from '@prisma/client';
import { OpenAIService } from '../../infrastructure/llm/OpenAIService';
import { PromptService } from '../../infrastructure/llm/PromptService';

const router = express.Router();
const prisma = new PrismaClient();
const promptService = new PromptService(prisma);
const openAIService = new OpenAIService(promptService, prisma);

// Генерация библии мира
router.post('/generate/world-bible', async (req, res) => {
  try {
    const { projectDescription } = req.body;
    
    if (!projectDescription) {
      return res.status(400).json({ error: 'projectDescription is required' });
    }

    const result = await openAIService.generateWorldBible(projectDescription);
    res.json(result);
  } catch (error: any) {
    console.error('Error generating world bible:', error);
    
    if (error.message?.includes('API key')) {
      return res.status(500).json({
        error: 'Ошибка конфигурации OpenAI API',
        message: 'Проверьте OPENAI_API_KEY в файле .env'
      });
    }
    
    if (error.status === 401) {
      return res.status(401).json({
        error: 'Неверный API ключ OpenAI',
        message: 'Проверьте правильность OPENAI_API_KEY в файле .env'
      });
    }

    res.status(500).json({
      error: 'Ошибка при генерации через LLM',
      message: error.message
    });
  }
});

// Генерация персонажа
router.post('/generate/character', async (req, res) => {
  try {
    const { name, role, projectId } = req.body;
    
    if (!name || !role || !projectId) {
      return res.status(400).json({ 
        error: 'name, role, and projectId are required' 
      });
    }

    // Получаем библию мира проекта
    const worldBible = await prisma.worldBible.findUnique({
      where: { projectId }
    });

    const result = await openAIService.generateCharacter(
      name,
      role,
      worldBible ? { rules: worldBible.rules } : null
    );
    
    res.json(result);
  } catch (error: any) {
    console.error('Error generating character:', error);
    res.status(500).json({
      error: 'Ошибка при генерации персонажа',
      message: error.message
    });
  }
});

// Генерация сцены
router.post('/generate/scene', async (req, res) => {
  try {
    const { sceneId, projectId } = req.body;
    
    // Placeholder - будет реализовано позже
    res.json({ message: 'Scene generation - to be implemented' });
  } catch (error: any) {
    console.error('Error generating scene:', error);
    res.status(500).json({
      error: 'Ошибка при генерации сцены',
      message: error.message
    });
  }
});

export { router as llmRoutes };
