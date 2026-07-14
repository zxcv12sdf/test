import React from 'react';
import { GameState } from '../types/game';

interface EndScreenProps {
  gameState: GameState;
  onRestart: () => void;
}

export const EndScreen: React.FC<EndScreenProps> = ({ gameState, onRestart }) => {
  const isVictory = gameState.phase === 'victory';
  const playTime = Math.floor((Date.now() - gameState.startTime) / 1000);

  return (
    <div className="fixed inset-0 flex items-center justify-center z-30"
         style={{
           backgroundColor: isVictory
             ? 'rgba(201, 169, 97, 0.95)'
             : 'rgba(139, 0, 0, 0.95)'
         }}>
      <div className="text-center">
        {/* 结果标题 */}
        <h1 className="text-8xl font-bold mb-8 tracking-widest"
            style={{
              fontFamily: 'serif',
              color: isVictory ? '#8B0000' : '#F5F0E1',
              textShadow: isVictory
                ? '4px 4px 8px rgba(0,0,0,0.3)'
                : '4px 4px 8px rgba(0,0,0,0.5)'
            }}>
          {isVictory ? '胜 利' : '失 败'}
        </h1>

        {/* 统计信息 */}
        <div className="bg-white bg-opacity-20 px-12 py-8 rounded-lg mb-8">
          <div className="grid grid-cols-2 gap-8 text-2xl" style={{ fontFamily: 'serif' }}>
            <div className="text-center">
              <div className="text-gray-700 mb-2">总击杀数</div>
              <div className="font-bold text-4xl" style={{ color: isVictory ? '#8B0000' : '#F5F0E1' }}>
                {gameState.killCount}
              </div>
            </div>
            <div className="text-center">
              <div className="text-gray-700 mb-2">存活波次</div>
              <div className="font-bold text-4xl" style={{ color: isVictory ? '#8B0000' : '#F5F0E1' }}>
                {gameState.currentWave + 1}
              </div>
            </div>
            <div className="text-center col-span-2">
              <div className="text-gray-700 mb-2">用时</div>
              <div className="font-bold text-4xl" style={{ color: isVictory ? '#8B0000' : '#F5F0E1' }}>
                {Math.floor(playTime / 60)}分{playTime % 60}秒
              </div>
            </div>
          </div>
        </div>

        {/* 结果说明 */}
        <div className="mb-8 text-xl text-gray-700" style={{ fontFamily: 'serif' }}>
          {isVictory ? (
            <p>赵云成功保护阿斗突围，七进七出，威震天下！</p>
          ) : (
            <p>阿斗受到重创，赵云未能完成使命...</p>
          )}
        </div>

        {/* 按钮组 */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={onRestart}
            className="px-8 py-3 text-xl font-bold rounded-lg transition-all duration-300 transform hover:scale-105"
            style={{
              fontFamily: 'serif',
              backgroundColor: isVictory ? '#FF4C4C' : '#C9A961',
              color: isVictory ? '#F5F0E1' : '#1A1A1A',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
            }}
          >
            重新开始
          </button>
        </div>
      </div>
    </div>
  );
};