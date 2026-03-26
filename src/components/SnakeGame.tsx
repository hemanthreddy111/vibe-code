import React, { useEffect, useRef, useState, useCallback } from 'react';

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
}

const GRID_SIZE = 20;
const TILE_COUNT = 20;
const CANVAS_SIZE = GRID_SIZE * TILE_COUNT;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
];
const INITIAL_VELOCITY = { x: 0, y: 0 };

export default function SnakeGame({ onScoreChange }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  
  const snakeRef = useRef(INITIAL_SNAKE);
  const velocityRef = useRef(INITIAL_VELOCITY);
  const foodRef = useRef({ x: 15, y: 15 });
  const scoreRef = useRef(0);
  const requestRef = useRef<number>();
  const lastRenderTimeRef = useRef<number>(0);
  const SNAKE_SPEED = 12; // moves per second

  const resetGame = useCallback(() => {
    snakeRef.current = INITIAL_SNAKE;
    velocityRef.current = INITIAL_VELOCITY;
    scoreRef.current = 0;
    onScoreChange(0);
    setGameOver(false);
    setIsPlaying(true);
    placeFood();
  }, [onScoreChange]);

  const placeFood = () => {
    foodRef.current = {
      x: Math.floor(Math.random() * TILE_COUNT),
      y: Math.floor(Math.random() * TILE_COUNT),
    };
    snakeRef.current.forEach(segment => {
      if (segment.x === foodRef.current.x && segment.y === foodRef.current.y) {
        placeFood();
      }
    });
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    if (!isPlaying && !gameOver) {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
        setIsPlaying(true);
      }
    }

    if (gameOver && e.key === 'Enter') {
      resetGame();
      return;
    }

    const { x: vx, y: vy } = velocityRef.current;
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (vy !== 1) velocityRef.current = { x: 0, y: -1 };
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (vy !== -1) velocityRef.current = { x: 0, y: 1 };
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (vx !== 1) velocityRef.current = { x: -1, y: 0 };
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (vx !== -1) velocityRef.current = { x: 1, y: 0 };
        break;
    }
  }, [isPlaying, gameOver, resetGame]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const gameLoop = useCallback((currentTime: number) => {
    requestRef.current = requestAnimationFrame(gameLoop);
    
    const secondsSinceLastRender = (currentTime - lastRenderTimeRef.current) / 1000;
    if (secondsSinceLastRender < 1 / SNAKE_SPEED) return;
    
    lastRenderTimeRef.current = currentTime;

    if (!isPlaying || gameOver) return;

    update();
    draw();
  }, [isPlaying, gameOver]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(requestRef.current!);
  }, [gameLoop]);

  const update = () => {
    const snake = [...snakeRef.current];
    const velocity = velocityRef.current;

    if (velocity.x === 0 && velocity.y === 0) return;

    const head = { x: snake[0].x + velocity.x, y: snake[0].y + velocity.y };

    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
      setGameOver(true);
      setIsPlaying(false);
      return;
    }

    for (let i = 0; i < snake.length; i++) {
      if (head.x === snake[i].x && head.y === snake[i].y) {
        setGameOver(true);
        setIsPlaying(false);
        return;
      }
    }

    snake.unshift(head);

    if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
      scoreRef.current += 16; // Hexadecimal-ish score increment
      onScoreChange(scoreRef.current);
      placeFood();
    } else {
      snake.pop();
    }

    snakeRef.current = snake;
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Glitchy Grid
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    for(let i=0; i<=TILE_COUNT; i++) {
        ctx.beginPath();
        ctx.moveTo(i * GRID_SIZE + (Math.random() > 0.95 ? 2 : 0), 0);
        ctx.lineTo(i * GRID_SIZE, CANVAS_SIZE);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * GRID_SIZE + (Math.random() > 0.95 ? 2 : 0));
        ctx.lineTo(CANVAS_SIZE, i * GRID_SIZE);
        ctx.stroke();
    }

    // Food (Magenta)
    ctx.fillStyle = '#f0f';
    ctx.fillRect(foodRef.current.x * GRID_SIZE, foodRef.current.y * GRID_SIZE, GRID_SIZE, GRID_SIZE);

    // Snake (Cyan)
    snakeRef.current.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#fff' : '#0ff';
      // Occasional glitch offset
      const offset = Math.random() > 0.98 ? 2 : 0;
      ctx.fillRect(segment.x * GRID_SIZE + offset, segment.y * GRID_SIZE, GRID_SIZE - 1, GRID_SIZE - 1);
    });
  };

  useEffect(() => {
    draw();
  }, []);

  return (
    <div className="relative group">
      <canvas
        ref={canvasRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        className="block"
      />
      
      {!isPlaying && !gameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80">
          <div className="text-center animate-glitch">
            <p className="text-[#0ff] font-bold text-3xl tracking-widest uppercase mb-2">AWAITING_INPUT...</p>
            <p className="text-[#f0f] text-xl">PRESS_ANY_KEY</p>
          </div>
        </div>
      )}

      {gameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/90">
          <div className="text-center relative z-10">
            <p className="text-[#f0f] font-black text-5xl tracking-widest uppercase mb-2 glitch-text" data-text="FATAL_ERROR">FATAL_ERROR</p>
            <p className="text-[#0ff] text-2xl mb-6 animate-pulse">DATA_LOST: {scoreRef.current} BYTES</p>
            <button 
              onClick={resetGame}
              className="px-8 py-4 bg-black border-4 border-[#0ff] text-[#0ff] font-bold uppercase tracking-widest text-xl hover:bg-[#0ff] hover:text-black transition-none cursor-pointer hover:animate-glitch"
            >
              REBOOT_SYSTEM
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
