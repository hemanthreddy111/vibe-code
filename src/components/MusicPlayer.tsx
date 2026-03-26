import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Terminal } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "DATA_STREAM_01",
    artist: "SYS.AUDIO",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    duration: "6:12"
  },
  {
    id: 2,
    title: "CORRUPTED_SECTOR",
    artist: "SYS.AUDIO",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    duration: "7:05"
  },
  {
    id: 3,
    title: "OVERRIDE_PROTOCOL",
    artist: "SYS.AUDIO",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    duration: "5:44"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setProgress(0);
  };
  
  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setProgress(0);
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnd = () => {
    nextTrack();
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const percentage = x / bounds.width;
      audioRef.current.currentTime = percentage * audioRef.current.duration;
    }
  };

  return (
    <div className="w-full">
      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />
      
      <div className="flex items-center justify-between mb-8 border-b-4 border-[#0ff] pb-4">
        <div className="flex items-center gap-4">
          <div className={`p-3 bg-black border-4 border-[#f0f] ${isPlaying ? 'animate-glitch' : ''}`}>
            <Terminal className="w-8 h-8 text-[#0ff]" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-[#0ff] tracking-widest uppercase">{currentTrack.title}</h3>
            <p className="text-[#f0f] text-lg uppercase">[{currentTrack.artist}]</p>
          </div>
        </div>
        
        <button onClick={toggleMute} className="text-[#0ff] hover:text-[#f0f] hover:animate-glitch transition-none cursor-pointer p-2 border-2 border-transparent hover:border-[#f0f]">
          {isMuted ? <VolumeX className="w-8 h-8" /> : <Volume2 className="w-8 h-8" />}
        </button>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-[#0ff] text-sm mb-2 font-bold">
          <span>{isPlaying ? 'STREAMING...' : 'PAUSED'}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div 
          className="h-4 bg-black border-2 border-[#0ff] cursor-pointer relative"
          onClick={handleProgressClick}
        >
          <div 
            className="h-full bg-[#f0f] relative transition-all duration-75"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute right-0 top-0 bottom-0 w-2 bg-[#0ff] animate-pulse"></div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-8 mb-8">
        <button 
          onClick={prevTrack}
          className="p-3 bg-black border-4 border-[#0ff] text-[#0ff] hover:bg-[#0ff] hover:text-black transition-none cursor-pointer hover:animate-glitch"
        >
          <SkipBack className="w-8 h-8" />
        </button>
        
        <button 
          onClick={togglePlay}
          className="p-4 bg-black border-4 border-[#f0f] text-[#f0f] hover:bg-[#f0f] hover:text-black transition-none cursor-pointer hover:animate-glitch"
        >
          {isPlaying ? <Pause className="w-10 h-10 fill-current" /> : <Play className="w-10 h-10 fill-current ml-1" />}
        </button>
        
        <button 
          onClick={nextTrack}
          className="p-3 bg-black border-4 border-[#0ff] text-[#0ff] hover:bg-[#0ff] hover:text-black transition-none cursor-pointer hover:animate-glitch"
        >
          <SkipForward className="w-8 h-8" />
        </button>
      </div>

      {/* Playlist Preview */}
      <div className="mt-8 pt-6 border-t-4 border-[#f0f]">
        <h4 className="text-xl font-bold text-[#0ff] uppercase tracking-widest mb-4">AUDIO_QUEUE</h4>
        <div className="space-y-2">
          {TRACKS.map((track, idx) => (
            <div 
              key={track.id} 
              className={`flex items-center justify-between p-3 cursor-pointer transition-none border-2 ${idx === currentTrackIndex ? 'bg-[#0ff] text-black border-[#0ff] animate-pulse' : 'bg-black text-[#f0f] border-transparent hover:border-[#f0f]'}`}
              onClick={() => {
                setCurrentTrackIndex(idx);
                setIsPlaying(true);
              }}
            >
              <div className="flex items-center gap-4">
                <span className="text-lg font-bold">
                  SEQ_0{idx + 1}
                </span>
                <span className="text-xl font-bold uppercase">
                  {track.title}
                </span>
              </div>
              <span className="text-lg font-bold">{track.duration}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
