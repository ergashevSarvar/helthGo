#!/bin/bash

echo "🔄 Backend'ni qayta ishga tushirish..."

# Eski jarayonni to'xtatish
pkill -f "java.*Application" || echo "Backend jarayoni topilmadi"

# Yangi build
cd backend
echo "📦 Backend build qilish..."
./mvnw clean package -DskipTests

if [ $? -eq 0 ]; then
    echo "✅ Build muvaffaqiyatli"
    
    # Backend'ni background'da ishga tushirish
    echo "🚀 Backend'ni ishga tushirish..."
    nohup java -jar target/*.jar > ../backend.log 2>&1 &
    echo $! > ../backend.pid
    
    echo "Backend PID: $(cat ../backend.pid)"
    echo "Log: tail -f backend.log"
    
    # 5 soniya kutish va tekshirish
    sleep 5
    if curl -f -s http://localhost:8080 > /dev/null 2>&1; then
        echo "✅ Backend muvaffaqiyatli ishga tushdi"
    else
        echo "⚠️ Backend ishga tushmagan, log'ni tekshiring: tail -f backend.log"
    fi
else
    echo "❌ Build xatoligi!"
    exit 1
fi
