// CodePlayground v1.0：60 门可执行示例课程
const STAGES = [
  {
    "name": "初识代码",
    "mission": "金币计数器",
    "icon": "🪙"
  },
  {
    "name": "控制流",
    "mission": "闯关机器人",
    "icon": "🤖"
  },
  {
    "name": "数据结构",
    "mission": "冒险背包",
    "icon": "🎒"
  },
  {
    "name": "函数与抽象",
    "mission": "商店结账",
    "icon": "🧩"
  },
  {
    "name": "模块与对象",
    "mission": "宠物养成",
    "icon": "🐾"
  },
  {
    "name": "工程实践",
    "mission": "任务管理器",
    "icon": "🛠️"
  }
];
const LESSONS = {
  "python": [
    {
      "id": "py-v2-01",
      "title": "第一声 Hello",
      "time": "6 分钟",
      "stage": 0,
      "intro": "print() 把值显示在终端；字符串用引号包围。",
      "analogy": "在太空站按下通话按钮，屏幕显示你的问候。",
      "code": "print(\"你好，代码世界\")",
      "question": "屏幕显示什么？",
      "choices": [
        "你好，代码世界",
        "print(\"你好，代码世界\")",
        "什么都没有"
      ],
      "answer": 0,
      "hint": "print 输出括号里的值。",
      "explain": "引号标示字符串边界，本身不会输出。"
    },
    {
      "id": "py-01",
      "title": "宝箱里的变量",
      "time": "4 分钟",
      "intro": "变量像给物品贴上标签。Python 用等号把值绑定到名字，之后可以用名字读取或更新值。",
      "analogy": "你把 3 枚金币放进一个写着 coins 的宝箱，再放入 2 枚，标签不变，数量改变。",
      "code": "coins = 3\ncoins = coins + 2\nprint(coins)",
      "question": "终端会打印什么？",
      "choices": [
        "3",
        "5",
        "32"
      ],
      "answer": 1,
      "hint": "等号右侧先计算，再把结果绑定给左侧名字。",
      "explain": "coins 先是 3，更新为 3+2，所以打印 5。字符串拼接才可能得到 32。",
      "stage": 0
    },
    {
      "id": "py-v2-03",
      "title": "数字的运算",
      "time": "6 分钟",
      "stage": 0,
      "intro": "+、-、*、/ 与 // 代表不同的数字运算；// 是向下取整的整除。",
      "analogy": "7 枚金币平均分给 2 人，只看每人的完整枚数。",
      "code": "print(7 // 2)",
      "question": "输出多少？",
      "choices": [
        "3.5",
        "3",
        "4"
      ],
      "answer": 1,
      "hint": "// 不同于 /。",
      "explain": "7 // 2 = 3；7 / 2 = 3.5。负数整除也向下取整。"
    },
    {
      "id": "py-v2-04",
      "title": "文字与数字",
      "time": "6 分钟",
      "stage": 0,
      "intro": "str 把数值变成字符串；int 可将合法整数字符串转换为整数。",
      "analogy": "密码牌上的 12 是文字，计数器里的 12 是数值。",
      "code": "print(int(\"12\") + 3)",
      "question": "输出什么？",
      "choices": [
        "123",
        "15",
        "12"
      ],
      "answer": 1,
      "hint": "int(\"12\") 得到整数 12。",
      "explain": "转换后进行算术加法，所以为 15。"
    },
    {
      "id": "py-v2-05",
      "title": "字符串的拼接",
      "time": "6 分钟",
      "stage": 0,
      "intro": "用 + 拼接字符串，用 f-string 把表达式放进字符串。",
      "analogy": "把角色名和等级拼成一张身份卡。",
      "code": "name = \"小龙\"\nlv = 3\nprint(f\"{name} Lv.{lv}\")",
      "question": "身份卡是什么？",
      "choices": [
        "小龙 Lv.3",
        "name Lv.lv",
        "小龙 3 Lv."
      ],
      "answer": 0,
      "hint": "花括号里面是变量。",
      "explain": "f-string 依次插入 name 与 lv 的值。"
    },
    {
      "id": "py-02",
      "title": "岔路口的选择",
      "time": "5 分钟",
      "intro": "if 和 else 让程序根据条件选择路线。Python 的缩进表示哪几行属于分支。",
      "analogy": "游乐园身高达到 120 厘米才能坐过山车，否则去旋转木马。",
      "code": "height = 120\nif height >= 120:\n    print('过山车')\nelse:\n    print('旋转木马')",
      "question": "height 正好是 120 时，会去哪？",
      "choices": [
        "过山车",
        "旋转木马",
        "两个都去"
      ],
      "answer": 0,
      "hint": ">= 包括相等。",
      "explain": "120 >= 120 成立，只执行 if 的分支，不执行 else。",
      "stage": 1
    },
    {
      "id": "py-v2-07",
      "title": "多个条件",
      "time": "6 分钟",
      "stage": 1,
      "intro": "and 要两边为真，or 至少一边为真，not 反转布尔值。",
      "analogy": "秘密房间需要钥匙且有足够的能量。",
      "code": "key = True\nenergy = 4\nprint(key and energy >= 5)",
      "question": "输出什么？",
      "choices": [
        "True",
        "4",
        "False"
      ],
      "answer": 2,
      "hint": "4 并不大于等于 5。",
      "explain": "and 两侧必须为真，第二个条件不满足。"
    },
    {
      "id": "py-03",
      "title": "循环机器人",
      "time": "6 分钟",
      "intro": "for 循环让程序重复任务。range(n) 从 0 开始，不包括 n。",
      "analogy": "给机器人三张任务卡，它依次执行第 0、1、2 张，而不是第 3 张。",
      "code": "total = 0\nfor i in range(4):\n    total += i\nprint(total)",
      "question": "total 最后是多少？",
      "choices": [
        "4",
        "10",
        "6"
      ],
      "answer": 2,
      "hint": "把 0、1、2、3 加起来。",
      "explain": "range(4) 是 0,1,2,3，累加得到 6。下方实验室可以单步观察类似循环。",
      "stage": 1
    },
    {
      "id": "py-v2-09",
      "title": "直到任务完成",
      "time": "6 分钟",
      "stage": 1,
      "intro": "while 在条件成立时重复；务必让条件能够变化并结束。",
      "analogy": "水箱每轮减少 1 单位水，空了就停止。",
      "code": "water = 3\nwhile water > 0:\n    water -= 1\nprint(water)",
      "question": "最后剩几格水？",
      "choices": [
        "3",
        "1",
        "0"
      ],
      "answer": 2,
      "hint": "每次减少 1，直到不满足 >0。",
      "explain": "water 依次变成 2、1、0，循环结束。"
    },
    {
      "id": "py-v2-10",
      "title": "跳过与停止",
      "time": "6 分钟",
      "stage": 1,
      "intro": "continue 跳过当前轮，break 结束整个循环。",
      "analogy": "路上遇到障碍先绕过，找到宝藏立即停止。",
      "code": "for n in range(1, 6):\n    if n == 2:\n        continue\n    if n == 4:\n        break\n    print(n, end=\" \")",
      "question": "输出（忽略结尾空格）？",
      "choices": [
        "1 2 3",
        "1 3",
        "1 3 5"
      ],
      "answer": 1,
      "hint": "2 被跳过；4 触发 break。",
      "explain": "只有 1 与 3 到达 print；4 停止循环。"
    },
    {
      "id": "py-04",
      "title": "冒险背包",
      "time": "5 分钟",
      "intro": "列表把多个元素放在有顺序的容器里；索引从 0 开始。append 在末尾添加元素。",
      "analogy": "背包格子从 0 编号：第一格苹果，第二格钥匙，第三格地图。",
      "code": "bag = ['苹果', '钥匙']\nbag.append('地图')\nprint(bag[1])",
      "question": "背包的索引 1 取到什么？",
      "choices": [
        "苹果",
        "钥匙",
        "地图"
      ],
      "answer": 1,
      "hint": "索引 0 是第一项。",
      "explain": "append 添加地图到索引 2，索引 1 仍然是钥匙。",
      "stage": 2
    },
    {
      "id": "py-v2-12",
      "title": "切一段背包",
      "time": "6 分钟",
      "stage": 2,
      "intro": "切片 a[start:end] 包含起点、不含终点；负索引可从尾部计数。",
      "analogy": "从一排列车中取编号 1 到 2 的车厢。",
      "code": "a = [10, 20, 30, 40]\nprint(a[1:3])",
      "question": "输出什么？",
      "choices": [
        "[10, 20]",
        "[20, 30]",
        "[20, 30, 40]"
      ],
      "answer": 1,
      "hint": "索引 3 不被包含。",
      "explain": "只取索引 1 和 2。"
    },
    {
      "id": "py-v2-13",
      "title": "字典的查询",
      "time": "6 分钟",
      "stage": 2,
      "intro": "dict 保存键值对，可用键找到对应值；get 能提供默认值。",
      "analogy": "用物品名称作为钥匙查询仓库数量。",
      "code": "stock = {\"药水\": 3, \"金币\": 9}\nprint(stock.get(\"地图\", 0))",
      "question": "输出多少？",
      "choices": [
        "None",
        "报错",
        "0"
      ],
      "answer": 2,
      "hint": "get 的第二个参数是默认值。",
      "explain": "地图不存在，返回指定的 0。"
    },
    {
      "id": "py-v2-14",
      "title": "集合去重",
      "time": "6 分钟",
      "stage": 2,
      "intro": "set 保存独一无二的元素，不承诺固定迭代顺序。",
      "analogy": "重复收集相同徽章时，只记录一种徽章。",
      "code": "badges = {\"火\", \"冰\", \"火\"}\nprint(len(badges))",
      "question": "一共有多少种徽章？",
      "choices": [
        "3",
        "2",
        "1"
      ],
      "answer": 1,
      "hint": "相同元素只保存一次。",
      "explain": "集合里只有火和冰两种。"
    },
    {
      "id": "py-v2-15",
      "title": "列表推导式",
      "time": "6 分钟",
      "stage": 2,
      "intro": "列表推导式对可迭代对象逐项计算，也能通过 if 筛选元素。",
      "analogy": "工厂只保留偶数编号的零件，并将每个编号加倍。",
      "code": "print([x * 2 for x in range(6) if x % 2 == 0])",
      "question": "新列表是什么？",
      "choices": [
        "[0, 4, 8]",
        "[2, 4, 6]",
        "[0, 2, 4]"
      ],
      "answer": 0,
      "hint": "先取 0、2、4，再计算 x*2。",
      "explain": "每个偶数编号加倍，结果为 [0,4,8]。"
    },
    {
      "id": "py-05",
      "title": "魔法函数",
      "time": "6 分钟",
      "intro": "函数把重复工作打包，接收参数，用 return 返回结果。定义函数并不会立即执行函数体。",
      "analogy": "果汁机接收水果数量，加倍处理后输出对应的杯数。",
      "code": "def double(x):\n    return x * 2\n\nresult = double(7)\nprint(result)",
      "question": "double(7) 返回什么？",
      "choices": [
        "7",
        "14",
        "None"
      ],
      "answer": 1,
      "hint": "return 返回 x * 2。",
      "explain": "调用时 x 是 7，函数返回 14，result 保存返回值。",
      "stage": 3
    },
    {
      "id": "py-v2-17",
      "title": "函数的默认参数",
      "time": "6 分钟",
      "stage": 3,
      "intro": "默认参数让调用者省略某些值；显式传入时采用指定值。",
      "analogy": "咖啡默认一份糖，但顾客可以改成两份。",
      "code": "def price(cups, unit=5):\n    return cups * unit\nprint(price(3))",
      "question": "应付多少钱？",
      "choices": [
        "3",
        "15",
        "5"
      ],
      "answer": 1,
      "hint": "省略 unit 时等于 5。",
      "explain": "3×5=15。"
    },
    {
      "id": "py-v2-18",
      "title": "局部变量",
      "time": "6 分钟",
      "stage": 3,
      "intro": "函数参数和函数内赋值的局部变量通常不会改写外部同名变量。",
      "analogy": "每个房间有一个同名抽屉，但属于不同房间。",
      "code": "x = 10\ndef game():\n    x = 2\n    return x\ngame()\nprint(x)",
      "question": "外部 x 是多少？",
      "choices": [
        "2",
        "10",
        "None"
      ],
      "answer": 1,
      "hint": "game 中的 x 是局部变量。",
      "explain": "局部赋值未改动外部的 x。"
    },
    {
      "id": "py-v2-19",
      "title": "列表与共享对象",
      "time": "6 分钟",
      "stage": 3,
      "intro": "两个变量可以引用同一个可变对象；用 copy() 创建浅拷贝。",
      "analogy": "两个角色指向同一个背包，其中一个放入物品，另一个也能看到。",
      "code": "a = [1, 2]\nb = a\nb.append(3)\nprint(len(a))",
      "question": "a 的长度是多少？",
      "choices": [
        "2",
        "3",
        "1"
      ],
      "answer": 1,
      "hint": "赋值不是复制列表。",
      "explain": "a 和 b 指向同一列表，因此 a 长度变成 3。"
    },
    {
      "id": "py-v2-20",
      "title": "递归的小阶梯",
      "time": "6 分钟",
      "stage": 3,
      "intro": "递归通过调用自身解决更小的问题，必须有终止条件。",
      "analogy": "沿楼梯逐级向下走，走到第 0 级就停止。",
      "code": "def total(n):\n    if n == 0:\n        return 0\n    return n + total(n - 1)\nprint(total(4))",
      "question": "总和是多少？",
      "choices": [
        "4",
        "6",
        "10"
      ],
      "answer": 2,
      "hint": "4+3+2+1+0。",
      "explain": "递归逐层返回，合计 10。"
    },
    {
      "id": "py-v2-21",
      "title": "导入模块",
      "time": "6 分钟",
      "stage": 4,
      "intro": "import 使用已有模块，避免重复造轮子。",
      "analogy": "从工具箱借用平方根工具。",
      "code": "import math\nprint(math.isqrt(20))",
      "question": "输出多少？",
      "choices": [
        "4",
        "4.47",
        "5"
      ],
      "answer": 0,
      "hint": "isqrt 返回非负整数平方根的整数部分。",
      "explain": "4²≤20，5²>20，所以是 4。"
    },
    {
      "id": "py-v2-22",
      "title": "捕捉异常",
      "time": "6 分钟",
      "stage": 4,
      "intro": "try/except 处理预期的异常；只捕捉适合的异常类型。",
      "analogy": "数字门锁发现非数字输入时提示重试。",
      "code": "try:\n    print(int(\"abc\"))\nexcept ValueError:\n    print(\"请重试\")",
      "question": "输出什么？",
      "choices": [
        "abc",
        "0",
        "请重试"
      ],
      "answer": 2,
      "hint": "abc 不是合法的整数文本。",
      "explain": "int 引发 ValueError，执行 except。"
    },
    {
      "id": "py-v2-23",
      "title": "创建角色对象",
      "time": "6 分钟",
      "stage": 4,
      "intro": "类定义对象的属性和方法，__init__ 在创建对象时初始化。",
      "analogy": "每只宠物有自己的名字与能量。",
      "code": "class Pet:\n    def __init__(self, name):\n        self.name = name\np = Pet(\"团团\")\nprint(p.name)",
      "question": "输出什么？",
      "choices": [
        "Pet",
        "团团",
        "name"
      ],
      "answer": 1,
      "hint": "self.name 保存传入的名字。",
      "explain": "p 是 Pet 的实例，name 为 团团。"
    },
    {
      "id": "py-v2-24",
      "title": "方法改变状态",
      "time": "6 分钟",
      "stage": 4,
      "intro": "实例方法通过 self 访问并更新该对象的状态。",
      "analogy": "喂宠物会增加它自己的能量。",
      "code": "class Pet:\n    def __init__(self):\n        self.energy = 2\n    def feed(self):\n        self.energy += 3\np = Pet()\np.feed()\nprint(p.energy)",
      "question": "宠物能量多少？",
      "choices": [
        "2",
        "3",
        "5"
      ],
      "answer": 2,
      "hint": "初始 2，再增加 3。",
      "explain": "feed 更新该实例的 energy，结果 5。"
    },
    {
      "id": "py-v2-25",
      "title": "迭代器逐个取值",
      "time": "6 分钟",
      "stage": 4,
      "intro": "iter 创建迭代器，next 每次读取下一项；耗尽会引发 StopIteration。",
      "analogy": "抽卡器每抽一次就移动到下一张卡。",
      "code": "cards = iter([7, 9, 11])\nnext(cards)\nprint(next(cards))",
      "question": "第二次抽到什么？",
      "choices": [
        "7",
        "9",
        "11"
      ],
      "answer": 1,
      "hint": "第一次 next 已消耗 7。",
      "explain": "迭代器依次产生 7、9、11。"
    },
    {
      "id": "py-v2-26",
      "title": "文件与 with",
      "time": "6 分钟",
      "stage": 5,
      "intro": "with 管理资源，退出代码块时文件会关闭；示例用内存文本流安全演示。",
      "analogy": "借来的书用完归还，避免遗忘。",
      "code": "from io import StringIO\nwith StringIO(\"任务A\\n任务B\") as f:\n    print(f.readline().strip())",
      "question": "读取第一行是什么？",
      "choices": [
        "任务A",
        "任务B",
        "任务A任务B"
      ],
      "answer": 0,
      "hint": "readline 读一行，strip 去掉换行。",
      "explain": "文本流读取第一行后停在下一行起点。"
    },
    {
      "id": "py-v2-27",
      "title": "输入与输出",
      "time": "6 分钟",
      "stage": 5,
      "intro": "input() 返回字符串，解析输入后再计算；可用 split 处理空格分隔文本。",
      "analogy": "读入一行任务票据，拆成独立信息。",
      "code": "line = \"5 7\"\na, b = map(int, line.split())\nprint(a + b)",
      "question": "输出多少？",
      "choices": [
        "57",
        "12",
        "5 7"
      ],
      "answer": 1,
      "hint": "map(int, ...) 把两个字符串转成整数。",
      "explain": "5+7=12；实际程序可将 line 换成 input()。"
    },
    {
      "id": "py-v2-28",
      "title": "JSON 数据交换",
      "time": "6 分钟",
      "stage": 5,
      "intro": "json 模块把 JSON 字符串解析为 Python 对象，适合保存结构化数据。",
      "analogy": "任务清单按约定格式交给另一个程序。",
      "code": "import json\ntask = json.loads('{\"done\": true, \"points\": 8}')\nprint(task[\"points\"])",
      "question": "输出多少？",
      "choices": [
        "true",
        "8",
        "points"
      ],
      "answer": 1,
      "hint": "loads 返回字典。",
      "explain": "通过键 points 取得整数 8。"
    },
    {
      "id": "py-v2-29",
      "title": "用测试保护逻辑",
      "time": "6 分钟",
      "stage": 5,
      "intro": "断言可以在开发和测试中检查预期；不要把 assert 当外部输入的安全校验。",
      "analogy": "每次修改机器人前，先验证它仍能正确计数。",
      "code": "def add(a, b):\n    return a + b\nassert add(2, 3) == 5\nprint(\"通过\")",
      "question": "运行输出？",
      "choices": [
        "通过",
        "AssertionError",
        "5"
      ],
      "answer": 0,
      "hint": "2+3 等于 5。",
      "explain": "断言成立，程序继续执行。"
    },
    {
      "id": "py-v2-30",
      "title": "调试与入口",
      "time": "6 分钟",
      "stage": 5,
      "intro": "先用小输入复现，再检查中间值；if __name__ == \"__main__\" 控制直接运行入口。",
      "analogy": "把大故障缩小为一个按钮的最小复现。",
      "code": "def solve(n):\n    return n * (n + 1) // 2\nif __name__ == \"__main__\":\n    print(solve(5))",
      "question": "作为脚本运行时输出？",
      "choices": [
        "10",
        "15",
        "None"
      ],
      "answer": 1,
      "hint": "公式求 1 到 n 的和。",
      "explain": "直接运行脚本时进入 main 条件，5×6//2=15。"
    }
  ],
  "cpp": [
    {
      "id": "cpp-v2-01",
      "title": "第一声 Hello",
      "time": "6 分钟",
      "stage": 0,
      "intro": "main 是程序入口，std::cout 将值写入标准输出；语句通常以分号结尾。",
      "analogy": "打开工程实验室终端，向世界打招呼。",
      "code": "#include <iostream>\nint main() {\n    std::cout << \"Hello, C++\";\n}",
      "question": "输出什么？",
      "choices": [
        "Hello, C++",
        "std::cout",
        "没有输出"
      ],
      "answer": 0,
      "hint": "<< 把字符串送入输出流。",
      "explain": "字符串内容输出到终端，双引号不是输出的一部分。"
    },
    {
      "id": "cpp-01",
      "title": "有类型的工具箱",
      "time": "5 分钟",
      "intro": "C++ 的变量通常声明类型。int 存整数，double 存浮点数；整数相除会截断小数部分。",
      "analogy": "工具箱的格子有规定用途：整数格只能存完整件数，小数格可以存精确数量。",
      "code": "#include <iostream>\nint main() {\n    int a = 7, b = 2;\n    std::cout << a / b;\n}",
      "question": "这个程序输出多少？",
      "choices": [
        "3",
        "3.5",
        "4"
      ],
      "answer": 0,
      "hint": "两个操作数都是 int。",
      "explain": "整数相除向零截断，所以 7/2 的结果是 3；要得到 3.5，可使用浮点操作数。",
      "stage": 0
    },
    {
      "id": "cpp-v2-03",
      "title": "浮点与类型转换",
      "time": "6 分钟",
      "stage": 0,
      "intro": "把其中一个操作数显式转为 double，除法就使用浮点运算。",
      "analogy": "一块蛋糕分成小数份，而不是只数完整块。",
      "code": "#include <iostream>\nint main() {\n    int a = 7, b = 2;\n    std::cout << static_cast<double>(a) / b;\n}",
      "question": "输出是多少？",
      "choices": [
        "3",
        "7",
        "3.5"
      ],
      "answer": 2,
      "hint": "static_cast<double> 转换 a。",
      "explain": "浮点除法会保留 0.5。"
    },
    {
      "id": "cpp-v2-04",
      "title": "常量与运算优先级",
      "time": "6 分钟",
      "stage": 0,
      "intro": "const 表示不能通过该变量修改其值；乘法优先于加法。",
      "analogy": "单价固定，优惠券扣减总价。",
      "code": "#include <iostream>\nint main() {\n    const int price = 5;\n    int total = 2 + price * 3;\n    std::cout << total;\n}",
      "question": "total 是多少？",
      "choices": [
        "21",
        "17",
        "10"
      ],
      "answer": 1,
      "hint": "先算 price*3。",
      "explain": "2+15=17。"
    },
    {
      "id": "cpp-v2-05",
      "title": "字符串拼接",
      "time": "6 分钟",
      "stage": 0,
      "intro": "std::string 表示可操作的字符串对象，+ 可连接字符串。",
      "analogy": "把玩家名字与称号拼在一起。",
      "code": "#include <iostream>\n#include <string>\nint main() {\n    std::string name = \"小龙\";\n    std::cout << name + \"勇士\";\n}",
      "question": "输出什么？",
      "choices": [
        "小龙勇士",
        "勇士小龙",
        "小龙+勇士"
      ],
      "answer": 0,
      "hint": "连接顺序是左边再右边。",
      "explain": "std::string 的加法连接两个字符串。"
    },
    {
      "id": "cpp-02",
      "title": "守门员的规则",
      "time": "5 分钟",
      "intro": "if 判断布尔条件。&& 表示两个条件都成立；{} 括起一个代码块。",
      "analogy": "进房间要同时有钥匙和门票，缺一个就不能进入。",
      "code": "#include <iostream>\nint main() {\n    bool key = true, ticket = false;\n    if (key && ticket) {\n        std::cout << \"进入\";\n    } else {\n        std::cout << \"等待\";\n    }\n}",
      "question": "输出什么？",
      "choices": [
        "进入",
        "true",
        "等待"
      ],
      "answer": 2,
      "hint": "&& 要求左右两侧都是真。",
      "explain": "key 为 true、ticket 为 false，因此整个条件为 false，执行 else。",
      "stage": 1
    },
    {
      "id": "cpp-v2-07",
      "title": "多选岔路",
      "time": "6 分钟",
      "stage": 1,
      "intro": "switch 根据整数或枚举值选分支；break 防止继续执行下一分支。",
      "analogy": "按下电梯楼层按钮，只到对应楼层。",
      "code": "#include <iostream>\nint main() {\n    int floor = 2;\n    switch (floor) {\n    case 1: std::cout << \"地面\"; break;\n    case 2: std::cout << \"实验室\"; break;\n    default: std::cout << \"未知\";\n    }\n}",
      "question": "结果是什么？",
      "choices": [
        "地面",
        "实验室",
        "未知"
      ],
      "answer": 1,
      "hint": "case 2 与 floor 匹配。",
      "explain": "执行 case 2 并 break。"
    },
    {
      "id": "cpp-03",
      "title": "机械工厂的循环",
      "time": "6 分钟",
      "intro": "for 的三部分分别是初始化、继续条件和每轮更新。i++ 在每轮循环后让 i 增加 1。",
      "analogy": "传送带从编号 1 开始，每次送出一件，编号到 4 后停止。",
      "code": "#include <iostream>\nint main() {\n    int total = 0;\n    for (int i = 1; i <= 4; ++i) {\n        total += i;\n    }\n    std::cout << total;\n}",
      "question": "total 最后是多少？",
      "choices": [
        "6",
        "10",
        "4"
      ],
      "answer": 1,
      "hint": "循环包括 1、2、3、4。",
      "explain": "1+2+3+4=10。注意 <= 与 < 会改变循环次数。",
      "stage": 1
    },
    {
      "id": "cpp-v2-09",
      "title": "等待倒计时",
      "time": "6 分钟",
      "stage": 1,
      "intro": "while 在条件成立时执行代码块；当条件为 false 就退出。",
      "analogy": "喷泉倒计时每轮减少一秒。",
      "code": "#include <iostream>\nint main() {\n    int t = 3;\n    while (t > 0) { --t; }\n    std::cout << t;\n}",
      "question": "最后 t 是多少？",
      "choices": [
        "0",
        "1",
        "3"
      ],
      "answer": 0,
      "hint": "每轮递减，直到条件不成立。",
      "explain": "3→2→1→0，最后退出。"
    },
    {
      "id": "cpp-v2-10",
      "title": "跳过障碍",
      "time": "6 分钟",
      "stage": 1,
      "intro": "continue 跳过本轮剩余代码，break 退出循环。",
      "analogy": "巡逻机器人跳过坏格子，到目标停止。",
      "code": "#include <iostream>\nint main() {\n    for (int i=0; i<5; ++i) {\n        if (i == 1) continue;\n        if (i == 3) break;\n        std::cout << i << \" \";\n    }\n}",
      "question": "输出（忽略尾随空格）？",
      "choices": [
        "0 1 2",
        "0 2 4",
        "0 2"
      ],
      "answer": 2,
      "hint": "1 跳过，3 退出。",
      "explain": "只有 0 和 2 到达输出语句。"
    },
    {
      "id": "cpp-04",
      "title": "会长大的 vector",
      "time": "6 分钟",
      "intro": "std::vector 是动态数组，可以在末尾添加元素，用 size() 获取当前元素个数。",
      "analogy": "弹药箱能自动扩容，push_back 像追加一个格子。",
      "code": "#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> bag = {2, 4};\n    bag.push_back(8);\n    std::cout << bag.size();\n}",
      "question": "size() 返回多少？",
      "choices": [
        "8",
        "14",
        "3"
      ],
      "answer": 2,
      "hint": "size() 返回元素个数，不是最大值或和。",
      "explain": "添加后 vector 内有 2、4、8 共三个元素。",
      "stage": 2
    },
    {
      "id": "cpp-v2-12",
      "title": "固定长度数组",
      "time": "6 分钟",
      "stage": 2,
      "intro": "std::array 的长度在类型中指定；索引从 0 开始，避免越界访问。",
      "analogy": "三格道具架固定容量。",
      "code": "#include <iostream>\n#include <array>\nint main() {\n    std::array<int,3> a={2,4,6};\n    std::cout << a[2];\n}",
      "question": "输出什么？",
      "choices": [
        "2",
        "4",
        "6"
      ],
      "answer": 2,
      "hint": "索引 2 是第三项。",
      "explain": "a[2]=6。"
    },
    {
      "id": "cpp-v2-13",
      "title": "遍历容器",
      "time": "6 分钟",
      "stage": 2,
      "intro": "范围 for 可逐项访问容器，auto 根据表达式推导类型。",
      "analogy": "逐个统计冒险背包里的金币。",
      "code": "#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> a={1,3,5};\n    int total=0;\n    for (int x : a) total += x;\n    std::cout << total;\n}",
      "question": "总和是多少？",
      "choices": [
        "5",
        "9",
        "3"
      ],
      "answer": 1,
      "hint": "累加所有三个元素。",
      "explain": "1+3+5=9。"
    },
    {
      "id": "cpp-v2-14",
      "title": "映射与查找",
      "time": "6 分钟",
      "stage": 2,
      "intro": "std::map 以键关联值；find 适合检查键是否存在。",
      "analogy": "按道具名查询库存。",
      "code": "#include <iostream>\n#include <map>\n#include <string>\nint main() {\n    std::map<std::string,int> items={{\"potion\",3}};\n    std::cout << (items.find(\"map\") == items.end());\n}",
      "question": "输出多少？",
      "choices": [
        "0",
        "1",
        "3"
      ],
      "answer": 1,
      "hint": "没找到时 find 返回 end()。",
      "explain": "比较为 true，默认 cout 输出 1。"
    },
    {
      "id": "cpp-v2-15",
      "title": "排序与算法",
      "time": "6 分钟",
      "stage": 2,
      "intro": "std::sort 对范围排序；begin 与 end 形成左闭右开区间。",
      "analogy": "把乱序的卡片排成从小到大。",
      "code": "#include <iostream>\n#include <vector>\n#include <algorithm>\nint main() {\n    std::vector<int> a={8,2,5};\n    std::sort(a.begin(),a.end());\n    std::cout << a.front();\n}",
      "question": "排序后第一个元素？",
      "choices": [
        "8",
        "5",
        "2"
      ],
      "answer": 2,
      "hint": "默认升序排序。",
      "explain": "数组变为 2、5、8，front 为 2。"
    },
    {
      "id": "cpp-v2-16",
      "title": "函数字面参数",
      "time": "6 分钟",
      "stage": 3,
      "intro": "函数签名声明返回类型和参数类型；调用后可返回计算值。",
      "analogy": "结账机输入数量与单价，返回总价。",
      "code": "#include <iostream>\nint cost(int n,int p) { return n*p; }\nint main() {\n    std::cout << cost(3,4);\n}",
      "question": "输出多少？",
      "choices": [
        "7",
        "12",
        "34"
      ],
      "answer": 1,
      "hint": "数量×单价。",
      "explain": "cost 返回 3×4=12。"
    },
    {
      "id": "cpp-v2-17",
      "title": "同名函数的重载",
      "time": "6 分钟",
      "stage": 3,
      "intro": "C++ 可以为不同参数类型定义同名函数；编译器依据调用匹配签名。",
      "analogy": "两扇同名传送门分别运送整数和小数。",
      "code": "#include <iostream>\nconst char* kind(int) { return \"int\"; }\nconst char* kind(double) { return \"double\"; }\nint main() {\n    std::cout << kind(2.5);\n}",
      "question": "输出什么？",
      "choices": [
        "int",
        "double",
        "报错"
      ],
      "answer": 1,
      "hint": "2.5 的类型为 double。",
      "explain": "匹配 double 重载，返回 double。"
    },
    {
      "id": "cpp-05",
      "title": "引用的秘密",
      "time": "7 分钟",
      "intro": "引用是现有对象的别名。定义引用时需要绑定对象，之后通过引用赋值会改动原对象。",
      "analogy": "同一个宝箱有两个标签，通过任意标签都能拿到同一个宝箱。",
      "code": "#include <iostream>\nint main() {\n    int x = 5;\n    int& alias = x;\n    alias += 3;\n    std::cout << x;\n}",
      "question": "x 最后是多少？",
      "choices": [
        "5",
        "8",
        "3"
      ],
      "answer": 1,
      "hint": "alias 和 x 指向同一个对象。",
      "explain": "alias 不是 x 的拷贝；对 alias 加 3 就是对 x 加 3，结果 8。",
      "stage": 3
    },
    {
      "id": "cpp-v2-19",
      "title": "const 引用",
      "time": "6 分钟",
      "stage": 3,
      "intro": "const T& 可避免复制且禁止通过该引用修改对象。",
      "analogy": "只读借阅书本，不必复印，也不能涂改。",
      "code": "#include <iostream>\n#include <string>\nstd::size_t length(const std::string& s) { return s.size(); }\nint main() {\n    std::string name=\"hero\";\n    std::cout << length(name);\n}",
      "question": "输出多少？",
      "choices": [
        "4",
        "1",
        "0"
      ],
      "answer": 0,
      "hint": "hero 有 4 个字符。",
      "explain": "引用避免复制，length 返回 size()。"
    },
    {
      "id": "cpp-v2-20",
      "title": "指针与解引用",
      "time": "6 分钟",
      "stage": 3,
      "intro": "指针保存地址；*p 访问指向的对象。必须确保有效且不悬空。",
      "analogy": "藏宝图写着宝箱地址，按地址找到金币。",
      "code": "#include <iostream>\nint main() {\n    int coins=6;\n    int* p=&coins;\n    *p += 2;\n    std::cout << coins;\n}",
      "question": "coins 现在多少？",
      "choices": [
        "6",
        "8",
        "2"
      ],
      "answer": 1,
      "hint": "*p 访问 coins 本身。",
      "explain": "通过有效指针更新原对象为 8。"
    },
    {
      "id": "cpp-v2-21",
      "title": "对象和类",
      "time": "6 分钟",
      "stage": 4,
      "intro": "class 封装数据与操作，构造函数初始化对象；public 控制接口可见性。",
      "analogy": "制造宠物时设置它的初始能量。",
      "code": "#include <iostream>\nclass Pet { int e; public: explicit Pet(int n):e(n){} int energy() const {return e;} };\nint main() {\n    Pet p(3);\n    std::cout << p.energy();\n}",
      "question": "输出多少？",
      "choices": [
        "0",
        "3",
        "Pet"
      ],
      "answer": 1,
      "hint": "构造函数初始化 e。",
      "explain": "energy() 通过公开方法返回该对象的状态。"
    },
    {
      "id": "cpp-v2-22",
      "title": "生命周期与析构",
      "time": "6 分钟",
      "stage": 4,
      "intro": "对象离开作用域时析构函数自动运行。RAII 将资源释放与对象生命周期绑定。",
      "analogy": "离开房间时自动归还门卡。",
      "code": "#include <iostream>\nstruct Guard { ~Guard() {std::cout << \"归还\";} };\nint main() {\n    { Guard g; std::cout << \"用\"; }\n    std::cout << \"完\";\n}",
      "question": "输出顺序？",
      "choices": [
        "用完归还",
        "归还用完",
        "用归还完"
      ],
      "answer": 2,
      "hint": "内部作用域结束时 g 析构。",
      "explain": "先用，再离开作用域输出归还，最后输出完。"
    },
    {
      "id": "cpp-v2-23",
      "title": "独占所有权",
      "time": "6 分钟",
      "stage": 4,
      "intro": "std::unique_ptr 表达独占所有权；离开作用域自动释放对象，不可复制。",
      "analogy": "一把只有一个合法持有者的钥匙。",
      "code": "#include <iostream>\n#include <memory>\nint main() {\n    auto p=std::make_unique<int>(9);\n    std::cout << *p;\n}",
      "question": "输出多少？",
      "choices": [
        "9",
        "0",
        "地址"
      ],
      "answer": 0,
      "hint": "*p 访问被管理的 int。",
      "explain": "unique_ptr 管理一个值为 9 的整数对象。"
    },
    {
      "id": "cpp-v2-24",
      "title": "泛型工具",
      "time": "6 分钟",
      "stage": 4,
      "intro": "函数模板根据实际参数类型实例化，实现可复用的算法。",
      "analogy": "同一个比较器能比较不同尺寸的物品。",
      "code": "#include <iostream>\ntemplate<class T> T larger(T a,T b){return a < b ? b : a;}\nint main() {\n    std::cout << larger(3,7);\n}",
      "question": "输出多少？",
      "choices": [
        "3",
        "10",
        "7"
      ],
      "answer": 2,
      "hint": "返回 a 和 b 中较大者。",
      "explain": "T 推导为 int，7 更大。"
    },
    {
      "id": "cpp-v2-25",
      "title": "异常处理",
      "time": "6 分钟",
      "stage": 4,
      "intro": "throw 抛出异常，catch 处理指定异常类型；RAII 对象在栈展开时会正常析构。",
      "analogy": "机器发现无效值，转去错误处理通道。",
      "code": "#include <iostream>\n#include <stdexcept>\nint main() {\n    try {\n        throw std::runtime_error(\"bad\");\n    } catch (const std::runtime_error&) {\n        std::cout << \"已处理\";\n    }\n}",
      "question": "输出什么？",
      "choices": [
        "bad",
        "已处理",
        "没有输出"
      ],
      "answer": 1,
      "hint": "catch 类型匹配。",
      "explain": "异常由 catch 捕捉，打印 已处理。"
    },
    {
      "id": "cpp-v2-26",
      "title": "输入与解析",
      "time": "6 分钟",
      "stage": 5,
      "intro": "std::cin 或输入流可按空白读取；示例用 istringstream 提供可复现输入。",
      "analogy": "终端收到两个整数，分别取出后相加。",
      "code": "#include <iostream>\n#include <sstream>\nint main() {\n    std::istringstream in(\"6 8\");\n    int a,b; in >> a >> b;\n    std::cout << a+b;\n}",
      "question": "输出多少？",
      "choices": [
        "68",
        "14",
        "6 8"
      ],
      "answer": 1,
      "hint": "两个 int 被分别读取。",
      "explain": "6+8=14。"
    },
    {
      "id": "cpp-v2-27",
      "title": "文件与流式读取",
      "time": "6 分钟",
      "stage": 5,
      "intro": "std::getline 按行读取文本；实际文件可用 ifstream，并检查打开是否成功。",
      "analogy": "按行读取任务清单。",
      "code": "#include <iostream>\n#include <sstream>\n#include <string>\nint main() {\n    std::istringstream in(\"alpha\\nbeta\");\n    std::string line;\n    std::getline(in,line);\n    std::cout << line;\n}",
      "question": "读取什么？",
      "choices": [
        "alpha",
        "beta",
        "alpha beta"
      ],
      "answer": 0,
      "hint": "getline 读取第一行。",
      "explain": "读到换行即结束第一行。"
    },
    {
      "id": "cpp-v2-28",
      "title": "独立函数与单元测试",
      "time": "6 分钟",
      "stage": 5,
      "intro": "用小输入验证一个函数，断言适合开发期检查。NDEBUG 可能禁用 assert。",
      "analogy": "每次更新机器零件前复测最小功能。",
      "code": "#include <iostream>\n#include <cassert>\nint sum(int a,int b) {return a+b;}\nint main() {\n    assert(sum(2,3)==5);\n    std::cout << \"通过\";\n}",
      "question": "输出什么？",
      "choices": [
        "5",
        "通过",
        "Assertion error"
      ],
      "answer": 1,
      "hint": "sum(2,3) 是 5。",
      "explain": "断言成立，执行后续输出。"
    },
    {
      "id": "cpp-v2-29",
      "title": "编译与源文件",
      "time": "6 分钟",
      "stage": 5,
      "intro": "声明告诉编译器函数签名，定义提供实现；链接阶段解析符号。",
      "analogy": "组装零件前先看接口说明。",
      "code": "#include <iostream>\nint twice(int);\nint twice(int x){return 2*x;}\nint main() {\n    std::cout << twice(4);\n}",
      "question": "输出多少？",
      "choices": [
        "4",
        "8",
        "编译失败"
      ],
      "answer": 1,
      "hint": "定义与声明签名一致。",
      "explain": "twice 返回 2*x，可以正常编译链接。"
    },
    {
      "id": "cpp-v2-30",
      "title": "调试边界条件",
      "time": "6 分钟",
      "stage": 5,
      "intro": "先跑空集合、单元素与常规输入。不要使用越界索引或解引用空指针。",
      "analogy": "电梯只有一层时也必须正常工作。",
      "code": "#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> a;\n    if (a.empty()) std::cout << \"空\";\n    else std::cout << a.front();\n}",
      "question": "空容器时输出？",
      "choices": [
        "空",
        "0",
        "未定义行为"
      ],
      "answer": 0,
      "hint": "empty() 为真，不调用 front()。",
      "explain": "有边界保护，因此输出 空。"
    }
  ]
};
if(typeof module !== "undefined") module.exports = LESSONS;
