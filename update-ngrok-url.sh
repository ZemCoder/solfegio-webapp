#!/bin/bash

# Получаем текущий URL от ngrok
NGROK_URL=$(curl -s http://localhost:4040/api/tunnels | python3 -c "import sys, json; data=json.load(sys.stdin); print(data['tunnels'][0]['public_url'] if data.get('tunnels') else '')" 2>/dev/null)

if [ -z "$NGROK_URL" ]; then
    echo "❌ Не удалось получить URL от ngrok. Убедитесь, что ngrok запущен."
    exit 1
fi

echo "✅ Текущий ngrok URL: $NGROK_URL"

# Обновляем .env файл
ENV_FILE="../.env"

if [ -f "$ENV_FILE" ]; then
    # Проверяем, есть ли уже WEBAPP_URL в файле
    if grep -q "^WEBAPP_URL=" "$ENV_FILE"; then
        # Заменяем существующий URL
        sed -i "s|^WEBAPP_URL=.*|WEBAPP_URL=$NGROK_URL|" "$ENV_FILE"
        echo "✅ URL обновлен в $ENV_FILE"
    else
        # Добавляем новую строку
        echo "WEBAPP_URL=$NGROK_URL" >> "$ENV_FILE"
        echo "✅ URL добавлен в $ENV_FILE"
    fi
else
    echo "❌ Файл $ENV_FILE не найден"
    exit 1
fi

# Перезапускаем бота
echo "🔄 Перезапускаем бота..."
pkill -f "node.*index.js" 2>/dev/null
sleep 1
cd .. && nohup node index.js > bot.log 2>&1 &
echo "✅ Бот перезапущен с новым URL"