ARG NODE_VERSION
ARG NGINX_VERSION

FROM node:${NODE_VERSION} AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .

ARG EXPO_PUBLIC_API_URL
ARG EXPO_PUBLIC_KEYCLOAK_ISSUER
ARG EXPO_PUBLIC_KEYCLOAK_CLIENT_ID
ENV EXPO_PUBLIC_API_URL=$EXPO_PUBLIC_API_URL \
    EXPO_PUBLIC_KEYCLOAK_ISSUER=$EXPO_PUBLIC_KEYCLOAK_ISSUER \
    EXPO_PUBLIC_KEYCLOAK_CLIENT_ID=$EXPO_PUBLIC_KEYCLOAK_CLIENT_ID
RUN npx expo export -p web

FROM nginx:${NGINX_VERSION}
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
EXPOSE 8080
LABEL org.opencontainers.image.title="ticket-web" \
      org.opencontainers.image.description="Web systemu rezerwacji biletow kinowych" \
      org.opencontainers.image.version="1.0.0" \
      org.opencontainers.image.authors="Adrian Cydejko <cydej2005@gmail.com>" \
      org.opencontainers.image.source="https://github.com/AdrianGit67/TicketSystem" 