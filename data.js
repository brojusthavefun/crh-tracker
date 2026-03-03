const TRAIN_DATA = {
  "G1": {
    trainNo: "G1",
    type: "G",
    name: "复兴号",
    departureTime: "09:00",
    arrivalTime: "13:48",
    duration: "4小时48分",
    stops: [
      { station: "北京南", arrival: "--",    departure: "09:00", duration: "0分" },
      { station: "济南西", arrival: "10:25", departure: "10:28", duration: "3分" },
      { station: "南京南", arrival: "12:03", departure: "12:06", duration: "3分" },
      { station: "上海虹桥", arrival: "13:48", departure: "--",  duration: "0分" },
    ]
  },
  "G7": {
    trainNo: "G7",
    type: "G",
    name: "复兴号",
    departureTime: "10:05",
    arrivalTime: "14:22",
    duration: "4小时17分",
    stops: [
      { station: "北京南", arrival: "--",    departure: "10:05", duration: "0分" },
      { station: "天津南", arrival: "10:30", departure: "10:33", duration: "3分" },
      { station: "济南西", arrival: "11:27", departure: "11:30", duration: "3分" },
      { station: "徐州东", arrival: "12:18", departure: "12:20", duration: "2分" },
      { station: "南京南", arrival: "13:10", departure: "13:13", duration: "3分" },
      { station: "无锡东", arrival: "13:50", departure: "13:52", duration: "2分" },
      { station: "上海虹桥", arrival: "14:22", departure: "--",  duration: "0分" },
    ]
  },
  "G100": {
    trainNo: "G100",
    type: "G",
    name: "高速动车组",
    departureTime: "08:30",
    arrivalTime: "15:55",
    duration: "7小时25分",
    stops: [
      { station: "广州南", arrival: "--",    departure: "08:30", duration: "0分" },
      { station: "长沙南", arrival: "09:55", departure: "09:58", duration: "3分" },
      { station: "武汉",   arrival: "11:10", departure: "11:14", duration: "4分" },
      { station: "郑州东", arrival: "12:30", departure: "12:34", duration: "4分" },
      { station: "石家庄", arrival: "13:52", departure: "13:56", duration: "4分" },
      { station: "保定东", arrival: "14:35", departure: "14:37", duration: "2分" },
      { station: "北京西", arrival: "15:55", departure: "--",    duration: "0分" },
    ]
  },
  "D301": {
    trainNo: "D301",
    type: "D",
    name: "动车组",
    departureTime: "07:45",
    arrivalTime: "14:10",
    duration: "6小时25分",
    stops: [
      { station: "上海虹桥", arrival: "--",    departure: "07:45", duration: "0分" },
      { station: "杭州东",   arrival: "08:30", departure: "08:33", duration: "3分" },
      { station: "金华",     arrival: "09:20", departure: "09:23", duration: "3分" },
      { station: "温州南",   arrival: "10:25", departure: "10:28", duration: "3分" },
      { station: "福州",     arrival: "12:05", departure: "12:09", duration: "4分" },
      { station: "厦门北",   arrival: "13:20", departure: "13:23", duration: "3分" },
      { station: "深圳北",   arrival: "14:10", departure: "--",    duration: "0分" },
    ]
  },
  "D101": {
    trainNo: "D101",
    type: "D",
    name: "动车组",
    departureTime: "06:30",
    arrivalTime: "11:48",
    duration: "5小时18分",
    stops: [
      { station: "北京",   arrival: "--",    departure: "06:30", duration: "0分" },
      { station: "保定",   arrival: "07:05", departure: "07:08", duration: "3分" },
      { station: "石家庄", arrival: "07:52", departure: "07:56", duration: "4分" },
      { station: "邢台",   arrival: "08:22", departure: "08:24", duration: "2分" },
      { station: "邯郸",   arrival: "08:45", departure: "08:48", duration: "3分" },
      { station: "安阳",   arrival: "09:05", departure: "09:07", duration: "2分" },
      { station: "郑州",   arrival: "09:50", departure: "09:54", duration: "4分" },
      { station: "许昌",   arrival: "10:18", departure: "10:20", duration: "2分" },
      { station: "漯河",   arrival: "10:38", departure: "10:40", duration: "2分" },
      { station: "驻马店", arrival: "11:00", departure: "11:02", duration: "2分" },
      { station: "武汉",   arrival: "11:48", departure: "--",    duration: "0分" },
    ]
  },
  "C101": {
    trainNo: "C101",
    type: "C",
    name: "城际高铁",
    departureTime: "07:00",
    arrivalTime: "08:28",
    duration: "1小时28分",
    stops: [
      { station: "北京南", arrival: "--",    departure: "07:00", duration: "0分" },
      { station: "固安东", arrival: "07:24", departure: "07:26", duration: "2分" },
      { station: "霸州北", arrival: "07:46", departure: "07:48", duration: "2分" },
      { station: "雄安",   arrival: "08:05", departure: "08:07", duration: "2分" },
      { station: "天津西", arrival: "08:28", departure: "--",    duration: "0分" },
    ]
  },
  "G565": {
    trainNo: "G565",
    type: "G",
    name: "高速动车组",
    departureTime: "09:18",
    arrivalTime: "16:42",
    duration: "7小时24分",
    stops: [
      { station: "西安北", arrival: "--",    departure: "09:18", duration: "0分" },
      { station: "潼关",   arrival: "09:50", departure: "09:52", duration: "2分" },
      { station: "洛阳龙门", arrival: "10:38", departure: "10:41", duration: "3分" },
      { station: "郑州东", arrival: "11:20", departure: "11:24", duration: "4分" },
      { station: "开封北", arrival: "11:42", departure: "11:44", duration: "2分" },
      { station: "商丘",   arrival: "12:15", departure: "12:18", duration: "3分" },
      { station: "徐州东", arrival: "12:55", departure: "12:58", duration: "3分" },
      { station: "南京南", arrival: "14:02", departure: "14:05", duration: "3分" },
      { station: "苏州北", arrival: "14:50", departure: "14:52", duration: "2分" },
      { station: "上海虹桥", arrival: "15:20", departure: "15:23", duration: "3分" },
      { station: "杭州东", arrival: "16:00", departure: "16:03", duration: "3分" },
      { station: "宁波",   arrival: "16:42", departure: "--",    duration: "0分" },
    ]
  },
  "G9": {
    trainNo: "G9",
    type: "G",
    name: "复兴号",
    departureTime: "13:00",
    arrivalTime: "17:48",
    duration: "4小时48分",
    stops: [
      { station: "北京南",  arrival: "--",    departure: "13:00", duration: "0分" },
      { station: "济南西",  arrival: "14:25", departure: "14:28", duration: "3分" },
      { station: "南京南",  arrival: "15:58", departure: "16:01", duration: "3分" },
      { station: "上海虹桥", arrival: "17:48", departure: "--",   duration: "0分" },
    ]
  }
};

const ALL_TRAIN_NUMBERS = Object.keys(TRAIN_DATA);

function searchTrainData(query) {
  query = query.trim().toUpperCase();
  if (!query) return null;

  // Exact match
  if (TRAIN_DATA[query]) return TRAIN_DATA[query];

  return null;
}

function getSuggestions(query) {
  query = query.trim().toUpperCase();
  if (!query) return [];
  return ALL_TRAIN_NUMBERS.filter(t => t.startsWith(query)).slice(0, 6);
}
