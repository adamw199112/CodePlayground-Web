const PROJECTS = [
  {
    "id": "python-project-01",
    "language": "python",
    "stage": 0,
    "title": "金币计数器",
    "story": "你是冒险者，先领取初始金币，再完成奖励任务，最后购买补给。",
    "requirements": "读取三个非负整数 initial reward cost（均不超过 100000000），且 cost 不超过前两数之和。输出最终金币数。只输出一个整数。",
    "example": {
      "input": "10 7 4\n",
      "output": "13"
    },
    "starter": "initial, reward, cost = map(int, input().split())\n# TODO: 计算剩余金币\nprint(0)"
  },
  {
    "id": "cpp-project-01",
    "language": "cpp",
    "stage": 0,
    "title": "金币计数器",
    "story": "你是冒险者，先领取初始金币，再完成奖励任务，最后购买补给。",
    "requirements": "读取三个非负整数 initial reward cost（均不超过 100000000），且 cost 不超过前两数之和。输出最终金币数。只输出一个整数。",
    "example": {
      "input": "10 7 4\n",
      "output": "13"
    },
    "starter": "#include <iostream>\nint main() {\n    int initial, reward, cost;\n    std::cin >> initial >> reward >> cost;\n    // TODO: 计算剩余金币\n    std::cout << 0;\n}"
  },
  {
    "id": "python-project-02",
    "language": "python",
    "stage": 1,
    "title": "闯关机器人",
    "story": "机器人巡逻 1 到 N 号房间，每到 3 的倍数房间收集一次能量。",
    "requirements": "读取整数 N (0≤N≤10000)，输出 1 到 N 中所有 3 的倍数之和，N=0 时输出 0。",
    "example": {
      "input": "10\n",
      "output": "18"
    },
    "starter": "n = int(input())\ntotal = 0\n# TODO: 循环累加\nprint(total)"
  },
  {
    "id": "cpp-project-02",
    "language": "cpp",
    "stage": 1,
    "title": "闯关机器人",
    "story": "机器人巡逻 1 到 N 号房间，每到 3 的倍数房间收集一次能量。",
    "requirements": "读取整数 N (0≤N≤10000)，输出 1 到 N 中所有 3 的倍数之和，N=0 时输出 0。",
    "example": {
      "input": "10\n",
      "output": "18"
    },
    "starter": "#include <iostream>\nint main(){\n    int n, total=0; std::cin >> n;\n    // TODO: 循环累加\n    std::cout << total;\n}"
  },
  {
    "id": "python-project-03",
    "language": "python",
    "stage": 2,
    "title": "冒险背包",
    "story": "角色捡到一串道具编号，需要统计不重复的道具种类。",
    "requirements": "第一行 N (0≤N≤1000)，接下来 N 个整数道具 ID（空白分隔）。输出不同 ID 的数量。",
    "example": {
      "input": "6\n4 1 4 2 2 5\n",
      "output": "4"
    },
    "starter": "import sys\nvalues = list(map(int, sys.stdin.read().split()))\nn = values[0]\nitems = values[1:1+n]\n# TODO: 去重统计\nprint(0)"
  },
  {
    "id": "cpp-project-03",
    "language": "cpp",
    "stage": 2,
    "title": "冒险背包",
    "story": "角色捡到一串道具编号，需要统计不重复的道具种类。",
    "requirements": "第一行 N (0≤N≤1000)，接下来 N 个整数道具 ID（空白分隔）。输出不同 ID 的数量。",
    "example": {
      "input": "6\n4 1 4 2 2 5\n",
      "output": "4"
    },
    "starter": "#include <iostream>\n#include <set>\nint main(){\n    int n, item; std::cin >> n;\n    // TODO: 逐个读入物品并去重\n    std::cout << 0;\n}"
  },
  {
    "id": "python-project-04",
    "language": "python",
    "stage": 3,
    "title": "商店结账",
    "story": "商店满 100 元减 10 元，用函数封装计算规则。",
    "requirements": "读取两个整数 count, price (0≤count,price≤1000)。总价达到 100 时减 10，输出应付整数金额。",
    "example": {
      "input": "5 20\n",
      "output": "90"
    },
    "starter": "def checkout(count, price):\n    # TODO: 实现满减\n    return 0\na, b = map(int, input().split())\nprint(checkout(a, b))"
  },
  {
    "id": "cpp-project-04",
    "language": "cpp",
    "stage": 3,
    "title": "商店结账",
    "story": "商店满 100 元减 10 元，用函数封装计算规则。",
    "requirements": "读取两个整数 count, price (0≤count,price≤1000)。总价达到 100 时减 10，输出应付整数金额。",
    "example": {
      "input": "5 20\n",
      "output": "90"
    },
    "starter": "#include <iostream>\nint checkout(int count,int price){\n    // TODO: 实现满减\n    return 0;\n}\nint main(){int a,b;std::cin>>a>>b;std::cout<<checkout(a,b);}"
  },
  {
    "id": "python-project-05",
    "language": "python",
    "stage": 4,
    "title": "宠物能量站",
    "story": "宠物的能量在每次喂养或训练后变化，并限制在 0 到 100。",
    "requirements": "首行 energy (0..100) 与次数 N (0..1000)，之后 N 个变化量 delta (-100..100)。每次变化后将能量限制在 [0,100]，输出最终能量。建议使用带 update 方法的 Pet 类。",
    "example": {
      "input": "90 3\n20 -30 5\n",
      "output": "75"
    },
    "starter": "import sys\nclass Pet:\n    def __init__(self, energy):\n        self.energy = energy\n    def update(self, delta):\n        # TODO\n        pass\na = list(map(int, sys.stdin.read().split()))\np = Pet(a[0])\nfor delta in a[2:2+a[1]]:\n    p.update(delta)\nprint(p.energy)"
  },
  {
    "id": "cpp-project-05",
    "language": "cpp",
    "stage": 4,
    "title": "宠物能量站",
    "story": "宠物的能量在每次喂养或训练后变化，并限制在 0 到 100。",
    "requirements": "首行 energy (0..100) 与次数 N (0..1000)，之后 N 个变化量 delta (-100..100)。每次变化后将能量限制在 [0,100]，输出最终能量。建议使用带 update 方法的 Pet 类。",
    "example": {
      "input": "90 3\n20 -30 5\n",
      "output": "75"
    },
    "starter": "#include <iostream>\n#include <algorithm>\nclass Pet {\n    int e;\npublic:\n    explicit Pet(int n):e(n){}\n    void update(int delta){ /* TODO */ }\n    int energy() const {return e;}\n};\nint main(){int e,n,d;std::cin>>e>>n;Pet p(e);for(int i=0;i<n;i++){std::cin>>d;p.update(d);}std::cout<<p.energy();}"
  },
  {
    "id": "python-project-06",
    "language": "python",
    "stage": 5,
    "title": "任务管理器",
    "story": "实现简单命令行统计器，帮助团队统计项目任务的完成进度。",
    "requirements": "第一行 N (0≤N≤1000)，接下来 N 个状态（0=待办，1=已完成）。输出两个整数 done todo（空格分隔）。用测试覆盖空清单、全完成和混合清单。",
    "example": {
      "input": "5\n1 0 1 1 0\n",
      "output": "3 2"
    },
    "starter": "import sys\ndef stats(states):\n    # TODO: 返回 (done, todo)\n    return (0, 0)\na = list(map(int,sys.stdin.read().split()))\nprint(*stats(a[1:1+a[0]]))"
  },
  {
    "id": "cpp-project-06",
    "language": "cpp",
    "stage": 5,
    "title": "任务管理器",
    "story": "实现简单命令行统计器，帮助团队统计项目任务的完成进度。",
    "requirements": "第一行 N (0≤N≤1000)，接下来 N 个状态（0=待办，1=已完成）。输出两个整数 done todo（空格分隔）。用测试覆盖空清单、全完成和混合清单。",
    "example": {
      "input": "5\n1 0 1 1 0\n",
      "output": "3 2"
    },
    "starter": "#include <iostream>\n#include <vector>\nint count_done(const std::vector<int>& states){\n    // TODO\n    return 0;\n}\nint main(){int n;std::cin>>n;std::vector<int>s(n);for(int& v:s)std::cin>>v;int done=count_done(s);std::cout<<done<<\" \"<<n-done;}"
  }
];
if(typeof module!=="undefined") module.exports=PROJECTS;
