# cPanel deployment helpers

## `access-log.php`

A minimal PHP collector for the optional access monitor in
`components/layout/AccessMonitor.tsx`. Answers navigation beacons (1×1 image
GET requests) and appends one JSON line per request to `./.logs/access-YYYY-MM.log`.

### Install

1. Copy `access-log.php` into your `public_html/`.

2. Create a protected log directory:

   ```bash
   mkdir -p public_html/.logs
   chmod 750 public_html/.logs
   ```

   Block public access via `public_html/.logs/.htaccess`:

   ```apache
   Require all denied
   ```

3. Set the env variable before building:

   ```
   NEXT_PUBLIC_ACCESS_MONITOR_ENDPOINT=/access-log.php
   ```

   For sub-path deployments also set `NEXT_PUBLIC_BASE_PATH`.
