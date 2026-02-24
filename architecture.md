# Pomodoro Web アプリケーション — アーキテクチャ案

## 概要
このドキュメントは、Flask をバックエンドに、静的な HTML/CSS/JavaScript をフロントエンドに用いたポモドーロタイマーWebアプリの設計案をまとめたものです。主な目的は「ローカルでの高い操作性（UI 精度・オフライン耐性）」と「サーバでの集計・永続化」の両立、およびユニットテストしやすい構造を実現することです。

## 目標
- クライアント中心のタイマー（高精度・オフライン対応）
- サーバ側で完了データを収集して統計を提供
- シンプルでテストしやすいレイヤ分離

## 技術選定
- バックエンド: Flask（アプリファクトリパターン）
- フロントエンド: HTML / CSS / JavaScript（モジュール化、ES Modules）
- 永続化: SQLite（軽量、テストでは in-memory を使用）
- テスト: pytest（バックエンド）、jest + jsdom（フロントエンド）

## アーキテクチャ概要（レイヤ）
- プレゼンテーション層: テンプレート & 静的ファイル（`templates/`, `static/`）
- API 層: Flask の Blueprint によるエンドポイント実装
- サービス層: ビジネスロジック（pomodoro の完了処理や集計）
- リポジトリ層: DB アクセス（SQL 操作はここに集約）
- インフラ層: DB 接続や設定（テスト時は差し替え可能）

## ファイル構成（推奨）
- `1.pomodoro/app.py` : アプリファクトリ / 起点
- `1.pomodoro/db.py` : DB 接続・初期化・マイグレーション補助
- `1.pomodoro/blueprints/*.py` : API エンドポイント（Blueprints）
- `1.pomodoro/services/pomodoro_service.py` : ビジネスロジック
- `1.pomodoro/repositories/pomodoro_repo.py` : DB 操作
- `1.pomodoro/templates/index.html` : メイン UI
- `1.pomodoro/static/js/timer-core.js` : タイマーロジック（純粋ロジック）
- `1.pomodoro/static/js/api-client.js` : fetch をラップした API クライアント
- `1.pomodoro/static/js/timer.js` : DOM 駆動・描画（timer-core を利用）
- `1.pomodoro/static/css/style.css` : スタイル
- `1.pomodoro/requirements.txt` , `1.pomodoro/README.md`

## API 仕様（主要）
- `POST /api/pomodoro/complete`
  - Request: { "started_at":"ISO8601", "ended_at":"ISO8601", "duration":1500, "tag":"集中" }
  - Response: { "ok": true, "id": 123 }
- `GET /api/stats/today`
  - Response: { "date":"YYYY-MM-DD", "count":4, "total_seconds":6000 }

（備考）API は同一オリジンを想定。必要であれば CSRF トークンや認証レイヤを追加。

## タイマーの振る舞い（クライアント中心）
- 主な状態遷移: stopped -> running -> paused -> running -> completed
- UI 描画は SVG/Canvas の円弧（timer-ring）を requestAnimationFrame で更新
- 経過計算は内部で performance.now() などの高精度タイムソースを用いるが、テスト容易性のため TimeProvider を注入して差し替え可能にする
- ローカル保存は `localStorage`（現在状態・キュー）で実施し、ネットワーク復帰時にサーバへ同期する

## ユニットテストしやすくするための改善点（要約）

### バックエンド側
- アプリファクトリ: `create_app(config)` パターンでテストごとに設定差替え
- Blueprint による分割で個別テストを容易に
- サービス層とリポジトリ層を分離してビジネスロジックを DB から独立させる
- TimeProvider 抽象化（現在時刻を注入）で時間依存処理を固定化できる
- JSON 入力検証を pydantic/marshmallow で行い、検証ロジックを単体テスト可能に
- テスト用 DB: SQLite in-memory + トランザクションロールバック

### フロントエンド側
- タイマーロジック（`timer-core.js`）を DOM 依存から切り離す
- storage（localStorage）や apiClient(fetch) を抽象化してモック可能にする
- requestAnimationFrame / performance.now のラップを用意し、テストで fake 時間を注入
- ES Modules で小さなモジュールに分解し、jest で直接 import してユニットテスト

### テストツール推奨
- バックエンド: `pytest`, `pytest-flask`, `freezegun`, `pytest-cov`
- フロントエンド: `jest`, `@testing-library/dom`, `jsdom`, `sinon` または `jest.useFakeTimers()`

## セキュリティ・運用上の考慮
- 入力バリデーションと一貫したエラーレスポンスを実装
- 同一オリジンポリシーを活かした簡易運用（将来的に複数ユーザー化するなら認証追加）
- ログ・メトリクスはデバッグレベルで出力制御

## CI / デプロイ
- CI: pytest と jest を GitHub Actions で実行し、coverage を測定
- デプロイ: 小規模なら Flask を WSGI（gunicorn）でホスティング。SQLite は単一ノード運用向け。

## 開発ステップ（短期プラン）
1. `create_app` の雛形と DB 初期化を実装（テストで in-memory を利用）
2. `services` と `repositories` の雛形を作成しユニットテストを書く
3. `timer-core.js` を抽出して JS ユニットテストを書く
4. API エンドポイント実装とフロント結合、UI を作成
5. CI ワークフロー追加と README を整備

## 付記
本案は「まずローカルで使えて、テスト容易で拡張しやすい構成」を優先しています。ご希望があれば、このファイルをベースに実際の雛形（`app.py`, `db.py`, `timer-core.js` 等）を追加で生成します。
