import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// Подсчет слов в тексте
function countWords(text: string | null): number {
  if (!text) return 0;
  // Удаляем HTML теги и считаем слова
  const textWithoutHtml = text.replace(/<[^>]*>/g, ' ');
  const words = textWithoutHtml.trim().split(/\s+/).filter(word => word.length > 0);
  return words.length;
}

// Получить статистику проекта
router.get('/:projectId/stats', async (req, res) => {
  try {
    const { projectId } = req.params;

    // Проверяем, существует ли проект
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        worldBible: true,
        characters: true,
        structure: {
          include: {
            acts: {
              include: {
                chapters: {
                  include: {
                    scenes: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!project) {
      return res.status(404).json({
        error: 'Проект не найден',
        message: `Проект с ID ${projectId} не существует`,
      });
    }

    // Подсчитываем слова из WorldBible
    let totalWords = 0;
    if (project.worldBible) {
      totalWords += countWords(project.worldBible.history);
      totalWords += countWords(project.worldBible.rules);
      totalWords += countWords(project.worldBible.limitations);
      totalWords += countWords(project.worldBible.themes);
    }

    // Подсчитываем слова из Characters
    for (const character of project.characters) {
      totalWords += countWords(character.externalGoal);
      totalWords += countWords(character.internalDesire);
      totalWords += countWords(character.fear);
      totalWords += countWords(character.falseBelief);
    }

    // Подсчитываем слова из Scenes (goal, conflict, outcome)
    if (project.structure) {
      for (const act of project.structure.acts) {
        for (const chapter of act.chapters) {
          for (const scene of chapter.scenes) {
            totalWords += countWords(scene.goal);
            totalWords += countWords(scene.conflict);
            totalWords += countWords(scene.outcome);
          }
        }
      }
    }

    // Подсчитываем количество сцен
    let scenesCount = 0;
    if (project.structure) {
      for (const act of project.structure.acts) {
        for (const chapter of act.chapters) {
          scenesCount += chapter.scenes.length;
        }
      }
    }

    // Количество страниц (приблизительно: 1 страница = 250 слов)
    const totalPages = Math.ceil(totalWords / 250);

    // Количество персонажей
    const charactersCount = project.characters.length;

    res.json({
      projectId: project.id,
      title: project.title,
      totalWords,
      totalPages,
      charactersCount,
      scenesCount,
    });
  } catch (error: any) {
    console.error('Error fetching project stats:', error);
    res.status(500).json({
      error: 'Ошибка при получении статистики проекта',
      message: error.message,
    });
  }
});

export { router as projectRoutes };
