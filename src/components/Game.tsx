import React from 'react';
import { useGame } from '../hooks/useGame';
import { StartScreen } from './StartScreen';
import { GameCanvas } from './GameCanvas';
import { HUD } from './HUD';
import { EndScreen } from './EndScreen';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../utils/constants';

export const Game: React.FC = () => {
  const { gameState, startGame, restartGame } = useGame();

  if (gameState.phase === 'start') {
    return <StartScreen onStart={startGame} />;
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center"
      style={{
        background: 'linear-gradient(to bottom, #F5F0E1, #E8E0D0)',
        overflow: 'hidden'
      }}
    >
      {/* 游戏容器 */}
      <div className="relative" style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}>
        {/* Canvas */}
        <GameCanvas gameState={gameState} />

        {/* HUD */}
        {(gameState.phase === 'playing' || gameState.phase === 'paused') && (
          <HUD gameState={gameState} />
        )}

        {/* 暂停提示 */}
        {gameState.phase === 'paused' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 z-20">
            <div className="text-center">
              <h2 className="text-5xl font-bold mb-4 text-white" style={{ fontFamily: 'serif' }}>
                游戏暂停
              </h2>
              <p className="text-xl text-gray-300" style={{ fontFamily: 'serif' }}>
                按 ESC 继续
              </p>
            </div>
          </div>
        )}

        {/* 结束界面 */}
        {(gameState.phase === 'victory' || gameState.phase === 'defeat') && (
          <EndScreen gameState={gameState} onRestart={restartGame} />
        )}
      </div>
    </div>
  );
};