# Telegram Mini App - Musical Intervals Trainer

## 📱 О приложении

Интерактивная веб-версия тренажёра музыкальных интервалов для Telegram Mini Apps.

## ✨ Возможности

- 🎵 Генерация интервалов прямо в браузере (Web Audio API)
- 🎹 Выбор категорий интервалов
- 🎸 Различные тембры (пианино, струнные, голос)
- 🎼 Мелодический и гармонический режимы
- 😈 Тритоны с разрешением
- 📊 Статистика правильных ответов
- 🌈 Адаптация под тему Telegram

## 🚀 Установка и запуск

### Локальная разработка

1. Установите зависимости:
```bash
cd webapp
npm install
```

2. Запустите сервер:
```bash
npm start
# или для разработки с автоперезагрузкой:
npm run dev
```

3. Откройте в браузере:
```
http://localhost:3000
```

### Продакшн настройка

1. Получите SSL сертификат (требуется для Telegram Mini Apps):
```bash
# Используйте Let's Encrypt или другой провайдер
certbot certonly --standalone -d your-domain.com
```

2. Скопируйте сертификаты:
```bash
cp /etc/letsencrypt/live/your-domain.com/fullchain.pem webapp/cert.pem
cp /etc/letsencrypt/live/your-domain.com/privkey.pem webapp/key.pem
```

3. Обновите .env файл:
```env
WEBAPP_URL=https://your-domain.com:3000
WEBAPP_PORT=3000
NODE_ENV=production
```

4. Запустите с PM2:
```bash
pm2 start webapp/server.js --name solfegio-webapp
```

## 🤖 Интеграция с ботом

1. В боте нажмите кнопку "🌐 Mini App"
2. Откроется встроенное приложение
3. Результаты автоматически отправляются боту

## 📁 Структура

```
webapp/
├── public/
│   ├── index.html         # Главная страница
│   ├── styles.css         # Стили
│   ├── app.js            # Основная логика
│   ├── audio-engine.js   # Генерация звуков
│   └── intervals-data.js # Данные интервалов
├── server.js             # Express сервер
├── package.json
└── README.md
```

## 🔧 Технологии

- **Frontend**: Vanilla JS, Web Audio API, Telegram WebApp API
- **Backend**: Express.js
- **Audio**: Web Audio API для генерации звуков в реальном времени

## 📝 Заметки

- HTTPS обязателен для продакшн версии
- Mini App автоматически адаптируется под тему Telegram
- Поддерживается haptic feedback на мобильных устройствах