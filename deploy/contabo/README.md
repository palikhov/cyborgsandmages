# Перенос cyborgsandmages.com на VPS

[Автоматическое резервное копирование, проверка доступности и восстановление](ops/README.md)

Проект можно собирать для двух площадок. Команда `pnpm build` сохраняет публикацию на Vercel. Команда `pnpm build:contabo` создаёт статические страницы, RSS, карту сайта, изображения и индекс Pagefind в `dist/client`, а сервер Astro в `dist/server`. В режиме Contabo остаётся Google Analytics, счётчик Vercel отключён.

На VPS порты 80 и 443 обслуживает Nginx Proxy Manager в Docker, порт 8080 занят Jitsi. Для закрытой проверки используются отдельные службы `cnm-web` (Nginx на `127.0.0.1:18080`) и `cnm` (Node.js на `127.0.0.1:4321`). Адреса относятся к самому VPS. Публичный прокси и DNS для проверки менять не нужно. Системную службу `nginx.service` оставляем выключенной.

## Подготовка выпуска

1. Создать отдельную учётную запись службы `cnm` без прав администратора. Выпуски хранить в `/srv/cnm/releases/<версия>`. Собирать от непривилегированного пользователя. Nginx нужен доступ на чтение к `dist/client` и проход по родительским каталогам. Пользователю `cnm` нужны права чтения выпуска вместе с зависимостями.
2. Проверить архив командой `sha256sum -c cnm-source.tar.sha256` рядом с ним. Распаковать `tar -xf cnm-source.tar -C "$release"` в новый пустой каталог выпуска. Архив содержит исходники и локальный файл `public/files/downloads/DnDPodcast_02_02_2017.mp3`. При развёртывании из Git этот файл нужно добавить отдельно до сборки. При следующей публикации обновить снимок исходников.
3. При восстановлении первого выпуска из `/srv/cnm/incoming/cnm-source.tar` поверх него распаковать `cnm-overlay.tar` из того же каталога. Проверить его через `sha256sum -c cnm-overlay.tar.sha256`. Он обновляет `deploy/contabo/` и `src/pages/api/qa.ts`. Для последующих выпусков использовать актуальные исходники без этой накладки.
4. Установить зависимости и собрать сайт от пользователя `cnm`. На сервере используется Node.js 22.x в `/usr/bin/node` и pnpm в `/srv/cnm/tools/node_modules/.bin`. Оставить `node_modules` рядом с `dist`, часть серверных зависимостей указана в devDependencies. Не переносить модули Windows на Linux.

```sh
export HOME=/srv/cnm/work PATH=/srv/cnm/tools/node_modules/.bin:/usr/bin:/bin
export ASTRO_TELEMETRY_DISABLED=1
export NODE_OPTIONS=--max-old-space-size=4336 MALLOC_ARENA_MAX=2 UV_THREADPOOL_SIZE=3
pnpm install --frozen-lockfile
pnpm build:contabo
test -s dist/server/entry.mjs
test -s dist/client/pagefind/pagefind-entry.json
test -s dist/client/random-articles/0.json
test -s dist/client/404.html
```

5. Вне репозитория подготовить `/etc/cnm/runtime.env` (владелец root, режим 0600). В нём нужна строка `GROQ_KEY=…` с действующим ключом для пересказа. Ключ нужен только службе `cnm` при запуске. Не передавать его сборщику и не помещать в архив. Служба задаёт `GROQ_MODEL=openai/gpt-oss-20b`. Чтобы сменить модель, указать доступную модель в `runtime.env` и перезапустить только `cnm`. Проверять наличие текста в потоке, поскольку HTTP 200 возможен и при ошибке модели.
6. Для первого запуска создать ссылку `/srv/cnm/current` на полный путь выпуска. Служба читает файлы случайных статей относительно рабочего каталога. Проверить, что `www-data` может читать `/srv/cnm/current/dist/client/index.html`.

## Проверка до переключения

Выполнить на сервере из проверенной копии файлов конфигурации. При повторной установке сохранить прежние настройки. Каталог сокета находится внутри уже имеющегося монтирования `/opt/npm/data` в `/data` контейнера прокси.

```sh
install -d -m 0700 -o www-data -g www-data /opt/npm/data/cnm
install -d -m 0755 /etc/nginx/cnm
install -d -m 0755 /usr/local/lib/cnm
install -m 0644 prepare-web-socket.py /usr/local/lib/cnm/
install -m 0644 nginx.conf cnm.conf site.inc /etc/nginx/cnm/
install -m 0644 cnm.service cnm-web.service /etc/systemd/system/
systemctl daemon-reload
systemctl start cnm cnm-web
ss -ltn '( sport = :4321 or sport = :18080 )'
cd /srv/cnm/current
runuser -u cnm -- node deploy/contabo/check.mjs
docker exec npm-npm-1 curl --unix-socket /data/cnm/site.sock -fsSI http://cyborgsandmages.com/
```

Сокет `/opt/npm/data/cnm/site.sock` хранится на постоянном томе и может остаться после аварийной перезагрузки. Перед каждым запуском `cnm-web` скрипт `prepare-web-socket.py` от имени `www-data` проверяет владельца, тип файла, таблицу сокетов ядра и результат подключения. Он удаляет только оставшийся без процесса сокет. Если путь занят, проверь `journalctl -u cnm-web -n 30` и `ss -xap | grep -F site.sock` перед вмешательством. При переносе службы установи скрипт вместе с файлом службы. Нужен Python 3.

