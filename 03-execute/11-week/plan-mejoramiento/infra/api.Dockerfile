
FROM composer:2 AS dependencies

WORKDIR /app

COPY . .

RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader

FROM php:8.3-cli-alpine

RUN apk add --no-cache icu-dev \
    && docker-php-ext-install pdo_mysql intl

WORKDIR /var/www/html

COPY --from=dependencies /app/vendor ./vendor

COPY . .

# Remove stale package manifests copied from the local workspace.
# Regenerate them using the dependencies installed in this image (--no-dev).
RUN rm -f bootstrap/cache/*.php \
    && php artisan package:discover --ansi

EXPOSE 8000

