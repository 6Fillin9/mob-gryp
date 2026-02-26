# Слова-Пазлы — Mobile Word Puzzle Game

Django REST + React Native Expo

---

## Docker (рекомендуемый способ)

```bash
# 1. Узнай LAN-IP своего компьютера (нужно для Expo Go на телефоне)
ipconfig getifaddr en0      # macOS
# hostname -I | awk '{print $1}'  # Linux

# 2. Запиши его в .env в корне проекта
echo "HOST_IP=192.168.1.X" > .env

# 3. Поднять всё одной командой
docker compose up --build

# Что запустится:
#   http://localhost:8000  — Django API
#   http://localhost:8081  — Expo Metro bundler
#   http://localhost:19006 — Expo Web
#   :5432                  — PostgreSQL (внутри сети)
```

> **Expo Go на телефоне:** отсканируй QR из вывода frontend-контейнера.
> Телефон и компьютер должны быть в одной Wi-Fi сети.

### Полезные команды Docker

```bash
# Просмотр логов конкретного сервиса
docker compose logs -f backend
docker compose logs -f frontend

# Войти в shell бэкенда (миграции, createsuperuser и т.д.)
docker compose exec backend python manage.py createsuperuser

# Остановить всё
docker compose down

# Удалить вместе с базой данных
docker compose down -v
```

---

## Быстрый старт (без Docker)

### Backend

```bash
cd backend

# 1. Создать виртуальное окружение
python3 -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# 2. Установить зависимости
pip install -r requirements.txt

# 3. Создать .env (скопировать из .env.example и заполнить)
cp .env.example .env

# 4. Создать БД PostgreSQL
createdb word_puzzle_db
# Или через psql:
#   CREATE DATABASE word_puzzle_db;

# 5. Применить миграции
python manage.py migrate

# 6. Заполнить словами
python manage.py seed_words

# 7. Создать суперпользователя (необязательно)
python manage.py createsuperuser

# 8. Запустить сервер
python manage.py runserver
```

### Frontend

```bash
cd frontend

# 1. Установить зависимости
npm install

# 2. Запустить
npx expo start
```

Сканируй QR в Expo Go (iOS/Android) или открой в симуляторе.

> Если сервер запущен НЕ на localhost, измени BASE_URL в `src/services/api.js`.

---

## API Endpoints

| Метод | URL | Описание |
|-------|-----|----------|
| POST | /api/auth/register/ | Регистрация |
| POST | /api/auth/login/ | Вход |
| POST | /api/auth/token/refresh/ | Обновить токен |
| GET | /api/auth/settings/ | Получить настройки |
| PUT | /api/auth/settings/ | Обновить настройки |
| GET | /api/words/random/ | Случайное слово |
| GET | /api/words/ | Список слов (auth) |
| POST | /api/game/sessions/ | Сохранить результат |
| GET | /api/scores/ | Таблица лидеров |
| GET | /api/scores/me/ | Мои очки |

---

## Структура проекта

```
game/
├── backend/
│   ├── word_puzzle/     # Django config (settings, urls, wsgi)
│   ├── users/           # Auth + GameSettings
│   ├── words/           # Word model + GameSession
│   └── scores/          # Score / leaderboard
└── frontend/
    └── src/
        ├── screens/     # 8 экранов
        ├── components/  # LetterTile, WordSlot, Timer, ScoreCard
        ├── navigation/  # Stack + Tab navigator
        ├── services/    # axios API client
        ├── store/       # AuthContext, GameContext
        └── utils/       # shuffle, calcScore
```

---

## Формула очков

```
score = (time_limit - time_taken) * difficulty_multiplier
  easy   → ×1
  medium → ×2
  hard   → ×3
```
