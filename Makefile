BACKEND_DIR  := backend
FRONTEND_DIR := frontend

.PHONY: help \
        install install-backend install-frontend \
        prepare \
        dev dev-backend dev-frontend \
        build build-backend build-frontend \
        test test-backend test-frontend \
        test-watch test-watch-backend test-watch-frontend \
        coverage coverage-backend coverage-frontend \
        lint lint-backend lint-frontend \
        format format-backend format-frontend \
        migrate migrate-deploy migrate-reset migrate-status \
        generate seed studio \
        docker-setup docker-up docker-down docker-down-volumes \
        docker-build docker-rebuild-nginx docker-restart \
        docker-logs docker-logs-backend docker-logs-frontend docker-logs-nginx \
        docker-migrate docker-seed docker-sh docker-db \
        setup

# -------------------------
# ヘルプ
# -------------------------
help:
	@echo "使用可能なコマンド:"
	@echo ""
	@echo "  [セットアップ]"
	@echo "  make setup              初回セットアップ（install + env + migrate）"
	@echo "  make install            全パッケージをインストール"
	@echo "  make install-backend    バックエンドのみインストール"
	@echo "  make install-frontend   フロントエンドのみインストール"
	@echo "  make prepare            Nuxt の型生成（.nuxt/tsconfig.json 等）"
	@echo ""
	@echo "  [開発]"
	@echo "  make dev-backend        バックエンド開発サーバー起動 (http://localhost:3000)"
	@echo "  make dev-frontend       フロントエンド開発サーバー起動 (http://localhost:3001)"
	@echo ""
	@echo "  [ビルド]"
	@echo "  make build              全体をビルド"
	@echo "  make build-backend      バックエンドをビルド"
	@echo "  make build-frontend     フロントエンドをビルド"
	@echo ""
	@echo "  [テスト]"
	@echo "  make test               全テストを実行"
	@echo "  make test-backend       バックエンドのテストを実行"
	@echo "  make test-frontend      フロントエンドのテストを実行"
	@echo "  make test-watch-backend  バックエンドをウォッチモードで実行"
	@echo "  make test-watch-frontend フロントエンドをウォッチモードで実行"
	@echo "  make coverage           全カバレッジレポートを出力"
	@echo ""
	@echo "  [Lint / Format]"
	@echo "  make lint               全体の Lint を実行"
	@echo "  make format             全体をフォーマット"
	@echo ""
	@echo "  [Prisma / DB]"
	@echo "  make migrate            マイグレーション作成・適用 (name= で名前指定)"
	@echo "  make migrate-deploy     マイグレーション適用（本番用）"
	@echo "  make migrate-reset      DB リセット + 再マイグレーション"
	@echo "  make migrate-status     マイグレーション適用状況を確認"
	@echo "  make generate           Prisma Client を再生成"
	@echo "  make seed               シードデータを投入"
	@echo "  make studio             Prisma Studio を起動 (http://localhost:5555)"
	@echo ""
	@echo "  [Docker Compose]"
	@echo "  make docker-setup       本番用初回セットアップ（.env.production 作成 → 起動 → migrate）"
	@echo "  make docker-build       イメージをビルドして起動"
	@echo "  make docker-up          コンテナを起動"
	@echo "  make docker-down        コンテナを停止・削除"
	@echo "  make docker-down-volumes コンテナ・ボリューム（DB データ）を削除"
	@echo "  make docker-rebuild-nginx nginx イメージをキャッシュなしで再ビルド"
	@echo "  make docker-restart     バックエンドコンテナのみ再起動"
	@echo "  make docker-logs        全コンテナのログを表示"
	@echo "  make docker-logs-backend バックエンドのログを表示"
	@echo "  make docker-logs-frontend フロントエンドのログを表示"
	@echo "  make docker-logs-nginx  Nginx のログを表示"
	@echo "  make docker-migrate     コンテナ内でマイグレーションを適用"
	@echo "  make docker-seed        コンテナ内でシードデータを投入"
	@echo "  make docker-sh          バックエンドコンテナにシェルで入る"
	@echo "  make docker-db          DB コンテナに直接接続"

