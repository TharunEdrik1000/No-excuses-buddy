import React, { useState, useEffect } from 'react';
import { 
  Play, Pause, Square, Plus, Shield, Flame, 
  Award, RefreshCw, X, Minus, Globe, PlusCircle, LayoutGrid
} from 'lucide-react';
import type { FocusSession, UserStats, WebsitePreset } from '../../../shared/types';

// SVG Mascot Component that dynamically changes based on state
const Mascot: React.FC<{ state: 'idle' | 'focused' | 'angry' | 'celebrating' }> = ({ state }) => {
  // SVG values based on state
  let eyeLeftY = 32;
  let eyeRightY = 32;
  let pupilLeftX = 32;
  let pupilRightX = 68;
  let pupilRadius = 6;
  
  // Eyebrows
  let eyebrowLeftPath = "M20,18 Q32,22 38,24";
  let eyebrowRightPath = "M80,18 Q68,22 62,24";
  
  // Mouth/Beak
  let beakPath = "M44,42 L56,42 L50,52 Z";
  
  // Blinking/Closed eyes path (for celebrating)
  const showClosedEyes = state === 'celebrating';
  
  if (state === 'focused') {
    eyebrowLeftPath = "M22,20 Q32,20 38,20";
    eyebrowRightPath = "M78,20 Q68,20 62,20";
  } else if (state === 'angry') {
    // Tilt eyebrows down towards center, eyes wider, pupils small
    eyebrowLeftPath = "M20,16 Q32,26 40,28";
    eyebrowRightPath = "M80,16 Q68,26 60,28";
    pupilRadius = 4;
  }
  
  return (
    <div className={`relative w-44 h-44 flex items-center justify-center transition-all duration-500
      ${state === 'angry' ? 'animate-shake' : state === 'focused' ? 'animate-float' : 'animate-float'}`}
    >
      {/* Glow Effect */}
      <div className={`absolute inset-4 rounded-full filter blur-xl opacity-30 transition-all duration-500
        ${state === 'angry' ? 'bg-red-500 animate-angry-glow' : state === 'focused' ? 'bg-cyan-400' : 'bg-green-400'}`} 
      />
      
      <svg className="w-full h-full relative z-10 drop-shadow-lg" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Feet */}
        <ellipse cx="38" cy="88" rx="8" ry="4" fill="#ff9600" />
        <ellipse cx="62" cy="88" rx="8" ry="4" fill="#ff9600" />
        
        {/* Wings */}
        {/* Left Wing */}
        <path 
          d={state === 'celebrating' ? "M15,50 C10,35 5,45 8,65 C10,75 22,65 22,65" : "M22,50 C12,50 8,60 12,70 C16,78 24,68 24,68"} 
          fill="#3e3884" 
          className="transition-all duration-300 origin-right"
        />
        {/* Right Wing */}
        <path 
          d={state === 'celebrating' ? "M85,50 C90,35 95,45 92,65 C90,75 78,65 78,65" : "M78,50 C88,50 92,60 88,70 C84,78 76,68 76,68"} 
          fill="#3e3884" 
          className="transition-all duration-300 origin-left"
        />

        {/* Body (Kurzgesagt style deep blue/purple bird) */}
        <ellipse cx="50" cy="55" rx="30" ry="32" fill="#4d44b5" />
        
        {/* Tummy (Vibrant light green chest like Duolingo owl) */}
        <ellipse cx="50" cy="62" rx="20" ry="20" fill="#58cc02" />
        {/* Chest feathers patterns */}
        <path d="M46,55 Q50,60 54,55" stroke="#46a302" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M42,63 Q46,68 50,63" stroke="#46a302" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M50,63 Q54,68 58,63" stroke="#46a302" strokeWidth="2.5" strokeLinecap="round" />
        
        {/* Ears/Horn Feathers */}
        <path d="M22,30 L26,10 L38,22 Z" fill="#3e3884" />
        <path d="M78,30 L74,10 L62,22 Z" fill="#3e3884" />

        {/* Face Outline */}
        <path d="M24,38 C24,24 76,24 76,38 C76,52 24,52 24,38 Z" fill="#2d2775" opacity="0.3" />

        {/* Eyes Glasses Frame */}
        <circle cx="32" cy="38" r="14" fill="#f8fafc" stroke="#3e3884" strokeWidth="2" />
        <circle cx="68" cy="38" r="14" fill="#f8fafc" stroke="#3e3884" strokeWidth="2" />
        {/* Bridge */}
        <rect x="44" y="36" width="12" height="4" fill="#3e3884" rx="2" />

        {/* Eyes Pupils */}
        {showClosedEyes ? (
          <>
            {/* Happy Closed Eye Arches */}
            <path d="M24,38 Q32,30 40,38" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M60,38 Q68,30 76,38" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            {/* Left Eye */}
            <circle cx={pupilLeftX} cy={eyeLeftY + 6} r={pupilRadius} fill={state === 'angry' ? '#ef4444' : '#0f172a'} />
            <circle cx={pupilLeftX - 2} cy={eyeLeftY + 4} r="2" fill="#ffffff" /> {/* shine */}
            
            {/* Right Eye */}
            <circle cx={pupilRightX} cy={eyeRightY + 6} r={pupilRadius} fill={state === 'angry' ? '#ef4444' : '#0f172a'} />
            <circle cx={pupilRightX - 2} cy={eyeRightY + 4} r="2" fill="#ffffff" /> {/* shine */}
          </>
        )}

        {/* Eyebrows */}
        <path d={eyebrowLeftPath} stroke="#3e3884" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d={eyebrowRightPath} stroke="#3e3884" strokeWidth="3" strokeLinecap="round" fill="none" />

        {/* Beak */}
        <path d={beakPath} fill="#ff9600" />
      </svg>
    </div>
  );
};

