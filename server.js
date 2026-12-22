/**
 * 高铁查询 — 后端代理服务器
 * 爬取 12306 公开资源（无需登录/Cookie）并提供 REST API
 */

const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = 3001;

// ─── HTTP 请求头（模拟浏览器） ─────────────────────────────────────────────
const HEADERS = {
    'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    Referer: 'https://kyfw.12306.cn/',
    'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
    Accept: '*/*',
};

// ─── 内存缓存 ─────────────────────────────────────────────────────────────
let stationMap = null;      // 站名 → 电报码, e.g. { '北京南': 'VNP', ... }
let codeToName = null;      // 电报码 → 站名
let trainListCache = {};    // 车次号 → 内部信息, keyed by date
let trainListDateLoaded = null;

// ─── 1. 加载站名映射 ──────────────────────────────────────────────────────
async function loadStations() {
    if (stationMap) return stationMap;
    console.log('[12306] 加载站名数据...');

    const resp = await axios.get(
        'https://kyfw.12306.cn/otn/resources/js/framework/station_name.js',
        { headers: HEADERS, timeout: 15000 }
    );

    const raw = resp.data;
    const match = raw.match(/var station_names\s*=\s*'([^']+)'/);
    if (!match) throw new Error('无法解析 station_name.js');

    stationMap = {};
    codeToName = {};

    const parts = match[1].split('@').filter(Boolean);
    for (const part of parts) {
        const fields = part.split('|');
        if (fields.length >= 3) {
            const name = fields[1]; // 中文站名
            const code = fields[2]; // 三字电报码
            stationMap[name] = code;
            codeToName[code] = name;
        }
    }

    console.log(`[12306] 站名加载完毕，共 ${Object.keys(stationMap).length} 站`);
    return stationMap;
}

function parseTrainListEntry(train, type) {
    const rawCode = String(train.station_train_code || '').trim();
    const match = rawCode.match(/^([A-Z0-9]+)\(([^-]+)-([^)]+)\)$/i);

    const trainNo = match ? match[1].toUpperCase() : rawCode.toUpperCase();
    const fromStation = String(train.from_station_name || '').trim();
    const toStation = String(train.to_station_name || '').trim();
    const fromName = fromStation || (match ? match[2].trim() : '') || train.from_station_telecode;
    const toName = toStation || (match ? match[3].trim() : '') || train.to_station_telecode;

    return {
        trainNo,
        internalNo: train.train_no,
        fromCode: train.from_station_telecode,
        toCode: train.to_station_telecode,
        fromName,
        toName,
        type,
    };
}

// ─── 2. 加载车次列表 ───────────────────────────────────────────────────────
async function loadTrainList(date) {
    if (trainListDateLoaded === date && Object.keys(trainListCache).length > 0) {
        return trainListCache;
    }

    console.log(`[12306] 加载 ${date} 车次列表（文件较大，请稍候）...`);

    const resp = await axios.get(
        'https://kyfw.12306.cn/otn/resources/js/query/train_list.js',
        { headers: HEADERS, timeout: 60000 }
    );

    const text = resp.data;
    // 文件格式: var train_list = {"YYYY-MM-DD": {"G": [...], "D": [...], ...}, ...}
    const jsonMatch = text.match(/var train_list\s*=\s*(\{[\s\S]+?\})\s*;?\s*$/m);
    if (!jsonMatch) {
        // 尝试另一种格式
        throw new Error('无法解析 train_list.js');
    }

    let allDates;
    try {
        allDates = JSON.parse(jsonMatch[1]);
    } catch {
        throw new Error('train_list.js JSON 解析失败');
    }

    const availableDates = Object.keys(allDates);
    const targetDate = availableDates.includes(date) ? date : availableDates[0];
    if (!targetDate) throw new Error('没有可用的列车信息');

    const cache = {};
    const trainTypes = allDates[targetDate];

    for (const [type, trains] of Object.entries(trainTypes)) {
        for (const t of trains) {
            const entry = parseTrainListEntry(t, type);
            if (entry.trainNo) cache[entry.trainNo] = entry;
        }
    }

    trainListCache = cache;
    trainListDateLoaded = date;
    console.log(`[12306] 车次列表加载完毕，共 ${Object.keys(cache).length} 个车次`);
    return cache;
}

