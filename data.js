/* Another Round - 预设酒类与品牌数据（由 scripts/build_assets.py 生成） */
const CATEGORIES = [
  {
    "id": "baijiu",
    "name": "白酒",
    "color": "#B98A48",
    "unit": "两",
    "factor": 50,
    "hint": "1 两 = 50 ml"
  },
  {
    "id": "beer",
    "name": "啤酒",
    "color": "#D9A62E",
    "unit": "ml",
    "factor": 1,
    "hint": "按毫升原值"
  },
  {
    "id": "whisky",
    "name": "威士忌/烈酒",
    "color": "#A9632F",
    "unit": "杯",
    "factor": 45,
    "hint": "1 杯 = 45 ml"
  },
  {
    "id": "cocktail",
    "name": "鸡尾酒",
    "color": "#C96F7B",
    "unit": "杯",
    "factor": 180,
    "hint": "1 杯 = 180 ml"
  },
  {
    "id": "wine",
    "name": "葡萄酒",
    "color": "#8E4A5B",
    "unit": "ml",
    "factor": 1,
    "hint": "按毫升原值"
  },
  {
    "id": "huangjiu",
    "name": "黄酒/米酒",
    "color": "#C08A3E",
    "unit": "ml",
    "factor": 1,
    "hint": "按毫升原值"
  },
  {
    "id": "sake",
    "name": "清酒",
    "color": "#7C9BA1",
    "unit": "ml",
    "factor": 1,
    "hint": "按毫升原值"
  },
  {
    "id": "other",
    "name": "其他",
    "color": "#9A9287",
    "unit": "ml",
    "factor": 1,
    "hint": "按毫升原值"
  }
];

