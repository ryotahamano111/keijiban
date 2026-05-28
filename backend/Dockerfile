# Stage 1: ビルド
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN NODE_TLS_REJECT_UNAUTHORIZED=0 npm ci
COPY prisma ./prisma
RUN NODE_TLS_REJECT_UNAUTHORIZED=0 npx prisma generate
COPY . .
RUN npm run build

# Stage 2: 本番実行
FROM node:20-alpine
WORKDIR /app
RUN sed -i 's/https/http/g' /etc/apk/repositories \
    && apk add --no-cache openssl
COPY package*.json ./
RUN NODE_TLS_REJECT_UNAUTHORIZED=0 npm ci --omit=dev
COPY prisma ./prisma
RUN NODE_TLS_REJECT_UNAUTHORIZED=0 npx prisma generate
COPY --from=builder /app/dist ./dist
RUN mkdir -p uploads/avatars
EXPOSE 3000
CMD ["node", "dist/main.js"]
