root /srv/cnm/current/dist/client;
absolute_redirect off;
charset utf-8;
gzip on;
gzip_vary on;
gzip_types text/css text/plain text/xml application/javascript application/json application/xml image/svg+xml;

if ($cnm_redirect) { return 308 $cnm_redirect$is_args$args; }
location ~ ^/seven-hexes/?$ { return 307 /posts/articles/index-hexcrawl/$is_args$args; }

error_page 404 /404.html;
location = /404.html { internal; }

location = /.well-known/cnm-deploy.json {
    alias /srv/cnm/status/deploy.json;
    default_type application/json;
    add_header Cache-Control "no-store" always;
    add_header X-Robots-Tag "noindex" always;
}

location = /rss.xml {
    types { application/xml xml; }
    charset_types application/xml;
    add_header Cache-Control $cnm_cache;
}
location = /rss/pretty-feed-v3.xsl {
    types { text/xsl xsl; }
    add_header Cache-Control $cnm_cache;
}

location / {
    try_files $uri $uri/index.html =404;
    add_header Cache-Control $cnm_cache;
    add_header Content-Security-Policy $cnm_preview_csp always;
}

proxy_set_header Host cyborgsandmages.com;
proxy_set_header X-Forwarded-Host cyborgsandmages.com;
proxy_set_header X-Forwarded-Proto https;
proxy_set_header X-Forwarded-For $remote_addr;
location ~ ^/random-article/?$ {
    proxy_pass http://127.0.0.1:4321;
}
location ~ ^/api/qa/?$ {
    limit_req zone=cnm_qa burst=3 nodelay;
    limit_req_status 429;
    client_max_body_size 4m;
    proxy_buffering off;
    proxy_read_timeout 120s;
    proxy_pass http://127.0.0.1:4321;
}