const BRANDS = [
  {
    "id": "b01",
    "cat": "baijiu",
    "name": "古井原浆",
    "img": "assets/brands/b01.webp"
  },
  {
    "id": "b02",
    "cat": "baijiu",
    "name": "迎驾洞藏",
    "img": "assets/brands/b02.webp"
  },
  {
    "id": "b03",
    "cat": "baijiu",
    "name": "口子窖",
    "img": "assets/brands/b03.webp"
  },
  {
    "id": "b04",
    "cat": "baijiu",
    "name": "青花汾",
    "img": "assets/brands/b04.webp"
  },
  {
    "id": "b05",
    "cat": "baijiu",
    "name": "五粮液",
    "img": "assets/brands/b05.webp"
  },
  {
    "id": "b06",
    "cat": "baijiu",
    "name": "习酒",
    "img": "assets/brands/b06.webp"
  },
  {
    "id": "b07",
    "cat": "baijiu",
    "name": "红花郎",
    "img": "assets/brands/b07.webp"
  },
  {
    "id": "b08",
    "cat": "baijiu",
    "name": "飞天茅台",
    "img": "assets/brands/b08.webp"
  },
  {
    "id": "b09",
    "cat": "baijiu",
    "name": "国窖1573",
    "img": "assets/brands/b09.webp"
  },
  {
    "id": "b10",
    "cat": "baijiu",
    "name": "剑南春",
    "img": "assets/brands/b10.webp"
  },
  {
    "id": "b11",
    "cat": "baijiu",
    "name": "洋河海之蓝",
    "img": "assets/brands/b11.webp"
  },
  {
    "id": "b12",
    "cat": "baijiu",
    "name": "水井坊",
    "img": "assets/brands/b12.webp"
  },
  {
    "id": "b13",
    "cat": "beer",
    "name": "朝日",
    "img": "assets/brands/b13.webp"
  },
  {
    "id": "b14",
    "cat": "beer",
    "name": "麒麟",
    "img": "assets/brands/b14.webp"
  },
  {
    "id": "b15",
    "cat": "beer",
    "name": "青岛白啤",
    "img": "assets/brands/b15.webp"
  },
  {
    "id": "b16",
    "cat": "beer",
    "name": "雪花勇闯天涯",
    "img": "assets/brands/b16.webp"
  },
  {
    "id": "b17",
    "cat": "beer",
    "name": "百威",
    "img": "assets/brands/b17.webp"
  },
  {
    "id": "b18",
    "cat": "beer",
    "name": "喜力",
    "img": "assets/brands/b18.webp"
  },
  {
    "id": "b19",
    "cat": "beer",
    "name": "科罗娜",
    "img": "assets/brands/b19.webp"
  },
  {
    "id": "b20",
    "cat": "beer",
    "name": "福佳白",
    "img": "assets/brands/b20.webp"
  },
  {
    "id": "b21",
    "cat": "whisky",
    "name": "芝华士",
    "img": "assets/brands/b21.webp"
  },
  {
    "id": "b22",
    "cat": "whisky",
    "name": "尊尼获加黑牌",
    "img": "assets/brands/b22.webp"
  },
  {
    "id": "b23",
    "cat": "whisky",
    "name": "麦卡伦",
    "img": "assets/brands/b23.webp"
  },
  {
    "id": "b24",
    "cat": "whisky",
    "name": "百龄坛",
    "img": "assets/brands/b24.webp"
  },
  {
    "id": "b25",
    "cat": "whisky",
    "name": "杰克丹尼",
    "img": "assets/brands/b25.webp"
  },
  {
    "id": "b26",
    "cat": "whisky",
    "name": "绝对伏特加",
    "img": "assets/brands/b26.webp"
  },
  {
    "id": "b27",
    "cat": "cocktail",
    "name": "莫吉托",
    "img": "assets/brands/b27.webp"
  },
  {
    "id": "b28",
    "cat": "cocktail",
    "name": "玛格丽特",
    "img": "assets/brands/b28.webp"
  },
  {
    "id": "b29",
    "cat": "cocktail",
    "name": "长岛冰茶",
    "img": "assets/brands/b29.webp"
  },
  {
    "id": "b30",
    "cat": "cocktail",
    "name": "内格罗尼",
    "img": "assets/brands/b30.webp"
  },
  {
    "id": "b31",
    "cat": "cocktail",
    "name": "Old Fashioned",
    "img": "assets/brands/b31.webp"
  },
  {
    "id": "b32",
    "cat": "cocktail",
    "name": "大都会",
    "img": "assets/brands/b32.webp"
  },
  {
    "id": "b33",
    "cat": "wine",
    "name": "张裕",
    "img": "assets/brands/b33.webp"
  },
  {
    "id": "b34",
    "cat": "wine",
    "name": "长城",
    "img": "assets/brands/b34.webp"
  },
  {
    "id": "b35",
    "cat": "wine",
    "name": "奔富",
    "img": "assets/brands/b35.webp"
  },
  {
    "id": "b36",
    "cat": "wine",
    "name": "黄尾袋鼠",
    "img": "assets/brands/b36.webp"
  },
  {
    "id": "b37",
    "cat": "wine",
    "name": "拉菲",
    "img": "assets/brands/b37.webp"
  },
  {
    "id": "b38",
    "cat": "huangjiu",
    "name": "古越龙山",
    "img": "assets/brands/b38.webp"
  },
  {
    "id": "b39",
    "cat": "huangjiu",
    "name": "会稽山",
    "img": "assets/brands/b39.webp"
  },
  {
    "id": "b40",
    "cat": "huangjiu",
    "name": "女儿红",
    "img": "assets/brands/b40.webp"
  },
  {
    "id": "b41",
    "cat": "huangjiu",
    "name": "石库门",
    "img": "assets/brands/b41.webp"
  },
  {
    "id": "b42",
    "cat": "sake",
    "name": "獭祭",
    "img": "assets/brands/b42.webp"
  },
  {
    "id": "b43",
    "cat": "sake",
    "name": "月桂冠",
    "img": "assets/brands/b43.webp"
  },
  {
    "id": "b44",
    "cat": "sake",
    "name": "白鹤",
    "img": "assets/brands/b44.webp"
  },
  {
    "id": "b45",
    "cat": "sake",
    "name": "菊正宗",
    "img": "assets/brands/b45.webp"
  },
  {
    "id": "b46",
    "cat": "other",
    "name": "通用酒杯",
    "img": "assets/brands/b46.webp"
  }
];
