# Horario V2

Aplicación preparada para funcionar con Supabase desde un frontend estático y para desplegarse en GitHub Pages.

## Requisitos
- Node.js
- Acceso a Supabase

## Configuración
1. Instala dependencias:
   npm install
2. Añade tus credenciales en .env:
   - VITE_SUPABASE_URL
   - VITE_SUPABASE_ANON_KEY o VITE_SUPABASE_PUBLISHABLE_KEY (clave pública apta para el frontend)
   - SUPABASE_URL (para el backend/server)
   - SUPABASE_SERVICE_ROLE_KEY (solo para el backend; nunca usar una clave secret o service role en el frontend)
3. En GitHub Actions, configura los secrets `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` para el workflow de GitHub Pages. La clave `anon`/`publishable` es pública y puede estar incluida en la aplicación del navegador; protege los datos con las políticas RLS de Supabase.
4. Ejecuta la compilación:
   npm run build
5. Para GitHub Pages, genera la build con:
   GITHUB_PAGES=1 npm run build

## Base de datos
La interfaz se conecta directamente a Supabase. Si también quieres usar el servidor local, puedes arrancarlo con:
   node server/index.js

## Importar fichajes desde Tragsanet
La vista de Tragsanet está alojada en otro dominio y el navegador no permite que esta aplicación lea su contenido directamente. Para importar los registros de un día:
1. Copia de la tabla de Tragsanet únicamente las horas de ese día.
2. En «Fichajes de hoy», selecciona la fecha correspondiente y pulsa «Importar Tragsanet».
3. Lee el portapapeles o pega las horas manualmente y confirma la importación.

Las horas se emparejan por orden (entrada/salida). Si queda una hora sin pareja, se crea una entrada en curso. Los fichajes con la misma hora de entrada no se duplican; si ya existía una entrada en curso, se completa con la salida copiada.
