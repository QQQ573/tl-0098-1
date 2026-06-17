# 开放水域营地救生员考核找茬游戏

基于 Cocos Creator 3.x 开发的 Web 版找茬游戏，用于开放水域营地救生员岗前考核。

## 项目概述

### 游戏玩法
玩家在静态场景图中找出各种安全隐患（深水分界线模糊、救生圈过期、入水台阶缺失防滑等），点选区域后选择问题类型（标识/设施/人员配置/应急预案），选对得分，误点扣时。

### 关卡设计

| 关卡 | 场景 | 特色机制 | 时限 |
|------|------|----------|------|
| 第一关 | 泳池区 | 基础找茬 | 120秒 |
| 第二关 | 人工湖 | 基础找茬 | 120秒 |
| 第三关 | 沙滩区 | 反光水面半透明遮罩，需拖动移开才能点选 | 150秒 |
| 第四关 | 漂流河 | 基础找茬 | 150秒 |
| 第五关 | 综合考核 | 限时80秒，相邻隐患须按顺序点选 | 80秒 |

### 问题类型
- **类型标识** (identification) - 安全标识、警示牌等
- **设施** (facility) - 救生设备、防护设施等
- **人员配置** (personnel) - 救生员岗位、巡逻人员等
- **应急预案** (emergency) - 急救设备、疏散通道等

## 项目结构

```
tl-0098-1/
├── assets/
│   ├── scripts/
│   │   ├── types/
│   │   │   └── GameTypes.ts          # 游戏类型定义
│   │   ├── managers/
│   │   │   ├── GameManager.ts        # 游戏总管理器
│   │   │   ├── LevelManager.ts       # 关卡管理器
│   │   │   ├── ScoreManager.ts       # 分数管理器
│   │   │   └── TimerManager.ts       # 计时器管理器
│   │   ├── components/
│   │   │   ├── TypeSelector.ts       # 类型选择器组件
│   │   │   ├── DragMask.ts           # 拖动遮罩组件
│   │   │   └── HotspotMarker.ts      # 热点标记组件
│   │   └── ui/
│   │       ├── MainMenuUI.ts         # 主菜单UI
│   │       ├── ResultPanel.ts        # 结果面板
│   │       └── RectificationCard.ts  # 整改话术卡片
│   ├── resources/
│   │   └── config/
│   │       ├── levels.json           # 关卡配置（热区、类型、提示）
│   │       └── rectification.json    # 整改话术配置
│   ├── scenes/
│   │   └── Main.scene                # 主场景
│   ├── prefabs/
│   │   └── HotspotMarker.prefab      # 热点标记预制体
│   └── textures/                     # 图片资源目录
├── settings/
│   └── v2/
│       └── packages.json             # 项目设置
├── project.json                      # 项目配置
├── tsconfig.json                     # TypeScript配置
├── package.json                      # 依赖配置
└── README.md                         # 项目说明
```

## 核心功能说明

### 1. 热区检测系统
- 使用多边形坐标定义热区范围
- 采用射线法（Ray Casting Algorithm）判断点是否在多边形内
- 支持热区顺序检测（第五关）
- 支持遮罩移除后才可检测（第三关）

### 2. 拖动遮罩系统
- 第三关特有机制，水面反光半透明遮罩
- 支持触摸拖动，拖动距离超过阈值自动移除
- 移除前无法点击被遮挡区域的热区

### 3. 顺序检测系统
- 第五关特有机制，相邻隐患需按顺序点选
- 配置 `sequence` 字段指定顺序
- 顺序错误判定为误点，扣除时间

### 4. 评分系统
- 答对：+100分（第五关+150分）
- 误点：-5秒（第五关-8秒）
- 显示进度：已找/总数
- 结算时显示准确率评级

### 5. 整改话术卡片
- 完成全部关卡后展示
- 根据找出的隐患动态生成整改通知书
- 包含：隐患问题、整改措施、责任人、整改期限

## 关卡配置说明

### levels.json 格式

