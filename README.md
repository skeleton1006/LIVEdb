# 🎵 LIVE.db

ライブ・フェス参戦記録を管理するモダンなWebアプリケーション。TailwindCSSを使用したレスポンシブデザインとSpotify Web APIによる楽曲情報表示機能を実装。

## ✨ 機能

### 📝 基本機能
- **記録管理**: ライブ・フェスの記録を作成・編集・削除
- **一覧表示**: カード形式での見やすい記録表示
- **検索・フィルタ**: イベント名・アーティスト名・年別での絞り込み
- **写真機能**: 複数画像アップロード・プレビュー・拡大表示
- **統計表示**: 総参戦回数・年別集計・アーティスト別ランキング
- **カレンダー表示**: 月別ビューでのイベント確認

### 🎵 Spotify連携機能
- **楽曲基本情報**: タイトル・アーティスト・アルバム・再生時間
- **アルバムアートワーク**: ジャケット画像表示
- **プレビュー再生**: 30秒間の楽曲プレビュー
- **Spotifyリンク**: 楽曲ページへの直接リンク
- **自動検索**: セットリスト楽曲の自動情報取得

## 🚀 クイックスタート

### 1. リポジトリのクローン
```bash
git clone <repository-url>
cd musicarchive
```

### 2. 環境設定
```bash
# 環境変数テンプレートをコピー
cp .env.example .env.local

# エディタで .env.local を開いて認証情報を設定
nano .env.local
```

### 3. Spotify API設定
1. [Spotify Developer Console](https://developer.spotify.com/) にアクセス
2. 新しいアプリを作成:
   - **App name**: `LIVE.db`
   - **App description**: `ライブのセットリスト楽曲情報取得用`
   - **Website**: `http://127.0.0.1:8080`
   - **Redirect URI**: `http://127.0.0.1:8080`
3. **Client ID** と **Client Secret** をコピー
4. `.env.local` ファイルに認証情報を設定:

```env
SPOTIFY_CLIENT_ID=your_client_id_here
SPOTIFY_CLIENT_SECRET=your_client_secret_here
```

### 4. アプリケーション起動
```bash
# Python HTTP Server（推奨）
python3 -m http.server 8080 --bind 0.0.0.0

# または Node.js serve
npx serve . -p 8080

# または PHP
php -S 127.0.0.1:8080
```

### 5. アクセス
ブラウザで以下のURLにアクセス:
- **WSL2環境**: `http://127.0.0.1:8080`
- **Windows側**: `http://localhost:8080` または `http://<WSL_IP>:8080`

## 📁 プロジェクト構造

```
musicarchive/
├── index.html              # メインHTMLファイル
├── config.js              # 設定管理モジュール
├── app.js                 # アプリケーションロジック
├── spotify-api.js         # Spotify API連携
├── logo.png               # アプリケーションロゴ
├── live.png               # サンプル画像
├── .env.example           # 環境変数テンプレート
├── .env.local             # ローカル設定（Git無視）
├── .gitignore             # Git無視設定
├── README.md              # このファイル
├── CLAUDE.md              # 開発ガイド
└── tech-stack-diagram.md  # 技術スタック図解
```

## ⚙️ 設定

### 環境変数一覧

| 変数名 | 必須 | 説明 | デフォルト値 |
|--------|------|------|--------------|
| `SPOTIFY_CLIENT_ID` | ✅ | Spotify API Client ID | - |
| `SPOTIFY_CLIENT_SECRET` | ✅ | Spotify API Client Secret | - |
| `APP_NAME` | - | アプリケーション名 | `LIVE.db` |
| `APP_VERSION` | - | バージョン | `1.0.0` |
| `DEBUG_MODE` | - | デバッグモード | `false` |
| `API_RATE_LIMIT_MS` | - | API呼び出し間隔 | `100` |

### 設定ファイルの種類

1. **`.env.example`**: 環境変数のテンプレート（Gitで管理）
2. **`.env.local`**: ローカル開発用設定（Git無視）
3. **`config.js`**: 設定管理ロジック

### 設定の読み込み順序

1. `.env.local` ファイルからの読み込み
2. HTMLメタタグからの読み込み
3. デフォルト値の適用

## 🛠️ 開発

### 開発環境
- **フロントエンド**: HTML5 + TailwindCSS + Vanilla JavaScript
- **データ永続化**: localStorage（JSON形式）
- **外部API**: Spotify Web API
- **実行環境**: HTTP Server（Python/Node.js/PHP）

### デバッグ
```javascript
// ブラウザコンソールで設定確認
config.showStatus();

// デバッグモードの有効化
config.set('DEBUG_MODE', 'true');
```

### テストデータ
アプリケーション初回起動時に30件のサンプルデータが自動的に投入されます。

## 🔒 セキュリティ

### 環境変数管理
- **`.env.local`** ファイルは `.gitignore` に含まれ、Gitリポジトリにコミットされません
- フロントエンドアプリケーションのため、環境変数はブラウザで参照可能です
- 本番環境では適切なアクセス制御を実装してください

### Spotify API
- **Client Credentials Flow** を使用
- アクセストークンの自動期限管理・再取得
- レート制限対策（100ms間隔）

## 📊 対応ブラウザ
- Chrome/Chromium (推奨)
- Firefox
- Safari
- Edge

## 🤝 貢献

1. このリポジトリをフォーク
2. フィーチャーブランチを作成: `git checkout -b feature/amazing-feature`
3. 変更をコミット: `git commit -m 'Add amazing feature'`
4. ブランチにプッシュ: `git push origin feature/amazing-feature`
5. Pull Requestを作成

## 📝 ライセンス

このプロジェクトはMITライセンスの下で公開されています。

## 🆘 トラブルシューティング

### よくある問題

#### 1. 「Spotify API未設定」警告が表示される
**解決方法**: `.env.local` ファイルを作成してSpotify認証情報を設定

#### 2. 画像が表示されない
**解決方法**: HTTPサーバーが正しく動作しているか確認。相対パスでアクセス可能か確認。

#### 3. 楽曲情報が取得できない
**解決方法**: Spotify API認証情報が正しく設定されているか確認。ネットワーク接続を確認。

#### 4. WSLからWindows側でアクセスできない
**解決方法**: 
```bash
# WSLのIPアドレス確認
hostname -I

# 全IPアドレスでバインド
python3 -m http.server 8080 --bind 0.0.0.0
```

### ログ確認
ブラウザの開発者ツール（F12）→ Consoleでエラーメッセージを確認してください。

## 📚 関連資料
- [Spotify Web API Documentation](https://developer.spotify.com/documentation/web-api/)
- [TailwindCSS Documentation](https://tailwindcss.com/)
- [MDN Web Docs](https://developer.mozilla.org/)

---
**開発者**: Claude Code + Human Collaboration  
**バージョン**: 1.0.0  
**最終更新**: 2025年8月