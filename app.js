// アプリケーションの状態管理
class MusicArchiveApp {
    constructor() {
        // 一時的にLocalStorageをクリア（画像パス更新のため）
        if (localStorage.getItem('musicRecords') && !localStorage.getItem('musicRecords').includes('live.png')) {
            localStorage.removeItem('musicRecords');
        }
        this.records = JSON.parse(localStorage.getItem('musicRecords')) || [];
        this.currentRecord = null;
        this.currentView = 'list-view';
        this.currentDate = new Date();
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateYearFilter();
        this.renderRecordsList();
        this.updateStats();
        this.renderCalendar();
    }

    setupEventListeners() {
        // ナビゲーション
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const viewId = e.target.id.replace('nav-', '') + '-view';
                this.showView(viewId);
            });
        });

        // フォーム送信
        document.getElementById('record-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveRecord();
        });

        // 検索・フィルタ
        document.getElementById('search-input').addEventListener('input', () => {
            this.filterRecords();
        });

        document.getElementById('year-filter').addEventListener('change', () => {
            this.filterRecords();
        });

        // 写真プレビュー
        document.getElementById('photos').addEventListener('change', (e) => {
            this.previewPhotos(e.target.files);
        });

        // カレンダーナビゲーション
        document.getElementById('prev-month').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
            this.renderCalendar();
        });

        document.getElementById('next-month').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
            this.renderCalendar();
        });
    }

    showView(viewId) {
        // すべてのビューを非表示
        document.querySelectorAll('.view').forEach(view => {
            view.classList.add('hidden');
            view.classList.remove('active');
        });

        // ナビゲーションボタンの状態更新
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
            btn.classList.remove('bg-white', 'text-blue-600');
            btn.classList.add('bg-white/20', 'text-white');
        });

        // 指定されたビューを表示
        const targetView = document.getElementById(viewId);
        if (targetView) {
            targetView.classList.remove('hidden');
            targetView.classList.add('active');
        }
        
        // 対応するナビゲーションボタンをアクティブに
        const navBtnId = 'nav-' + viewId.replace('-view', '');
        const navBtn = document.getElementById(navBtnId);
        if (navBtn) {
            navBtn.classList.add('active');
            navBtn.classList.remove('bg-white/20', 'text-white');
            navBtn.classList.add('bg-white', 'text-blue-600');
        }

        this.currentView = viewId;

        // ビュー切り替え時の処理
        if (viewId === 'stats-view') {
            this.updateStats();
        } else if (viewId === 'calendar-view') {
            this.renderCalendar();
        }
    }

    saveRecord() {
        const formData = this.getFormData();
        
        if (this.currentRecord) {
            // 編集モード
            const index = this.records.findIndex(r => r.id === this.currentRecord.id);
            this.records[index] = { ...formData, id: this.currentRecord.id };
        } else {
            // 新規追加
            formData.id = Date.now().toString();
            this.records.push(formData);
        }

        this.saveToStorage();
        this.resetForm();
        this.renderRecordsList();
        this.updateStats();
        this.showView('list-view');
    }

    getFormData() {
        const eventDate = document.getElementById('event-date').value;
        const eventTime = document.getElementById('event-time').value;
        
        return {
            eventName: document.getElementById('event-name').value,
            date: eventDate,
            time: eventTime,
            datetime: eventTime ? `${eventDate}T${eventTime}` : eventDate,
            venue: document.getElementById('venue').value,
            artists: document.getElementById('artists').value.split('\n').filter(a => a.trim()),
            setlist: document.getElementById('setlist').value.split('\n').filter(s => s.trim()),
            notes: document.getElementById('notes').value,
            photos: this.getPhotosData()
        };
    }

    getPhotosData() {
        const previewContainer = document.getElementById('photo-preview');
        const photos = [];
        
        previewContainer.querySelectorAll('img').forEach(img => {
            photos.push(img.src);
        });
        
        return photos;
    }

    previewPhotos(files) {
        const previewContainer = document.getElementById('photo-preview');
        previewContainer.innerHTML = '';

        Array.from(files).forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const img = document.createElement('img');
                    img.src = e.target.result;
                    img.className = 'w-20 h-20 object-cover rounded-lg border-2 border-gray-200';
                    previewContainer.appendChild(img);
                };
                reader.readAsDataURL(file);
            }
        });
    }

    renderRecordsList() {
        const container = document.getElementById('records-container');
        
        if (this.records.length === 0) {
            container.innerHTML = `
                <div class="no-records col-span-full text-center py-16">
                    <div class="max-w-md mx-auto">
                        <div class="text-6xl mb-4">🎪</div>
                        <p class="text-gray-500 text-lg mb-6">まだ記録がありません</p>
                        <button onclick="app.showView('add-view')" class="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-3 rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl">最初のライブ記録を追加する</button>
                    </div>
                </div>
            `;
            return;
        }

        const recordsHtml = this.records.map(record => {
            const photosHtml = record.photos && record.photos.length > 0 
                ? `<div class="flex gap-2 mt-4">
                     ${record.photos.slice(0, 3).map(photo => 
                       `<img src="${photo}" alt="ライブ写真" class="w-16 h-16 object-cover rounded-lg shadow-sm">`
                     ).join('')}
                     ${record.photos.length > 3 ? `<div class="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-sm">+${record.photos.length - 3}</div>` : ''}
                   </div>`
                : '';

            return `
                <div class="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200 p-6 cursor-pointer transform hover:-translate-y-1" onclick="showRecordDetail('${record.id}')">
                    <h3 class="text-lg font-bold text-gray-800 mb-2">${record.eventName}</h3>
                    <div class="text-sm text-blue-600 mb-1">${this.formatDate(record.date)} ${record.time || ''}</div>
                    <div class="text-gray-600 font-medium mb-2">${record.venue}</div>
                    <div class="text-gray-500 text-sm mb-3">${record.artists.join(', ')}</div>
                    <div class="flex items-center justify-between">
                        <div class="flex gap-2">
                            ${record.photos && record.photos.length > 0 ? `<span class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"><svg class="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"></path></svg>${record.photos.length}</span>` : ''}
                            ${record.setlist && record.setlist.length > 0 ? `<span class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800"><svg class="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd"></path></svg>${record.setlist.length}</span>` : ''}
                        </div>
                        <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                        </svg>
                    </div>
                    ${photosHtml}
                </div>
            `;
        }).join('');

        container.innerHTML = recordsHtml;
    }

    filterRecords() {
        const searchTerm = document.getElementById('search-input').value.toLowerCase();
        const selectedYear = document.getElementById('year-filter').value;

        let filteredRecords = this.records;

        if (searchTerm) {
            filteredRecords = filteredRecords.filter(record => 
                record.eventName.toLowerCase().includes(searchTerm) ||
                record.artists.some(artist => artist.toLowerCase().includes(searchTerm)) ||
                record.venue.toLowerCase().includes(searchTerm)
            );
        }

        if (selectedYear) {
            filteredRecords = filteredRecords.filter(record => 
                new Date(record.date).getFullYear().toString() === selectedYear
            );
        }

        this.renderFilteredRecords(filteredRecords);
    }

    renderFilteredRecords(records) {
        const container = document.getElementById('records-container');
        
        if (records.length === 0) {
            container.innerHTML = '<div class="col-span-full text-center py-16"><div class="text-4xl mb-4">🔍</div><p class="text-gray-500 text-lg">該当する記録が見つかりません</p></div>';
            return;
        }

        const recordsHtml = records.map(record => {
            const photosHtml = record.photos && record.photos.length > 0 
                ? `<div class="flex gap-2 mt-4">
                     ${record.photos.slice(0, 3).map(photo => 
                       `<img src="${photo}" alt="ライブ写真" class="w-16 h-16 object-cover rounded-lg shadow-sm">`
                     ).join('')}
                     ${record.photos.length > 3 ? `<div class="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-sm">+${record.photos.length - 3}</div>` : ''}
                   </div>`
                : '';

            return `
                <div class="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200 p-6 cursor-pointer transform hover:-translate-y-1" onclick="showRecordDetail('${record.id}')">
                    <h3 class="text-lg font-bold text-gray-800 mb-2">${record.eventName}</h3>
                    <div class="text-sm text-blue-600 mb-1">${this.formatDate(record.date)} ${record.time || ''}</div>
                    <div class="text-gray-600 font-medium mb-2">${record.venue}</div>
                    <div class="text-gray-500 text-sm mb-3">${record.artists.join(', ')}</div>
                    <div class="flex items-center justify-between">
                        <div class="flex gap-2">
                            ${record.photos && record.photos.length > 0 ? `<span class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"><svg class="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"></path></svg>${record.photos.length}</span>` : ''}
                            ${record.setlist && record.setlist.length > 0 ? `<span class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800"><svg class="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd"></path></svg>${record.setlist.length}</span>` : ''}
                        </div>
                        <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                        </svg>
                    </div>
                    ${photosHtml}
                </div>
            `;
        }).join('');

        container.innerHTML = recordsHtml;
    }

    showRecordDetail(recordId) {
        console.log('showRecordDetail called with ID:', recordId);
        const record = this.records.find(r => r.id === recordId);
        if (!record) {
            console.log('Record not found:', recordId);
            return;
        }
        console.log('Found record:', record);

        console.log('Photos data:', record.photos); // デバッグ用ログ
        const photosHtml = record.photos && record.photos.length > 0
            ? `<div class="grid grid-cols-2 md:grid-cols-3 gap-4">
                 ${record.photos.map(photo => 
                   `<img src="${photo}" alt="ライブ写真" class="w-full h-32 object-cover rounded-lg shadow-md cursor-pointer hover:shadow-lg transition-shadow" onclick="showPhotoModal('${photo}')" onerror="console.error('Image load error:', this.src)">`
                 ).join('')}
               </div>`
            : '<p class="text-gray-500">写真なし</p>';

        const setlistHtml = record.setlist && record.setlist.length > 0
            ? `<div id="setlist-${record.id}" class="space-y-2">
                 <div class="text-center py-4">
                     <div class="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-lg">
                         <svg class="animate-spin -ml-1 mr-3 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                             <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                             <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                         </svg>
                         楽曲情報を取得中...
                     </div>
                 </div>
               </div>`
            : '<p class="text-gray-500">セットリスト情報なし</p>';

        const detailHtml = `
            <div class="space-y-8">
                <div>
                    <h3 class="text-lg font-bold text-blue-600 mb-3 flex items-center">
                        <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"></path></svg>
                        イベント情報
                    </h3>
                    <div class="bg-gray-50 rounded-lg p-4">
                        <h4 class="text-xl font-bold text-gray-800 mb-2">${record.eventName}</h4>
                        <p class="text-blue-600 font-medium">${this.formatDate(record.date)} ${record.time || ''}</p>
                        <p class="text-gray-600">${record.venue}</p>
                    </div>
                </div>
                
                <div>
                    <h3 class="text-lg font-bold text-purple-600 mb-3 flex items-center">
                        <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 3a1 1 0 00-1.447-.894L8.763 6H5a3 3 0 000 6h.28l1.771 5.316A1 1 0 008 18h1a1 1 0 001-1v-4.382l6.553 3.276A1 1 0 0018 15V3z" clip-rule="evenodd"></path></svg>
                        参加アーティスト
                    </h3>
                    <div class="flex flex-wrap gap-2">
                        ${record.artists.map(artist => `<span class="inline-flex items-center px-3 py-1 rounded-full text-sm bg-purple-100 text-purple-800 font-medium">${artist}</span>`).join('')}
                    </div>
                </div>
                
                <div>
                    <h3 class="text-lg font-bold text-green-600 mb-3 flex items-center">
                        <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd"></path></svg>
                        セットリスト
                    </h3>
                    <div class="bg-gray-50 rounded-lg p-4">
                        ${setlistHtml}
                    </div>
                </div>
                
                <div>
                    <h3 class="text-lg font-bold text-orange-600 mb-3 flex items-center">
                        <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"></path></svg>
                        感想・メモ
                    </h3>
                    <div class="bg-gray-50 rounded-lg p-4">
                        <p class="text-gray-700 whitespace-pre-wrap">${record.notes || 'メモなし'}</p>
                    </div>
                </div>
                
                <div>
                    <h3 class="text-lg font-bold text-indigo-600 mb-3 flex items-center">
                        <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"></path></svg>
                        写真
                    </h3>
                    ${photosHtml}
                </div>
            </div>
        `;

        document.getElementById('detail-content').innerHTML = detailHtml;
        this.currentRecord = record;
        this.showView('detail-view');

        // セットリストがある場合はSpotify APIで楽曲情報を取得
        if (record.setlist && record.setlist.length > 0) {
            this.loadSpotifySetlistInfo(record);
        }
    }

    editRecord() {
        if (!this.currentRecord) return;

        // フォームにデータを設定
        document.getElementById('event-name').value = this.currentRecord.eventName;
        document.getElementById('event-date').value = this.currentRecord.date;
        document.getElementById('event-time').value = this.currentRecord.time || '';
        document.getElementById('venue').value = this.currentRecord.venue;
        document.getElementById('artists').value = this.currentRecord.artists.join('\n');
        document.getElementById('setlist').value = this.currentRecord.setlist.join('\n');
        document.getElementById('notes').value = this.currentRecord.notes || '';

        // 写真プレビューの設定
        const previewContainer = document.getElementById('photo-preview');
        previewContainer.innerHTML = '';
        if (this.currentRecord.photos) {
            this.currentRecord.photos.forEach(photo => {
                const img = document.createElement('img');
                img.src = photo;
                img.className = 'w-20 h-20 object-cover rounded-lg border-2 border-gray-200';
                previewContainer.appendChild(img);
            });
        }

        document.getElementById('form-title').textContent = '記録を編集';
        this.showView('add-view');
    }

    deleteRecord() {
        if (!this.currentRecord) return;

        if (confirm('この記録を削除しますか？')) {
            this.records = this.records.filter(r => r.id !== this.currentRecord.id);
            this.saveToStorage();
            this.currentRecord = null;
            this.renderRecordsList();
            this.updateStats();
            this.showView('list-view');
        }
    }

    resetForm() {
        document.getElementById('record-form').reset();
        document.getElementById('photo-preview').innerHTML = '';
        document.getElementById('form-title').textContent = '新しい記録を追加';
        this.currentRecord = null;
    }

    updateYearFilter() {
        const yearSelect = document.getElementById('year-filter');
        const years = [...new Set(this.records.map(r => new Date(r.date).getFullYear()))].sort((a, b) => b - a);
        
        yearSelect.innerHTML = '<option value="">全ての年</option>';
        years.forEach(year => {
            yearSelect.innerHTML += `<option value="${year}">${year}年</option>`;
        });
    }

    updateStats() {
        const totalCount = this.records.length;
        const currentYear = new Date().getFullYear();
        const thisYearCount = this.records.filter(r => new Date(r.date).getFullYear() === currentYear).length;
        
        // アーティスト統計
        const artistCounts = {};
        this.records.forEach(record => {
            record.artists.forEach(artist => {
                artistCounts[artist] = (artistCounts[artist] || 0) + 1;
            });
        });
        
        const uniqueArtists = Object.keys(artistCounts).length;
        const uniqueVenues = [...new Set(this.records.map(r => r.venue))].length;

        // 統計表示の更新
        document.getElementById('total-count').textContent = totalCount;
        document.getElementById('this-year-count').textContent = thisYearCount;
        document.getElementById('artist-count').textContent = uniqueArtists;
        document.getElementById('venue-count').textContent = uniqueVenues;

        // アーティストランキング
        const sortedArtists = Object.entries(artistCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);

        const artistListHtml = sortedArtists.length > 0
            ? sortedArtists.map((artist, index) => {
                const colors = ['bg-yellow-100 text-yellow-800', 'bg-gray-100 text-gray-800', 'bg-orange-100 text-orange-800'];
                const medalEmojis = ['🥇', '🥈', '🥉'];
                const color = index < 3 ? colors[index] : 'bg-blue-50 text-blue-700';
                const medal = index < 3 ? medalEmojis[index] : `${index + 1}`;
                
                return `
                    <div class="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                        <div class="flex items-center gap-4">
                            <span class="text-lg font-bold w-8 text-center">${medal}</span>
                            <span class="font-medium text-gray-800">${artist[0]}</span>
                        </div>
                        <span class="px-3 py-1 rounded-full text-sm font-medium ${color}">${artist[1]}回</span>
                    </div>
                `;
              }).join('')
            : '<div class="text-center py-8"><div class="text-4xl mb-2">📊</div><p class="text-gray-500">データがありません</p></div>';

        document.getElementById('artist-list').innerHTML = artistListHtml;
    }

    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        document.getElementById('current-month').textContent = `${year}年${month + 1}月`;
        
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const firstDayOfWeek = firstDay.getDay();
        const daysInMonth = lastDay.getDate();
        
        const monthRecords = this.records.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate.getFullYear() === year && recordDate.getMonth() === month;
        });

        let calendarHtml = `
            <div class="grid grid-cols-7 gap-0 border-t border-l border-gray-200">
                <div class="bg-gray-100 border-r border-b border-gray-200 p-3 text-center font-semibold text-gray-700 text-sm">日</div>
                <div class="bg-gray-100 border-r border-b border-gray-200 p-3 text-center font-semibold text-gray-700 text-sm">月</div>
                <div class="bg-gray-100 border-r border-b border-gray-200 p-3 text-center font-semibold text-gray-700 text-sm">火</div>
                <div class="bg-gray-100 border-r border-b border-gray-200 p-3 text-center font-semibold text-gray-700 text-sm">水</div>
                <div class="bg-gray-100 border-r border-b border-gray-200 p-3 text-center font-semibold text-gray-700 text-sm">木</div>
                <div class="bg-gray-100 border-r border-b border-gray-200 p-3 text-center font-semibold text-gray-700 text-sm">金</div>
                <div class="bg-gray-100 border-r border-b border-gray-200 p-3 text-center font-semibold text-gray-700 text-sm">土</div>
        `;

        // 前月の日付
        const prevMonthLastDay = new Date(year, month, 0).getDate();
        for (let i = firstDayOfWeek - 1; i >= 0; i--) {
            calendarHtml += `
                <div class="bg-gray-50 border-r border-b border-gray-200 p-2 min-h-[80px] text-gray-400">
                    <div class="font-medium text-sm">${prevMonthLastDay - i}</div>
                </div>`;
        }

        // 当月の日付
        for (let day = 1; day <= daysInMonth; day++) {
            const currentDate = new Date(year, month, day);
            const today = new Date();
            const isToday = currentDate.toDateString() === today.toDateString();
            
            const dayRecords = monthRecords.filter(record => {
                const recordDate = new Date(record.date);
                return recordDate.getDate() === day;
            });

            const hasEvent = dayRecords.length > 0;
            let dayClass = "bg-white border-r border-b border-gray-200 p-2 min-h-[80px]";
            
            if (isToday) {
                dayClass += " bg-blue-50 border-blue-300";
            }
            if (hasEvent) {
                dayClass += " bg-purple-50";
            }

            const eventsHtml = dayRecords.map(record => 
                `<div class="text-xs bg-purple-600 text-white px-2 py-1 rounded mb-1 cursor-pointer hover:bg-purple-700 transition-colors truncate" onclick="showRecordDetail('${record.id}')" title="${record.eventName}">${record.eventName}</div>`
            ).join('');

            calendarHtml += `
                <div class="${dayClass}">
                    <div class="font-medium text-sm mb-1 ${isToday ? 'text-blue-600 font-bold' : 'text-gray-900'}">${day}</div>
                    <div class="space-y-1">${eventsHtml}</div>
                </div>
            `;
        }

        // 次月の日付
        const remainingDays = 42 - (firstDayOfWeek + daysInMonth);
        for (let day = 1; day <= remainingDays; day++) {
            calendarHtml += `
                <div class="bg-gray-50 border-r border-b border-gray-200 p-2 min-h-[80px] text-gray-400">
                    <div class="font-medium text-sm">${day}</div>
                </div>`;
        }

        calendarHtml += '</div>';
        document.getElementById('calendar-container').innerHTML = calendarHtml;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
    }

    saveToStorage() {
        localStorage.setItem('musicRecords', JSON.stringify(this.records));
        this.updateYearFilter();
    }

    showPhotoModal(photoSrc) {
        // 簡単な写真モーダル
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
            cursor: pointer;
        `;
        
        const img = document.createElement('img');
        img.src = photoSrc;
        img.style.cssText = 'max-width: 90%; max-height: 90%; object-fit: contain;';
        
        modal.appendChild(img);
        modal.onclick = () => document.body.removeChild(modal);
        document.body.appendChild(modal);
    }

    // Spotify APIを使ってセットリストの楽曲情報を取得
    async loadSpotifySetlistInfo(record) {
        const setlistContainer = document.getElementById(`setlist-${record.id}`);
        if (!setlistContainer) return;

        try {
            // 主要アーティストを取得（複数の場合は最初の1つ）
            const mainArtist = record.artists[0];
            
            // Spotify APIで楽曲情報を取得
            const enrichedTracks = await spotifyAPI.enrichSetlist(record.setlist, mainArtist);
            
            // HTML生成
            const tracksHtml = enrichedTracks.map((track, index) => 
                spotifyAPI.generateTrackHTML(track, index)
            ).join('');

            setlistContainer.innerHTML = `
                <div class="space-y-2">
                    ${tracksHtml}
                </div>
            `;

        } catch (error) {
            console.error('セットリスト情報取得エラー:', error);
            
            // エラー時はシンプルなリスト表示に戻す
            const simpleHtml = `
                <ol class="list-decimal list-inside space-y-1">
                    ${record.setlist.map(song => `<li class="text-gray-700">${song}</li>`).join('')}
                </ol>
                <p class="text-sm text-orange-600 mt-2">
                    <svg class="w-4 h-4 inline mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                    </svg>
                    楽曲情報の取得に失敗しました
                </p>
            `;
            setlistContainer.innerHTML = simpleHtml;
        }
    }
}

// グローバル関数（HTMLから呼び出し用）
function showView(viewId) {
    app.showView(viewId);
}

function editRecord() {
    app.editRecord();
}

function deleteRecord() {
    app.deleteRecord();
}

function showRecordDetail(recordId) {
    app.showRecordDetail(recordId);
}

function showPhotoModal(photoSrc) {
    app.showPhotoModal(photoSrc);
}

// アプリケーション初期化
const app = new MusicArchiveApp();

// デモ用サンプルデータの追加（画像更新のため一時的に強制実行）
if (app.records.length === 0 || app.records.length < 30) {
    const sampleRecords = [
        // 2025年6月
        {
            id: "sample1",
            eventName: "SUMMER SONIC 2025",
            date: "2025-08-16",
            time: "10:00",
            datetime: "2025-08-16T10:00",
            venue: "幕張メッセ",
            artists: ["ONE OK ROCK", "あいみょん", "YOASOBI"],
            setlist: ["完全感覚Dreamer", "Wasted Nights", "Stand Out Fit In", "夜に駆ける", "群青"],
            notes: "今年も最高のサマソニ！3日間通して参戦。ONE OK ROCKの新曲披露に感動した。",
            photos: ["live.png"]
        },
        {
            id: "sample2",
            eventName: "ROCK IN JAPAN 2025",
            date: "2025-08-02",
            time: "09:30",
            datetime: "2025-08-02T09:30",
            venue: "国営ひたち海浜公園",
            artists: ["King Gnu", "Mrs. GREEN APPLE", "Official髭男dism"],
            setlist: ["白日", "Pretender", "ミックスナッツ", "I LOVE...", "飛行艇"],
            notes: "茨城まで遠征！3組とも最高のパフォーマンスだった。髭男の新アルバム楽曲が良かった。",
            photos: ["live.png"]
        },
        {
            id: "sample3",
            eventName: "あいみょん全国ツアー2025",
            date: "2025-07-20",
            time: "18:00",
            datetime: "2025-07-20T18:00",
            venue: "東京ドーム",
            artists: ["あいみょん"],
            setlist: ["マリーゴールド", "ハート", "愛を知るまでは", "君はロックを聴かない", "裸の心"],
            notes: "東京ドーム2days参戦！アコースティックコーナーが特に印象的だった。",
            photos: ["live.png"]
        },
        {
            id: "sample4",
            eventName: "FUJI ROCK FESTIVAL 2025",
            date: "2025-07-27",
            time: "11:00",
            datetime: "2025-07-27T11:00",
            venue: "苗場スキー場",
            artists: ["Radiohead", "Tame Impala", "The 1975"],
            setlist: ["Karma Police", "Creep", "Elephant", "The Less I Know The Better", "Somebody Else"],
            notes: "念願のフジロック初参戦！雨の中でのRadioheadは最高の体験だった。",
            photos: ["live.png"]
        },
        {
            id: "sample5",
            eventName: "米津玄師 2025 TOUR",
            date: "2025-09-15",
            time: "17:30",
            datetime: "2025-09-15T17:30",
            venue: "横浜アリーナ",
            artists: ["米津玄師"],
            setlist: ["Lemon", "パプリカ", "馬と鹿", "感電", "KICK BACK"],
            notes: "チケット激戦だったが運良く取れた！演出も楽曲も全てが圧巻だった。",
            photos: ["live.png"]
        },
        {
            id: "sample6",
            eventName: "Vaundy ワンマンライブ",
            date: "2025-06-14",
            time: "19:00",
            datetime: "2025-06-14T19:00",
            venue: "Zepp Tokyo",
            artists: ["Vaundy"],
            setlist: ["Make Me Happy", "東京フラッシュ", "napori", "僕は今日も", "怪獣の花唄"],
            notes: "小さめの会場でのライブは迫力が違う！新アルバムの楽曲が良かった。",
            photos: ["live.png"]
        },
        {
            id: "sample7",
            eventName: "BABYMETAL WORLD TOUR 2025",
            date: "2025-10-08",
            time: "18:30",
            datetime: "2025-10-08T18:30",
            venue: "東京国際フォーラム",
            artists: ["BABYMETAL"],
            setlist: ["ギミチョコ!!", "メギツネ", "PA PA YA!!", "Distortion", "KARATE"],
            notes: "海外ツアーから帰国公演！相変わらずの迫力とパフォーマンスに圧倒された。",
            photos: ["live.png"]
        },
        {
            id: "sample8",
            eventName: "back number アリーナツアー",
            date: "2025-09-23",
            time: "17:00",
            datetime: "2025-09-23T17:00",
            venue: "さいたまスーパーアリーナ",
            artists: ["back number"],
            setlist: ["水平線", "ハッピーエンド", "瞬き", "クリスマスソング", "オールドファッション"],
            notes: "久しぶりのback number！バラードが心に染みた。アンコールも最高だった。",
            photos: ["live.png"]
        },
        {
            id: "sample9",
            eventName: "MY FIRST STORY ワンマン",
            date: "2025-06-28",
            time: "18:00",
            datetime: "2025-06-28T18:00",
            venue: "新木場STUDIO COAST",
            artists: ["MY FIRST STORY"],
            setlist: ["BLACK RAIL", "虚言NEUROSE", "不可逆リプレイス", "With You", "ReviveR"],
            notes: "ロック好きには堪らない激しいライブ！Hiroの歌声が会場を震わせた。",
            photos: ["live.png"]
        },
        {
            id: "sample10",
            eventName: "COUNTDOWN JAPAN 25/26",
            date: "2025-12-29",
            time: "12:00",
            datetime: "2025-12-29T12:00",
            venue: "幕張メッセ",
            artists: ["サザンオールスターズ", "福山雅治", "長渕剛"],
            setlist: ["津波", "真夏の果実", "桜坂", "家族になろうよ", "乾杯"],
            notes: "年末恒例のカウントダウン！ベテラン勢の貫禄ある演奏に感動した。",
            photos: ["live.png"]
        },
        {
            id: "sample11",
            eventName: "Perfume WORLD TOUR 2025",
            date: "2025-08-25",
            time: "18:00",
            datetime: "2025-08-25T18:00",
            venue: "東京体育館",
            artists: ["Perfume"],
            setlist: ["ポリリズム", "チョコレイト・ディスコ", "FLASH", "Time Warp", "再生"],
            notes: "テクノロジーと音楽の融合！プロジェクションマッピングが美しかった。",
            photos: ["live.png"]
        },
        {
            id: "sample12",
            eventName: "きっと松本伊代ちゃん",
            date: "2025-07-05",
            time: "19:30",
            datetime: "2025-07-05T19:30",
            venue: "Billboard Live Tokyo",
            artists: ["松本伊代"],
            setlist: ["センチメンタル・ジャーニー", "不思議なピーチパイ", "時をかける少女"],
            notes: "アットホームな雰囲気での昭和ポップス！懐かしい楽曲に癒された。",
            photos: ["live.png"]
        },
        {
            id: "sample13",
            eventName: "ORANGE RANGE 復活ライブ",
            date: "2025-09-07",
            time: "19:00",
            datetime: "2025-09-07T19:00",
            venue: "Zepp Haneda",
            artists: ["ORANGE RANGE"],
            setlist: ["ロコローション", "*〜アスタリスク〜", "花", "イケナイ太陽", "O2"],
            notes: "久々の復活ライブ！懐かしの楽曲で会場全体が盛り上がった。",
            photos: ["live.png"]
        },
        {
            id: "sample14",
            eventName: "スピッツ 全国ツアー2025",
            date: "2025-10-12",
            time: "18:30",
            datetime: "2025-10-12T18:30",
            venue: "パシフィコ横浜",
            artists: ["スピッツ"],
            setlist: ["空も飛べるはず", "ロビンソン", "チェリー", "楓", "正夢"],
            notes: "草野さんの変わらない歌声に感動！定番楽曲のオンパレードだった。",
            photos: ["live.png"]
        },
        {
            id: "sample15",
            eventName: "ASIAN KUNG-FU GENERATION",
            date: "2025-06-22",
            time: "19:00",
            datetime: "2025-06-22T19:00",
            venue: "日本武道館",
            artists: ["ASIAN KUNG-FU GENERATION"],
            setlist: ["リライト", "ハルカ", "ソラニン", "after dark", "N.G.S"],
            notes: "武道館でのアジカン！青春時代を思い出す楽曲ばかりで感慨深かった。",
            photos: ["live.png"]
        },
        {
            id: "sample16",
            eventName: "BUMP OF CHICKEN ドームツアー",
            date: "2025-08-31",
            time: "17:00",
            datetime: "2025-08-31T17:00",
            venue: "東京ドーム",
            artists: ["BUMP OF CHICKEN"],
            setlist: ["天体観測", "車輪の唄", "火車", "Hello,world!", "Spica"],
            notes: "BUMPの世界観に包まれた2時間！藤原さんのMCも心に響いた。",
            photos: ["live.png"]
        },
        {
            id: "sample17",
            eventName: "RADWIMPS 映画音楽ライブ",
            date: "2025-07-13",
            time: "18:00",
            datetime: "2025-07-13T18:00",
            venue: "オーチャードホール",
            artists: ["RADWIMPS"],
            setlist: ["前前前世", "なんでもないや", "愛にできることはまだあるかい", "グランドエスケープ"],
            notes: "君の名は。関連楽曲中心のセットリスト！映像と共に楽しめた。",
            photos: ["live.png"]
        },
        {
            id: "sample18",
            eventName: "福山雅治 弾き語りライブ",
            date: "2025-09-30",
            time: "19:00",
            datetime: "2025-09-30T19:00",
            venue: "東京国際フォーラム",
            artists: ["福山雅治"],
            setlist: ["桜坂", "家族になろうよ", "HELLO", "IT'S ONLY LOVE", "蛍"],
            notes: "アコースティックギター1本での弾き語り！福山さんの歌声が心に響いた。",
            photos: ["live.png"]
        },
        {
            id: "sample19",
            eventName: "乃木坂46 卒業コンサート",
            date: "2025-10-20",
            time: "16:00",
            datetime: "2025-10-20T16:00",
            venue: "東京ドーム",
            artists: ["乃木坂46"],
            setlist: ["君の名は希望", "インフルエンサー", "シンクロニシティ", "帰り道は遠回りしたくなる"],
            notes: "感動的な卒業コンサート！メンバーの涙につられてもらい泣きした。",
            photos: ["live.png"]
        },
        {
            id: "sample20",
            eventName: "THE BLUE HEARTS TRIBUTE",
            date: "2025-06-08",
            time: "18:30",
            datetime: "2025-06-08T18:30",
            venue: "中野サンプラザ",
            artists: ["MONGOL800", "銀杏BOYZ", "怒髪天"],
            setlist: ["リンダリンダ", "TRAIN-TRAIN", "青空", "人にやさしく", "情熱の薔薇"],
            notes: "ブルーハーツトリビュートライブ！各バンドのアレンジが新鮮だった。",
            photos: ["live.png"]
        },
        {
            id: "sample21",
            eventName: "amazarashi 単独公演",
            date: "2025-10-05",
            time: "19:00",
            datetime: "2025-10-05T19:00",
            venue: "Zepp DiverCity",
            artists: ["amazarashi"],
            setlist: ["空に歌えば", "季節は次々死んでいく", "命にふさわしい", "スターライト", "リビングデッド"],
            notes: "深い歌詞と音楽性に圧倒された！秋山さんの歌声が心に刺さった。",
            photos: ["live.png"]
        },
        {
            id: "sample22",
            eventName: "森高千里 35周年ツアー",
            date: "2025-09-14",
            time: "18:00",
            datetime: "2025-09-14T18:00",
            venue: "なかのZERO ホール",
            artists: ["森高千里"],
            setlist: ["私がオバさんになっても", "渡良瀬橋", "気分爽快", "17才", "ザ・ストレス"],
            notes: "変わらぬ美声と可愛らしさ！90年代の楽曲で青春時代を思い出した。",
            photos: ["live.png"]
        },
        {
            id: "sample23",
            eventName: "X JAPAN 再結成ライブ",
            date: "2025-07-01",
            time: "17:00",
            datetime: "2025-07-01T17:00",
            venue: "東京ドーム",
            artists: ["X JAPAN"],
            setlist: ["紅", "Forever Love", "Endless Rain", "Tears", "X"],
            notes: "伝説のX JAPAN復活！TOSHIの歌声とYOSHIKIのピアノに感動した。",
            photos: ["live.png"]
        },
        {
            id: "sample24",
            eventName: "星野源 POP VIRUS ツアー",
            date: "2025-08-12",
            time: "18:00",
            datetime: "2025-08-12T18:00",
            venue: "有明アリーナ",
            artists: ["星野源"],
            setlist: ["恋", "アイデア", "Same Thing", "不思議", "SUN"],
            notes: "星野源の多彩な音楽性を堪能！バンドとの息もぴったりだった。",
            photos: ["live.png"]
        },
        {
            id: "sample25",
            eventName: "椎名林檎 弾き語りナイト",
            date: "2025-06-30",
            time: "19:30",
            datetime: "2025-06-30T19:30",
            venue: "東京芸術劇場",
            artists: ["椎名林檎"],
            setlist: ["ここでキスして。", "ギプス", "本能", "罪と罰", "丸の内サディスティック"],
            notes: "椎名林檎の世界観に魅了された！ピアノ弾き語りが美しかった。",
            photos: ["live.png"]
        },
        {
            id: "sample26",
            eventName: "龍真咲 コンサート",
            date: "2025-10-15",
            time: "14:00",
            datetime: "2025-10-15T14:00",
            venue: "東京宝塚劇場",
            artists: ["龍真咲"],
            setlist: ["愛のうた", "タカラヅカ", "すみれの花咲く頃", "ベルサイユのばら"],
            notes: "元宝塚トップスターの圧倒的な歌唱力！会場全体が感動に包まれた。",
            photos: ["live.png"]
        },
        {
            id: "sample27",
            eventName: "ORANGE CARAMEL 日本ツアー",
            date: "2025-06-18",
            time: "19:00",
            datetime: "2025-06-18T19:00",
            venue: "Zepp Shinjuku",
            artists: ["ORANGE CARAMEL"],
            setlist: ["Catallena", "My Copycat", "Aing", "Bangkok City", "Lipstick"],
            notes: "韓国から久々の来日！可愛いパフォーマンスと歌声に癒された。",
            photos: ["live.png"]
        },
        {
            id: "sample28",
            eventName: "長渕剛 弾き語りライブ",
            date: "2025-09-21",
            time: "18:30",
            datetime: "2025-09-21T18:30",
            venue: "日本武道館",
            artists: ["長渕剛"],
            setlist: ["乾杯", "恋人", "順子", "家族", "Close Your Eyes"],
            notes: "長渕剛の魂のこもった弾き語り！会場全体が一体となった。",
            photos: ["live.png"]
        },
        {
            id: "sample29",
            eventName: "KANA-BOON ワンマンライブ",
            date: "2025-07-08",
            time: "19:00",
            datetime: "2025-07-08T19:00",
            venue: "赤坂BLITZ",
            artists: ["KANA-BOON"],
            setlist: ["シルエット", "ないものねだり", "フルドライブ", "まっさら", "生きてゆく"],
            notes: "KANA-BOONの熱いライブ！谷口さんの歌声が会場を熱くした。",
            photos: ["live.png"]
        },
        {
            id: "sample30",
            eventName: "AI 20周年記念ライブ",
            date: "2025-10-28",
            time: "18:00",
            datetime: "2025-10-28T18:00",
            venue: "東京国際フォーラム",
            artists: ["AI"],
            setlist: ["Story", "Believe", "ハピネス", "みんながみんな英雄", "アルデバラン"],
            notes: "AIの歌唱力に感動！20年間の集大成的なライブだった。",
            photos: ["live.png"]
        }
    ];
    
    app.records = sampleRecords;
    app.saveToStorage();
    app.renderRecordsList();
    app.updateStats();
}