```json
{
  "id": "pool",                    // 关卡ID
  "name": "第一关 · 泳池区",       // 关卡名称
  "description": "泳池安全隐患排查",
  "backgroundImage": "bg_pool",    // 背景图资源名
  "timeLimit": 120,                // 时间限制（秒）
  "wrongPenalty": 5,               // 误点扣时（秒）
  "scorePerCorrect": 100,          // 答对得分
  "layout": "single",              // 布局：single单图 / split左右
  "hasDragMask": false,            // 是否有拖动遮罩
  "maskImage": "mask_reflection",  // 遮罩图资源名
  "requiresSequence": false,       // 是否需要按顺序点选
  "hotspots": [
    {
      "id": "pool_001",            // 热区唯一ID
      "name": "深水分界线模糊",     // 热区名称
      "polygon": [                 // 多边形顶点坐标（相对于图片左上角）
        {"x": 400, "y": 500},
        {"x": 600, "y": 500},
        {"x": 650, "y": 550},
        {"x": 600, "y": 600},
        {"x": 400, "y": 600},
        {"x": 350, "y": 550}
      ],
      "type": "identification",    // 问题类型
      "hint": "深水分界线标识模糊...",  // 提示文案
      "sequence": 1,               // 顺序（需要顺序检测时）
      "requiresMaskRemoval": true  // 是否需要先移除遮罩
    }
  ]
}
```

## 开发环境搭建

### 环境要求
- Cocos Creator 3.8.0+
- Node.js 16+
- TypeScript 4.9+

### 安装步骤

1. **安装 Cocos Creator**
   - 下载并安装 Cocos Creator 3.8.0 或更高版本
   - 登录 Cocos 账号

2. **打开项目**
   ```bash
   # 使用 Cocos Creator 打开项目目录
   # 路径：c:\Users\benzhi\Desktop\solo0617\项目\tl-0098-1
   ```

3. **安装依赖（可选）**
   ```bash
   npm install
   ```

4. **添加图片资源**
   - 将背景图放入 `assets/textures/` 目录
   - 图片命名：`bg_pool.png`, `bg_lake.png`, `bg_beach.png`, `bg_river.png`, `bg_final.png`
   - 遮罩图：`mask_reflection.png`

### 构建 Web 版本

1. 在 Cocos Creator 中打开项目
2. 选择菜单：项目 -> 构建发布
3. 平台选择：Web Mobile 或 Web Desktop
4. 点击「构建」按钮
5. 构建完成后点击「发布」

### 命令行构建

```bash
# 构建 Web Mobile 版本
npm run build-web

# 构建 Web Desktop 版本
npm run build-web-desktop
```

## 自定义配置

### 添加新关卡

1. 在 `levels.json` 中添加关卡配置
2. 添加背景图到 `assets/textures/` 目录
3. 在 `rectification.json` 中添加对应整改话术

### 修改热区坐标

使用图片编辑工具获取坐标点，按顺时针或逆时针顺序排列多边形顶点。

### 调整游戏参数

| 参数 | 文件 | 说明 |
|------|------|------|
| 误点扣时 | `levels.json` | `wrongPenalty` 字段 |
| 答对得分 | `levels.json` | `scorePerCorrect` 字段 |
| 时间限制 | `levels.json` | `timeLimit` 字段 |
| 拖动阈值 | `DragMask.ts` | `dragThreshold` 属性 |
| 标记脉动效果 | `HotspotMarker.ts` | `pulseScale` / `pulseDuration` |

## 技术实现要点

### 多边形点检测算法

```typescript
isPointInPolygon(x: number, y: number, polygon: {x: number, y: number}[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;
    
    const intersect = ((yi > y) !== (yj > y))
        && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}
```

### 坐标转换

Cocos Creator 中 UI 坐标原点在中心，需要转换为以左上角为原点的图片坐标：

```typescript
// UI坐标 -> 图片坐标（左上角为原点）
const localPos = uiTransform.convertToNodeSpaceAR(worldPos);
const imgX = localPos.x + uiTransform.contentSize.width / 2;
const imgY = localPos.y + uiTransform.contentSize.height / 2;
```

## 注意事项

1. **图片尺寸**：建议背景图使用 1920x1080 分辨率，保持与设计分辨率一致
2. **热区精度**：多边形顶点数量建议 4-8 个，过多会影响性能
3. **资源加载**：所有动态加载的资源需放在 `assets/resources/` 目录下
4. **构建优化**：发布前可在构建选项中启用图片压缩和代码混淆

## 后续扩展建议

- [ ] 增加音效反馈（答对/答错音效）
- [ ] 增加提示功能（消耗时间显示提示）
- [ ] 增加本地排行榜
- [ ] 支持左右图对比模式（split layout）
- [ ] 增加更多关卡和场景
- [ ] 支持移动端触控优化

## License

MIT License
