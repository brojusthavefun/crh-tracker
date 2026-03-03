/* =====================================================================
   高铁查询 — 前端逻辑 v2
   优先调用后端 /api/train/:trainNo；
   若后端不可用（Node.js 未安装），自动降级到内置模拟数据
   ===================================================================== */

// ── 内置模拟数据（后端不可用时使用） ──────────────────────────────────
const MOCK_DATA = {
    G1: {
        trainNo: 'G1', type: 'G', name: '复兴号', isLive: false,
        departureTime: '09:00', arrivalTime: '13:48', duration: '4小时48分',
        stops: [
            { station: '北京南', arrival: '--', departure: '09:00', stopDuration: '' },
            { station: '济南西', arrival: '10:25', departure: '10:28', stopDuration: '3分' },
            { station: '南京南', arrival: '12:03', departure: '12:06', stopDuration: '3分' },
            { station: '上海虹桥', arrival: '13:48', departure: '--', stopDuration: '' },
        ],
    },
    G7: {
        trainNo: 'G7', type: 'G', name: '复兴号', isLive: false,
        departureTime: '10:05', arrivalTime: '14:22', duration: '4小时17分',
        stops: [
            { station: '北京南', arrival: '--', departure: '10:05', stopDuration: '' },
            { station: '天津南', arrival: '10:30', departure: '10:33', stopDuration: '3分' },
            { station: '济南西', arrival: '11:27', departure: '11:30', stopDuration: '3分' },
            { station: '徐州东', arrival: '12:18', departure: '12:20', stopDuration: '2分' },
            { station: '南京南', arrival: '13:10', departure: '13:13', stopDuration: '3分' },
            { station: '无锡东', arrival: '13:50', departure: '13:52', stopDuration: '2分' },
            { station: '上海虹桥', arrival: '14:22', departure: '--', stopDuration: '' },
        ],
    },
    G9: {
        trainNo: 'G9', type: 'G', name: '复兴号', isLive: false,
        departureTime: '13:00', arrivalTime: '17:48', duration: '4小时48分',
        stops: [
            { station: '北京南', arrival: '--', departure: '13:00', stopDuration: '' },
            { station: '济南西', arrival: '14:25', departure: '14:28', stopDuration: '3分' },
            { station: '南京南', arrival: '15:58', departure: '16:01', stopDuration: '3分' },
            { station: '上海虹桥', arrival: '17:48', departure: '--', stopDuration: '' },
        ],
    },
    G100: {
        trainNo: 'G100', type: 'G', name: '高速动车组', isLive: false,
        departureTime: '08:30', arrivalTime: '15:55', duration: '7小时25分',
        stops: [
            { station: '广州南', arrival: '--', departure: '08:30', stopDuration: '' },
            { station: '长沙南', arrival: '09:55', departure: '09:58', stopDuration: '3分' },
            { station: '武汉', arrival: '11:10', departure: '11:14', stopDuration: '4分' },
            { station: '郑州东', arrival: '12:30', departure: '12:34', stopDuration: '4分' },
            { station: '石家庄', arrival: '13:52', departure: '13:56', stopDuration: '4分' },
            { station: '保定东', arrival: '14:35', departure: '14:37', stopDuration: '2分' },
            { station: '北京西', arrival: '15:55', departure: '--', stopDuration: '' },
        ],
    },
    G565: {
        trainNo: 'G565', type: 'G', name: '高速动车组', isLive: false,
        departureTime: '09:18', arrivalTime: '16:42', duration: '7小时24分',
        stops: [
            { station: '西安北', arrival: '--', departure: '09:18', stopDuration: '' },
            { station: '潼关', arrival: '09:50', departure: '09:52', stopDuration: '2分' },
            { station: '洛阳龙门', arrival: '10:38', departure: '10:41', stopDuration: '3分' },
            { station: '郑州东', arrival: '11:20', departure: '11:24', stopDuration: '4分' },
            { station: '徐州东', arrival: '12:55', departure: '12:58', stopDuration: '3分' },
            { station: '南京南', arrival: '14:02', departure: '14:05', stopDuration: '3分' },
            { station: '苏州北', arrival: '14:50', departure: '14:52', stopDuration: '2分' },
            { station: '上海虹桥', arrival: '15:20', departure: '15:23', stopDuration: '3分' },
            { station: '杭州东', arrival: '16:00', departure: '16:03', stopDuration: '3分' },
            { station: '宁波', arrival: '16:42', departure: '--', stopDuration: '' },
        ],
    },
    D301: {
        trainNo: 'D301', type: 'D', name: '动车组', isLive: false,
        departureTime: '07:45', arrivalTime: '14:10', duration: '6小时25分',
        stops: [
            { station: '上海虹桥', arrival: '--', departure: '07:45', stopDuration: '' },
            { station: '杭州东', arrival: '08:30', departure: '08:33', stopDuration: '3分' },
            { station: '金华', arrival: '09:20', departure: '09:23', stopDuration: '3分' },
            { station: '温州南', arrival: '10:25', departure: '10:28', stopDuration: '3分' },
            { station: '福州', arrival: '12:05', departure: '12:09', stopDuration: '4分' },
            { station: '厦门北', arrival: '13:20', departure: '13:23', stopDuration: '3分' },
            { station: '深圳北', arrival: '14:10', departure: '--', stopDuration: '' },
        ],
    },
    D101: {
        trainNo: 'D101', type: 'D', name: '动车组', isLive: false,
        departureTime: '06:30', arrivalTime: '11:48', duration: '5小时18分',
        stops: [
            { station: '北京', arrival: '--', departure: '06:30', stopDuration: '' },
            { station: '保定', arrival: '07:05', departure: '07:08', stopDuration: '3分' },
            { station: '石家庄', arrival: '07:52', departure: '07:56', stopDuration: '4分' },
            { station: '郑州', arrival: '09:50', departure: '09:54', stopDuration: '4分' },
            { station: '许昌', arrival: '10:18', departure: '10:20', stopDuration: '2分' },
            { station: '漯河', arrival: '10:38', departure: '10:40', stopDuration: '2分' },
            { station: '驻马店', arrival: '11:00', departure: '11:02', stopDuration: '2分' },
            { station: '武汉', arrival: '11:48', departure: '--', stopDuration: '' },
        ],
    },
    C101: {
        trainNo: 'C101', type: 'C', name: '城际高铁', isLive: false,
        departureTime: '07:00', arrivalTime: '08:28', duration: '1小时28分',
        stops: [
            { station: '北京南', arrival: '--', departure: '07:00', stopDuration: '' },
            { station: '固安东', arrival: '07:24', departure: '07:26', stopDuration: '2分' },
            { station: '霸州北', arrival: '07:46', departure: '07:48', stopDuration: '2分' },
            { station: '雄安', arrival: '08:05', departure: '08:07', stopDuration: '2分' },
            { station: '天津西', arrival: '08:28', departure: '--', stopDuration: '' },
        ],
    },
};

