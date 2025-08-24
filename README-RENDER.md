# Деплой на Render.com

## Пошаговая инструкция:

### 1. Создайте репозиторий на GitHub

1. Зайдите на https://github.com и создайте новый репозиторий
2. Назовите его `solfegio-webapp`
3. Сделайте его публичным (Public)

### 2. Загрузите код в GitHub

В терминале выполните:
```bash
cd /home/azjunior/projects/solfegio/telegram-bot/webapp

# Инициализируем git
git init

# Добавляем все файлы
git add .

# Делаем первый коммит
git commit -m "Initial commit"

# Добавляем удаленный репозиторий (замените YOUR_USERNAME на ваш GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/solfegio-webapp.git

# Отправляем код
git push -u origin main
```

### 3. Регистрация на Render.com

1. Зайдите на https://render.com
2. Нажмите "Get Started for Free"
3. Зарегистрируйтесь через GitHub (рекомендуется) или email

### 4. Создание веб-сервиса

1. После входа нажмите "New +" → "Web Service"
2. Подключите ваш GitHub аккаунт, если еще не подключен
3. Найдите репозиторий `solfegio-webapp` и нажмите "Connect"

### 5. Настройка сервиса

Заполните поля:

- **Name**: `solfegio-trainer` (или любое другое уникальное имя)
- **Region**: `Frankfurt (EU Central)` (ближе к России)
- **Branch**: `main`
- **Root Directory**: оставьте пустым
- **Runtime**: `Node`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Instance Type**: `Free`

### 6. Переменные окружения

Нажмите "Advanced" и добавьте:

- `NODE_ENV` = `production`
- `PORT` = `10000` (Render использует этот порт)

### 7. Деплой

1. Нажмите "Create Web Service"
2. Подождите 5-10 минут пока сервис соберется и запустится
3. Вы получите URL вида: `https://solfegio-trainer.onrender.com`

### 8. Обновление бота

Обновите URL в боте:

1. В файле `/home/azjunior/projects/solfegio/telegram-bot/.env`:
```
WEBAPP_URL=https://solfegio-trainer.onrender.com
```

2. Перезапустите бота:
```bash
cd /home/azjunior/projects/solfegio/telegram-bot
pkill -f "node.*index.js"
node index.js &
```

3. В @BotFather обновите Menu Button URL на новый

## Важные моменты:

### Ограничения бесплатного плана Render:
- Сервис засыпает после 15 минут неактивности
- Первый запрос после сна может занять 30-60 секунд
- 750 часов бесплатной работы в месяц (хватает для одного сервиса)

### Как избежать засыпания:
- Можно настроить cron job, который будет пинговать сервис каждые 10 минут
- Или использовать сервисы типа UptimeRobot

### Если нужно обновить код:
1. Внесите изменения локально
2. Закоммитьте и запушьте в GitHub:
```bash
git add .
git commit -m "Update description"
git push
```
3. Render автоматически задеплоит новую версию

## Альтернативы Render.com:

Если Render не подойдет, можно попробовать:

1. **Railway.app** - похожий сервис, $5 бесплатных кредитов в месяц
2. **Fly.io** - более сложный, но мощный, есть бесплатный план
3. **Cyclic.sh** - специально для Node.js, полностью бесплатный
4. **Vercel** - если переделать на Next.js

## Проверка работы:

После деплоя проверьте:
1. Откройте URL в браузере - должна загрузиться страница
2. Проверьте `/health` endpoint
3. Попробуйте с мобильного интернета (без VPN!)
4. Откройте через Telegram Mini App