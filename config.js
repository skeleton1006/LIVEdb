// LIVE.db - 設定管理モジュール
class ConfigManager {
    constructor() {
        this.config = {};
        this.loaded = false;
        this.loadConfig();
    }

    // 設定の読み込み
    async loadConfig() {
        try {
            // 1. ローカル設定ファイルを試行
            await this.loadFromFile('.env.local');
        } catch (error) {
            console.warn('ローカル設定ファイルが見つかりません。デフォルト設定を使用します。');
            this.loadDefaults();
        }
        
        this.loaded = true;
        this.validateConfig();
    }

    // ファイルから設定を読み込み
    async loadFromFile(filename) {
        try {
            const response = await fetch(filename);
            if (!response.ok) {
                throw new Error(`設定ファイルの読み込みに失敗: ${filename}`);
            }
            
            const text = await response.text();
            this.parseEnvFile(text);
        } catch (error) {
            // ファイルが見つからない場合は、HTMLのメタタグから読み込み
            this.loadFromMetaTags();
        }
    }

    // .env形式のファイルを解析
    parseEnvFile(content) {
        const lines = content.split('\n');
        
        lines.forEach(line => {
            line = line.trim();
            
            // コメント行や空行をスキップ
            if (line.startsWith('#') || line === '') return;
            
            // KEY=VALUE 形式を解析
            const equalIndex = line.indexOf('=');
            if (equalIndex > 0) {
                const key = line.substring(0, equalIndex).trim();
                let value = line.substring(equalIndex + 1).trim();
                
                // クォートを削除
                if ((value.startsWith('"') && value.endsWith('"')) || 
                    (value.startsWith("'") && value.endsWith("'"))) {
                    value = value.slice(1, -1);
                }
                
                this.config[key] = value;
            }
        });
    }

    // HTMLのメタタグから設定を読み込み
    loadFromMetaTags() {
        const metaTags = document.querySelectorAll('meta[name^="config-"]');
        
        metaTags.forEach(meta => {
            const key = meta.name.replace('config-', '').toUpperCase();
            const value = meta.content;
            this.config[key] = value;
        });
    }

    // デフォルト設定
    loadDefaults() {
        this.config = {
            SPOTIFY_CLIENT_ID: '',
            SPOTIFY_CLIENT_SECRET: '',
            APP_NAME: 'LIVE.db',
            APP_VERSION: '1.0.0',
            DEBUG_MODE: 'false',
            API_RATE_LIMIT_MS: '100'
        };
        
        console.warn('⚠️ デフォルト設定を使用しています。.env.local ファイルを作成してください。');
    }

    // 設定の検証
    validateConfig() {
        const required = ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET'];
        const missing = required.filter(key => !this.config[key] || this.config[key] === '');
        
        if (missing.length > 0) {
            console.error('❌ 必須の環境変数が設定されていません:', missing);
            console.error('📖 設定方法: README.md を参照してください');
            
            // 警告メッセージを画面に表示
            this.showConfigWarning(missing);
            return false;
        }
        
        console.log('✅ 設定が正常に読み込まれました');
        return true;
    }

    // 設定警告の表示
    showConfigWarning(missingKeys) {
        const warningDiv = document.createElement('div');
        warningDiv.id = 'config-warning';
        warningDiv.className = 'fixed top-0 left-0 w-full bg-red-600 text-white p-4 z-50';
        warningDiv.innerHTML = `
            <div class="max-w-4xl mx-auto flex items-center justify-between">
                <div>
                    <strong>⚠️ 設定が不完全です</strong>
                    <p class="text-sm">必須の環境変数が設定されていません: ${missingKeys.join(', ')}</p>
                    <p class="text-xs">詳細は README.md を確認してください。</p>
                </div>
                <button onclick="document.getElementById('config-warning').remove()" class="bg-red-700 px-3 py-1 rounded text-sm hover:bg-red-800">
                    閉じる
                </button>
            </div>
        `;
        
        document.body.insertBefore(warningDiv, document.body.firstChild);
    }

    // 設定値の取得
    get(key, defaultValue = null) {
        if (!this.loaded) {
            console.warn('設定がまだ読み込まれていません');
        }
        
        return this.config[key] || defaultValue;
    }

    // 設定値の設定（実行時のみ）
    set(key, value) {
        this.config[key] = value;
    }

    // デバッグモードの判定
    isDebugMode() {
        return this.get('DEBUG_MODE', 'false').toLowerCase() === 'true';
    }

    // すべての設定を取得（機密情報を除く）
    getAllConfig(includeSensitive = false) {
        const config = { ...this.config };
        
        if (!includeSensitive) {
            // 機密情報を隠す
            const sensitiveKeys = ['SPOTIFY_CLIENT_SECRET'];
            sensitiveKeys.forEach(key => {
                if (config[key]) {
                    config[key] = '***HIDDEN***';
                }
            });
        }
        
        return config;
    }

    // 設定状況の表示
    showStatus() {
        console.group('🔧 LIVE.db 設定状況');
        console.table(this.getAllConfig(false));
        console.groupEnd();
    }
}

// グローバルインスタンス
const config = new ConfigManager();

// 設定が読み込まれるまで待機
const waitForConfig = () => {
    return new Promise((resolve) => {
        const checkLoaded = () => {
            if (config.loaded) {
                resolve(config);
            } else {
                setTimeout(checkLoaded, 10);
            }
        };
        checkLoaded();
    });
};

// エクスポート（モジュール対応）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ConfigManager, config, waitForConfig };
}