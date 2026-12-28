FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html studio.html styles.css /usr/share/nginx/html/
COPY src /usr/share/nginx/html/src
EXPOSE 8080