let backendAvailable = null; // null=未知, true/false

// ── DOM 引用 ──────────────────────────────────────────────────────────
const trainInput = document.getElementById('trainInput');
const dateInput = document.getElementById('dateInput');
const suggestionsEl = document.getElementById('suggestions');
const resultArea = document.getElementById('resultArea');
const searchBtn = document.getElementById('searchBtn');
const dataBadge = document.getElementById('dataBadge');

// ── 初始化日期 ────────────────────────────────────────────────────────
(function initDate() {
    const d = new Date();
    const s = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    dateInput.value = s;
    dateInput.min = s;
})();

// ── 后端健康检查（首次） ──────────────────────────────────────────────
async function checkBackend() {
    if (backendAvailable !== null) return backendAvailable;
    try {
        const r = await fetch('/api/suggest?q=G', { signal: AbortSignal.timeout(2000) });
        backendAvailable = r.ok;
    } catch {
        backendAvailable = false;
    }
    return backendAvailable;
}

// ── 自动补全 ──────────────────────────────────────────────────────────
let debounceTimer = null;
trainInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const q = trainInput.value.trim().toUpperCase();
    if (!q) { hideSuggestions(); return; }
    debounceTimer = setTimeout(() => fetchSuggestions(q), 160);
});
trainInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); searchTrain(); }
    if (e.key === 'Escape') hideSuggestions();
    if (e.key === 'ArrowDown') {
        const first = suggestionsEl.querySelector('.suggestion-item');
        if (first) first.focus();
    }
});
document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-box') && !e.target.closest('.suggestions'))
        hideSuggestions();
});

