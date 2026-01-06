# LLM Novel Writing System

Интерактивная система совместного написания романа с использованием LLM (OpenAI GPT-4).

## Возможности

- 📖 **Библия мира** - создание и редактирование правил мира произведения
- 👤 **Персонажи** - управление персонажами и их арками
- 📝 **Сцены** - генерация и редактирование сцен с помощью LLM
- 🔄 **Версионность** - полная история изменений с возможностью отката
- 🎨 **Генерация изображений** - создание иллюстраций через DALL-E
- ⚙️ **Управление промптами** - редактирование промптов для LLM
- 📤 **Экспорт** - экспорт в DOCX формат

## Технологии

### Backend
- Node.js + TypeScript
- Express.js
- Prisma ORM
- PostgreSQL
- Redis
- Socket.io (real-time collaboration)
- OpenAI API (GPT-4, DALL-E)

### Frontend
- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Zustand (state management)
- Socket.io Client

## Установка

### Требования
- Node.js 18+
- Docker и Docker Compose (для локального развёртывания БД)
- OpenAI API ключ

### 1. Клонирование и установка зависимостей

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Настройка базы данных

Запустите PostgreSQL и Redis через Docker Compose:

```bash
docker-compose up -d
```

### 3. Настройка переменных окружения

#### Backend

Создайте файл `backend/.env` на основе `backend/.env.example`:

```env
# Database
DATABASE_URL="postgresql://novel_user:novel_pass@localhost:5432/novel_writing"

# Redis
REDIS_URL="redis://localhost:6379"

# OpenAI API (обязательно!)
OPENAI_API_KEY="sk-your-api-key-here"

# Server
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# CORS
CORS_ORIGIN=http://localhost:3000
```

**Важно:** Замените `sk-your-api-key-here` на ваш реальный OpenAI API ключ.

#### Frontend

Создайте файл `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 4. Инициализация базы данных

```bash
cd backend

# Генерация Prisma Client
npm run prisma:generate

# Применение миграций
npm run prisma:migrate

# Инициализация дефолтных промптов
npm run init:prompts
```

### 5. Запуск приложения

#### Backend

```bash
cd backend
npm run dev
```

Backend будет доступен на `http://localhost:3001`

#### Frontend

```bash
cd frontend
npm run dev
```

Frontend будет доступен на `http://localhost:3000`

## Использование

### Получение OpenAI API ключа

1. Зарегистрируйтесь на [OpenAI Platform](https://platform.openai.com)
2. Перейдите в [API Keys](https://platform.openai.com/api-keys)
3. Создайте новый ключ и скопируйте его
4. Вставьте ключ в файл `backend/.env` как `OPENAI_API_KEY`

### Работа с библией мира

1. Откройте `http://localhost:3000/world-bible`
2. Нажмите "Create with LLM" для генерации через LLM
3. Или нажмите "Вставить из файла" для вставки существующей библии
4. Редактируйте поля вручную при необходимости
5. Нажмите "Commit Changes" для сохранения

### Управление промптами

1. Откройте `http://localhost:3000/prompts`
2. Выберите шаблон промпта из списка
3. Отредактируйте System Prompt и User Prompt Template
4. Нажмите "Сохранить новую версию"

## Структура проекта

```
.
├── backend/
│   ├── src/
│   │   ├── domain/          # Domain entities
│   │   ├── infrastructure/   # External services (LLM, DB, etc.)
│   │   ├── api/             # API routes
│   │   └── scripts/         # Utility scripts
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js pages
│   │   ├── components/      # React components
│   │   └── services/        # API clients
│   └── package.json
└── docker-compose.yml       # Docker services
```

## Разработка

### Backend скрипты

```bash
# Разработка с hot-reload
npm run dev

# Сборка
npm run build

# Запуск production
npm start

# Prisma Studio (GUI для БД)
npm run prisma:studio

# Инициализация промптов
npm run init:prompts
```

### Frontend скрипты

```bash
# Разработка
npm run dev

# Сборка
npm run build

# Запуск production
npm start
```

## API Endpoints

### World Bible
- `GET /api/world-bible/project/:projectId` - Получить библию мира
- `POST /api/world-bible/project/:projectId` - Создать/обновить библию мира

### Prompts
- `GET /api/prompts/templates` - Получить все шаблоны
- `GET /api/prompts/templates/:id` - Получить шаблон по ID
- `PUT /api/prompts/templates/:id` - Обновить шаблон (создаёт новую версию)

### LLM
- `POST /api/llm/generate/world-bible` - Генерация библии мира
- `POST /api/llm/generate/character` - Генерация персонажа
- `POST /api/llm/generate/scene` - Генерация сцены

## Лицензия

MIT
