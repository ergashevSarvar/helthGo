# Auto-Deployment Setup

Bu qo'llanma GitHub dan avtomatik deployment qilish uchun.

## 1. Serverda setup qilish

```bash
# Setup scriptni ishga tushiring
cd /med/med
bash deploy/scripts/setup-auto-deploy.sh
```

## 2. Webhook listener ni sozlash

```bash
# Secret kalitni o'zgartiring
nano deploy/scripts/webhook-listener.js
# SECRET = 'your-webhook-secret-here' ni o'zgartiring

# Webhook listener ni ishga tushiring
pm2 start deploy/scripts/ecosystem.config.js
pm2 save
pm2 startup
```

## 3. Nginx konfiguratsiyasi (ixtiyoriy)

Agar webhook uchun subdomain ishlatmoqchi bo'lsangiz:

```bash
# Nginx config qo'shish
sudo cp deploy/nginx/webhook.conf /etc/nginx/sites-available/
sudo ln -s /etc/nginx/sites-available/webhook.conf /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 4. GitHub da webhook sozlash

1. GitHub repository ga boring
2. Settings → Webhooks → Add webhook
3. Payload URL: `http://your-server-ip:9000/webhook` yoki `http://webhook.mctac.uz/webhook`
4. Content type: `application/json`
5. Secret: webhook-listener.js da belgilagan secret
6. Events: "Just the push event"
7. Active: ✅

## 5. Test qilish

```bash
# Frontend da o'zgarish qiling va push qiling
git add .
git commit -m "test auto deployment"
git push origin main

# Loglarni kuzating
tail -f /var/log/auto-deploy-frontend.log
pm2 logs webhook-listener
```

## Qanday ishlaydi

1. GitHub ga push qilasiz
2. GitHub webhook yuboradi
3. webhook-listener.js qabul qiladi
4. auto-deploy-frontend.sh ishga tushadi
5. Git pull qiladi
6. Frontend ni restart qiladi

## Troubleshooting

### Webhook ishlamayotgan bo'lsa:

```bash
# PM2 status tekshirish
pm2 status

# Loglarni ko'rish
pm2 logs webhook-listener
tail -f /var/log/auto-deploy-frontend.log

# Portni tekshirish
sudo netstat -tulpn | grep :9000
```

### Frontend start bo'lmayotgan bo'lsa:

```bash
# Manual test
cd /med/med/frontend
npm start

# Process tekshirish
ps aux | grep "react-scripts"
```

### GitHub webhook test qilish:

1. GitHub → Settings → Webhooks
2. Webhook ni tanlang
3. "Recent Deliveries" bo'limida response ko'ring

## Xavfsizlik

- Webhook secret ni maxfiy saqlang
- Firewall da faqat kerakli portlarni oching
- SSL sertifikat qo'shing (Certbot)

## Qo'shimcha

### Faqat frontend o'zgarishlarida restart qilish:

Script avtomatik frontend papkasidagi o'zgarishlarni tekshiradi. Agar backend da o'zgarish bo'lsa, frontend restart qilinmaydi.

### Dependencies yangilash:

Agar `package.json` o'zgarsa, avtomatik `npm install` ishga tushadi.

### Loglar:

- Deployment: `/var/log/auto-deploy-frontend.log`
- Frontend: `/var/log/frontend.log`
- Webhook: `pm2 logs webhook-listener`
