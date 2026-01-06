# Инструкция по настройке

## Настройка Backend

1. Создайте файл `backend/.env` со следующим содержимым:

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

## Настройка Frontend

1. Создайте файл `frontend/.env.local` со следующим содержимым:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Получение OpenAI API ключа

1. Зарегистрируйтесь на [OpenAI Platform](https://platform.openai.com)
2. Перейдите в [API Keys](https://platform.openai.com/api-keys)
3. Создайте новый ключ
4. Скопируйте ключ и вставьте в `backend/.env` как значение `OPENAI_API_KEY`

## Первый запуск

1. Запустите базы данных:
```bash
docker-compose up -d
```

2. Установите зависимости Backend:
```bash
cd backend
npm install
```

3. Инициализируйте базу данных:
```bash
npm run prisma:generate
npm run prisma:migrate
npm run init:prompts
```

4. Установите зависимости Frontend:
```bash
cd ../frontend
npm install
```

5. Запустите Backend:
```bash
cd ../backend
npm run dev
```

6. В новом терминале запустите Frontend:
```bash
cd frontend
npm run dev
```

7. Откройте браузер: http://localhost:3000
