# CLAUDE.md

必ず日本語で回答を出力すること

このファイルは、このリポジトリでコードを扱う際のClaude Code (claude.ai/code) へのガイダンスを提供します。

## プロジェクト概要

**LIVE.db** - ライブ・フェス参戦記録を管理するWebアプリケーション。SIer勤務のシステムエンジニアによる3分間スピーチでのデモ用途。TailwindCSSを使用したモダンなデザインとSpotify Web APIによる楽曲情報表示機能を実装。

## 開発コマンド

```bash
# 推奨：Python HTTP Server（WSL2環境）
python3 -m http.server 8080 --bind 0.0.0.0

# バックグラウンド実行
nohup python3 -m http.server 8080 --bind 0.0.0.0 > server.log 2>&1 &

# その他の選択肢
npx serve . -p 8080
php -S 127.0.0.1:8080
```

## アクセス方法

- **WSL2環境**: `http://127.0.0.1:8080`
- **Windows側ブラウザ**: `http://172.21.192.212:8080` (WSLのIPアドレスは `hostname -I` で確認)
- **Spotify API連携**: `http://127.0.0.1:8080` (Redirect URI設定のため)

## アーキテクチャ

### ファイル構成
- `index.html` - メインHTMLファイル（SPA構成）
- `config.js` - 設定管理モジュール（ConfigManager クラス）
- `app.js` - アプリケーションロジック（MusicArchiveApp クラス）
- `spotify-api.js` - Spotify Web API連携モジュール（SpotifyAPI クラス）
- `logo.png` - アプリケーションロゴ（ヘッダー表示用）
- `live.png` - サンプル画像（テストデータ用）
- `.env.example` - 環境変数テンプレート
- `.env.local` - ローカル設定ファイル（Git無視）
- `.gitignore` - Git無視設定
- `README.md` - プロジェクト説明書
- `CLAUDE.md` - プロジェクト仕様書・開発ガイド
- `tech-stack-diagram.md` - 技術スタック図解

### 技術スタック
- **フロントエンド**: HTML5 + TailwindCSS (CDN) + Vanilla JavaScript (ES6+)
- **データ永続化**: localStorage（JSON形式）
- **外部API**: Spotify Web API（Client Credentials Flow）
- **UI/UX**: レスポンシブデザイン、SPA、カードベースUI
- **実行環境**: Python HTTP Server（開発用）

### 画面構成
5つのビュー構成：
1. **一覧** - 参戦記録のカード表示、検索・フィルタ機能
2. **記録追加** - 新規記録作成・編集フォーム
3. **詳細** - 個別記録の詳細表示、Spotify楽曲情報連携
4. **統計** - 参戦統計、アーティストランキング
5. **カレンダー** - 月別カレンダー表示

### 記録データ構造
```javascript
{
    id: "unique_id",
    eventName: "イベント名",
    date: "YYYY-MM-DD",
    time: "HH:MM",
    datetime: "YYYY-MM-DDTHH:MM",
    venue: "会場名",
    artists: ["アーティスト1", "アーティスト2"],
    setlist: ["曲1", "曲2", "曲3"],
    notes: "感想・メモ",
    photos: ["base64_image_data"]
}
```

### Spotify API連携
```javascript
// SpotifyAPI クラスの主要メソッド
- getAccessToken(): アクセストークン取得・管理
- searchTrack(trackName, artistName): 楽曲検索
- enrichSetlist(setlist, artistName): セットリスト楽曲情報取得
- generateTrackHTML(track, index): 楽曲情報HTML生成
```

## 主要機能

### 基本機能
1. **記録管理**: 登録・編集・削除・一覧表示
2. **検索・フィルタ**: イベント名・アーティスト名・年別フィルタ
3. **写真機能**: 複数画像アップロード・プレビュー・拡大表示
4. **統計表示**: 総参戦回数・年別・アーティスト別ランキング・会場数
5. **カレンダー表示**: 月別ビューでイベント一覧

### Spotify連携機能（詳細画面）
- **楽曲基本情報**: タイトル、アーティスト、アルバム、再生時間
- **アルバムアートワーク**: ジャケット画像表示
- **プレビュー再生**: 30秒間の楽曲プレビュー
- **Spotifyリンク**: 楽曲ページへの直接リンク
- **自動検索**: セットリスト楽曲の自動情報取得

## デザインシステム

### TailwindCSSカスタマイズ
```javascript
tailwind.config = {
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#f0f9ff',
                    500: '#3b82f6',
                    600: '#2563eb',
                    700: '#1d4ed8',
                    900: '#1e3a8a'
                }
            }
        }
    }
}
```

### カラーパレット
- **メイン**: Purple-Blue グラデーション（ヘッダー）
- **アクセント**: Blue系（ボタン、リンク）
- **ステータス**: Green（統計）、Orange（警告）、Red（削除）
- **グレースケール**: 背景、テキスト、ボーダー

## セキュリティ・設定管理

### 環境変数管理
```javascript
// ConfigManager クラスによる設定管理
const config = new ConfigManager();
await waitForConfig();

// 環境変数の取得
const clientId = config.get('SPOTIFY_CLIENT_ID');
const clientSecret = config.get('SPOTIFY_CLIENT_SECRET');
```

### 設定ファイル
- `.env.local` - ローカル開発用設定（Git無視）
- `.env.example` - 環境変数テンプレート
- `config.js` - 設定管理ロジック

### セキュリティ対策
- 環境変数による機密情報の分離
- `.gitignore` による設定ファイルの除外
- 設定未完了時の警告表示
- アクセストークンの自動期限管理・再取得
- HTTPS通信による暗号化
- レート制限対策（API呼び出し間隔調整）

## テストデータ

### サンプルデータ仕様
- **期間**: 2025年6月〜10月（2025年8月基準）
- **件数**: 30件のライブ・フェス記録
- **内容**: 大型フェス、アーティストツアー、様々なジャンル・会場
- **自動投入**: 初回起動時またはデータが30件未満の場合
- **サンプル画像**: 全データにlive.pngを設定

### 代表的なテストデータ
- SUMMER SONIC 2025, FUJI ROCK FESTIVAL 2025
- 米津玄師, あいみょん, ONE OK ROCK等の全国ツアー
- 東京ドーム, 武道館, Zepp等の多様な会場規模

## 重要な注意事項

### 開発時の注意点
- **環境設定**: 初回セットアップ時は `.env.local` ファイルを作成
- **API設定**: Spotify Developer Console で認証情報を取得
- **ポート**: 8080を使用（Spotify Redirect URI設定のため）
- **IPアドレス**: WSL2のIPは動的に変わる可能性がある
- **ブラウザアクセス**: Windows側からは `127.0.0.1` または WSL IP を使用
- **API制限**: Spotify APIのレート制限に注意（100ms間隔で呼び出し）

### 機能制限
- サーバーサイド機能なし（完全クライアントサイド）
- 画像はBase64形式で保存（容量制限あり）
- LocalStorage容量制限（通常5-10MB）
- Spotify API：楽曲が見つからない場合はエラー表示

### デモ用設定
- サンプルデータの自動投入
- レスポンシブデザインでモバイルデモ対応
- 3分間デモに適した機能構成
- 直感的なUI/UX設計