// ─── 3. 查询经停站 ─────────────────────────────────────────────────────────
async function queryStops(internalNo, fromCode, toCode, date) {
    const url =
        `https://kyfw.12306.cn/otn/czxx/queryByTrainNo` +
        `?train_no=${encodeURIComponent(internalNo)}` +
        `&from_station_telecode=${fromCode}` +
        `&to_station_telecode=${toCode}` +
        `&depart_date=${date}`;

    const resp = await axios.get(url, {
        headers: { ...HEADERS, Cookie: '' },
        timeout: 15000,
    });

    // 预期: { data: { data: [...stops] }, status: true }
    if (!resp.data?.data?.data) throw new Error('经停数据格式异常');
    return resp.data.data.data;
}

// ─── 增强版模拟数据（降级用） ──────────────────────────────────────────────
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
    G100: {
        trainNo: 'G100', type: 'G', name: '高速动车组', isLive: false,
        departureTime: '08:30', arrivalTime: '15:55', duration: '7小时25分',
        stops: [
            { station: '广州南', arrival: '--', departure: '08:30', stopDuration: '' },
            { station: '长沙南', arrival: '09:55', departure: '09:58', stopDuration: '3分' },
            { station: '武汉', arrival: '11:10', departure: '11:14', stopDuration: '4分' },
            { station: '郑州东', arrival: '12:30', departure: '12:34', stopDuration: '4分' },
            { station: '石家庄', arrival: '13:52', departure: '13:56', stopDuration: '4分' },
            { station: '北京西', arrival: '15:55', departure: '--', stopDuration: '' },
        ],
    },
    D301: {
        trainNo: 'D301', type: 'D', name: '动车组', isLive: false,
        departureTime: '07:45', arrivalTime: '14:10', duration: '6小时25分',
        stops: [
            { station: '上海虹桥', arrival: '--', departure: '07:45', stopDuration: '' },
            { station: '杭州东', arrival: '08:30', departure: '08:33', stopDuration: '3分' },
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
            { station: '石家庄', arrival: '07:52', departure: '07:56', stopDuration: '4分' },
            { station: '郑州', arrival: '09:50', departure: '09:54', stopDuration: '4分' },
            { station: '武汉', arrival: '11:48', departure: '--', stopDuration: '' },
        ],
    },
    C101: {
        trainNo: 'C101', type: 'C', name: '城际高铁', isLive: false,
        departureTime: '07:00', arrivalTime: '08:28', duration: '1小时28分',
        stops: [
            { station: '北京南', arrival: '--', departure: '07:00', stopDuration: '' },
            { station: '固安东', arrival: '07:24', departure: '07:26', stopDuration: '2分' },
            { station: '雄安', arrival: '08:05', departure: '08:07', stopDuration: '2分' },
            { station: '天津西', arrival: '08:28', departure: '--', stopDuration: '' },
        ],
    },
    G565: {
        trainNo: 'G565', type: 'G', name: '高速动车组', isLive: false,
        departureTime: '09:18', arrivalTime: '16:42', duration: '7小时24分',
        stops: [
            { station: '西安北', arrival: '--', departure: '09:18', stopDuration: '' },
            { station: '郑州东', arrival: '11:20', departure: '11:24', stopDuration: '4分' },
            { station: '南京南', arrival: '14:02', departure: '14:05', stopDuration: '3分' },
            { station: '上海虹桥', arrival: '15:20', departure: '15:23', stopDuration: '3分' },
            { station: '宁波', arrival: '16:42', departure: '--', stopDuration: '' },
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
};

// ─── 工具函数：将 czxx 响应格式化为统一格式 ─────────────────────────────
function formatStops(rawStops, codeToNameMap) {
    return rawStops.map((s) => ({
        station: s.station_name,
        arrival: s.arrive_time === '----' || s.arrive_time === '---' ? '--' : s.arrive_time,
        departure: s.start_time === '----' || s.start_time === '---' ? '--' : s.start_time,
        stopDuration: s.stopover_time === '----' || !s.stopover_time ? '' : `${s.stopover_time}分`,
    }));
}

function calcDuration(dep, arr) {
    const [dh, dm] = dep.split(':').map(Number);
    let [ah, am] = arr.split(':').map(Number);
    if (ah < dh) ah += 24;
    const total = (ah * 60 + am) - (dh * 60 + dm);
    const h = Math.floor(total / 60);
    const m = total % 60;
    return `${h}小时${m > 0 ? m + '分' : ''}`;
}

function guessType(trainNo) {
    if (trainNo.startsWith('G')) return 'G';
    if (trainNo.startsWith('D')) return 'D';
    if (trainNo.startsWith('C')) return 'C';
    if (trainNo.startsWith('Z')) return 'Z';
    if (trainNo.startsWith('T')) return 'T';
    return 'K';
}

// ─── API 路由 ──────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname)));

// GET /api/train/:trainNo?date=YYYY-MM-DD
app.get('/api/train/:trainNo', async (req, res) => {
    const trainNo = req.params.trainNo.toUpperCase().trim();
    const date = req.query.date || new Date().toISOString().slice(0, 10);

    console.log(`\n[API] 查询车次 ${trainNo} | 日期 ${date}`);

    // ── 尝试爬取实时数据 ──
    try {
        await loadStations();
        const trainList = await loadTrainList(date);

        const info = trainList[trainNo];
        if (!info) {
            // 车次当日不存在，检查 mock
            if (MOCK_DATA[trainNo]) {
                return res.json(MOCK_DATA[trainNo]);
            }
            return res.status(404).json({ error: `未找到车次 ${trainNo}，请确认车次号和日期` });
        }

        // 查询经停
        const rawStops = await queryStops(info.internalNo, info.fromCode, info.toCode, date);
        const stops = formatStops(rawStops, codeToName);

        const origin = stops[0];
        const dest = stops[stops.length - 1];
        const depTime = origin.departure !== '--' ? origin.departure : '??:??';
        const arrTime = dest.arrival !== '--' ? dest.arrival : '??:??';

        const result = {
            trainNo,
            type: info.type || guessType(trainNo),
            name: info.type === 'G' ? '高速动车组' : info.type === 'D' ? '动车组' : info.type === 'C' ? '城际高铁' : '列车',
            isLive: true,
            date,
            departureTime: depTime,
            arrivalTime: arrTime,
            duration: (depTime !== '??:??' && arrTime !== '??:??') ? calcDuration(depTime, arrTime) : '--',
            stops,
        };

        console.log(`[API] ✅ 实时数据返回：${trainNo}，${stops.length} 站`);
        return res.json(result);

    } catch (err) {
        console.warn(`[API] 实时数据失败（${err.message}），降级至模拟数据`);

        if (MOCK_DATA[trainNo]) {
            return res.json(MOCK_DATA[trainNo]);
        }

        return res.status(404).json({
            error: `未找到车次 ${trainNo}`,
            detail: '实时数据获取失败，且无对应演示数据',
        });
    }
});

// GET /api/suggest?q=XX
app.get('/api/suggest', async (req, res) => {
    const q = (req.query.q || '').toUpperCase().trim();
    if (!q) return res.json([]);

    // 尝试从实时车次列表中搜索
    let suggestions = [];
    const date = new Date().toISOString().slice(0, 10);

    if (Object.keys(trainListCache).length > 0) {
        suggestions = Object.entries(trainListCache)
            .filter(([code]) => code.startsWith(q))
            .slice(0, 8)
            .map(([code, info]) => ({
                trainNo: code,
                type: info.type,
                fromName: info.fromName,
                toName: info.toName,
            }));
    }

    // 如果实时数据少或不可用，补充模拟数据
    if (suggestions.length < 3) {
        const mockSuggs = Object.keys(MOCK_DATA)
            .filter((k) => k.startsWith(q) && !suggestions.find((s) => s.trainNo === k))
            .slice(0, 6 - suggestions.length)
            .map((k) => ({
                trainNo: k,
                type: MOCK_DATA[k].type,
                fromName: MOCK_DATA[k].stops[0].station,
                toName: MOCK_DATA[k].stops[MOCK_DATA[k].stops.length - 1].station,
            }));
        suggestions = [...suggestions, ...mockSuggs];
    }

    res.json(suggestions);
});

// ─── 启动 ────────────────────────────────────────────────────────────────
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`\n🚄 高铁查询服务已启动`);
        console.log(`   本地访问：http://localhost:${PORT}`);
        console.log(`   API 示例：http://localhost:${PORT}/api/train/G1\n`);

        // 预热：后台加载站名数据
        loadStations().catch((e) => console.warn('[预热] 站名加载失败:', e.message));
    });
}

module.exports = {
    app,
    parseTrainListEntry,
    formatStops,
    calcDuration,
    guessType,
    MOCK_DATA,
};
