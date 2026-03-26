import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);

  return (
    <div className="min-h-screen bg-black text-[#0ff] flex flex-col items-center justify-center p-4 font-mono overflow-hidden relative selection:bg-[#f0f] selection:text-black">
      <div className="scanlines"></div>
      
      <header className="z-10 mb-8 text-center mt-8 animate-tear">
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-[#0ff] uppercase glitch-text" data-text="SNAKE.EXE">
          SNAKE.EXE
        </h1>
        <p className="text-[#f0f] mt-2 tracking-widest text-2xl uppercase border-b-4 border-[#0ff] inline-block pb-1 animate-pulse">SYS.OP.TERMINAL_V1.0</p>
      </header>

      <main className="z-10 flex flex-col xl:flex-row gap-12 items-center justify-center w-full max-w-6xl mb-8">
        {/* Game Section */}
        <div className="flex flex-col items-center bg-black p-6 border-4 border-[#0ff] shadow-[12px_12px_0_#f0f] relative group">
          <div className="absolute top-0 left-0 w-full h-2 bg-[#0ff] animate-pulse"></div>
          <div className="flex justify-between w-full mb-4 px-2 border-b-4 border-[#f0f] pb-2">
            <span className="text-[#f0f] font-bold tracking-widest uppercase text-2xl">MEMORY_ALLOC</span>
            <span className="text-[#0ff] font-black text-3xl">{score} BYTES</span>
          </div>
          <div className="relative border-4 border-[#f0f] bg-black group-hover:animate-tear">
            <SnakeGame onScoreChange={setScore} />
          </div>
        </div>

        {/* Music Player Section */}
        <div className="w-full max-w-md border-4 border-[#f0f] shadow-[-12px_12px_0_#0ff] bg-black p-6 relative animate-tear" style={{animationDelay: '1.5s'}}>
          <div className="absolute top-0 left-0 w-full h-2 bg-[#f0f] animate-pulse"></div>
          <MusicPlayer />
        </div>
      </main>
    </div>
  );
}
