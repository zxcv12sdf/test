// 画布尺寸
export const CANVAS_WIDTH = 1200;
export const CANVAS_HEIGHT = 600;

// 玩家属性
export const PLAYER_CONFIG = {
  width: 50,
  height: 60,
  health: 100,
  speed: 5,
  attackPower: 25,
  attackRange: 80,
  attackCooldown: 500,
  dashDistance: 150,
  dashCooldown: 2000,
  blockDuration: 1000,
  blockCooldown: 3000
};

// 阿斗属性
export const ADOU_CONFIG = {
  width: 30,
  height: 40,
  health: 100,
  speed: 3,
  followDelay: 150
};

// 敌军配置
export const ENEMY_CONFIG = {
  infantry: {
    width: 40,
    height: 50,
    health: 50,
    speed: 2,
    attackPower: 10,
    attackRange: 40,
    attackCooldown: 1000
  },
  cavalry: {
    width: 60,
    height: 55,
    health: 80,
    speed: 6,
    attackPower: 20,
    attackRange: 50,
    attackCooldown: 1500
  },
  archer: {
    width: 35,
    height: 45,
    health: 30,
    speed: 1.5,
    attackPower: 15,
    attackRange: 300,
    attackCooldown: 2000
  }
};

// 波次配置
export const WAVE_CONFIG = [
  { infantry: 5, cavalry: 0, archer: 0 },
  { infantry: 8, cavalry: 0, archer: 2 },
  { infantry: 10, cavalry: 2, archer: 3 },
  { infantry: 12, cavalry: 3, archer: 4 },
  { infantry: 15, cavalry: 4, archer: 5 },
];

// 颜色
export const COLORS = {
  // 主色调
  gold: '#C9A961',
  darkRed: '#8B0000',
  inkBlack: '#1A1A1A',
  // 辅助色
  riceWhite: '#F5F0E1',
  cinnabarRed: '#FF4C4C',
  // 游戏元素
  player: '#4A90E2',
  playerOutline: '#2E5A8B',
  adou: '#50C878',
  adouOutline: '#2E8B57',
  infantry: '#CD5C5C',
  infantryOutline: '#8B3A3A',
  cavalry: '#B8860B',
  cavalryOutline: '#8B6914',
  archer: '#9370DB',
  archerOutline: '#6A5ACD',
  arrow: '#2F4F4F',
  healthBar: '#32CD32',
  healthBarBg: '#DC143C'
};