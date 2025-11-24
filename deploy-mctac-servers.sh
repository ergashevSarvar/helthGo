#!/bin/bash

echo "🚀 MCTAC.UZ serverlarni ishga tushirish..."

# Eski jarayonlarni to'xtatish
echo "🛑 Eski jarayonlarni to'xtatish..."
pkill -f "java.*Application" || echo "Backend jarayoni topilmadi"
pkill -f "react-scripts" || echo "Frontend jarayoni topilmadi"
pkill -f "node.*start" || echo "Node jarayoni topilmadi"

sleep 3

# Backend ishga tushirish
echo "🔨 Backend'ni ishga tushirish..."
cd backend

# mvnw ga ruxsat berish
chmod +x mvnw mvnw.cmd

# Build qilish (mvnw yoki maven)
if [ -x "./mvnw" ]; then
    ./mvnw clean package -DskipTests
elif command -v mvn &> /dev/null; then
    mvn clean package -DskipTests
else
    echo "❌ Maven topilmadi! O'rnatish: sudo apt install maven"
    exit 1
fi

if [ $? -eq 0 ]; then
    echo "✅ Backend build muvaffaqiyatli"
    nohup java -jar target/*.jar > ../backend.log 2>&1 &
    echo $! > ../backend.pid
    echo "Backend PID: $(cat ../backend.pid)"
else
    echo "❌ Backend build xatoligi!"
    exit 1
fi

cd ..

# Frontend ishga tushirish
echo "🔨 Frontend'ni ishga tushirish..."
cd frontend
npm install
nohup npm start > ../frontend.log 2>&1 &
echo $! > ../frontend.pid
echo "Frontend PID: $(cat ../frontend.pid)"

cd ..

# Serverlar ishga tushishini kutish
echo "⏳ Serverlar ishga tushishini kutish..."
sleep 15

# Tekshirish
echo "📊 Serverlar holatini tekshirish..."

# Backend tekshirish
if curl -f -s http://localhost:8080 > /dev/null 2>&1; then
    echo "✅ Backend ishlamoqda (port 8080)"
else
    echo "⚠️  Backend ishlamayapti - log: tail -f backend.log"
fi

# Frontend tekshirish
if curl -f -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend ishlamoqda (port 3000)"
else
    echo "⚠️  Frontend ishlamayapti - log: tail -f frontend.log"
fi

# Nginx tekshirish
if sudo systemctl is-active --quiet nginx; then
    echo "✅ Nginx ishlamoqda"
    sudo nginx -t && echo "✅ Nginx konfiguratsiya to'g'ri"
else
    echo "❌ Nginx ishlamayapti!"
fi

echo ""
echo "🎉 Deployment yakunlandi!"
echo ""
echo "📋 Keyingi qadamlar:"
echo "1. Browser'da https://mctac.uz ni oching"
echo "2. Login qilishga harakat qiling"
echo ""
echo "📝 Log fayllar:"
echo "   Backend: tail -f backend.log"
echo "   Frontend: tail -f frontend.log"
echo "   Nginx: sudo tail -f /var/log/nginx/error.log"