# -------------------------
# セットアップ
# -------------------------
setup: install
	cp -n $(BACKEND_DIR)/.env.example $(BACKEND_DIR)/.env || true
	cp -n $(FRONTEND_DIR)/.env.example $(FRONTEND_DIR)/.env || true
	mkdir -p $(BACKEND_DIR)/uploads/avatars
	cd $(BACKEND_DIR) && npx prisma migrate dev --name init

install: install-backend install-frontend

install-backend:
	cd $(BACKEND_DIR) && npm install

install-frontend:
	cd $(FRONTEND_DIR) && npm install

prepare:
	cd $(FRONTEND_DIR) && npx nuxt prepare

# -------------------------
# 開発サーバー
# -------------------------
dev-backend:
	cd $(BACKEND_DIR) && npm run start:dev

dev-frontend:
	cd $(FRONTEND_DIR) && npm run dev

# -------------------------
# ビルド
# -------------------------
build: build-backend build-frontend

build-backend:
	cd $(BACKEND_DIR) && npm run build

build-frontend:
	cd $(FRONTEND_DIR) && npm run build

# -------------------------
# テスト
# -------------------------
test: test-backend test-frontend

test-backend:
	cd $(BACKEND_DIR) && npm run test

test-frontend:
	cd $(FRONTEND_DIR) && npm run test

test-watch-backend:
	cd $(BACKEND_DIR) && npm run test:watch

test-watch-frontend:
	cd $(FRONTEND_DIR) && npm run test:watch

coverage: coverage-backend coverage-frontend

coverage-backend:
	cd $(BACKEND_DIR) && npm run test:coverage

coverage-frontend:
	cd $(FRONTEND_DIR) && npm run test:watch -- --coverage

# -------------------------
# Lint / Format
# -------------------------
lint: lint-backend lint-frontend

lint-backend:
	cd $(BACKEND_DIR) && npm run lint

lint-frontend:
	cd $(FRONTEND_DIR) && npm run lint

format: format-backend format-frontend

format-backend:
	cd $(BACKEND_DIR) && npm run format

format-frontend:
	cd $(FRONTEND_DIR) && npm run format

# -------------------------
# Prisma / DB
# -------------------------

# 使用例: make migrate name=add-avatar-url
migrate:
	cd $(BACKEND_DIR) && npx prisma migrate dev --name $(name)

migrate-deploy:
	cd $(BACKEND_DIR) && npx prisma migrate deploy

migrate-reset:
	cd $(BACKEND_DIR) && npx prisma migrate reset

migrate-status:
	cd $(BACKEND_DIR) && npx prisma migrate status

generate:
	cd $(BACKEND_DIR) && npx prisma generate

seed:
	cd $(BACKEND_DIR) && npx prisma db seed

studio:
	cd $(BACKEND_DIR) && npx prisma studio

# -------------------------
# Docker Compose
# -------------------------
docker-setup:
	cp -n $(BACKEND_DIR)/.env.example $(BACKEND_DIR)/.env.production || true
	docker-compose up -d --build
	docker-compose exec backend npx prisma migrate deploy

docker-build:
	docker-compose up -d --build

docker-up:
	docker-compose up -d

docker-down:
	docker-compose down

docker-down-volumes:
	docker-compose down -v

docker-rebuild-nginx:
	docker-compose build --no-cache nginx
	docker-compose up -d

docker-restart:
	docker-compose restart backend

docker-logs:
	docker-compose logs -f

docker-logs-backend:
	docker-compose logs -f backend

docker-logs-frontend:
	docker-compose logs -f frontend

docker-logs-nginx:
	docker-compose logs -f nginx

docker-migrate:
	docker-compose exec backend npx prisma migrate deploy

docker-seed:
	docker-compose exec backend npx prisma db seed

docker-sh:
	docker-compose exec backend sh

docker-db:
	docker-compose exec db mysql -u user -p keijiban
