import React, { useRef, useEffect } from 'react';
import { GameState } from '../types/game';
import { renderGame } from '../game/Renderer';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../utils/constants';

interface GameCanvasProps {
  gameState: GameState;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ gameState }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    renderGame(ctx, gameState);
  }, [gameState]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className="block mx-auto"
      style={{
        boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
        borderRadius: '8px',
        border: '4px solid #8B4513'
      }}
    />
  );
};