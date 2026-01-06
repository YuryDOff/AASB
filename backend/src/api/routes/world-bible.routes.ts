import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// Получить библию мира проекта
router.get('/project/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    
    // Проверяем, существует ли проект, если нет - создаем
    let project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      // Если projectId не является валидным UUID, создаем новый проект
      // Иначе пытаемся использовать переданный projectId
      try {
        project = await prisma.project.create({
          data: {
            id: projectId,
            title: 'Default Project',
            description: 'Default project created automatically',
          },
        });
      } catch (createError: any) {
        // Если не удалось создать (например, projectId не валидный UUID), создаем с новым UUID
        project = await prisma.project.create({
          data: {
            title: 'Default Project',
            description: 'Default project created automatically',
          },
        });
      }
    }
    
    const actualProjectId = project.id;
    
    let worldBible = await prisma.worldBible.findUnique({
      where: { projectId: actualProjectId },
    });

    // Если нет, создаем пустую
    if (!worldBible) {
      worldBible = await prisma.worldBible.create({
        data: {
          projectId: actualProjectId,
        },
      });
    }

    res.json(worldBible);
  } catch (error: any) {
    console.error('Error fetching world bible:', error);
    res.status(500).json({
      error: 'Ошибка при получении библии мира',
      message: error.message
    });
  }
});

// Сохранить библию мира
router.post('/project/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    const { history, rules, limitations, themes } = req.body;

    const worldBible = await prisma.worldBible.upsert({
      where: { projectId },
      update: {
        history,
        rules,
        limitations,
        themes,
      },
      create: {
        projectId,
        history,
        rules,
        limitations,
        themes,
      },
    });

    res.json(worldBible);
  } catch (error: any) {
    console.error('Error saving world bible:', error);
    res.status(500).json({
      error: 'Ошибка при сохранении библии мира',
      message: error.message
    });
  }
});

export { router as worldBibleRoutes };
