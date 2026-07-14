# 技术架构文档 - 赵云救阿斗

## 1. 架构设计

```mermaid
graph TB
    subgraph "前端 Frontend"
        UI[UI组件层]
        GameLoop[游戏循环]
        Render[渲染引擎 Canvas]
        Input[输入处理]
        Physics[物理碰撞检测]
    end

    subgraph "游戏核心 Game Core"
        Player[玩家系统 赵云/阿斗]
        Enemy[敌军系统]
        Combat[战斗系统]
        Wave[波次管理]
    end

    subgraph "数据层 Data"
        State[游戏状态]
        Assets[资源管理]
    end

    UI --> GameLoop
    Input --> GameLoop
    GameLoop --> Physics
    GameLoop --> Render
    Physics --> Player
    Physics --> Enemy
    Player --> Combat
    Enemy --> Combat
    Combat --> State
    Wave --> Enemy
    State --> UI
    Assets --> Render
```

## 2. 技术选型

- **前端框架**: React 18 + TypeScript
- **样式方案**: Tailwind CSS 3
- **构建工具**: Vite
- **游戏引擎**: 自研Canvas 2D引擎（无外部游戏引擎依赖）
- **状态管理**: React Hooks (useState, useReducer, useRef)
- **动画**: CSS Animations + requestAnimationFrame

### 技术选型理由
- 使用React管理UI状态（开始/游戏中/结束页面切换）
- Canvas 2D适合简单2D动作游戏，性能好、可控性强
- Tailwind CSS快速构建UI界面
- 纯前端实现，无需后端服务

## 3. 路由定义

| 路由 | 用途 |
|-----|------|
| `/` | 游戏主入口，包含所有页面状态 |
| 无其他路由 | 单页应用，通过状态切换页面 |

## 4. 项目结构

```
/workspace
├── src/
│   ├── components/
│   │   ├── Game.tsx          # 游戏主组件
│   │   ├── StartScreen.tsx   # 开始页面
│   │   ├── GameCanvas.tsx    # Canvas渲染组件
│   │   ├── HUD.tsx           # 游戏界面UI（血条、波次等）
│   │   └── EndScreen.tsx     # 结束页面
│   ├── game/
│   │   ├── GameLoop.ts       # 游戏循环
│   │   ├── Player.ts         # 玩家类（赵云）
│   │   ├── Adou.ts           # 阿斗类
│   │   ├── Enemy.ts          # 敌军基类
│   │   ├── Infantry.ts       # 步兵
│   │   ├── Cavalry.ts        # 骑兵
│   │   ├── Archer.ts         # 弓箭手
│   │   ├── Combat.ts         # 战斗系统
│   │   └── WaveManager.ts    # 波次管理
│   ├── hooks/
│   │   └── useGame.ts        # 游戏状态Hook
│   ├── types/
│   │   └── game.ts           # TypeScript类型定义
│   ├── utils/
│   │   ├── collision.ts      # 碰撞检测
│   │   └── constants.ts      # 常量配置
│   ├── App.tsx               # 应用入口
│   ├── main.tsx              # React挂载点
│   └── index.css             # 全局样式
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## 5. 核心类设计

### 5.1 游戏状态类型

```typescript
// 游戏阶段
type GamePhase = 'start' | 'playing' | 'paused' | 'victory' | 'defeat';

// 角色基础接口
interface Entity {
  x: number;
  y: number;
  width: number;
  height: number;
  health: number;
  maxHealth: number;
  speed: number;
}

// 玩家（赵云）
interface Player extends Entity {
  attackPower: number;
  attackRange: number;
  attackCooldown: number;
  isAttacking: boolean;
  isDashing: boolean;
  isBlocking: boolean;
  dashCooldown: number;
  blockCooldown: number;
}

// 阿斗
interface Adou extends Entity {
  targetX: number;
  targetY: number;
  followDelay: number;
}

// 敌军类型
type EnemyType = 'infantry' | 'cavalry' | 'archer';

// 敌军
interface Enemy extends Entity {
  type: EnemyType;
  attackPower: number;
  attackRange: number;
  attackCooldown: number;
  isAttacking: boolean;
  target: 'player' | 'adou';
}

// 游戏状态
interface GameState {
  phase: GamePhase;
  currentWave: number;
  killCount: number;
  player: Player;
  adou: Adou;
  enemies: Enemy[];
  startTime: number;
}
```

### 5.2 游戏循环流程

```typescript
function gameLoop(timestamp: number) {
  // 1. 处理输入
  handleInput();

  // 2. 更新游戏对象
  updatePlayer();
  updateAdou();
  updateEnemies();
  updateProjectiles(); // 弓箭手的箭

  // 3. 碰撞检测
  checkCollisions();

  // 4. 清理死亡对象
  removeDeadEntities();

  // 5. 检查波次状态
  checkWaveStatus();

  // 6. 渲染
  render();

  // 7. 请求下一帧
  requestAnimationFrame(gameLoop);
}
```

### 5.3 碰撞检测

使用矩形碰撞检测（AABB）：

```typescript
function checkCollision(a: Entity, b: Entity): boolean {
  return a.x < b.x + b.width &&
         a.x + a.width > b.x &&
         a.y < b.y + b.height &&
         a.y + a.height > b.y;
}
```

## 6. 输入控制方案

### 桌面端（键盘）
- `W/A/S/D` 或 `方向键`：移动赵云
- `J` 或 `空格`：普通攻击
- `K` 或 `Shift`：冲刺
- `L` 或 `Ctrl`：格挡
- `ESC`：暂停游戏

### 移动端（触屏）
- 左侧虚拟摇杆：移动
- 右侧按钮：攻击、冲刺、格挡

## 7. 性能优化策略

1. **对象池**：敌军和弓箭使用对象池，避免频繁创建/销毁
2. **脏矩形渲染**：只重绘有变化的区域（可选优化）
3. **帧率控制**：锁定60fps，避免性能问题
4. **资源懒加载**：游戏资源按需加载

## 8. 常量配置

```typescript
// 画布尺寸
const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 600;

// 玩家属性
const PLAYER_CONFIG = {
  health: 100,
  speed: 5,
  attackPower: 25,
  attackRange: 60,
  attackCooldown: 500,  // ms
  dashDistance: 150,
  dashCooldown: 2000,   // ms
  blockDuration: 1000,  // ms
  blockCooldown: 3000   // ms
};

// 阿斗属性
const ADOU_CONFIG = {
  health: 100,
  speed: 3,
  followDelay: 100     // ms
};

// 敌军配置
const ENEMY_CONFIG = {
  infantry: { health: 50, speed: 2, attackPower: 10, attackRange: 40 },
  cavalry: { health: 80, speed: 6, attackPower: 20, attackRange: 50 },
  archer: { health: 30, speed: 1.5, attackPower: 15, attackRange: 200 }
};

// 波次配置
const WAVE_CONFIG = [
  { infantry: 5, cavalry: 0, archer: 0 },
  { infantry: 8, cavalry: 0, archer: 2 },
  { infantry: 10, cavalry: 2, archer: 3 },
  { infantry: 12, cavalry: 3, archer: 4 },
  // 后续波次递增...
];
```