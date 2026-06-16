import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Snowflake, 
  Wind, 
  Trash2, 
  Play, 
  Sliders, 
  RotateCcw,
  Sparkles,
  Award,
  Zap,
  Activity,
  ChevronRight,
  Database,
  CloudSnow
} from 'lucide-react';
import { Particle, BalloonColor } from './types';

// Preset colors for the beautiful textured balloons (Sophisticated Muted Palette)
const pastelBalloons: BalloonColor[] = [
  { bg: 'bg-[#d9c4b1]/80', text: 'text-[#d9c4b1]', shadow: 'shadow-[#d9c4b1]/15' }, // Champagne
  { bg: 'bg-[#8ca192]/80', text: 'text-[#8ca192]', shadow: 'shadow-[#8ca192]/15' }, // Sage Green
  { bg: 'bg-[#7a8fa1]/80', text: 'text-[#7a8fa1]', shadow: 'shadow-[#7a8fa1]/15' }, // Steel Blue
  { bg: 'bg-[#a394a8]/80', text: 'text-[#a394a8]', shadow: 'shadow-[#a394a8]/15' }, // Soft Lavender
  { bg: 'bg-[#cca8a1]/80', text: 'text-[#cca8a1]', shadow: 'shadow-[#cca8a1]/15' }, // Dusty Rose
  { bg: 'bg-[#d6c7a1]/80', text: 'text-[#d6c7a1]', shadow: 'shadow-[#d6c7a1]/15' }, // Antique Gold
  { bg: 'bg-[#788a8a]/80', text: 'text-[#788a8a]', shadow: 'shadow-[#788a8a]/15' }, // Muted Teal
  { bg: 'bg-[#a68d85]/80', text: 'text-[#a68d85]', shadow: 'shadow-[#a68d85]/15' }, // Warm Clay
];

