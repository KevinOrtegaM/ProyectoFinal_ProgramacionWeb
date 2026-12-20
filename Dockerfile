FROM php:8.4-cli

RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    unzip \
    libcurl4-openssl-dev \
    libonig-dev \
    libsqlite3-dev \
    libsodium-dev \
    && docker-php-ext-install curl mbstring pdo_sqlite sodium \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY . .

RUN composer install --no-interaction --prefer-dist --optimize-autoloader \
    && mkdir -p /var/lib/laravel \
    && chmod -R 775 storage bootstrap/cache

EXPOSE 8000

CMD ["sh", "-c", "mkdir -p /var/lib/laravel && touch /var/lib/laravel/database.sqlite && php artisan migrate --force && php artisan serve --host=0.0.0.0 --port=8000"]
