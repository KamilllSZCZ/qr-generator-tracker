# Private QR Admin

Nowoczesna aplikacja webowa do prywatnego generowania, zarządzania i analizowania dynamicznych kodów QR. Projekt jest przygotowany jako single-admin system: bez publicznej rejestracji, abonamentów i funkcji SaaS.

## Stack

- Next.js App Router, React, TypeScript
- TailwindCSS
- Supabase Auth, PostgreSQL, Storage
- Recharts, qrcode, JSZip

## Funkcje

- Logowanie email + hasło dla jednego administratora
- Typy QR: URL, tekst, WiFi, telefon, email, vCard
- Dynamiczny redirect `/r/[slug]` z możliwością zmiany celu bez zmiany kodu
- Statystyki skanów: liczba, unikalne, data, kraj, urządzenie, OS, przeglądarka
- Foldery, tagi, wyszukiwarka i filtrowanie
- Personalizacja koloru, tła i logo QR
- Eksport PNG, SVG i wiele kodów do ZIP
- Włączanie/wyłączanie kodów i data wygaśnięcia
- Dashboard, QR Codes, QR Details, Analytics, Settings

## Struktura

```txt
app/
  (admin)/              # chronione widoki panelu
  actions/              # server actions dla auth, QR i settings
  r/[slug]/             # publiczny dynamiczny redirect i logowanie skanu
  s/[slug]/             # publiczny widok treści tekst/WiFi/vCard
components/
  charts/               # wykresy Recharts
  layout/               # shell, sidebar, mobile nav, public states
  qr/                   # formularz, preview, eksport, lista QR
  ui/                   # reusable UI primitives
lib/
  db/queries.ts         # odczyty i agregacje Supabase
  supabase/             # klient browser/server/middleware
  qr.ts                 # payloady, statusy, redirect URL
  scan.ts               # fingerprint skanu i user-agent parsing
supabase/
  migrations/           # schemat PostgreSQL + RLS + Storage bucket
  seed.sql              # przykładowe foldery, tagi, QR i skany
```

## Uruchomienie lokalne

1. Zainstaluj zależności:

```bash
npm install
```

2. Skopiuj `.env.example` do `.env.local` i uzupełnij wartości:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_APP_URL=http://localhost:3000
ADMIN_EMAIL=admin@example.com
```

3. W Supabase uruchom migrację z `supabase/migrations/001_initial_schema.sql`.

4. Utwórz ręcznie użytkownika w Supabase Auth z emailem takim jak `ADMIN_EMAIL`. Publiczna rejestracja powinna pozostać wyłączona.

5. Opcjonalnie wgraj przykładowe dane:

```bash
supabase db seed
```

Albo uruchom zawartość `supabase/seed.sql` w SQL Editor.

6. Uruchom aplikację:

```bash
npm run dev
```

Aplikacja będzie dostępna pod `http://localhost:3000`.

## Supabase i bezpieczeństwo

- Tabele mają włączone RLS.
- Panel admina działa tylko dla konta z `ADMIN_EMAIL`.
- Pierwsze poprawne logowanie może automatycznie dopisać admina do `admin_users`, jeśli ustawiony jest `SUPABASE_SERVICE_ROLE_KEY`.
- Publiczne skanowanie nie czyta bazy przez anon key. Redirect `/r/[slug]` działa po stronie serwera przez service role.
- Zdarzenia skanów zapisują hash IP, a nie surowy adres IP.
- Storage bucket `qr-assets` jest publiczny do odczytu i ograniczony RLS dla zapisu przez admina.
- Redirecty mają prosty in-memory rate limit konfigurowany przez `QR_REDIRECT_RATE_LIMIT` i `QR_REDIRECT_RATE_WINDOW_SECONDS`.

Manualne dopisanie admina, jeśli nie używasz automatycznego bootstrapu:

```sql
insert into public.admin_users (user_id, email, is_active)
select id, email, true
from auth.users
where email = 'admin@example.com'
on conflict (user_id) do update
set email = excluded.email,
    is_active = true;
```

## Deployment

Najprostszy deployment:

1. Utwórz projekt Supabase i uruchom migrację SQL.
2. Utwórz admina w Supabase Auth.
3. Wdróż aplikację na Vercel, Netlify lub innym hostingu Next.js.
4. Dodaj zmienne środowiskowe z `.env.example`.
5. Ustaw `NEXT_PUBLIC_APP_URL` na produkcyjny adres aplikacji.
6. Jeśli używasz własnej domeny redirectów, skieruj ją na hosting i ustaw ją w `Settings`.

Po zmianie domeny redirectów nowe i istniejące QR będą generowały linki z tej domeny w panelu. Wydrukowane kody nadal działają, jeśli stara domena pozostaje przekierowana do tej samej aplikacji.

## Komendy

```bash
npm run dev
npm run typecheck
npm run build
npm run start
```

`npm audit --omit=dev` powinien zwracać `found 0 vulnerabilities`.
