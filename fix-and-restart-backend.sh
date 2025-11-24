#!/bin/bash

echo "🔧 Backend'ni to'g'ri build va ishga tushirish..."

# Eski jarayonlarni to'xtatish
echo "🛑 Eski jarayonlarni to'xtatish..."
pkill -f "java.*Application" || echo "Backend jarayoni yo'q"
sudo kill -9 $(sudo lsof -t -i:8080) 2>/dev/null || echo "8080 port bo'sh"

sleep 2

cd /med/med/backend

# Maven cache'ni tozalash
echo "🧹 Maven cache'ni tozalash..."
rm -rf target/
rm -rf ~/.m2/repository/uz/education/

# To'liq build qilish (Spring Boot plugin bilan)
echo "🔨 To'liq build qilish..."
chmod +x mvnw
./mvnw clean install -DskipTests

if [ $? -ne 0 ]; then
    echo "❌ Build xatoligi!"
    echo "Maven bilan urinib ko'ramiz..."
    mvn clean install -DskipTests
fi

# JAR faylini tekshirish
echo "📦 JAR faylni tekshirish..."
JAR_FILE="target/uz.education-0.0.1-SNAPSHOT.jar"

if [ ! -f "$JAR_FILE" ]; then
    echo "❌ JAR fayl topilmadi!"
    ls -la target/
    exit 1
fi

# JAR fayl hajmi
JAR_SIZE=$(du -h "$JAR_FILE" | cut -f1)
echo "JAR fayl hajmi: $JAR_SIZE"

# Manifest'ni tekshirish
echo "Manifest tekshirish..."
unzip -p "$JAR_FILE" META-INF/MANIFEST.MF | head -10

# Backend'ni ishga tushirish
echo "🚀 Backend'ni ishga tushirish..."
nohup java -jar "$JAR_FILE" > ../backend.log 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > ../backend.pid

echo "Backend PID: $BACKEND_PID"
echo "Log fayl: /med/med/backend.log"

# Ishga tushishini kutish
echo "⏳ Backend ishga tushishini kutish (20 soniya)..."
for i in {1..20}; do
    sleep 1
    if curl -f -s http://localhost:8080 > /dev/null 2>&1; then
        echo "✅ Backend muvaffaqiyatli ishga tushdi! (${i} soniyada)"
        echo "🌐 API: http://localhost:8080"
        exit 0
    fi
    echo -n "."
done

echo ""
echo "⚠️ Backend hali ham ishlamayapti. Log'ni tekshiring:"
echo ""
tail -30 ../backend.log