async function fetchSuggestions(q) {
    try {
        if (await checkBackend()) {
            const r = await fetch(`/api/suggest?q=${encodeURIComponent(q)}`, { signal: AbortSignal.timeout(2000) });
            const items = await r.json();
            renderSuggestions(items);
            return;
        }
    } catch { /* fallthrough */ }
    // Local fallback
    const items = Object.values(MOCK_DATA)
        .filter(d => d.trainNo.startsWith(q))
        .slice(0, 6)
        .map(d => ({
            trainNo: d.trainNo, type: d.type,
            fromName: d.stops[0].station,
            toName: d.stops[d.stops.length - 1].station,
        }));
    renderSuggestions(items);
}

function renderSuggestions(items) {
    if (!items.length) { hideSuggestions(); return; }
    suggestionsEl.innerHTML = items.map(it => `
    <div class="suggestion-item" onclick="quickSearch('${it.trainNo}')"
         tabindex="0" onkeydown="if(event.key==='Enter')quickSearch('${it.trainNo}')">
      <span class="sugg-no sugg-type-${it.type || 'G'}">${it.trainNo}</span>
      <span class="sugg-route">${it.fromName} → ${it.toName}</span>
    </div>`).join('');
    suggestionsEl.classList.add('visible');
}
function hideSuggestions() {
    suggestionsEl.classList.remove('visible');
    setTimeout(() => { suggestionsEl.innerHTML = ''; }, 180);
}

// ── 快捷查询 ──────────────────────────────────────────────────────────
function quickSearch(no) {
    trainInput.value = no;
    hideSuggestions();
    searchTrain();
}

// ── 主查询 ────────────────────────────────────────────────────────────
async function searchTrain() {
    const raw = trainInput.value.trim().toUpperCase();
    if (!raw) { showError('请输入车次编号'); return; }
    const date = dateInput.value || new Date().toISOString().slice(0, 10);

    hideSuggestions();
    showSkeleton();
    setSearching(true);

    try {
        // 1. 尝试后端
        if (await checkBackend()) {
            const r = await fetch(`/api/train/${encodeURIComponent(raw)}?date=${date}`,
                { signal: AbortSignal.timeout(12000) });
            if (r.ok) {
                const data = await r.json();
                renderResult(data, date);
                updateBadge(data.isLive ? 'live' : 'demo');
                return;
            }
        }
        // 2. 本地 Mock 数据
        const mock = MOCK_DATA[raw];
        if (mock) {
            renderResult({ ...mock, date }, date);
            updateBadge('demo');
        } else {
            showNotFound(raw);
            updateBadge(null);
        }
    } catch (err) {
        // 后端超时等异常 → 直接走 mock
        const mock = MOCK_DATA[raw];
        if (mock) {
            renderResult({ ...mock, date }, date);
            updateBadge('demo');
        } else {
            showNotFound(raw);
            updateBadge(null);
        }
    } finally {
        setSearching(false);
    }
}

function setSearching(on) {
    searchBtn.disabled = on;
    searchBtn.textContent = on ? '查询中…' : '查询';
}

// ── 骨架屏 ────────────────────────────────────────────────────────────
function showSkeleton() {
    resultArea.innerHTML = `
    <div class="skeleton-card">
      <div class="skel-header">
        <div class="skel-line skel-badge skeleton"></div>
        <div class="skel-line skel-title skeleton"></div>
      </div>
      <div class="skel-summary">
        <div class="skel-line skel-time skeleton"></div>
        <div class="skel-mid">
          <div class="skel-line skel-mid-line skeleton"></div>
          <div class="skel-line skel-mid-line skeleton" style="width:60%"></div>
        </div>
        <div class="skel-line skel-time skeleton"></div>
      </div>
      <div class="skel-stops">
        ${[1, 2, 3, 4].map(() => `
          <div class="skel-stop">
            <div class="skel-line skel-dep skeleton"></div>
            <div class="skel-line skel-dot skeleton"></div>
            <div class="skel-line skel-name skeleton"></div>
          </div>`).join('')}
      </div>
    </div>`;
}

// ── 顶部来源徽章 ──────────────────────────────────────────────────────
function updateBadge(type) {
    if (!type) { dataBadge.style.display = 'none'; return; }
    dataBadge.style.display = 'flex';
    if (type === 'live') {
        dataBadge.className = 'header-badge live';
        dataBadge.innerHTML = '<span class="header-badge-dot"></span>实时数据';
    } else {
        dataBadge.className = 'header-badge demo';
        dataBadge.innerHTML = '<span class="header-badge-dot"></span>演示数据';
    }
}

