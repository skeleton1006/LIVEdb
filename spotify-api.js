// LIVE.db - Spotify Web API連携モジュール
class SpotifyAPI {
    constructor() {
        this.clientId = null;
        this.clientSecret = null;
        this.accessToken = null;
        this.tokenExpiry = null;
        this.initialized = false;
        
        // 設定の読み込み完了を待機
        this.initialize();
    }

    // 設定を使用してAPIクライアントを初期化
    async initialize() {
        try {
            await waitForConfig();
            
            this.clientId = config.get('SPOTIFY_CLIENT_ID');
            this.clientSecret = config.get('SPOTIFY_CLIENT_SECRET');
            
            if (!this.clientId || !this.clientSecret) {
                console.error('❌ Spotify API認証情報が設定されていません');
                console.error('📖 .env.local ファイルを作成して認証情報を設定してください');
                this.showAPIWarning();
                return;
            }
            
            this.initialized = true;
            console.log('✅ Spotify API クライアントが初期化されました');
            
        } catch (error) {
            console.error('❌ Spotify API初期化エラー:', error);
            this.showAPIWarning();
        }
    }

    // API警告の表示
    showAPIWarning() {
        const existingWarning = document.getElementById('api-warning');
        if (existingWarning) return;

        const warningDiv = document.createElement('div');
        warningDiv.id = 'api-warning';
        warningDiv.className = 'fixed bottom-0 right-0 m-4 bg-orange-500 text-white p-4 rounded-lg shadow-lg z-50 max-w-sm';
        warningDiv.innerHTML = `
            <div class="flex items-start">
                <div class="flex-shrink-0">
                    <svg class="w-5 h-5 text-orange-200" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                    </svg>
                </div>
                <div class="ml-3">
                    <h3 class="text-sm font-medium">Spotify API未設定</h3>
                    <p class="text-xs mt-1">楽曲情報機能を使用するには認証情報の設定が必要です</p>
                    <button onclick="document.getElementById('api-warning').remove()" class="text-xs underline mt-2">閉じる</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(warningDiv);
        
        // 10秒後に自動で消す
        setTimeout(() => {
            if (document.getElementById('api-warning')) {
                document.getElementById('api-warning').remove();
            }
        }, 10000);
    }

    // アクセストークンの取得（Client Credentials Flow）
    async getAccessToken() {
        // 初期化チェック
        if (!this.initialized) {
            console.error('❌ Spotify API が初期化されていません');
            return null;
        }

        // トークンが有効な場合はそのまま返す
        if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
            return this.accessToken;
        }

        const credentials = btoa(`${this.clientId}:${this.clientSecret}`);
        
        try {
            const response = await fetch('https://accounts.spotify.com/api/token', {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${credentials}`,
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: 'grant_type=client_credentials'
            });

            if (!response.ok) {
                throw new Error('Failed to get access token');
            }

            const data = await response.json();
            this.accessToken = data.access_token;
            // 有効期限を現在時刻 + expires_in秒 - 5分のマージン
            this.tokenExpiry = Date.now() + (data.expires_in - 300) * 1000;
            
            return this.accessToken;
        } catch (error) {
            console.error('Spotify API認証エラー:', error);
            return null;
        }
    }

    // 楽曲検索
    async searchTrack(trackName, artistName) {
        const token = await this.getAccessToken();
        if (!token) return null;

        // 検索クエリを構築（特殊文字をエスケープ）
        const query = encodeURIComponent(`track:"${trackName}" artist:"${artistName}"`);
        
        try {
            const response = await fetch(`https://api.spotify.com/v1/search?q=${query}&type=track&limit=1`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to search track');
            }

            const data = await response.json();
            
            if (data.tracks.items.length > 0) {
                const track = data.tracks.items[0];
                return {
                    name: track.name,
                    artist: track.artists[0].name,
                    album: track.album.name,
                    albumArt: track.album.images[0]?.url || null,
                    previewUrl: track.preview_url,
                    spotifyUrl: track.external_urls.spotify,
                    durationMs: track.duration_ms
                };
            }
            
            return null;
        } catch (error) {
            console.error('楽曲検索エラー:', error);
            return null;
        }
    }

    // セットリストの楽曲情報を一括取得
    async enrichSetlist(setlist, artistName) {
        if (!setlist || setlist.length === 0) return [];

        const enrichedTracks = [];
        
        // API呼び出し制限を考慮して順次処理（並行処理だとレート制限に引っかかる可能性）
        for (const trackName of setlist) {
            try {
                const trackInfo = await this.searchTrack(trackName, artistName);
                enrichedTracks.push({
                    originalName: trackName,
                    spotifyData: trackInfo
                });
                
                // レート制限対策：リクエスト間に100ms待機
                await new Promise(resolve => setTimeout(resolve, 100));
            } catch (error) {
                console.error(`楽曲情報取得エラー: ${trackName}`, error);
                enrichedTracks.push({
                    originalName: trackName,
                    spotifyData: null
                });
            }
        }

        return enrichedTracks;
    }

    // 楽曲情報のHTMLを生成
    generateTrackHTML(track, index) {
        if (!track.spotifyData) {
            return `
                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div class="flex items-center gap-3">
                        <span class="text-sm font-bold text-gray-400 w-6 text-center">${index + 1}</span>
                        <div class="flex-1">
                            <p class="font-medium text-gray-800">${track.originalName}</p>
                            <p class="text-xs text-gray-500">楽曲情報が見つかりませんでした</p>
                        </div>
                    </div>
                </div>
            `;
        }

        const spotifyData = track.spotifyData;
        const duration = spotifyData.durationMs ? this.formatDuration(spotifyData.durationMs) : '';
        
        return `
            <div class="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
                <div class="flex items-center gap-3">
                    <span class="text-sm font-bold text-purple-600 w-6 text-center">${index + 1}</span>
                    ${spotifyData.albumArt ? 
                        `<img src="${spotifyData.albumArt}" alt="アルバムアート" class="w-12 h-12 rounded object-cover">` : 
                        `<div class="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                            <svg class="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fill-rule="evenodd" d="M18 3a1 1 0 00-1.447-.894L8.763 6H5a3 3 0 000 6h.28l1.771 5.316A1 1 0 008 18h1a1 1 0 001-1v-4.382l6.553 3.276A1 1 0 0018 15V3z" clip-rule="evenodd"></path>
                            </svg>
                        </div>`
                    }
                    <div class="flex-1">
                        <p class="font-medium text-gray-800">${spotifyData.name}</p>
                        <p class="text-sm text-gray-600">${spotifyData.artist}</p>
                        <p class="text-xs text-gray-500">${spotifyData.album} ${duration ? `• ${duration}` : ''}</p>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    ${spotifyData.previewUrl ? 
                        `<button onclick="playPreview('${spotifyData.previewUrl}')" class="p-2 text-green-600 hover:bg-green-50 rounded-full transition-colors" title="プレビュー再生">
                            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd"></path>
                            </svg>
                        </button>` : ''
                    }
                    <a href="${spotifyData.spotifyUrl}" target="_blank" class="p-2 text-green-600 hover:bg-green-50 rounded-full transition-colors" title="Spotifyで開く">
                        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z"/>
                        </svg>
                    </a>
                </div>
            </div>
        `;
    }

    // 再生時間のフォーマット
    formatDuration(durationMs) {
        const minutes = Math.floor(durationMs / 60000);
        const seconds = Math.floor((durationMs % 60000) / 1000);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
}

// グローバルインスタンス
const spotifyAPI = new SpotifyAPI();

// プレビュー再生用のオーディオ要素
let currentAudio = null;

// プレビュー音源再生機能
function playPreview(previewUrl) {
    // 既存の再生を停止
    if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
    }

    if (previewUrl) {
        currentAudio = new Audio(previewUrl);
        currentAudio.volume = 0.5; // 音量を50%に設定
        currentAudio.play().catch(error => {
            console.error('プレビュー再生エラー:', error);
            alert('プレビューの再生に失敗しました');
        });

        // 30秒で自動停止
        setTimeout(() => {
            if (currentAudio) {
                currentAudio.pause();
                currentAudio = null;
            }
        }, 30000);
    }
}