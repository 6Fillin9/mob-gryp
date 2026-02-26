# BPMN-диаграмма игрового процесса — Слова-Пазлы

**Файл диаграммы:** `game-process.bpmn`
**Нотация:** BPMN 2.0
**Процесс:** `GameProcess` — Игровой процесс — Слова-Пазлы

---

## Элементы диаграммы

### События (Events)

| ID | Тип | Название | Описание |
|----|-----|----------|----------|
| `ev_start` | Начальное событие (Start Event) | Запуск приложения | Точка входа — пользователь открывает приложение |
| `ev_timer` | Граничное событие-таймер (Boundary Timer Event) | Таймер истёк | Прерывающее событие, прикреплённое к задаче «Нажатие на буквы». Срабатывает по истечении отведённого времени раунда |
| `ev_end` | Конечное событие (End Event) | Выход из игры | Процесс завершается, когда игрок выбирает не играть ещё |

### Шлюзы (Gateways)

| ID | Тип | Название | Условия |
|----|-----|----------|---------|
| `gw_auth` | Эксклюзивный шлюз (XOR) | Авторизован? | **Да** → переход к выбору настроек; **Нет** → возврат к форме входа (петля) |
| `gw_letters` | Эксклюзивный шлюз (XOR) | Все буквы выбраны? | **Да** → переход к проверке ответа; **Нет** → возврат к выбору следующей буквы (петля) |
| `gw_correct` | Эксклюзивный шлюз (XOR) | Правильно? | **Да** → подсчёт очков и сохранение; **Нет** → поражение с неверным ответом |
| `gw_again` | Эксклюзивный шлюз (XOR) | Играть ещё? | **Да** → новый раунд (загрузка нового слова); **Нет** → завершение процесса |

### Задачи (Tasks)

| ID | Тип | Название | Исполнитель | Описание |
|----|-----|----------|-------------|----------|
| `task_auth` | Пользовательская задача (User Task) | Вход / Регистрация | Игрок | Игрок вводит логин и пароль или регистрирует новый аккаунт |
| `task_settings` | Задача (Task) | Выбор настроек | Система / Игрок | Выбор языка (RU/EN), уровня сложности (Easy/Medium/Hard) и лимита времени (30/60/90/120 с) |
| `task_load` | Задача (Task) | Загрузка случайного слова | Система | GET-запрос к API `/api/words/random/?language=…&difficulty=…`; получение слова и его перевода |
| `task_shuffle` | Задача (Task) | Перемешивание букв | Система | Алгоритм Фишера — Йетса перемешивает буквы слова для отображения в виде плиток |
| `task_display` | Задача (Task) | Отображение плиток и таймера | Система | Рендер LetterTile-компонентов, пустых WordSlot-слотов и запуск Timer-компонента |
| `task_select` | Пользовательская задача (User Task) | Нажатие на буквы | Игрок | Игрок последовательно нажимает на буквенные плитки, заполняя слоты слова |
| `task_check` | Задача (Task) | Проверка ответа | Система | Сравнение собранного слова с эталоном (case-insensitive) |
| `task_score` | Задача (Task) | Подсчёт очков | Система | Формула: `(timeLimit − timeTaken) × multiplier`, где multiplier: Easy=1, Medium=2, Hard=3 |
| `task_save` | Задача (Task) | Сохранение результата | Система | POST-запрос к API `/api/game-sessions/`; обновление агрегата очков в таблице `scores_score` |
| `task_lose` | Задача (Task) | Поражение: неверный ответ | Система | Фиксация поражения при несовпадении слова |
| `task_timeout` | Задача (Task) | Поражение: время вышло | Система | Фиксация поражения при срабатывании граничного таймера |
| `task_result` | Задача (Task) | Показ модального окна результата | Система | Отображение AppModal с итогом раунда (победа/поражение, набранные очки) и кнопками «Ещё раз» / «Выйти» |

---

## Потоки управления (Sequence Flows)

