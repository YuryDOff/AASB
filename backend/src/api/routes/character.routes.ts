import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// Получить всех персонажей проекта
router.get('/project/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;

    const characters = await prisma.character.findMany({
      where: { projectId },
      include: {
        arc: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    res.json(characters);
  } catch (error: any) {
    console.error('Error fetching characters:', error);
    res.status(500).json({
      error: 'Ошибка при получении персонажей',
      message: error.message,
    });
  }
});

// Получить персонажа по ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const character = await prisma.character.findUnique({
      where: { id },
      include: {
        arc: true,
      },
    });

    if (!character) {
      return res.status(404).json({
        error: 'Персонаж не найден',
        message: `Персонаж с ID ${id} не существует`,
      });
    }

    res.json(character);
  } catch (error: any) {
    console.error('Error fetching character:', error);
    res.status(500).json({
      error: 'Ошибка при получении персонажа',
      message: error.message,
    });
  }
});

// Создать нового персонажа
router.post('/project/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, role } = req.body;

    if (!name || !role) {
      return res.status(400).json({
        error: 'Недостаточно данных',
        message: 'Поля name и role обязательны',
      });
    }

    if (role !== 'main' && role !== 'secondary') {
      return res.status(400).json({
        error: 'Неверное значение role',
        message: 'role должен быть "main" или "secondary"',
      });
    }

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

    const character = await prisma.character.create({
      data: {
        projectId,
        name,
        role,
        externalGoal: null,
        internalDesire: null,
        fear: null,
        falseBelief: null,
      },
    });

    res.status(201).json(character);
  } catch (error: any) {
    console.error('Error creating character:', error);
    res.status(500).json({
      error: 'Ошибка при создании персонажа',
      message: error.message,
    });
  }
});

// Обновить персонажа
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, role, externalGoal, internalDesire, fear, falseBelief } = req.body;

    // Проверяем, существует ли персонаж
    const existingCharacter = await prisma.character.findUnique({
      where: { id },
    });

    if (!existingCharacter) {
      return res.status(404).json({
        error: 'Персонаж не найден',
        message: `Персонаж с ID ${id} не существует`,
      });
    }

    // Валидация role, если передан
    if (role && role !== 'main' && role !== 'secondary') {
      return res.status(400).json({
        error: 'Неверное значение role',
        message: 'role должен быть "main" или "secondary"',
      });
    }

    const character = await prisma.character.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(role !== undefined && { role }),
        ...(externalGoal !== undefined && { externalGoal }),
        ...(internalDesire !== undefined && { internalDesire }),
        ...(fear !== undefined && { fear }),
        ...(falseBelief !== undefined && { falseBelief }),
      },
    });

    res.json(character);
  } catch (error: any) {
    console.error('Error updating character:', error);
    res.status(500).json({
      error: 'Ошибка при обновлении персонажа',
      message: error.message,
    });
  }
});

// Получить арку персонажа
router.get('/:id/arc', async (req, res) => {
  try {
    const { id } = req.params;

    const character = await prisma.character.findUnique({
      where: { id },
      include: {
        arc: true,
      },
    });

    if (!character) {
      return res.status(404).json({
        error: 'Персонаж не найден',
        message: `Персонаж с ID ${id} не существует`,
      });
    }

    if (!character.arc) {
      return res.status(404).json({
        error: 'Арка персонажа не найдена',
        message: `У персонажа с ID ${id} нет арки`,
      });
    }

    res.json(character.arc);
  } catch (error: any) {
    console.error('Error fetching character arc:', error);
    res.status(500).json({
      error: 'Ошибка при получении арки персонажа',
      message: error.message,
    });
  }
});

// Создать или обновить арку персонажа
router.put('/:id/arc', async (req, res) => {
  try {
    const { id } = req.params;
    const { type, startState, endState, turningPoints } = req.body;

    // Проверяем, существует ли персонаж
    const character = await prisma.character.findUnique({
      where: { id },
    });

    if (!character) {
      return res.status(404).json({
        error: 'Персонаж не найден',
        message: `Персонаж с ID ${id} не существует`,
      });
    }

    if (!type || !startState || !endState) {
      return res.status(400).json({
        error: 'Недостаточно данных',
        message: 'Поля type, startState и endState обязательны',
      });
    }

    // Создаем или обновляем арку
    const arc = await prisma.characterArc.upsert({
      where: { characterId: id },
      update: {
        type,
        startState,
        endState,
        turningPoints: turningPoints || {},
      },
      create: {
        characterId: id,
        type,
        startState,
        endState,
        turningPoints: turningPoints || {},
      },
    });

    res.json(arc);
  } catch (error: any) {
    console.error('Error updating character arc:', error);
    res.status(500).json({
      error: 'Ошибка при обновлении арки персонажа',
      message: error.message,
    });
  }
});

export { router as characterRoutes };