// ── 渲染结果 ──────────────────────────────────────────────────────────
const TYPE_LABEL = { G: '高铁', D: '动车', C: '城际', Z: '直达', T: '特快', K: '快速' };

function renderResult(data, date) {
    const stops = data.stops;
    const origin = stops[0];
    const dest = stops[stops.length - 1];
    const typeLabel = TYPE_LABEL[data.type] || data.type;

    const stopsHTML = stops.map((s, i) => {
        const isFirst = i === 0, isLast = i === stops.length - 1;
        const dot = isFirst ? 'dot-start' : isLast ? 'dot-end' : 'dot-mid';
        return `
      <div class="stop-row${isFirst ? ' stop-first' : ''}${isLast ? ' stop-last' : ''}">
        <div class="stop-time-col">
          ${s.arrival && s.arrival !== '--' ? `<span class="stop-arr">${s.arrival}</span>` : ''}
          <span class="stop-dep">${s.departure && s.departure !== '--' ? s.departure : (s.arrival || '--')}</span>
        </div>
        <div class="stop-track">
          <div class="stop-${dot}"></div>
          ${!isLast ? '<div class="stop-line"></div>' : ''}
        </div>
        <div class="stop-info-col">
          <span class="stop-name${isFirst || isLast ? ' stop-name-major' : ''}">${s.station}</span>
          ${s.stopDuration ? `<span class="stop-duration">停${s.stopDuration}</span>` : ''}
          ${isFirst ? '<span class="stop-badge badge-start">始发</span>' : ''}
          ${isLast ? '<span class="stop-badge badge-end">终点</span>' : ''}
        </div>
      </div>`;
    }).join('');

    const livePill = data.isLive
        ? '<span class="live-pill"><span class="live-pill-dot"></span>实时</span>'
        : '<span class="demo-pill">演示</span>';
    const dateTxt = date ? `<span class="date-chip">${date}</span>` : '';
    const depTime = origin.departure && origin.departure !== '--' ? origin.departure : origin.arrival;
    const arrTime = dest.arrival && dest.arrival !== '--' ? dest.arrival : dest.departure;

    resultArea.innerHTML = `
    <div class="result-card" id="resultCard">
      <div class="result-header">
        <div class="result-header-left">
          <div class="train-badge type-bg-${data.type}">
            <span class="train-type">${typeLabel}</span>
            <span class="train-no">${data.trainNo}</span>
          </div>
          <span class="train-name">${data.name}</span>
        </div>
        <div class="result-header-right">${livePill}${dateTxt}</div>
      </div>
      <div class="result-summary">
        <div class="summary-col">
          <span class="sum-time">${depTime}</span>
          <span class="sum-station">${origin.station}</span>
          <span class="sum-label">出发</span>
        </div>
        <div class="summary-mid">
          <span class="sum-duration">${data.duration}</span>
          <div class="sum-arrow">
            <div class="arrow-line"></div><span class="arrow-tip">▶</span>
          </div>
          <span class="sum-stops">${stops.length} 站</span>
        </div>
        <div class="summary-col">
          <span class="sum-time">${arrTime}</span>
          <span class="sum-station">${dest.station}</span>
          <span class="sum-label">到达</span>
        </div>
      </div>
      <div class="stops-section">
        <div class="stops-header">
          <span class="stops-title">经停站点</span>
          <span class="stops-count">${stops.length} 站</span>
        </div>
        <div class="stops-list">${stopsHTML}</div>
      </div>
    </div>`;

    requestAnimationFrame(() => requestAnimationFrame(() => {
        document.getElementById('resultCard')?.classList.add('visible');
    }));
}

// ── 错误状态 ──────────────────────────────────────────────────────────
function showError(msg) {
    resultArea.innerHTML = `<div class="msg-box msg-error">⚠️ ${msg}</div>`;
}
function showNotFound(q) {
    resultArea.innerHTML = `
    <div class="msg-box msg-notfound">
      <div class="nf-icon">🔎</div>
      <div class="nf-title">未找到车次 <strong>${q}</strong></div>
      <div class="nf-hint">请检查车次编号是否正确，或选择不同的出行日期。</div>
    </div>`;
}
