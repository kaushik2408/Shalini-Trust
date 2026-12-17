# Ready-made PHP server (PHP 8.3 + Apache + cURL) for the Sou Shalini Trust website
FROM php:8.3-apache

# Allow .htaccess files (protects php/config.php and data/)
RUN a2enmod rewrite headers \
 && printf '<Directory /var/www/html>\n    AllowOverride All\n    Require all granted\n</Directory>\n' > /etc/apache2/conf-available/site-override.conf \
 && a2enconf site-override

# Copy the website
COPY . /var/www/html/

# Donation and volunteer records must be writable by PHP
RUN mkdir -p /var/www/html/data \
 && touch /var/www/html/data/donations.csv /var/www/html/data/volunteers.csv \
 && chown -R www-data:www-data /var/www/html/data

EXPOSE 80
