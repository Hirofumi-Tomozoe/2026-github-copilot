# Pomodoro アプリ — 機能一覧

## 概要
このファイルは本プロジェクトで実装すべき機能を優先度付きで整理した一覧です。各項目に短い説明と（テスト観点や実装メモ）を付記しています。

## 優先度定義
- High: 最小実用プロダクト（MVP）に必要
- Medium: UX 向上、運用で必要
- Low: 将来的な拡張・便利機能

---

## High

- Core timer: start / pause / reset
  - 説明: 基本的なタイマー制御。start でカウントダウン開始、pause で一時停止、reset で初期化。
  - テスト: 状態遷移、残時間計算（TimeProvider を差し替えてテスト）

- Timer display (ring + time)
  - 説明: 中央の大きな時間表示と円形進捗リング（SVG/Canvas で実装）。
  - テスト: 描画は統合テスト、リング進捗は timer-core の出力検証

- Timer accuracy (TimeProvider 抽象化)
  - 説明: performance.now()/Date.now をラップし、テスト時に固定時間を注入可能にする。
  - テスト: fake time による経過検証

- Local persistence (localStorage)
  - 説明: 現在のタイマー状態・一時保存キューを localStorage に保持して再読み込みやクラッシュから復元。
  - テスト: storage 抽象化してユニットテスト

- API: POST /api/pomodoro/complete
  - 説明: 完了セッションをサーバに記録する。started_at / ended_at / duration / tag を受け取る。
  - テスト: バリデーション、サービス層のユニットテスト

- API: GET /api/stats/today
  - 説明: 当日の完了数・合計集中時間を返す。
  - テスト: 集計ロジックのユニットテスト

- DB schema & persistence (SQLite)
  - 説明: `pomodoros` テーブルを定義して永続化。テストでは in-memory を使用。
  - テスト: リポジトリ層の CRUD テスト

- Settings: durations (work/short/long), auto-start オプション
  - 説明: ユーザーがタイマー長や自動開始等を設定できる機能。
  - テスト: 設定反映のユニットテスト

---

## Medium

- Short / Long break cycles (Pomodoro サイクル管理)
  - 説明: 既定のサイクル（例: 25min work, 5min short break, 15min long break）をサポート。
  - テスト: サイクル遷移のユニットテスト

- Auto-start next session
  - 説明: セッション終了後に自動で次のセッション（休憩/作業）を開始するオプション。

- Notifications (sound / desktop notification)
  - 説明: 終了時に音やデスクトップ通知を表示（ユーザー許可が必要）。

- Sync to server (offline queue & retry)
  - 説明: ネットワークオフ時はローカルでキューし、復帰時にサーバへ送信。
  - テスト: オフライン時のキュー挙動・リトライロジック

- Stats dashboard
  - 説明: 今日の進捗表示（完了数・合計時間）および過去の集計表示（週/月）

- History & export/import (CSV/JSON)
  - 説明: 過去のセッションを閲覧・エクスポート・インポート可能にする。

- Tags / labels for sessions
  - 説明: 各セッションにタグを付けて分類（例: 集中, ミーティング）。

- Theme & accessible styles
  - 説明: カラーテーマ（ライト/ダーク）とアクセシビリティ対応（コントラスト、フォントサイズなど）。

---

## Low

- Keyboard shortcuts
  - 説明: スペースで start/pause、R でリセットなどのホットキー。

- Accessibility (a11y) improvements
  - 説明: ARIA ランドマーク、ラベル、フォーカス管理、音声案内等の強化。

- Unit tests: backend services / frontend logic
  - 説明: 既述の通り pytest / jest を用意。中規模以上のカバレッジを目標。

- Integration / E2E tests (playwright/cypress)
  - 説明: UI の自動 E2E テスト。

- CI workflow (pytest, jest)
  - 説明: GitHub Actions でテストと coverage を実行。

- Internationalization (i18n)
  - 説明: 多言語対応（まずは日本語と英語）

- Mobile responsiveness
  - 説明: レイアウトをレスポンシブ化

- Performance optimizations
  - 説明: 不要なリレンダリングや重い計算の最適化

- Deploy config (gunicorn, env vars)
  - 説明: 単一ノードでの運用向けデプロイ設定

- Analytics & telemetry (任意)
  - 説明: 利用統計やエラー収集（必要なら opt-in）

- User accounts (optional)
  - 説明: 複数デバイス同期やユーザ別保存を行う場合に追加

---

## 追加メモ（実装順の提案）
1. High の項目を実装して MVP を完成させる（Core timer + ローカル保存 + サーバ同期の最小実装）
2. Medium の機能で UX を充実させる（サイクル/通知/統計）
3. Low の項目はリリース後の改善や要望に応じて追加

## テスト観点の優先度
- まずはサービス層（ビジネスロジック）と timer-core（ロジック）のユニットテストを整備する。
- 次に API レイヤとリポジトリ（DB）を統合テストで検証。
- 最後に E2E を追加して UI レンダリングと実際のユーザ操作を検証する。
