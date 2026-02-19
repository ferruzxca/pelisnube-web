# PelisNube Web

Frontend React + Vite para la plataforma de peliculas y series.

## Stack
- React + TypeScript
- React Router
- React Query
- Framer Motion

## Configuracion local
1. Instala dependencias:
   - `npm install`
2. Crea entorno:
   - `cp .env.example .env`
3. Ejecuta desarrollo:
   - `npm run dev`

Web local: `http://localhost:5173`

## Scripts
- `npm run dev`
- `npm run build`
- `npm run start`
- `npm run preview`

## Deploy en Hostinger
- Preset: `Vite` (Node 20)
- Build command: `npm run build`
- Start command: `npm run start`
- Variable: `VITE_API_URL=https://api.tudominio.com/api/v1`
- Dominio recomendado: `app.tudominio.com`
