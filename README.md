# gm-assistant-bot

TRPG やマーダーミステリーのセッション進行を自動化する Discord 連携ツール。

## 主な機能

- ノードベースワークフローエディタ上で Discord 操作（カテゴリ・チャンネル・ロールの作成/削除、権限管理、メッセージ送信）を組み合わせて実行する。
- 作成したワークフローをテンプレートとしてブラウザの IndexedDB に保存する。
- Cloudflare Workers 上の Hono API が Discord REST API へのプロキシとして動作する。

## 構成

pnpm workspace モノレポ（`frontend/`: TanStack Start SSR + Static Assets、`backend/`: Hono API）。いずれも Cloudflare Workers へデプロイする。

## 認証情報の取り扱い

秘匿情報をサーバー側に保存しない設計:

- Discord Bot Token はブラウザの IndexedDB にのみ保存し、リクエストごとに `X-Discord-Bot-Token` ヘッダで `backend/` に渡す。
- `backend/` は受け取ったトークンを保持せず、Discord REST API へのプロキシとしてのみ動作する。
- リポジトリ・`.env`・Cloudflare Workers secrets への Bot Token 設定は不要。

## 開発

```bash
pnpm install
pnpm dev                                      # frontend (:3000)
pnpm --filter gm-assistant-bot-backend dev    # backend (:8787)
```

主要スクリプト: `pnpm build` / `pnpm test` / `pnpm typecheck` / `pnpm lint` / `pnpm format` / `pnpm knip`（個別実行は `pnpm --filter <name> <script>`）。

## テスト

- Unit / 統合テスト: `pnpm test`
- VRT（Playwright + Storybook + MSW）: `pnpm --filter gm-assistant-bot-frontend test:vrt`。baseline はリポジトリにコミットし、PR では比較のみ行う。意図した差分は `vrt:accepted` ラベルで承認し、`main` マージ後に CI が baseline を自動更新する。
- Storybook: `pnpm --filter gm-assistant-bot-frontend storybook`（ポート 6006）。

## デプロイ

`main` への push で GitHub Actions（`.github/workflows/deploy-frontend.yml`, `deploy-backend.yml`）が Cloudflare Workers へ自動デプロイする。いずれも `production` Environment Secrets（`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`）が必要。カスタムドメインは `frontend/wrangler.jsonc` と `backend/wrangler.toml` を参照。backend の手動デプロイは `pnpm --filter gm-assistant-bot-backend deploy`。

## ライセンス

MIT License
