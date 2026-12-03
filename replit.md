# PetCare en Replit

## Ejecutar la aplicación

- Instala dependencias con `bun install`.
- Inicia el servidor con `bun run dev -- --host 0.0.0.0 --port 5000`.
- Ejecuta las pruebas con `bun run test` y compila con `bun run build`.

## Conectar Supabase

1. Crea un proyecto de Supabase y ejecuta `supabase/migrations/20261203000000_petcare.sql` desde el SQL Editor. Esta migración instala perfiles, mascotas, servicios, citas y vacunas, sus relaciones y las políticas RLS.
2. En **Project Settings → API**, copia la URL del proyecto y la clave pública anon/publishable. Guárdalas en Replit Secrets como `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
3. En **Authentication → URL Configuration** de Supabase, registra la URL de la app y agrega las direcciones de desarrollo y publicación permitidas a **Redirect URLs**. Incluye la ruta `/login` y permite su parámetro de retorno (`/login**`).
4. En Google Cloud Console crea un OAuth Client ID tipo **Web application**. Usa la URI de callback que indica **Authentication → Providers → Google** en Supabase como redirección autorizada. Añade el Client ID y Client Secret en el proveedor Google de Supabase, no en el código de la app.
5. Reinicia el workflow después de guardar los Secrets.

La app utiliza solo la clave pública de Supabase en el navegador. No pongas la clave `service_role` en los Secrets del frontend ni en el repositorio. RLS limita perfiles, mascotas, citas y vacunas al usuario autenticado. Los datos de ejemplo no se copian a las cuentas nuevas.
