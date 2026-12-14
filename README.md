# MemoryBoost

## Запуск через Docker Compose

Задайте переменные окружения на сервере или в панели деплоя. Они должны быть доступны процессу, запускающему Docker Compose. Файл .env на сервере не требуется. В панели приложения указывайте только переменные из .env.example. Django и Vite читают настройки из окружения процесса.

| Переменная | Значение |
| --- | --- |
| POSTGRES_PASSWORD | Обязательный пароль PostgreSQL |
| DJANGO_SECRET_KEY | Обязательный независимый секретный ключ Django |
| DJANGO_ALLOWED_HOSTS | Домены через запятую без протокола, например memory.example.com |
| DJANGO_CSRF_TRUSTED_ORIGINS | Для внешнего HTTPS-прокси укажите адрес сайта с протоколом, например https://memory.example.com |
| POSTGRES_DB | По умолчанию memoryboost |
| POSTGRES_USER | По умолчанию memoryboost |
| VITE_MOCKS | По умолчанию false в Compose. Применяется при сборке фронтенда |

Для генерации каждого секрета отдельно выполните python -c "import secrets; print(secrets.token_urlsafe(48))". При обновлении существующей базы сохраните прежний пароль. В панели деплоя храните секреты в защищённых переменных. Не добавляйте их в Git.

```sh
docker compose up --build
```

Откройте http://localhost:8080 и зарегистрируйтесь. Nginx раздаёт Vue и передаёт запросы `/api/` в Django. Compose запускает PostgreSQL 17 в сервисе db, затем backend применяет миграции и запускает Gunicorn. Именованный том не подключён. После docker compose down при следующем запуске PostgreSQL получит новую базу. PostgreSQL доступен только в сети Compose. API также доступен на http://127.0.0.1:8000/api/health.

- Для запуска только базы и сервера выполните `docker compose up --build db backend`.
- Проверить миграции можно командой `docker compose exec backend python manage.py showmigrations training`.
- Для запуска тестов API выполните `docker compose exec backend python manage.py test`.
- Для остановки с сохранением контейнеров выполните `docker compose stop`, для продолжения — `docker compose start`.

Конфигурация рассчитана на локальную разработку. Для публичного размещения настройте HTTPS, разрешённые хосты и защищённые cookie.

## Локальная разработка без Docker

Используйте Python 3.13, Node.js 24 и PostgreSQL 17. Для новой установки создайте пустую базу и роль с доступом к ней, задайте параметры в окружении процесса Django. Для запуска тестов роль должна иметь право создавать тестовую базу. Параметры POSTGRES_HOST и POSTGRES_PORT по умолчанию равны 127.0.0.1 и 5432. Контейнеры всегда подключаются к db на порту 5432 и используют отдельную базу.

Пример для PowerShell из корня проекта при первом запуске без готового окружения

