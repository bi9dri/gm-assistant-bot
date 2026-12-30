---
name: schema-migration
description: Migrate node DataSchema changes with Dexie DB versioning. Use when changing a node's DataSchema fields (rename, type change, discriminated union conversion, etc.) to ensure existing IndexedDB data is migrated correctly. Triggers on requests like "スキーマを変更", "マイグレーションを追加", "DataSchemaを更新", "フィールドをリネーム".
---

# Schema migration

ノードの `DataSchema` を変更する際は、`frontend/src/db/database.ts` に Dexie のバージョンアップグレードを追加し、既存の IndexedDB データとの互換性を保つ。

## 手順とルール

1. `{NodeName}Node.tsx` の `DataSchema` を変更する。
2. `frontend/src/db/database.ts` に旧スキーマの Zod 定義（`{NodeName}NodeV{N}Data`）を追加する。
3. 既存の最大バージョン番号 + 1 で `this.version(N).upgrade(async (tx) => ...)` を連番追加する（番号スキップ禁止）。
4. `reactFlowData` のパースには既存の `ReactFlowDataMigrationSchema`（`z.looseObject`）を再利用する。
5. 対象ノードは必ず旧スキーマで `safeParse` し、一致したデータだけを変換する（既に新スキーマのデータが存在する場合を壊さないため）。
6. 変換後は `delete node.data.{oldField}` で不要になった旧フィールドを削除する。
7. `Template` と `GameSession` の両テーブルを `tx.table(...).toCollection().modify(...)` で更新する。

実装例は `frontend/src/db/database.ts` の既存 `version(2)` 以降の `upgrade` を参照する。