export default function App() {
  // Current active particles rendered on stage
  const [particles, setParticles] = useState<Particle[]>([]);

  // Generation spawner status states
  const [snowSpawning, setSnowSpawning] = useState(false);
  const [balloonSpawning, setBalloonSpawning] = useState(false);

  // Remaining active countdown durations in decimal seconds
  const [snowTimeRemaining, setSnowTimeRemaining] = useState(0);
  const [balloonTimeRemaining, setBalloonTimeRemaining] = useState(0);

  // Dynamic user controls (wind factor and particle speed multipliers)
  const [windDrift, setWindDrift] = useState<number>(0); // -5 to +5 range
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1.0); // 0.5 to 2.0 range

  // Persistent stats saved in LocalStorage (Initialized safely)
  const [totalSnowClicks, setTotalSnowClicks] = useState<number>(() => {
    const value = localStorage.getItem('totalSnowClicks');
    return value ? parseInt(value, 10) : 0;
  });
  
  const [totalBalloonClicks, setTotalBalloonClicks] = useState<number>(() => {
    const value = localStorage.getItem('totalBalloonClicks');
    return value ? parseInt(value, 10) : 0;
  });

  const [totalSnowflakesSpawned, setTotalSnowflakesSpawned] = useState<number>(() => {
    const value = localStorage.getItem('totalSnowflakesSpawned');
    return value ? parseInt(value, 10) : 0;
  });

  const [totalBalloonsSpawned, setTotalBalloonsSpawned] = useState<number>(() => {
    const value = localStorage.getItem('totalBalloonsSpawned');
    return value ? parseInt(value, 10) : 0;
  });

  // Track the most recent animation clicks context array for simulation console logging
  const [systemLogs, setSystemLogs] = useState<Array<{ id: string; msg: string; time: string }>>([
    { id: 'init', msg: 'Atmospheric Physics Core initialized. Status: Ready.', time: getFormattedTime() },
  ]);

  // Helper utility to get formatted local time
  function getFormattedTime() {
    const d = new Date();
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  }

  // Push new event messages to logs
  const addSystemLog = (msg: string) => {
    setSystemLogs((prev) => [
      { id: Date.now() + '-' + Math.random(), msg, time: getFormattedTime() },
      ...prev.slice(0, 19), // Keep only last 20 records
    ]);
  };

  // 1. Particle spawning engines triggered when isSpawning state is active
  // Snowflake generation interval
  useEffect(() => {
    if (!snowSpawning) return;

    // Spawn a medium size snowflake approx. every 90ms
    const interval = setInterval(() => {
      const snowflakeSize = Math.floor(Math.random() * 8) + 18; // 18px to 26px (strictly medium-sized!)
      const baseDuration = (Math.random() * 1.5 + 2.5) / speedMultiplier; // Adjusted by speed multiplier
      
      const newSnowflake: Particle = {
        id: `snow-${Date.now()}-${Math.random()}`,
        type: 'snowflake',
        left: Math.random() * 92 + 4, // 4% to 96% of viewport to avoid horizontal viewport overflow
        size: snowflakeSize,
        duration: baseDuration,
        sway: (Math.random() * 4 - 2) + (windDrift * 0.8), // Combine natural sway with slider wind parameter
        createdAt: Date.now(),
      };

      setParticles((prev) => [...prev, newSnowflake]);
      setTotalSnowflakesSpawned((prev) => {
        const next = prev + 1;
        localStorage.setItem('totalSnowflakesSpawned', String(next));
        return next;
      });
    }, 90);

    return () => clearInterval(interval);
  }, [snowSpawning, windDrift, speedMultiplier]);

  // Balloon generation interval
  useEffect(() => {
    if (!balloonSpawning) return;

    // Spawn a medium size balloon approx. every 180ms
    const interval = setInterval(() => {
      const balloonSize = Math.floor(Math.random() * 10) + 36; // 36px to 46px (strictly medium-sized!)
      const baseDuration = (Math.random() * 1.5 + 3.2) / speedMultiplier; // Adjusted by speed multiplier
      const chosenColor = pastelBalloons[Math.floor(Math.random() * pastelBalloons.length)];

      const newBalloon: Particle = {
        id: `balloon-${Date.now()}-${Math.random()}`,
        type: 'balloon',
        left: Math.random() * 90 + 5, // 5% to 95% of screen width
        size: balloonSize,
        duration: baseDuration,
        sway: (Math.random() * 6 - 3) + (windDrift * 0.8), // Combine sway and wind
        color: chosenColor,
        createdAt: Date.now(),
      };

      setParticles((prev) => [...prev, newBalloon]);
      setTotalBalloonsSpawned((prev) => {
        const next = prev + 1;
        localStorage.setItem('totalBalloonsSpawned', String(next));
        return next;
      });
    }, 180);

    return () => clearInterval(interval);
  }, [balloonSpawning, windDrift, speedMultiplier]);

  // 2. Continuous Particle collection helper (removes particles that have transitioned offscreen)
  useEffect(() => {
    const garbageCollector = setInterval(() => {
      const now = Date.now();
      setParticles((prev) =>
        prev.filter((p) => {
          const lifespan = p.duration * 1000 + 1000; // include 1s rendering buffer safety margin
          return now - p.createdAt < lifespan;
        })
      );
    }, 1000);

    return () => clearInterval(garbageCollector);
  }, []);

  // 3. Spawning active sequence controls timers running at high resolution
  // Snowflake Countdown
  useEffect(() => {
    if (snowTimeRemaining <= 0) {
      if (snowSpawning) {
        setSnowSpawning(false);
        addSystemLog('Snowflake generation cycle completed.');
      }
      return;
    }

    const timer = setTimeout(() => {
      setSnowTimeRemaining((prev) => Math.max(0, parseFloat((prev - 0.1).toFixed(1))));
    }, 100);

    return () => clearTimeout(timer);
  }, [snowTimeRemaining, snowSpawning]);

  // Balloon Countdown
  useEffect(() => {
    if (balloonTimeRemaining <= 0) {
      if (balloonSpawning) {
        setBalloonSpawning(false);
        addSystemLog('Balloon floatation cycle completed.');
      }
      return;
    }

    const timer = setTimeout(() => {
      setBalloonTimeRemaining((prev) => Math.max(0, parseFloat((prev - 0.1).toFixed(1))));
    }, 100);

    return () => clearTimeout(timer);
  }, [balloonTimeRemaining, balloonSpawning]);

  // Handler functions for trigger actions
  const triggerSnowflakes = () => {
    setSnowSpawning(true);
    setSnowTimeRemaining(5.0);
    setTotalSnowClicks((prev) => {
      const next = prev + 1;
      localStorage.setItem('totalSnowClicks', String(next));
      return next;
    });
    addSystemLog(`PRECIPITATION TRIGGERED: Snowflake cloud initialized for 5.0 seconds (Wind: ${windDrift.toFixed(1)}, Speed: ${speedMultiplier.toFixed(1)}x).`);
  };

  const triggerBalloons = () => {
    setBalloonSpawning(true);
    setBalloonTimeRemaining(5.0);
    setTotalBalloonClicks((prev) => {
      const next = prev + 1;
      localStorage.setItem('totalBalloonClicks', String(next));
      return next;
    });
    addSystemLog(`LIFT TRIGGERED: Balloon cluster launched for 5.0 seconds (Wind: ${windDrift.toFixed(1)}, Speed: ${speedMultiplier.toFixed(1)}x).`);
  };

  // Reset telemetry history metrics
  const resetStats = () => {
    setTotalSnowClicks(0);
    setTotalBalloonClicks(0);
    setTotalSnowflakesSpawned(0);
    setTotalBalloonsSpawned(0);
    localStorage.removeItem('totalSnowClicks');
    localStorage.removeItem('totalBalloonClicks');
    localStorage.removeItem('totalSnowflakesSpawned');
    localStorage.removeItem('totalBalloonsSpawned');
    setParticles([]);
    addSystemLog('System stats and memory registers cleared. Canvas cleared.');
  };

  return (
    <div id="simulation_workspace" className="min-h-screen bg-[#050505] text-[#d4d4d8] flex flex-col justify-between selection:bg-zinc-800 relative">
      
      {/* Absolute Backdrop Layer: Pointer-events-none ensures it can never block console inputs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-10">
        <AnimatePresence>
          {particles.map((p) => {
            if (p.type === 'snowflake') {
              return (
                <motion.div
                  key={p.id}
                  initial={{ y: -50, x: `${p.left}vw`, opacity: 0, rotate: 0 }}
                  animate={{
                    y: '105vh',
                    x: [
                      `${p.left}vw`,
                      `${p.left + p.sway}vw`,
                      `${p.left - p.sway}vw`,
                      `${p.left + p.sway / 2}vw`,
                      `${p.left}vw`,
                    ],
                    opacity: [0, 0.9, 0.9, 0.6, 0],
                    rotate: [0, 120, 240, 360],
                  }}
                  transition={{
                    duration: p.duration,
                    ease: 'linear',
                  }}
                  className="absolute text-zinc-100 select-none drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]"
                  style={{
                    width: p.size,
                    height: p.size,
                  }}
                >
                  <Snowflake size={p.size} className="w-full h-full stroke-[1.25]" />
                </motion.div>
              );
            } else {
              // Beautiful styled HTML Oval balloon matching precise specifications
              return (
                <motion.div
                  key={p.id}
                  initial={{ y: '105vh', x: `${p.left}vw`, opacity: 0, rotate: 0 }}
                  animate={{
                    y: '-18vh',
                    x: [
                      `${p.left}vw`,
                      `${p.left + p.sway}vw`,
                      `${p.left - p.sway}vw`,
                      `${p.left + p.sway / 1.5}vw`,
                      `${p.left}vw`,
                    ],
                    opacity: [0, 0.9, 0.9, 0.7, 0],
                    rotate: [-6, 6, -4, 4, 0],
                  }}
                  transition={{
                    duration: p.duration,
                    ease: 'easeOut',
                  }}
                  className="absolute flex flex-col items-center select-none"
                  style={{
                    width: p.size,
                    height: p.size * 1.3, // oval aesthetic shape
                  }}
                >
                  {/* Balloon main sphere */}
                  <div
                    className={`w-full h-full rounded-[50%_50%_50%_50%_/_40%_40%_60%_60%] ${p.color?.bg} ${p.color?.text} ${p.color?.shadow} relative shadow-2xl border border-white/20`}
                  >
                    {/* Visual 3D Glossy Finish Curve */}
                    <div className="absolute top-2 left-2.5 w-[25%] h-[35%] bg-white/20 rounded-full rotate-[-25deg] filter blur-[0.3px]" />

                    {/* Visual Base Knot */}
                    <div
                      className={`absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[6px]`}
                      style={{ borderBottomColor: 'currentColor' }}
                    />
                  </div>

                  {/* Balloon String Line */}
                  <div className="w-[1px] h-16 bg-white/10 relative -top-[1px] filter blur-[0.2px]" />
                </motion.div>
              );
            }
          })}
        </AnimatePresence>
      </div>

      {/* Top Header Navigation Line: Sophisticated Dark */}
      <header id="top_navbar" className="border-b border-white/10 bg-[#050505]/75 backdrop-blur-md px-6 py-6 flex items-center justify-between relative z-20">
        <div className="flex flex-col">
          <span className="text-[10px] tracking-[0.4em] uppercase text-zinc-500 font-bold mb-1">Atmospheric Systems</span>
          <h1 className="text-2xl font-serif italic text-zinc-100 tracking-wide">The Pantheon Suite</h1>
        </div>
        <div className="text-right">
          <span className="text-[10px] tracking-[0.2em] uppercase text-zinc-500 block">Station 04</span>
          <div className="text-[11px] font-mono text-zinc-400 mt-0.5">52.5200° N, 13.4050° E</div>
        </div>
      </header>

      {/* Central Interactive Console */}
      <main id="simulation_control_pane" className="flex-1 w-full max-w-4xl mx-auto px-4 py-8 md:py-12 flex flex-col justify-center relative z-20">
        <div className="bg-[#0c0c0e]/90 border border-white/10 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.8)] overflow-hidden">
          
          {/* Card Upper Heading */}
          <div className="p-6 md:p-8 border-b border-white/10 bg-white/[0.01]">
            <div className="inline-flex items-center space-x-1 bg-white/[0.04] text-zinc-400 border border-white/10 rounded-full py-1 px-3 text-[10px] font-mono tracking-wider uppercase mb-3">
              <Sparkles size={11} className="text-zinc-500" />
              <span>Select Primary Simulation</span>
            </div>
            
            <h2 className="font-serif italic text-3xl text-zinc-100 tracking-wide">
              Atmospheric Medium Generator
            </h2>
            <p className="text-zinc-400 text-sm mt-2 max-w-2xl leading-relaxed">
              Synthesize fluid dynamics in a high-fidelity workspace environment. Trigger Option I or Option II to activate targeted particles falling or rising continuously for exactly five seconds.
            </p>
          </div>

          {/* Interactive Trigger Interface */}
          <div className="p-6 md:p-8 space-y-6 md:space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Trigger Card 1: Snowflakes */}
              <div 
                id="snowflake_trigger_card" 
                className={`group relative flex flex-col justify-between p-8 border rounded-xl transition-all duration-700 ease-in-out ${
                  snowSpawning 
                    ? 'border-[#7a8fa1]/40 bg-[#7a8fa1]/[0.05]' 
                    : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/20'
                }`}
              >
                <div>
                  <div className="text-[10px] tracking-[0.3em] uppercase text-zinc-500 mb-2 font-mono">Option I</div>
                  <h3 className="font-serif tracking-[0.1em] uppercase text-zinc-100 text-xl flex items-center space-x-2">
                    <CloudSnow size={18} className="text-zinc-500 group-hover:text-zinc-300 transition-colors" />
                    <span>Snowflakes</span>
                  </h3>
                  <p className="text-zinc-400 text-xs mt-1 font-mono uppercase tracking-wide">
                    Snow Particles (18px - 26px)
                  </p>
                  <p className="text-zinc-500/80 text-xs mt-3 leading-relaxed">
                    Triggers high-contrast vector hexagonal crystals with rotational spin and atmospheric sway.
                  </p>
                </div>

                <div className="mt-8">
                  {snowTimeRemaining > 0 ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-[#a394a8] font-semibold flex items-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#a394a8] animate-ping mr-1.5 animate-pulse"></span>
                          Generating...
                        </span>
                        <span className="text-zinc-400 font-semibold">{snowTimeRemaining.toFixed(1)}s remaining</span>
                      </div>
                      
                      {/* Accurate Progress Line represent remaining countdown */}
                      <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: '100%' }}
                          animate={{ width: `${(snowTimeRemaining / 5) * 100}%` }}
                          transition={{ duration: 0.1, ease: 'linear' }}
                          className="h-full bg-gradient-to-r from-zinc-300 to-zinc-500"
                        />
                      </div>
                    </div>
                  ) : (
                    <button
                      id="snowflakes_trigger_btn"
                      onClick={triggerSnowflakes}
                      disabled={balloonSpawning}
                      className={`w-full py-3 px-4 rounded-lg font-mono tracking-wider text-xs transition-all duration-300 border ${
                        balloonSpawning 
                          ? 'border-white/5 text-zinc-600 cursor-not-allowed bg-black/20' 
                          : 'border-white/15 bg-white/[0.04] text-zinc-100 hover:bg-white/[0.08] hover:border-white/40 cursor-pointer shadow-lg'
                      }`}
                    >
                      <span>Trigger Snowflakes</span>
                    </button>
                  )}
                </div>
                {/* Visual Accent bottom line matching Pantheon suite style */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[1.5px] bg-[#7a8fa1] group-hover:w-1/2 transition-all duration-700" />
              </div>

              {/* Trigger Card 2: Balloons */}
              <div 
                id="balloon_trigger_card" 
                className={`group relative flex flex-col justify-between p-8 border rounded-xl transition-all duration-700 ease-in-out ${
                  balloonSpawning 
                    ? 'border-[#cca8a1]/40 bg-[#cca8a1]/[0.05]' 
                    : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/20'
                }`}
              >
                <div>
                  <div className="text-[10px] tracking-[0.3em] uppercase text-zinc-500 mb-2 font-mono">Option II</div>
                  <h3 className="font-serif tracking-[0.1em] uppercase text-zinc-100 text-xl flex items-center space-x-2">
                    <span className="text-zinc-500 text-lg leading-none group-hover:text-zinc-300 transition-colors select-none">🎈</span>
                    <span>Balloons</span>
                  </h3>
                  <p className="text-zinc-400 text-xs mt-1 font-mono uppercase tracking-wide">
                    Air Balloons (36px - 46px)
                  </p>
                  <p className="text-zinc-500/80 text-xs mt-3 leading-relaxed">
                    Launches pastel spherical envelopes decorated with glossy details, drifting upwards under physics.
                  </p>
                </div>

                <div className="mt-8">
                  {balloonTimeRemaining > 0 ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-[#cca8a1] font-semibold flex items-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#cca8a1] animate-ping mr-1.5 animate-pulse"></span>
                          Ascending...
                        </span>
                        <span className="text-zinc-400 font-semibold">{balloonTimeRemaining.toFixed(1)}s remaining</span>
                      </div>
                      
                      {/* Accurate Progress Line */}
                      <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: '100%' }}
                          animate={{ width: `${(balloonTimeRemaining / 5) * 100}%` }}
                          transition={{ duration: 0.1, ease: 'linear' }}
                          className="h-full bg-gradient-to-r from-zinc-300 to-zinc-500"
                        />
                      </div>
                    </div>
                  ) : (
                    <button
                      id="balloons_trigger_btn"
                      onClick={triggerBalloons}
                      disabled={snowSpawning}
                      className={`w-full py-3 px-4 rounded-lg font-mono tracking-wider text-xs transition-all duration-300 border ${
                        snowSpawning 
                          ? 'border-white/5 text-zinc-600 cursor-not-allowed bg-black/20' 
                          : 'border-white/15 bg-white/[0.04] text-zinc-100 hover:bg-white/[0.08] hover:border-white/40 cursor-pointer shadow-lg'
                      }`}
                    >
                      <span>Trigger Balloons</span>
                    </button>
                  )}
                </div>
                {/* Visual Accent bottom line matching Pantheon suite style */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[1.5px] bg-[#cca8a1] group-hover:w-1/2 transition-all duration-700" />
              </div>

            </div>

            {/* Premium Simulation Adjustment Sliders */}
            <div id="simulation_sliders_panel" className="border border-white/5 bg-white/[0.01] rounded-xl p-5 md:p-6 space-y-4">
              <div className="flex items-center space-x-2 text-xs font-mono font-bold uppercase tracking-[0.25em] text-zinc-500 border-b border-white/5 pb-2">
                <Sliders size={13} />
                <span>Adjust Atmospheric Parameters</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
                
                {/* Wind slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400 font-medium font-mono">Lateral Wind Stream</span>
                    <span className="font-bold text-zinc-200 font-mono">
                      {windDrift === 0 ? 'CALM (0.0)' : windDrift > 0 ? `EAST (+${windDrift.toFixed(1)})` : `WEST (${windDrift.toFixed(1)})`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-5"
                    max="5"
                    step="0.5"
                    value={windDrift}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setWindDrift(val);
                      addSystemLog(`Lateral Wind Drift readjusted to: ${val > 0 ? '+' : ''}${val.toFixed(1)}`);
                    }}
                    className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-200"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                    <span>← West Drift</span>
                    <span>No Wind</span>
                    <span>East Drift →</span>
                  </div>
                </div>

                {/* Velocity speed slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400 font-medium font-mono">Particle Velocity Speed</span>
                    <span className="font-bold text-zinc-200 font-mono">
                      {speedMultiplier.toFixed(1)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.1"
                    value={speedMultiplier}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setSpeedMultiplier(val);
                      addSystemLog(`Speed Multiplier readjusted to: ${val.toFixed(1)}x`);
                    }}
                    className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-200"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                    <span>Slower (0.5x)</span>
                    <span>Standard Mode (1.0x)</span>
                    <span>Faster (2.0x)</span>
                  </div>
                </div>

              </div>
            </div>
            
            {/* Metrics Dashboard Row */}
            <div id="metrics_summary_grid" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              
              <div className="border border-white/5 bg-white/[0.01] rounded-xl p-4 flex flex-col justify-between">
                <span className="text-[10px] uppercase font-mono tracking-[0.15em] font-semibold text-zinc-500 block">Snow Sequences</span>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-xl md:text-2xl font-serif text-zinc-200">{totalSnowClicks}</span>
                  <span className="text-[10px] text-zinc-500 font-mono">triggers</span>
                </div>
              </div>

              <div className="border border-white/5 bg-white/[0.01] rounded-xl p-4 flex flex-col justify-between">
                <span className="text-[10px] uppercase font-mono tracking-[0.15em] font-semibold text-zinc-500 block">Balloon Sequences</span>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-xl md:text-2xl font-serif text-zinc-200">{totalBalloonClicks}</span>
                  <span className="text-[10px] text-zinc-500 font-mono">triggers</span>
                </div>
              </div>

              <div className="border border-white/5 bg-white/[0.01] rounded-xl p-4 flex flex-col justify-between">
                <span className="text-[10px] uppercase font-mono tracking-[0.15em] font-semibold text-zinc-500 block">Crystals Generated</span>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-xl md:text-2xl font-serif text-zinc-200">{totalSnowflakesSpawned.toLocaleString()}</span>
                  <span className="text-[10px] text-zinc-500 font-mono">crystals</span>
                </div>
              </div>

              <div className="border border-white/5 bg-white/[0.01] rounded-xl p-4 flex flex-col justify-between">
                <span className="text-[10px] uppercase font-mono tracking-[0.15em] font-semibold text-zinc-500 block">Balloons Floated</span>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-xl md:text-2xl font-serif text-zinc-200">{totalBalloonsSpawned.toLocaleString()}</span>
                  <span className="text-[10px] text-zinc-500 font-mono">globes</span>
                </div>
              </div>

            </div>

            {/* Real-time System Event Logs */}
            <div id="systems_realtime_terminal" className="border border-white/5 bg-black/40 rounded-xl p-4 md:p-5 text-zinc-300 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-zinc-900/60 pb-2.5 mb-3">
                <div className="flex items-center space-x-2 text-[10px] uppercase tracking-wider font-bold text-zinc-500">
                  <Activity size={12} className="text-zinc-650" />
                  <span>Real-Time Core Diagnostic Output</span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-1">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-zinc-500 animate-pulse"></span>
                    <span className="text-[10px] text-zinc-500 uppercase">Live Queue: {particles.length} active</span>
                  </div>
                  <button 
                    onClick={resetStats}
                    title="Reset accumulated statistics log"
                    className="text-zinc-500 hover:text-zinc-300 transition-colors flex items-center space-x-1 outline-none font-semibold uppercase text-[10px] border border-white/5 bg-white/[0.02] px-2 py-0.5 rounded cursor-pointer btn"
                  >
                    <RotateCcw size={10} />
                    <span>Reset Logs</span>
                  </button>
                </div>
              </div>

              {/* Event Logs list viewport */}
              <div className="h-28 overflow-y-auto space-y-1.5 font-medium scrollbar-thin scrollbar-thumb-zinc-800 select-text">
                {systemLogs.map((log) => (
                  <div key={log.id} className="flex items-start space-x-2 text-[11px] leading-relaxed">
                    <span className="text-zinc-600 flex-shrink-0">[{log.time}]</span>
                    <span className="text-zinc-600 flex-shrink-0">&gt;</span>
                    <span className={log.msg.includes('TRIGGERED') ? 'text-[#7a8fa1] font-medium' : log.msg.includes('Reset') ? 'text-[#cca8a1]' : 'text-zinc-400'}>
                      {log.msg}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* Footer Meta Credits */}
      <footer id="lab_footer" className="pb-8 pt-4 px-6 text-center text-[11px] font-mono text-zinc-600 relative z-20">
        <div className="max-w-md mx-auto border-t border-white/5 pt-4">
          Atmospheric Physics Simulator Module &bull; Rendered via Web Graphics Acceleration.
        </div>
      </footer>
    </div>
  );
}