```powershell
cd backend
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

Во втором терминале из корня

```powershell
cd frontend
npm ci
$env:VITE_MOCKS='false'
npm run dev
```

Vite проксирует API на Django. Настройки Vite при локальном запуске задаются в окружении терминала. Если нужно переключиться на демо без сервера, установите `VITE_MOCKS=true` и перезапустите Vite. В локальном режиме Vite без переменной включены моки. В Compose по умолчанию включён Django.

### Локальный кластер для Windows

Если база создана в отдельном кластере MemoryBoost в LocalAppData, перед запуском Django задайте `$env:POSTGRES_PORT = "55432"`. После перезапуска компьютера его можно запустить так

```powershell
$cluster = Join-Path $env:LOCALAPPDATA 'MemoryBoost\postgres17'
& 'C:\Program Files\PostgreSQL\17\bin\pg_ctl.exe' start -D $cluster -l "$cluster\server.log" -o "-p 55432 -h 127.0.0.1"
```

Остановить этот кластер можно командой `& 'C:\Program Files\PostgreSQL\17\bin\pg_ctl.exe' stop -D $cluster`.

## Бэкенд

- `backend/training/models.py` описывает пользователей, игры, сеансы и достижения.
- `repositories.py` выполняет запросы Django ORM.
- `services.py` отвечает за бизнес-правила, транзакции, уровни и выдачу достижений.
- `views.py`, `serializers.py` и `urls.py` образуют слой представлений Django REST Framework.
- `migrations/0001_initial.py` создаёт схему. `0002_seed_catalog.py` добавляет девять игр и три достижения.

Для проверки API выполните `python manage.py test` в окружении backend. Для сквозного теста соберите frontend командой `npm run build` с VITE_MOCKS=false, затем выполните `python manage.py test training.browser_test` из backend. Тест использует установленный Edge, отдельную тестовую базу и временный сервер. Для проверки демо используйте сборку с VITE_MOCKS=true, `npm run preview` на порту 4173 и `npm run smoke` в другом терминале.

## Структура фронтенда

Приложение использует Vue 3, TypeScript и Vue Router 4. Команда `npm run typecheck` проверяет типы в TS и Vue. Проверка также запускается перед сборкой.

- `src/pages` содержит страницы маршрутов.
- `src/components` содержит компоненты по страницам. В `layout` находится общая шапка, в `games` каталог и карточка, в `game` игровой сеанс, Canvas и результаты.
- `src/router/index.ts` задаёт маршруты и проверку входа.
- `src/shared/composables/useSession.ts` хранит профиль, статус загрузки и ошибки запросов.
- `src/shared/types.ts` описывает данные профиля, игр и API. В `src/shared/utils` находятся общие функции, а в `src/shared/constants` — общие константы. Генераторы заданий находятся в `src/components/game/tasks.ts`.

| Адрес | Страница |
| --- | --- |
| / | Главная |
| /games | Каталог |
| /games/:id | Тренировка |
| /statistics | Статистика |
| /achievements | Достижения |
| /settings | Настройки |
| /login, /register | Вход и регистрация |

При прямом переходе на защищённую страницу приложение запоминает адрес и возвращает пользователя после входа. Для History API в Nginx и Service Worker настроена выдача index.html при навигации.

## Игры и демо

В режиме MSW сначала открыт демонстрационный профиль Анны. Для регистрации выберите шестерёнку → Выйти из профиля → Зарегистрироваться. Используйте вымышленные данные. MSW хранит профили и историю в localStorage этого браузера. Моки не обеспечивают серверного разграничения доступа. Напоминания показываются на главной.

В каталоге можно переключать категории свайпом. В карточках открывайте пары, в остальных играх выбирайте ответ. После завершения результат сохраняется автоматически. Уровень растёт при точности от 85% и времени до 5 секунд, снижается при точности ниже 60% или времени больше 12 секунд. Учитывается последний сеанс конкретной игры, диапазон от 1 до 10.

## Подключение backend

В `frontend/src/shared/api` общий HTTP-клиент находится в `client.ts`. Файл `index.ts` экспортирует объекты `AUTH_API` из `auth.ts`, `PROFILE_API` из `profile.ts` и `SESSIONS_API` из `sessions.ts`. Обработчики MSW находятся в `frontend/src/mocks/index.ts`. GET /api/profile возвращает профиль с играми и историей или null. POST /api/register, /api/login, /api/logout, /api/settings, /api/sessions и DELETE /api/sessions/:id возвращают обновлённое состояние. POST /api/demo используется только для демонстрации.

Django использует сессии. Перед первой отправкой данных клиент получает cookie csrftoken через GET /api/profile и передаёт её значение в X-CSRFToken при POST и DELETE. После входа токен обновляется. Ошибки API содержат поле message. В режиме Django для чтения профиля и записи результатов требуется соединение с сервером. Локальные демо-данные не переносятся в PostgreSQL.

## Модель данных и обращения

После обновления примените миграции командой `python manage.py migrate` из backend. Compose делает это при запуске. Миграция 0004 начисляет новые награды по существующей истории.

В серверном режиме форма «Настройки → Помощь» сохраняет сообщения в PostgreSQL. Для просмотра последних обращений в контейнере используйте:

```sh
docker compose exec backend python manage.py shell -c "from training.models import BugReport; print(list(BugReport.objects.order_by('-created_at').values('id','user_id','created_at','message')[:20]))"
```

Почтовая рассылка не настроена. Удаление аккаунта удаляет и обращения пользователя. В режиме VITE_MOCKS=true сообщения остаются в localStorage этого браузера.
