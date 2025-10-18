
# Payments Mock
Fullstack застосунок для управління платежами та виплатами з NestJS backend та React frontend.

[Відкрити опис завдання](Task.md)

[Демо до завдання](Demo.md)


## Швидкий старт з Docker (Рекомендовано)

**1. Запустіть все однією командою:**
```bash
docker-compose up --build
```

Це автоматично:
- ✅ Запустить PostgreSQL базу даних (порт 5435)
- ✅ Виконає міграції бази даних
- ✅ Завантажить тестові дані (seed)
- ✅ Запустить Backend API (http://localhost:4000)
- ✅ Запустить Frontend (http://localhost:5173)

**2. Відкрийте застосунок:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:4000
- API Документація (Swagger): http://localhost:4000/api/docs

### Корисні Docker команди

```bash
# Запустити всі сервіси (перший раз або після змін)
docker-compose up --build

# Запустити у фоновому режимі
docker-compose up -d

# Переглянути логи
docker-compose logs -f

# Зупинити всі сервіси
docker-compose down

# Зупинити і видалити всі дані (повне очищення)
docker-compose down -v
```

**Скрипти NPM:**
```bash
# Запустити всі сервіси через Docker
npm run docker:all

# Зупинити Docker контейнери
npm run docker:down

# Повне очищення Docker (тільки цей проект)
npm run docker:clean
```

---

## Альтернатива: Локальна розробка

Запуску сервісів локально без Docker:

### Вимоги
- Node.js 22+
- PostgreSQL база даних

### 1. Запустіть базу даних

Використовуйте Docker тільки для бази даних:
```bash
docker-compose up db -d
```

Або використовуйте ваш локальний PostgreSQL.

### 2. Встановіть залежності

```bash
# Кореневі залежності (для npm скриптів)
npm install

# Backend залежності
cd backend && npm install && cd ..

# Frontend залежності
cd frontend && npm install && cd ..
```

### 3. Налаштуйте оточення

**Frontend:**
```bash
cd frontend
cp .env.example .env
cd ..
```

### 4. Виконайте міграції

```bash
cd backend
npx prisma migrate deploy
cd ..
```

### 5. Запустіть сервіси

**Варіант A: Запустити обидва разом**
```bash
npm run dev:all
```

**Варіант B: Запустити окремо**
```bash
# Термінал 1 - Backend
npm run dev:backend

# Термінал 2 - Frontend
npm run dev:frontend
```

---

## Доступні команди

### Docker команди
- `docker-compose up --build` - зібрати та запустити всі сервіси
- `docker-compose up` - запустити всі сервіси
- `docker-compose up -d` - запустити у фоновому режимі
- `docker-compose down` - зупинити всі сервіси
- `docker-compose down -v` - зупинити і видалити всі дані
- `docker-compose logs -f` - переглянути логи

### NPM скрипти

**Docker:**
- `npm run docker:all` - запустити всі сервіси через Docker
- `npm run docker:down` - зупинити контейнери та видалити volumes
- `npm run docker:clean` - повна очистка (тільки цей проект)

**Локальна розробка:**
- `npm run dev:all` - запустити backend + frontend
- `npm run dev:backend` - запустити тільки backend (порт 4000)
- `npm run dev:frontend` - запустити тільки frontend (порт 5173)

---

## Структура проєкту

```
payments-mock/
├── backend/              # NestJS backend API
│   ├── src/             # Вихідний код
│   ├── prisma/          # Схема БД та міграції
│   │   ├── schema.prisma
│   │   ├── seed.ts      # Тестові дані
│   │   └── migrations/
│   ├── Dockerfile       # Backend Docker образ
│   └── docker-entrypoint.sh  # Автоматичний запуск міграцій
├── frontend/            # React + TypeScript frontend
│   ├── src/            # Вихідний код
│   ├── Dockerfile      # Frontend Docker образ
│   └── .env.example    # Шаблон змінних оточення
├── docker-compose.yml   # Docker оркестрація
├── package.json         # Кореневі скрипти
└── README.md
```

---

## Технологічний стек

**Backend:**
- NestJS - Progressive Node.js framework
- Prisma ORM - Type-safe доступ до БД
- PostgreSQL - База даних
- Swagger - API документація

**Frontend:**
- React 19 - UI бібліотека
- TypeScript - Типізація
- Vite - Build tool та dev server
- React Router - Client-side routing

---

## Як це працює

### Автоматичні міграції БД (Docker)

Коли ви запускаєте `docker-compose up`, backend контейнер автоматично:
1. Чекає поки PostgreSQL буде готова
2. Виконує `prisma migrate deploy` для застосування всіх міграцій
3. Генерує Prisma Client
4. Завантажує тестові дані (seed) з мерчантом "Shop1" та прикладами платежів
5. Запускає NestJS застосунок

Жодних ручних кроків не потрібно! ✨

### Тестові дані (Seed)

При першому запуску автоматично створюються:
- **Конфігурація комісій**: A=10 центів, B=1%, D=5%
- **Мерчант "Shop1"**: з комісією C=0%
- **3 платежі**:
  - 1010 грн (статус PROCESSED, доступно ~939.50 грн)
  - 51 грн (статус COMPLETED, доступно 50 грн)
  - 102 грн (статус COMPLETED, доступно 100 грн)

Це дозволяє одразу протестувати логіку виплат!

### Ручні міграції (Локальна розробка)

Якщо запускаєте локально, потрібно виконати міграції вручну:

```bash
cd backend
npx prisma migrate deploy  # Застосувати існуючі міграції
# або
npx prisma migrate dev     # Створити та застосувати нові міграції
npx prisma db seed         # Завантажити тестові дані
```

---

## Поширені проблеми

### Порт вже зайнятий

Якщо ви бачите помилки "port already in use":
```bash
# Перевірте що використовує порт
lsof -i :4000  # Backend
lsof -i :5173  # Frontend
lsof -i :5435  # База даних

# Зупиніть конфліктуючі процеси або змініть порти в docker-compose.yml
```

### Проблеми з підключенням до БД

Переконайтеся що PostgreSQL запущена та доступна:
```bash
docker-compose up db -d
```

### Потрібен чистий старт

Щоб скинути все (включаючи базу даних):
```bash
npm run docker:clean
npm run docker:all
```

---

## API Документація

Повна інтерактивна API документація доступна за адресою:
**http://localhost:4000/api/docs**

Ви можете тестувати всі endpoints безпосередньо через Swagger UI.
