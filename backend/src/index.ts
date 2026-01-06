import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { RealtimeService } from './infrastructure/realtime/RealtimeService';
import { draftRoutes } from './api/routes/draft.routes';
import { commitRoutes } from './api/routes/commit.routes';
import { llmRoutes } from './api/routes/llm.routes';
import { imageRoutes } from './api/routes/image.routes';
import { exportRoutes } from './api/routes/export.routes';
import { promptRoutes } from './api/routes/prompt.routes';
import { worldBibleRoutes } from './api/routes/world-bible.routes';
import { chatRoutes } from './api/routes/chat.routes';
import { projectRoutes } from './api/routes/project.routes';
import { characterRoutes } from './api/routes/character.routes';
import { structureRoutes } from './api/routes/structure.routes';

// Загрузить переменные окружения
dotenv.config();

// Валидация обязательных переменных
function validateEnv() {
  const required = [
    'OPENAI_API_KEY',
    'DATABASE_URL'
  ];

  const missing: string[] = [];

  for (const key of required) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }

  if (missing.length > 0) {
    console.error('❌ Ошибка: Отсутствуют обязательные переменные окружения:');
    missing.forEach(key => console.error(`   - ${key}`));
    console.error('\n📝 Создайте файл .env на основе .env.example');
    console.error('   и заполните все обязательные переменные.\n');
    process.exit(1);
  }

  // Проверка формата OpenAI ключа
  if (process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.startsWith('sk-')) {
    console.warn('⚠️  Предупреждение: OPENAI_API_KEY не начинается с "sk-"');
    console.warn('   Убедитесь, что ключ указан правильно.\n');
  }

  console.log('✅ Все обязательные переменные окружения загружены');
}

// Вызвать валидацию перед запуском сервера
validateEnv();

const app = express();
const httpServer = createServer(app);

// CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());

// Routes
app.use('/api/draft', draftRoutes);
app.use('/api/commit', commitRoutes);
app.use('/api/llm', llmRoutes);
app.use('/api/image', imageRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/prompts', promptRoutes);
app.use('/api/world-bible', worldBibleRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/project', projectRoutes);
app.use('/api/character', characterRoutes);
app.use('/api/structure', structureRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Socket.io
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Real-time service
const realtimeService = new RealtimeService(io);

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 WebSocket ready for connections`);
});