export const App: React.FC = () => {
  // App states
  const [session, setSession] = useState<FocusSession>({
    durationMinutes: 25,
    timeRemainingSeconds: 25 * 60,
    isRunning: false,
    isPaused: false,
    allowedWebsites: [],
    currentTabUrl: '',
    isOnTrack: true,
    distractionCount: 0
  });

  const [stats, setStats] = useState<UserStats>({
    xp: 0,
    level: 1,
    streak: 0,
    totalFocusSessions: 0,
    totalFocusMinutes: 0,
    totalDistractionsCount: 0
  });

  const [presets, setPresets] = useState<WebsitePreset[]>([]);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('');
  
  // Whitelist manager state
  const [allowedList, setAllowedList] = useState<string[]>([]);
  const [newUrl, setNewUrl] = useState<string>('');
  
  // Session setup state
  const [focusDuration, setFocusDuration] = useState<number>(25);
  
  // Active Speech bubble text
  const [speechText, setSpeechText] = useState<string>('Hello! Ready to stay focused today? 🦉');
  
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'focus' | 'websites' | 'stats'>('focus');

  // Load and subscribe to Electron IPC events
  useEffect(() => {
    // 1. Subscribe to status updates from Main process
    const unsubscribe = window.electronAPI.onStatusUpdate((status) => {
      setSession(status.session);
      setStats(status.stats);
      setAllowedList(status.session.allowedWebsites);
      
      if (status.speechText) {
        setSpeechText(status.speechText);
      }
    });

    // 2. Load Presets on start
    window.electronAPI.getPresets().then((loadedPresets) => {
      setPresets(loadedPresets);
      if (loadedPresets.length > 0) {
        setSelectedPresetId(loadedPresets[0].id);
        // Load default preset list
        setAllowedList(loadedPresets[0].urls);
        window.electronAPI.updateAllowedWebsites(loadedPresets[0].urls);
      }
    });

    // 3. Load Stats on start
    window.electronAPI.getStats().then((loadedStats) => {
      setStats(loadedStats);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Format seconds to MM:SS
  const formatTime = (secs: number): string => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  // Determine Mascot Visual State
  const getMascotState = (): 'idle' | 'focused' | 'angry' | 'celebrating' => {
    if (!session.isRunning) return 'idle';
    if (session.isPaused) return 'idle';
    if (!session.isOnTrack) return 'angry';
    if (session.timeRemainingSeconds <= 1) return 'celebrating';
    return 'focused';
  };

  // Handle preset change
  const handlePresetSelect = (presetId: string) => {
    setSelectedPresetId(presetId);
    const selected = presets.find(p => p.id === presetId);
    if (selected) {
      setAllowedList(selected.urls);
      window.electronAPI.updateAllowedWebsites(selected.urls);
      setSpeechText(`Loaded preset: ${selected.name}! Let's lock in. 🦉`);
    }
  };

  // Whitelist manager handlers
  const handleAddUrl = () => {
    let clean = newUrl.trim().toLowerCase();
    if (!clean) return;
    
    // Remove protocol and paths if user input full URL
    try {
      if (clean.includes('://')) {
        const parsed = new URL(clean);
        clean = parsed.hostname;
      } else {
        const parsed = new URL('http://' + clean);
        clean = parsed.hostname;
      }
      if (clean.startsWith('www.')) {
        clean = clean.substring(4);
      }
    } catch (e) {
      // If parsing fails, fall back to basic regex cleaning
      clean = clean.replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0];
    }

    if (clean && !allowedList.includes(clean)) {
      const updated = [...allowedList, clean];
      setAllowedList(updated);
      window.electronAPI.updateAllowedWebsites(updated);
      setNewUrl('');
      setSpeechText(`Added ${clean} to allowed websites list! 🦉`);
    }
  };

  const handleRemoveUrl = (urlToRemove: string) => {
    const updated = allowedList.filter(u => u !== urlToRemove);
    setAllowedList(updated);
    window.electronAPI.updateAllowedWebsites(updated);
  };

  // Session Control Actions
  const handleStartSession = () => {
    if (allowedList.length === 0) {
      setSpeechText("Wait! You must add at least one allowed website first! 🦉");
      return;
    }
    window.electronAPI.startSession(focusDuration, allowedList);
  };

  const handleStopSession = () => {
    window.electronAPI.stopSession();
  };

  const handlePauseSession = () => {
    window.electronAPI.pauseSession();
  };

  const handleResumeSession = () => {
    window.electronAPI.resumeSession();
  };

  // Save current whitelist as a new preset
  const handleCreatePreset = () => {
    const name = prompt("Enter a name for this Website Preset:");
    if (!name) return;
    
    const newPreset: WebsitePreset = {
      id: Date.now().toString(),
      name,
      urls: allowedList
    };

    window.electronAPI.savePreset(newPreset).then((updated) => {
      setPresets(updated);
      setSelectedPresetId(newPreset.id);
      setSpeechText(`Saved new preset: '${name}'! 🦉`);
    });
  };

  // Calculate timer progress percentage (for red & white circle ring)
  const totalSeconds = focusDuration * 60;
  const progressPercent = session.isRunning 
    ? (session.timeRemainingSeconds / totalSeconds) * 100
    : 100;

  // SVG Progress Ring geometry
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  return (
    <div className="w-full h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans select-none select-none relative overflow-hidden">
      
      {/* CUSTOM APP TITLEBAR (Frameless) */}
      <div className="w-full h-10 bg-[#070b13] flex items-center justify-between px-4 border-b border-slate-900 drag">
        <div className="flex items-center space-x-2">
          <Shield className="w-4 h-4 text-[#58cc02]" />
          <span className="text-xs font-bold tracking-wide uppercase text-slate-400">DuoFocusBuddy</span>
        </div>
        <div className="flex items-center space-x-1 no-drag">
          <button 
            onClick={() => window.electronAPI.minimizeApp()}
            className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button 
            onClick={() => window.electronAPI.closeApp()}
            className="p-1.5 hover:bg-red-500/20 rounded text-slate-400 hover:text-red-400 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* DASHBOARD GRID */}
      <div className="flex-1 p-6 grid grid-cols-12 gap-6 overflow-hidden">
        
        {/* LEFT COLUMN: MASCOT & SPEECH BUBBLE (5 Cols) */}
        <div className="col-span-5 flex flex-col items-center justify-center space-y-6 border-r border-slate-900/60 pr-6 relative">
          
          {/* Duolingo style Speech Bubble */}
          <div className="w-full relative px-6 py-4 rounded-2xl glass-card border border-slate-800/80 shadow-2xl flex flex-col items-start min-h-[90px] justify-center transition-all duration-300">
            {/* Triangle pointer */}
            <div className="absolute bottom-[-10px] left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[10px] border-t-slate-800" />
            <div className="absolute bottom-[-8px] left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-[9px] border-l-transparent border-r-[9px] border-r-transparent border-t-[9px] border-t-[#1e293b]" />
            
            <p className={`text-sm font-medium leading-relaxed text-left text-slate-200 transition-all duration-300
              ${!session.isOnTrack && session.isRunning ? 'text-red-300 font-bold' : ''}`}
            >
              {speechText}
            </p>
          </div>

          {/* Animated Mascot */}
          <Mascot state={getMascotState()} />

          {/* Current Status Badge */}
          <div className="flex flex-col items-center">
            {session.isRunning ? (
              <div className={`px-4 py-1.5 rounded-full flex items-center space-x-2 text-xs font-bold tracking-wider uppercase border shadow-md transition-all duration-300
                ${session.isOnTrack 
                  ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30' 
                  : 'bg-red-950/40 text-red-400 border-red-500/30 animate-pulse'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${session.isOnTrack ? 'bg-emerald-400' : 'bg-red-500 animate-ping'}`} />
                <span>{session.isOnTrack ? 'Locked In' : 'Distracted!'}</span>
              </div>
            ) : (
              <div className="px-4 py-1.5 rounded-full bg-slate-900/60 text-slate-400 border border-slate-800/60 text-xs font-bold tracking-wider uppercase">
                Offline / Setup Mode
              </div>
            )}
            
            {session.isRunning && (
              <div className="text-[10px] text-slate-500 mt-2 max-w-[200px] truncate">
                Active tab: <span className="text-slate-400">{session.currentTabUrl || 'None'}</span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: CONTROLS, TABS & ACTION CENTER (7 Cols) */}
        <div className="col-span-7 flex flex-col overflow-hidden h-full">
          
          {/* TAB SELECTION */}
          <div className="flex space-x-1 p-1 bg-slate-950/80 rounded-xl mb-6 border border-slate-900">
            <button
              onClick={() => setActiveTab('focus')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center space-x-2 transition-all
                ${activeTab === 'focus' 
                  ? 'bg-[#1e293b] text-[#58cc02] shadow-sm border border-slate-800' 
                  : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Focus Center</span>
            </button>
            <button
              onClick={() => setActiveTab('websites')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center space-x-2 transition-all
                ${activeTab === 'websites' 
                  ? 'bg-[#1e293b] text-[#58cc02] shadow-sm border border-slate-800' 
                  : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Allowed Sites</span>
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center space-x-2 transition-all
                ${activeTab === 'stats' 
                  ? 'bg-[#1e293b] text-[#58cc02] shadow-sm border border-slate-800' 
                  : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>My Stats</span>
            </button>
          </div>

          {/* TAB CONTENTS */}
          <div className="flex-1 overflow-y-auto pr-1">
            
            {/* 1. FOCUS CENTER TAB */}
            {activeTab === 'focus' && (
              <div className="space-y-6 flex flex-col items-center justify-center h-full">
                
                {/* TIMER PROGRESS CIRCLE */}
                <div className="relative w-56 h-56 flex items-center justify-center">
                  
                  {/* SVG background circle & progress ring */}
                  <svg className="w-full h-full transform -rotate-90">
                    {/* Ring track */}
                    <circle 
                      cx="112" 
                      cy="112" 
                      r={radius} 
                      stroke="#1e293b" 
                      strokeWidth="10" 
                      fill="transparent" 
                    />
                    {/* Progress indicator (Red + White theme when off task, Green + White when focused) */}
                    <circle 
                      cx="112" 
                      cy="112" 
                      r={radius} 
                      stroke={!session.isOnTrack && session.isRunning ? '#ef4444' : '#58cc02'} 
                      strokeWidth="10" 
                      fill="transparent" 
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>

                  {/* Absolute Time Text overlay */}
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className={`text-4xl font-extrabold tracking-tight tabular-nums
                      ${!session.isOnTrack && session.isRunning ? 'text-red-500 animate-pulse' : 'text-slate-100'}`}
                    >
                      {formatTime(session.isRunning ? session.timeRemainingSeconds : focusDuration * 60)}
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 mt-1">
                      {session.isRunning 
                        ? (session.isPaused ? 'Session Paused' : 'Focus Active') 
                        : 'Set Duration'}
                    </span>
                  </div>
                </div>

                {/* DURATION CONFIGURATION (ONLY SHOW WHEN NOT RUNNING) */}
                {!session.isRunning ? (
                  <div className="w-full max-w-sm flex flex-col items-center space-y-3">
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Duration (Minutes):</span>
                      <span className="text-sm font-bold text-[#58cc02]">{focusDuration} min</span>
                    </div>
                    {/* Slider input */}
                    <input 
                      type="range" 
                      min="5" 
                      max="120" 
                      step="5"
                      value={focusDuration} 
                      onChange={(e) => setFocusDuration(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-[#58cc02]"
                    />
                    {/* Preset buttons */}
                    <div className="flex justify-between w-full gap-2">
                      {[15, 25, 45, 60].map((t) => (
                        <button
                          key={t}
                          onClick={() => setFocusDuration(t)}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all
                            ${focusDuration === t 
                              ? 'bg-slate-900 border-[#58cc02] text-[#58cc02]' 
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'}`}
                        >
                          {t}m
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  // Show distraction warning count when session is active
                  <div className="flex items-center space-x-6 bg-slate-950/60 border border-slate-900 px-4 py-2.5 rounded-xl shadow-inner">
                    <div className="flex items-center space-x-2 text-red-400">
                      <Shield className="w-4 h-4" />
                      <span className="text-xs font-semibold">Distractions this session:</span>
                    </div>
                    <span className="text-lg font-black text-red-500">{session.distractionCount}</span>
                  </div>
                )}

                {/* CONTROLS (3D DUOLINGO BUTTONS) */}
                <div className="flex items-center space-x-4 w-full max-w-md mt-2">
                  {!session.isRunning ? (
                    <button
                      onClick={handleStartSession}
                      className="flex-1 py-4 bg-[#58cc02] hover:bg-[#46a302] text-[#070b13] font-bold text-sm rounded-xl btn-3d shadow-[0_4px_0_#3e8c02] flex items-center justify-center space-x-2"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>START FOCUS SESSION</span>
                    </button>
                  ) : (
                    <>
                      {session.isPaused ? (
                        <button
                          onClick={handleResumeSession}
                          className="flex-1 py-4 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-sm rounded-xl btn-3d shadow-[0_4px_0_#065f46] flex items-center justify-center space-x-2"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          <span>RESUME</span>
                        </button>
                      ) : (
                        <button
                          onClick={handlePauseSession}
                          className="flex-1 py-4 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm rounded-xl btn-3d shadow-[0_4px_0_#92400e] flex items-center justify-center space-x-2"
                        >
                          <Pause className="w-4 h-4 fill-current" />
                          <span>PAUSE</span>
                        </button>
                      )}
                      <button
                        onClick={handleStopSession}
                        className="py-4 px-6 bg-red-500 hover:bg-red-600 text-slate-950 font-bold text-sm rounded-xl btn-3d shadow-[0_4px_0_#991b1b] flex items-center justify-center space-x-2"
                      >
                        <Square className="w-4 h-4 fill-current" />
                        <span>GIVE UP</span>
                      </button>
                    </>
                  )}
                </div>

                {/* Quick actions for developers to test scold/praise */}
                {!session.isRunning && (
                  <div className="pt-4 border-t border-slate-900 w-full flex items-center justify-center space-x-4">
                    <button 
                      onClick={() => window.electronAPI.triggerTestScold('youtube.com')} 
                      className="text-[10px] text-slate-500 hover:text-red-400 flex items-center space-x-1"
                    >
                      <span>Test Scolding Alert</span>
                    </button>
                    <span className="text-slate-800">|</span>
                    <button 
                      onClick={() => window.electronAPI.triggerTestPraise()} 
                      className="text-[10px] text-slate-500 hover:text-emerald-400 flex items-center space-x-1"
                    >
                      <span>Test Praise Alert</span>
                    </button>
                  </div>
                )}

              </div>
            )}

            {/* 2. ALLOWED WEBSITES WHITELIST TAB */}
            {activeTab === 'websites' && (
              <div className="space-y-6">
                
                {/* PRESET LOAD ROW */}
                <div className="bg-slate-950/80 border border-slate-900 p-4 rounded-xl flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <LayoutGrid className="w-4 h-4 text-[#58cc02]" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Load Preset:</span>
                    <select
                      value={selectedPresetId}
                      onChange={(e) => handlePresetSelect(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-lg py-1 px-3 text-xs font-semibold text-[#58cc02] focus:outline-none"
                    >
                      {presets.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  
                  <button
                    onClick={handleCreatePreset}
                    className="text-[10px] font-bold uppercase tracking-widest text-[#58cc02] hover:text-[#46a302] flex items-center space-x-1"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Save Whitelist as Preset</span>
                  </button>
                </div>

                {/* ADD LINK INPUT BOX */}
                <div className="flex items-center space-x-2">
                  <div className="relative flex-1">
                    <Globe className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="e.g. stackoverflow.com"
                      value={newUrl}
                      onChange={(e) => setNewUrl(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddUrl()}
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-sm focus:outline-none focus:border-[#58cc02] placeholder-slate-600 text-slate-200 transition-colors"
                    />
                  </div>
                  <button
                    onClick={handleAddUrl}
                    className="bg-[#58cc02] hover:bg-[#46a302] text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center space-x-1 btn-3d shadow-[0_3px_0_#3e8c02]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>ADD</span>
                  </button>
                </div>

                {/* WHITELIST TAGS LIST */}
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    Allowed Domains ({allowedList.length}):
                  </span>
                  {allowedList.length === 0 ? (
                    <div className="py-8 text-center bg-slate-950/40 border border-dashed border-slate-850 rounded-xl">
                      <p className="text-xs text-slate-600">No domains allowed. Whitelist is empty.</p>
                      <p className="text-[10px] text-slate-700 mt-1">Duo-Buddy will scold you on ANY site you go to!</p>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2 max-h-[220px] overflow-y-auto pr-1">
                      {allowedList.map((url) => (
                        <div 
                          key={url} 
                          className="bg-slate-950 border border-slate-900 rounded-lg px-3 py-1.5 flex items-center space-x-2 text-xs text-slate-300 font-semibold"
                        >
                          <span>{url}</span>
                          <button 
                            onClick={() => handleRemoveUrl(url)}
                            className="text-slate-500 hover:text-red-400 transition-colors"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* 3. GAMIFICATION STATS TAB */}
            {activeTab === 'stats' && (
              <div className="space-y-6">
                
                {/* STREAK & TOTALS OVERVIEW CARDS */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-950/80 border border-slate-900 p-4 rounded-xl flex items-center space-x-4 shadow-sm">
                    <div className="p-3 rounded-lg bg-orange-950/30 border border-orange-500/20 text-orange-500">
                      <Flame className="w-6 h-6 fill-current animate-pulse" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 block">Focus Streak</span>
                      <span className="text-2xl font-black text-orange-500">{stats.streak} {stats.streak === 1 ? 'day' : 'days'}</span>
                    </div>
                  </div>

                  <div className="bg-slate-950/80 border border-slate-900 p-4 rounded-xl flex items-center space-x-4 shadow-sm">
                    <div className="p-3 rounded-lg bg-red-950/30 border border-red-500/20 text-red-500">
                      <Shield className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Distractions</span>
                      <span className="text-2xl font-black text-red-500">{stats.totalDistractionsCount} times</span>
                    </div>
                  </div>
                </div>

                {/* LEVEL AND XP CONTAINER */}
                <div className="bg-slate-950/80 border border-slate-900 p-5 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Award className="w-5 h-5 text-yellow-500 fill-current" />
                      <span className="text-sm font-black text-slate-200">Duo Level {stats.level}</span>
                    </div>
                    <span className="text-xs font-bold text-slate-500">{stats.xp} / {stats.level * 100} XP</span>
                  </div>

                  {/* Level Progress Bar */}
                  <div className="w-full bg-slate-900 rounded-full h-3 overflow-hidden border border-slate-950 shadow-inner">
                    <div 
                      className="bg-yellow-500 h-full rounded-full transition-all duration-1000 shadow-[0_0_8px_#eab308]"
                      style={{ width: `${(stats.xp / (stats.level * 100)) * 100}%` }}
                    />
                  </div>

                  <span className="text-[10px] text-slate-600 block text-right italic">
                    Earn 50 XP by completing focus sessions, and 2 XP by staying focused.
                  </span>
                </div>

                {/* SESSION STATS DETAILS */}
                <div className="bg-slate-950/80 border border-slate-900 p-5 rounded-2xl space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">Lifetime Statistics</span>
                  
                  <div className="flex justify-between py-1.5 border-b border-slate-900/60 text-xs font-semibold">
                    <span className="text-slate-500">Total Completed Sessions:</span>
                    <span className="text-slate-200 font-bold">{stats.totalFocusSessions} sessions</span>
                  </div>
                  
                  <div className="flex justify-between py-1.5 border-b border-slate-900/60 text-xs font-semibold">
                    <span className="text-slate-500">Total Minutes Focused:</span>
                    <span className="text-slate-200 font-bold">{stats.totalFocusMinutes} min</span>
                  </div>
                  
                  <div className="flex justify-between py-1.5 text-xs font-semibold">
                    <span className="text-slate-500">Focus Efficiency Rating:</span>
                    <span className="text-emerald-400 font-extrabold uppercase">
                      {stats.totalDistractionsCount === 0 
                        ? '100% Locked-In' 
                        : `${Math.max(10, Math.round((1 - (stats.totalDistractionsCount / (stats.totalFocusMinutes || 1)) * 0.1) * 100))}% Focus`}
                    </span>
                  </div>
                </div>

                {/* Reset button */}
                <div className="text-center pt-2">
                  <button 
                    onClick={() => {
                      if (confirm("Reset all streak, level, and XP statistics? This cannot be undone.")) {
                        window.electronAPI.resetStats().then(setStats);
                      }
                    }} 
                    className="text-[10px] text-slate-600 hover:text-red-400 transition-colors uppercase tracking-widest font-bold flex items-center space-x-1 mx-auto"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Reset Metrics</span>
                  </button>
                </div>

              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};

export default App;
