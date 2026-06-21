(function () {
  'use strict';

  if (document.getElementById('ss-bulk-toggle')) return;

  // ===== State =====
  let parsedASINs = [];
  let parsedKWs = [];

  // ===== Build DOM =====
  const toggle = document.createElement('div');
  toggle.id = 'ss-bulk-toggle';
  toggle.textContent = '順位チェッカー 一括登録';

  const panel = document.createElement('div');
  panel.id = 'ss-bulk-panel';
  panel.innerHTML = `
    <div class="ss-panel-header">
      <div class="ss-panel-header-title">
        順位チェッカー一括登録
        <span class="badge">SellerSprite</span>
      </div>
      <div class="ss-panel-close" id="ss-close-btn">✕</div>
    </div>

    <div class="ss-panel-body">

      <!-- ① CSV入力エリア -->
      <div class="ss-card">
        <div class="ss-card-header">
          <span>① CSVを読み込む</span>
        </div>
        <div class="ss-tabs">
          <div class="ss-tab active" data-tab="drop">ファイル・ドロップ</div>
          <div class="ss-tab" data-tab="text">直接入力</div>
        </div>

        <!-- ドロップエリア -->
        <div class="ss-tab-content active" id="ss-tab-drop">
          <div class="ss-card-body">
            <div class="ss-drop-zone" id="ss-drop-zone">
              <div class="drop-icon">📂</div>
              <div>CSVファイルをドロップ</div>
              <div>または <strong>クリックして選択</strong></div>
              <div class="drop-hint">対応形式: .csv / .txt（UTF-8）</div>
            </div>
            <input type="file" class="ss-file-input" id="ss-file-input" accept=".csv,.txt">
            <div class="ss-format-hint">
              フォーマット: <code>ASIN,キーワード</code> （1行1組）<br>
              例: <code>B01234ABCD,apple slicer</code><br>
              ヘッダー行は自動スキップ・重複は自動排除
            </div>
          </div>
        </div>

        <!-- 直接入力 -->
        <div class="ss-tab-content" id="ss-tab-text">
          <div class="ss-card-body">
            <textarea class="ss-textarea" id="ss-csv-input"
              placeholder="B01234ABCD,apple slicer&#10;B01234ABCD,apple corer&#10;B09876EFGH,apple slicer"></textarea>
            <div class="ss-format-hint">
              フォーマット: <code>ASIN,キーワード</code><br>
              ヘッダー行は自動スキップ・重複は自動排除
            </div>
          </div>
        </div>
      </div>

      <!-- ② 読み込みリスト表示 -->
      <div class="ss-card" id="ss-list-card" style="display:none">
        <div class="ss-card-header">
          <span>② 読み込みリスト</span>
          <span class="ss-clear-btn" id="ss-clear-list-btn">✕ クリア</span>
        </div>
        <div class="ss-card-body">
          <div class="ss-stats">
            <div class="ss-stat asin">
              <div class="stat-num" id="ss-asin-count">0</div>
              <div class="stat-label">ASIN</div>
            </div>
            <div class="ss-stat kw">
              <div class="stat-num" id="ss-kw-count">0</div>
              <div class="stat-label">キーワード</div>
            </div>
          </div>
          <div class="ss-list-section">
            <div class="ss-list-title">ASINs</div>
            <div class="ss-tag-container" id="ss-asin-tags"></div>
          </div>
          <div class="ss-list-section" style="margin-top:8px">
            <div class="ss-list-title">キーワード</div>
            <div class="ss-tag-container" id="ss-kw-tags"></div>
          </div>
        </div>
      </div>

      <!-- ③ 登録実行エリア -->
      <div class="ss-card">
        <div class="ss-card-header">③ オプション・実行</div>
        <div class="ss-card-body">
          <div class="ss-option-row">
            <label class="ss-option-label">
              <input type="checkbox" id="ss-opt-clear" checked>
              <div>
                <div>入力前に既存テキストをクリア</div>
                <div class="ss-option-desc">チェックを外すと現在の入力に追記します</div>
              </div>
            </label>
            <label class="ss-option-label">
              <input type="checkbox" id="ss-opt-search">
              <div>
                <div>入力後に「リサーチ」ボタンを自動クリック</div>
                <div class="ss-option-desc">SellerSpriteのパネルが開いている必要があります</div>
              </div>
            </label>
          </div>
          <div style="margin-top:12px">
            <button class="ss-exec-btn" id="ss-exec-btn" disabled>
              ▶ SellerSpriteに入力する
            </button>
          </div>
          <div class="ss-status" id="ss-status"></div>
        </div>
      </div>

      <!-- 将来機能（プレースホルダー） -->
      <div class="ss-card ss-future-card">
        <div class="ss-card-header">将来予定の機能</div>
        <div class="ss-future-body">
          <button class="ss-future-btn" disabled>🔗 商品マスタースプレッドシートに接続</button>
          <button class="ss-future-btn" disabled>🔍 未登録商品を抽出</button>
          <button class="ss-future-btn" disabled>⬇ 登録用CSVテンプレートをダウンロード</button>
          <div class="ss-coming-soon">Coming Soon</div>
        </div>
      </div>

    </div>
  `;

  document.body.appendChild(toggle);
  document.body.appendChild(panel);

  // ===== Panel open/close =====
  function openPanel() {
    panel.classList.add('open');
    toggle.classList.add('panel-open');
    toggle.textContent = '✕ 閉じる';
  }
  function closePanel() {
    panel.classList.remove('open');
    toggle.classList.remove('panel-open');
    toggle.textContent = '順位チェッカー 一括登録';
  }

  toggle.addEventListener('click', () => {
    panel.classList.contains('open') ? closePanel() : openPanel();
  });
  document.getElementById('ss-close-btn').addEventListener('click', closePanel);

  // ===== Tabs =====
  panel.querySelectorAll('.ss-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      panel.querySelectorAll('.ss-tab').forEach(t => t.classList.remove('active'));
      panel.querySelectorAll('.ss-tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`ss-tab-${tab.dataset.tab}`).classList.add('active');
    });
  });

  // ===== CSV Parse =====
  function parseCSV(text) {
    const asins = new Set();
    const kws = new Set();
    for (const line of text.trim().split(/\r?\n/)) {
      if (!line.trim()) continue;
      const cols = line.split(',');
      if (cols.length < 2) continue;
      const asin = cols[0].trim().toUpperCase();
      const kw = cols.slice(1).join(',').trim().replace(/^"|"$/g, '');
      if (!/^[A-Z0-9]{10}$/.test(asin)) continue;
      if (!kw) continue;
      asins.add(asin);
      kws.add(kw);
    }
    return { asins: [...asins], kws: [...kws] };
  }

  function applyParsed(asins, kws) {
    parsedASINs = asins;
    parsedKWs = kws;

    const listCard = document.getElementById('ss-list-card');
    const execBtn = document.getElementById('ss-exec-btn');

    if (asins.length === 0 && kws.length === 0) {
      listCard.style.display = 'none';
      execBtn.disabled = true;
      return;
    }

    document.getElementById('ss-asin-count').textContent = asins.length;
    document.getElementById('ss-kw-count').textContent = kws.length;
    document.getElementById('ss-asin-tags').innerHTML =
      asins.map(a => `<span class="ss-tag">${a}</span>`).join('');
    document.getElementById('ss-kw-tags').innerHTML =
      kws.map(k => `<span class="ss-tag kw">${escHtml(k)}</span>`).join('');

    listCard.style.display = '';
    execBtn.disabled = asins.length === 0 || kws.length === 0;
    hideStatus();
  }

  function escHtml(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  // ===== Drop zone =====
  const dropZone = document.getElementById('ss-drop-zone');
  const fileInput = document.getElementById('ss-file-input');

  dropZone.addEventListener('click', () => fileInput.click());

  dropZone.addEventListener('dragover', e => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
  });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
  dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) readFile(file);
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files[0]) readFile(fileInput.files[0]);
  });

  function readFile(file) {
    const reader = new FileReader();
    reader.onload = e => {
      const text = e.target.result;
      dropZone.querySelector('div:nth-child(2)').textContent = `✓ ${file.name}`;
      const r = parseCSV(text);
      applyParsed(r.asins, r.kws);
    };
    reader.readAsText(file, 'UTF-8');
  }

  // ===== Direct input =====
  document.getElementById('ss-csv-input').addEventListener('input', function () {
    const r = parseCSV(this.value);
    applyParsed(r.asins, r.kws);
  });

  // ===== Clear list =====
  document.getElementById('ss-clear-list-btn').addEventListener('click', () => {
    parsedASINs = [];
    parsedKWs = [];
    document.getElementById('ss-csv-input').value = '';
    dropZone.querySelector('div:nth-child(2)').textContent = 'CSVファイルをドロップ';
    fileInput.value = '';
    applyParsed([], []);
  });

  // ===== Execute =====
  function showStatus(msg, type) {
    const el = document.getElementById('ss-status');
    el.textContent = msg;
    el.className = `ss-status ${type}`;
    el.style.display = 'block';
    if (type === 'success') setTimeout(hideStatus, 5000);
  }
  function hideStatus() {
    const el = document.getElementById('ss-status');
    el.style.display = 'none';
  }

  function setVueTextarea(el, value) {
    const setter = Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype, 'value'
    ).set;
    setter.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  document.getElementById('ss-exec-btn').addEventListener('click', () => {
    if (parsedASINs.length === 0 || parsedKWs.length === 0) return;

    const clearFirst = document.getElementById('ss-opt-clear').checked;
    const autoSearch = document.getElementById('ss-opt-search').checked;

    const asinTA = document.querySelector('textarea.textarea.textarea-asin');
    const kwTA   = document.querySelector('textarea.textarea:not(.textarea-asin)');

    if (!asinTA || !kwTA) {
      showStatus(
        'SellerSpriteの順位チェッカーパネルが見つかりません。\nパネルを開いてから再試行してください。',
        'error'
      );
      return;
    }

    showStatus('入力中...', 'info');

    if (clearFirst) {
      setVueTextarea(asinTA, '');
      setVueTextarea(kwTA, '');
    }

    setVueTextarea(asinTA, parsedASINs.join('\n'));
    setVueTextarea(kwTA, parsedKWs.join('\n'));

    if (autoSearch) {
      setTimeout(() => {
        const btn = document.querySelector('.btn-left.btn-ext-primary');
        if (btn) btn.click();
      }, 300);
    }

    showStatus(
      `✓ ASIN ${parsedASINs.length}件・KW ${parsedKWs.length}件を入力しました`,
      'success'
    );
  });

})();
