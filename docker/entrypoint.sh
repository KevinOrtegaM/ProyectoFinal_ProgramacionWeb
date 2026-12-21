#!/bin/sh
set -eu

mkdir -p /var/lib/laravel
if [ ! -f /var/lib/laravel/runtime.env ]; then
    app_key="base64:$(php -r 'echo base64_encode(random_bytes(32));')"
    jwt_secret="$(php -r 'echo bin2hex(random_bytes(32));')"
    umask 077
    printf 'APP_KEY=%s\nJWT_SECRET=%s\n' "$app_key" "$jwt_secret" > /var/lib/laravel/runtime.env
fi

set -a
. /var/lib/laravel/runtime.env
set +a

touch /var/lib/laravel/database.sqlite
php artisan migrate --force
php artisan db:seed --force
if [ ! -L public/storage ]; then
    php artisan storage:link
fi
exec php artisan serve --host=0.0.0.0 --port=8000