На Node.js уходят только запросы к `/random-article` и `/api/qa`. Скрипт проверяет ответы Nginx и случайную статью, сверяет редиректы с `vercel.json` и не расходует лимит Groq. Отдельно проверить поиск, изображения, скачивание и потоковый пересказ на коротком тестовом тексте. После успешных проверок включить автозапуск через `systemctl enable cnm cnm-web`. При изменении правил кеша и адресов синхронизировать `cnm.conf` и `site.inc` с `vercel.json`.

## Публичный HTTPS

С 28 декабря 2026 года внешний Nginx Proxy Manager читает `https.conf` из `/opt/npm/data/nginx/custom/http.conf` на хосте. В контейнере это `/data/nginx/custom/http.conf`. При изменениях сохранить существующие блоки других приложений. Проверить `docker exec npm-npm-1 nginx -t` и затем выполнить `docker exec npm-npm-1 nginx -s reload`. Дублировать этот виртуальный хост в панели NPM не нужно.

Первый сертификат выпущен через DNS-01. Продление работает через HTTP-01, порт 80 должен оставаться доступен для обоих имён. Путь `/.well-known/acme-challenge/` обслуживается до перенаправления на HTTPS. Служба `cnm-renew.service` вызывает Certbot в контейнере для одного сертификата. После успешного продления Certbot проверяет конфигурацию и перечитывает её командой `nginx -t && nginx -s reload`. Восстановление таймера из каталога конфигурации и проверка продления выполняются так

```sh
install -m 0644 cnm-renew.service cnm-renew.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now cnm-renew.timer
systemctl list-timers cnm-renew.timer
docker exec npm-npm-1 certbot renew --cert-name cyborgsandmages.com --dry-run --run-deploy-hooks --non-interactive
```

Запись о сертификате и его ключи находятся на томе `/opt/npm/letsencrypt`. При восстановлении на новом хосте без этого тома сначала восстановить сертификат или выпустить новый.

Получить сертификат для основного имени и www, настроить продление. Файл `https.conf` предназначен только для контекста `http` в контейнере внешнего прокси. Сначала сверить пути к сертификату, конфликты имён и параметры существующих хостов. Внешний прокси должен записывать IP клиента в `X-Real-IP` для ограничения частоты пересказов и передавать поток без буферизации. Проверить конфигурацию прокси и только после этого применить её. Проверить сертификат с клиентской машины, подставив IP сервера в переменную `VPS_IP`.

```sh
curl --resolve "cyborgsandmages.com:443:$VPS_IP" -I https://cyborgsandmages.com/
curl --resolve "www.cyborgsandmages.com:443:$VPS_IP" -I 'https://www.cyborgsandmages.com/articles/1/?ref=test'
```

Ожидаются 200 для главной страницы и 308 для www с сохранением пути и параметров. Отдельно проверить HTTP и обновление сертификата.

## Переключение и откат

Зона остаётся на Vercel DNS. Добавлена запись A основного домена со значением `173.249.2.99`. Запись ALIAS для `www` указывает на `cyborgsandmages.com.`. Обе записи имеют TTL 60 секунд. Общая запись `*` сохранена. Автоматическая публикация на Vercel не обновляет файлы на VPS.

При откате сначала проверить, что Vercel по-прежнему обслуживает нужный домен по HTTPS и содержит актуальную версию. Удалить только добавленную запись A основного домена, чтобы снова действовала системная запись Vercel. ALIAS для `www` следует за основным доменом. Полное восстановление прежней зоны требует убрать две использованные TXT-записи проверки сертификата и затем явный ALIAS `www`, чтобы снова действовал `*`. Не убирать ALIAS, пока у `www` есть дочерняя запись `_acme-challenge.www`. Проверить результаты на обоих авторитетных серверах и внешних резолверах.

Перед переключением сохранить настройки доменов проекта Vercel, явные DNS-записи и TTL. Учитывать автоматические записи Vercel. Проверить, что текущий DNS-провайдер позволяет направить оба имени на VPS без потери старой привязки. Сохранить доступ к рабочей версии на Vercel и редиректы с `cyborgsandmages.vercel.app`. Менять только адреса основного домена и www. Проверить IPv6 отдельно. Сохранить NS, почтовые записи, TXT и `monstermaker.cyborgsandmages.com`.

После изменения DNS проверить ответы через несколько резолверов, HTTPS, `node deploy/contabo/check.mjs https://cyborgsandmages.com`, ошибки Nginx и журнал службы. При проблемах вернуть сохранённые записи и привязки Vercel, проверить доступность с обеих площадок до истечения TTL. Автоматические адреса Vercel восстанавливать через настройки домена проекта.

При следующих выпусках сохранить цель `readlink -f /srv/cnm/current`. Переключать ссылку через временную ссылку и `mv -T` в том же каталоге. После переключения перезапустить `cnm` и повторить проверки. Для отката вернуть ссылку на предыдущий выпуск, его настройки и перезапустить службу. Не удалять старый выпуск до завершения проверки.
