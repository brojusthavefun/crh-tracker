const test = require('node:test');
const assert = require('node:assert/strict');

const {
    parseTrainListEntry,
    calcDuration,
    guessType,
    formatStops,
} = require('../server');

test('calcDuration calculates same-day duration', () => {
    assert.equal(calcDuration('09:00', '13:48'), '4小时48分');
});

test('calcDuration omits minutes when duration is an exact hour', () => {
    assert.equal(calcDuration('09:00', '11:00'), '2小时');
});

test('calcDuration handles cross-midnight arrival', () => {
    assert.equal(calcDuration('23:10', '01:25'), '2小时15分');
});

test('guessType identifies common train prefixes', () => {
    assert.equal(guessType('G1'), 'G');
    assert.equal(guessType('D301'), 'D');
    assert.equal(guessType('C101'), 'C');
    assert.equal(guessType('Z1'), 'Z');
    assert.equal(guessType('T109'), 'T');
    assert.equal(guessType('K100'), 'K');
});

test('formatStops normalizes 12306 stop fields', () => {
    const raw = [
        {
            station_name: '北京南',
            arrive_time: '----',
            start_time: '09:00',
            stopover_time: '----',
        },
        {
            station_name: '济南西',
            arrive_time: '10:25',
            start_time: '10:28',
            stopover_time: '3',
        },
        {
            station_name: '上海虹桥',
            arrive_time: '13:48',
            start_time: '---',
            stopover_time: '',
        },
    ];

    assert.deepEqual(formatStops(raw), [
        { station: '北京南', arrival: '--', departure: '09:00', stopDuration: '' },
        { station: '济南西', arrival: '10:25', departure: '10:28', stopDuration: '3分' },
        { station: '上海虹桥', arrival: '13:48', departure: '--', stopDuration: '' },
    ]);
});

test('parseTrainListEntry strips route suffix and extracts station names', () => {
    const entry = parseTrainListEntry(
        {
            station_train_code: 'G1(北京南-上海)',
            train_no: '24000000G10I',
            from_station_telecode: 'VNP',
            to_station_telecode: 'SHH',
        },
        'G'
    );

    assert.deepEqual(entry, {
        trainNo: 'G1',
        internalNo: '24000000G10I',
        fromCode: 'VNP',
        toCode: 'SHH',
        fromName: '北京南',
        toName: '上海',
        type: 'G',
    });
});

test('parseTrainListEntry handles plain train codes without route suffix', () => {
    const entry = parseTrainListEntry(
        {
            station_train_code: 'd301',
            train_no: '550000D30101',
            from_station_telecode: 'AOH',
            to_station_telecode: 'IOQ',
            from_station_name: '上海虹桥',
            to_station_name: '深圳北',
        },
        'D'
    );

    assert.deepEqual(entry, {
        trainNo: 'D301',
        internalNo: '550000D30101',
        fromCode: 'AOH',
        toCode: 'IOQ',
        fromName: '上海虹桥',
        toName: '深圳北',
        type: 'D',
    });
});

test('parseTrainListEntry trims whitespace in code and blank station names', () => {
    const entry = parseTrainListEntry(
        {
            station_train_code: '  g1( 北京南 - 上海 )  ',
            train_no: '24000000G10I',
            from_station_telecode: 'VNP',
            to_station_telecode: 'SHH',
            from_station_name: '   ',
            to_station_name: '',
        },
        'G'
    );

    assert.equal(entry.trainNo, 'G1');
    assert.equal(entry.fromName, '北京南');
    assert.equal(entry.toName, '上海');
});

test('parseTrainListEntry returns empty trainNo and falls back to telecode when code is missing', () => {
    const entry = parseTrainListEntry(
        {
            station_train_code: '   ',
            train_no: '000',
            from_station_telecode: 'VNP',
            to_station_telecode: 'SHH',
        },
        'G'
    );

    assert.equal(entry.trainNo, '');
    assert.equal(entry.fromName, 'VNP');
    assert.equal(entry.toName, 'SHH');
});
