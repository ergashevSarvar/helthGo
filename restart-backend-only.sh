#!/bin/bash

echo "🔄 Backend'ni qayta ishga tushirish..."

# Eski jarayonni to'xtatish
echo "🛑 Eski backend jarayonini to'xtatish..."
pkill -f "java.*Application" || echo "Backend jarayoni topilmadi"
sudo kill -9 $(sudo lsof -t -i:8080) 2>/dev/null || echo "8080 port bo'sh"

sleep 3

# Java versiyasini tekshirish
echo "☕ Java versiyasi:"
java --version

# PostgreSQL holatini tekshirish
echo "🐘 PostgreSQL holati:"
sudo systemctl is-active postgresql || sudo systemctl start postgresql

# Backend ishga tushirish
echo "🚀 Backend'ni ishga tushirish..."
cd /med/med/backend

# Environment variables o'rnatish
export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/mermaid
export SPRING_DATASOURCE_USERNAME=postgres
export SPRING_DATASOURCE_PASSWORD=00229005

# JAR faylini topish
JAR_FILE=$(find target -name "*.jar" -type f | head -1)

if [ -z "$JAR_FILE" ]; then
    echo "❌ JAR fayl topilmadi! Build qiling:"
    echo "./mvnw clean package -DskipTests"
    exit 1
fi

echo "📦 JAR fayl: $JAR_FILE"

# Backend'ni background'da ishga tushirish
nohup java -jar "$JAR_FILE" > ../backend.log 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > ../backend.pid

echo "Backend PID: $BACKEND_PID"

# Kutish va tekshirish
echo "⏳ Backend ishga tushishini kutish..."
sleep 10

# Backend holatini tekshirish
if curl -f -s http://localhost:8080 > /dev/null 2>&1; then
    echo "✅ Backend muvaffaqiyatli ishga tushdi!"
    echo "🌐 Test URL: http://localhost:8080"
elif curl -f -s http://localhost:8080/actuator/health > /dev/null 2>&1; then
    echo "✅ Backend ishlamoqda (health check)"
else
    echo "⚠️ Backend ishlamayapti. Log'ni tekshiring:"
    echo "tail -f ../backend.log"
    echo ""
    echo "So'nggi log qatorlari:"
    tail -10 ../backend.log
fi
