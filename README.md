# Proje Teklif

Proje teklif yonetim sistemi - PWA mobil uygulama (Samsung Z Fold 7 optimize)

## Tech Stack

### Backend
- NestJS 11 + TypeScript
- Prisma ORM + MySQL 8 (Docker, port 3309)
- JWT + Passport.js (7 gun access / 30 gun refresh token)
- Socket.IO (gercek zamanli bildirimler)
- Multer (dosya yukleme)
- Helmet.js + class-validator

### Frontend
- Next.js 15 + React 19 + TypeScript 5
- Tailwind CSS 4 (oklch renk sistemi, indigo tema)
- @dnd-kit (surukle-birak Kanban)
- Tiptap (zengin metin editoru)
- Socket.IO Client
- PWA (Service Worker + manifest)

### Altyapi
- Docker Compose (MySQL container)
- pnpm monorepo

## Kurulum

```bash
# 1. Paketleri yukle
pnpm install

# 2. MySQL container'i baslat
pnpm docker:up

# 3. Veritabani migration
pnpm db:push

# 4. Gelistirme sunucusunu baslat
pnpm dev
```

- Frontend: http://localhost:3000
- Backend: http://localhost:4000
- MySQL: localhost:3309

## Samsung Z Fold 7 Optimizasyonlari

- Cover ekran (374px) ve acik ekran (906px+) icin responsive breakpoint'ler
- `fold-cover`, `fold-half`, `fold-full` ozel breakpoint'ler
- 44px minimum touch target
- PWA standalone modu, safe-area inset destegi
- Touch-optimized gesture'lar (@dnd-kit)
- oklch renk sistemi ile OLED ekran uyumlulugu