| ID | От | До | Условие |
|----|----|----|---------|
| sf01 | ev_start | task_auth | — |
| sf02 | task_auth | gw_auth | — |
| sf03 | gw_auth | task_auth | Нет (неверные данные) |
| sf04 | gw_auth | task_settings | Да (JWT получен) |
| sf05 | task_settings | task_load | — |
| sf06 | task_load | task_shuffle | — |
| sf07 | task_shuffle | task_display | — |
| sf08 | task_display | task_select | — |
| sf09 | task_select | gw_letters | — |
| sf10 | gw_letters | task_select | Нет (слоты не заполнены) |
| sf11 | gw_letters | task_check | Да (все слоты заполнены) |
| sf12 | task_check | gw_correct | — |
| sf13 | gw_correct | task_score | Да (слово совпадает) |
| sf14 | gw_correct | task_lose | Нет (слово не совпадает) |
| sf15 | task_score | task_save | — |
| sf16 | task_save | task_result | — |
| sf17 | task_lose | task_result | — |
| sf18 | ev_timer | task_timeout | Таймер истёк |
| sf19 | task_timeout | task_result | — |
| sf20 | task_result | gw_again | — |
| sf21 | gw_again | task_load | Да (новый раунд) |
| sf22 | gw_again | ev_end | Нет (выход) |

---

## Описание сценариев

### Сценарий 1 — Победа (Happy Path)

1. Игрок открывает приложение (`ev_start`).
2. Вводит логин и пароль (`task_auth`); система выдаёт JWT — шлюз `gw_auth` → **Да**.
3. Выбирает язык, сложность и таймер (`task_settings`).
4. Система загружает случайное слово через API (`task_load`) и перемешивает буквы (`task_shuffle`).
5. На экране появляются плитки и запускается обратный отсчёт (`task_display`).
6. Игрок нажимает на буквы по одной (`task_select`); после каждого нажатия шлюз `gw_letters` проверяет, заполнены ли все слоты.
7. Когда все слоты заполнены — **Да** → `task_check` сравнивает слово с эталоном → **Да**.
8. Система вычисляет очки (`task_score`) и сохраняет сессию на сервере (`task_save`).
9. Модальное окно показывает победу и набранные очки (`task_result`).
10. Игрок нажимает «Ещё раз» → `gw_again` → **Да** → возврат к шагу 4.

### Сценарий 2 — Поражение: неверный ответ

Шаги 1–7 аналогичны, но на шаге 7 шлюз `gw_correct` → **Нет**:
`task_lose` → `task_result` (окно поражения без сохранения очков).

### Сценарий 3 — Поражение: время вышло

Шаги 1–6 аналогичны, но во время нажатия на буквы (`task_select`) срабатывает граничный таймер (`ev_timer`):
`task_timeout` → `task_result` (окно «Время вышло» без сохранения очков).

### Сценарий 4 — Выход после раунда

После любого исхода раунда (победа или поражение) в `task_result` игрок нажимает «Выйти»:
`gw_again` → **Нет** → `ev_end` — процесс завершается.

---

## Связь с кодом

| Элемент BPMN | Файл / компонент |
|---|---|
| `task_auth` | `src/screens/LoginScreen.js`, `src/screens/RegisterScreen.js` |
| `task_settings` | `src/screens/SettingsScreen.js`, `GameContext.js` |
| `task_load` | `GameContext.js` → `wordsAPI.getRandom()` |
| `task_shuffle` | `src/utils/shuffle.js` (Fisher-Yates) |
| `task_display` | `src/screens/GameScreen.js`, `src/components/LetterTile.js`, `src/components/WordSlot.js` |
| `task_select` | `GameScreen.js` → `handleTilePress()` |
| `ev_timer` | `src/components/Timer.js` → `onExpire` callback |
| `task_check` | `GameScreen.js` → `checkAnswer()` |
| `task_score` | `GameContext.js` → `calcScore()` |
| `task_save` | `GameContext.js` → `gameAPI.createSession()` |
| `task_result` | `src/components/AppModal.js` |
| `gw_again` | `GameScreen.js` → кнопки в AppModal («Ещё раз» / закрыть) |
