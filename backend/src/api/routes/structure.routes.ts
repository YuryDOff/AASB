import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// Получить структуру проекта (с актами, главами, сценами)
router.get('/project/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;

    // Проверяем, существует ли проект
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return res.status(404).json({
        error: 'Проект не найден',
        message: `Проект с ID ${projectId} не существует`,
      });
    }

    let structure = await prisma.structure.findUnique({
      where: { projectId },
      include: {
        acts: {
          include: {
            chapters: {
              include: {
                scenes: {
                  include: {
                    characters: {
                      include: {
                        character: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    // Если структуры нет, создаем пустую
    if (!structure) {
      structure = await prisma.structure.create({
        data: {
          projectId,
        },
        include: {
          acts: {
            include: {
              chapters: {
                include: {
                  scenes: {
                    include: {
                      characters: {
                        include: {
                          character: true,
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      });
    }

    res.json(structure);
  } catch (error: any) {
    console.error('Error fetching structure:', error);
    res.status(500).json({
      error: 'Ошибка при получении структуры',
      message: error.message,
    });
  }
});

// Создать новый акт
router.post('/project/:projectId/act', async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, dramaticFunction } = req.body;

    if (!title || !dramaticFunction) {
      return res.status(400).json({
        error: 'Недостаточно данных',
        message: 'Поля title и dramaticFunction обязательны',
      });
    }

    // Получаем или создаем структуру
    let structure = await prisma.structure.findUnique({
      where: { projectId },
    });

    if (!structure) {
      structure = await prisma.structure.create({
        data: { projectId },
      });
    }

    const act = await prisma.act.create({
      data: {
        structureId: structure.id,
        title,
        dramaticFunction,
      },
    });

    res.status(201).json(act);
  } catch (error: any) {
    console.error('Error creating act:', error);
    res.status(500).json({
      error: 'Ошибка при создании акта',
      message: error.message,
    });
  }
});

// Обновить акт
router.put('/act/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, dramaticFunction } = req.body;

    const existingAct = await prisma.act.findUnique({
      where: { id },
    });

    if (!existingAct) {
      return res.status(404).json({
        error: 'Акт не найден',
        message: `Акт с ID ${id} не существует`,
      });
    }

    const act = await prisma.act.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(dramaticFunction !== undefined && { dramaticFunction }),
      },
    });

    res.json(act);
  } catch (error: any) {
    console.error('Error updating act:', error);
    res.status(500).json({
      error: 'Ошибка при обновлении акта',
      message: error.message,
    });
  }
});

// Удалить акт
router.delete('/act/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const act = await prisma.act.findUnique({
      where: { id },
    });

    if (!act) {
      return res.status(404).json({
        error: 'Акт не найден',
        message: `Акт с ID ${id} не существует`,
      });
    }

    await prisma.act.delete({
      where: { id },
    });

    res.json({ message: 'Акт успешно удален' });
  } catch (error: any) {
    console.error('Error deleting act:', error);
    res.status(500).json({
      error: 'Ошибка при удалении акта',
      message: error.message,
    });
  }
});

// Создать новую главу
router.post('/act/:actId/chapter', async (req, res) => {
  try {
    const { actId } = req.params;
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({
        error: 'Недостаточно данных',
        message: 'Поле title обязательно',
      });
    }

    // Проверяем, существует ли акт
    const act = await prisma.act.findUnique({
      where: { id: actId },
    });

    if (!act) {
      return res.status(404).json({
        error: 'Акт не найден',
        message: `Акт с ID ${actId} не существует`,
      });
    }

    const chapter = await prisma.chapter.create({
      data: {
        actId,
        title,
      },
    });

    res.status(201).json(chapter);
  } catch (error: any) {
    console.error('Error creating chapter:', error);
    res.status(500).json({
      error: 'Ошибка при создании главы',
      message: error.message,
    });
  }
});

// Обновить главу
router.put('/chapter/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title } = req.body;

    const existingChapter = await prisma.chapter.findUnique({
      where: { id },
    });

    if (!existingChapter) {
      return res.status(404).json({
        error: 'Глава не найдена',
        message: `Глава с ID ${id} не существует`,
      });
    }

    const chapter = await prisma.chapter.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
      },
    });

    res.json(chapter);
  } catch (error: any) {
    console.error('Error updating chapter:', error);
    res.status(500).json({
      error: 'Ошибка при обновлении главы',
      message: error.message,
    });
  }
});

// Удалить главу
router.delete('/chapter/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const chapter = await prisma.chapter.findUnique({
      where: { id },
    });

    if (!chapter) {
      return res.status(404).json({
        error: 'Глава не найдена',
        message: `Глава с ID ${id} не существует`,
      });
    }

    await prisma.chapter.delete({
      where: { id },
    });

    res.json({ message: 'Глава успешно удалена' });
  } catch (error: any) {
    console.error('Error deleting chapter:', error);
    res.status(500).json({
      error: 'Ошибка при удалении главы',
      message: error.message,
    });
  }
});

// Создать новую сцену
router.post('/chapter/:chapterId/scene', async (req, res) => {
  try {
    const { chapterId } = req.params;
    const { goal, conflict, outcome } = req.body;

    if (!goal || !conflict || !outcome) {
      return res.status(400).json({
        error: 'Недостаточно данных',
        message: 'Поля goal, conflict и outcome обязательны',
      });
    }

    // Проверяем, существует ли глава
    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId },
    });

    if (!chapter) {
      return res.status(404).json({
        error: 'Глава не найдена',
        message: `Глава с ID ${chapterId} не существует`,
      });
    }

    const scene = await prisma.scene.create({
      data: {
        chapterId,
        goal,
        conflict,
        outcome,
      },
    });

    res.status(201).json(scene);
  } catch (error: any) {
    console.error('Error creating scene:', error);
    res.status(500).json({
      error: 'Ошибка при создании сцены',
      message: error.message,
    });
  }
});

// Обновить сцену
router.put('/scene/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { goal, conflict, outcome } = req.body;

    const existingScene = await prisma.scene.findUnique({
      where: { id },
    });

    if (!existingScene) {
      return res.status(404).json({
        error: 'Сцена не найдена',
        message: `Сцена с ID ${id} не существует`,
      });
    }

    const scene = await prisma.scene.update({
      where: { id },
      data: {
        ...(goal !== undefined && { goal }),
        ...(conflict !== undefined && { conflict }),
        ...(outcome !== undefined && { outcome }),
      },
    });

    res.json(scene);
  } catch (error: any) {
    console.error('Error updating scene:', error);
    res.status(500).json({
      error: 'Ошибка при обновлении сцены',
      message: error.message,
    });
  }
});

// Удалить сцену
router.delete('/scene/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const scene = await prisma.scene.findUnique({
      where: { id },
    });

    if (!scene) {
      return res.status(404).json({
        error: 'Сцена не найдена',
        message: `Сцена с ID ${id} не существует`,
      });
    }

    await prisma.scene.delete({
      where: { id },
    });

    res.json({ message: 'Сцена успешно удалена' });
  } catch (error: any) {
    console.error('Error deleting scene:', error);
    res.status(500).json({
      error: 'Ошибка при удалении сцены',
      message: error.message,
    });
  }
});

export { router as structureRoutes };
