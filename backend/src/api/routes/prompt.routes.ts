import express from 'express';
import { PromptService } from '../../infrastructure/llm/PromptService';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();
const promptService = new PromptService(prisma);

// Получить все шаблоны
router.get('/templates', async (req, res) => {
  try {
    const templates = await promptService.getAllTemplates();
    res.json(templates);
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
});

// Получить шаблон по ID
router.get('/templates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const template = await promptService.getTemplateById(id);
    
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    
    res.json(template);
  } catch (error) {
    console.error('Error fetching template:', error);
    res.status(500).json({ error: 'Failed to fetch template' });
  }
});

// Получить шаблоны по типу
router.get('/templates/type/:entityType', async (req, res) => {
  try {
    const { entityType } = req.params;
    const templates = await promptService.getTemplatesByType(entityType);
    res.json(templates);
  } catch (error) {
    console.error('Error fetching templates by type:', error);
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
});

// Создать новый шаблон
router.post('/templates', async (req, res) => {
  try {
    const { name, entityType, systemPrompt, userPromptTemplate, variables } = req.body;
    
    if (!name || !entityType || !systemPrompt || !userPromptTemplate) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, entityType, systemPrompt, userPromptTemplate' 
      });
    }

    const template = await promptService.createPromptTemplate(
      name,
      entityType,
      systemPrompt,
      userPromptTemplate,
      variables || []
    );
    
    res.json(template);
  } catch (error: any) {
    console.error('Error creating template:', error);
    res.status(500).json({ error: error.message || 'Failed to create template' });
  }
});

// Обновить шаблон (создаёт новую версию)
router.put('/templates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { systemPrompt, userPromptTemplate } = req.body;
    
    const template = await promptService.updatePromptTemplate(
      id,
      systemPrompt,
      userPromptTemplate
    );
    
    res.json(template);
  } catch (error: any) {
    console.error('Error updating template:', error);
    res.status(500).json({ error: error.message || 'Failed to update template' });
  }
});

export { router as promptRoutes };
