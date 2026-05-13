insert into public.folders (id, name, color) values
  ('11111111-1111-4111-8111-111111111111', 'Firma', '#2dd4bf'),
  ('22222222-2222-4222-8222-222222222222', 'Wydarzenia', '#f59e0b'),
  ('33333333-3333-4333-8333-333333333333', 'Prywatne', '#a78bfa')
on conflict (id) do nothing;

insert into public.tags (id, name, color) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'druk', '#38bdf8'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'kampania', '#a78bfa'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'wizytowka', '#34d399')
on conflict (id) do nothing;

insert into public.qr_codes (
  id,
  slug,
  name,
  description,
  type,
  payload,
  destination,
  folder_id,
  foreground_color,
  background_color,
  is_active,
  expires_at
) values
  (
    '44444444-4444-4444-8444-444444444444',
    'demo-home',
    'Strona firmowa',
    'Dynamiczny QR prowadzący do strony głównej.',
    'url',
    '{"url":"https://example.com"}',
    'https://example.com',
    '11111111-1111-4111-8111-111111111111',
    '#0f172a',
    '#ffffff',
    true,
    null
  ),
  (
    '55555555-5555-4555-8555-555555555555',
    'demo-wifi',
    'WiFi biuro',
    'Kod dla gości w biurze.',
    'wifi',
    '{"ssid":"Office Guest","password":"change-me","encryption":"WPA","hidden":false}',
    'WIFI:T:WPA;S:Office Guest;P:change-me;H:false;;',
    '11111111-1111-4111-8111-111111111111',
    '#111827',
    '#f8fafc',
    true,
    null
  ),
  (
    '66666666-6666-4666-8666-666666666666',
    'demo-event',
    'Oferta wydarzenia',
    'Przykładowy kod z datą wygaśnięcia.',
    'text',
    '{"text":"Oferta specjalna dostępna tylko podczas wydarzenia."}',
    'Oferta specjalna dostępna tylko podczas wydarzenia.',
    '22222222-2222-4222-8222-222222222222',
    '#18181b',
    '#ffffff',
    true,
    now() + interval '30 days'
  )
on conflict (id) do nothing;

insert into public.qr_code_tags (qr_code_id, tag_id) values
  ('44444444-4444-4444-8444-444444444444', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),
  ('44444444-4444-4444-8444-444444444444', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),
  ('55555555-5555-4555-8555-555555555555', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),
  ('66666666-6666-4666-8666-666666666666', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb')
on conflict do nothing;

insert into public.scan_events (qr_code_id, scanned_at, ip_hash, country, device, os, browser, referrer) values
  ('44444444-4444-4444-8444-444444444444', now() - interval '1 hour', 'demo-1', 'PL', 'mobile', 'iOS', 'Safari', null),
  ('44444444-4444-4444-8444-444444444444', now() - interval '4 hours', 'demo-2', 'DE', 'desktop', 'macOS', 'Chrome', 'https://example.com'),
  ('55555555-5555-4555-8555-555555555555', now() - interval '1 day', 'demo-3', 'PL', 'mobile', 'Android', 'Chrome', null),
  ('66666666-6666-4666-8666-666666666666', now() - interval '2 days', 'demo-4', 'PL', 'desktop', 'Windows', 'Edge', null);

update public.app_settings
set app_name = 'Private QR',
    redirect_domain = null,
    default_foreground_color = '#111827',
    default_background_color = '#ffffff'
where id = true;
