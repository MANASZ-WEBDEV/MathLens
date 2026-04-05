import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { ParsedSchema } from '../lib/parser';

interface VisualizerProps {
  schema: ParsedSchema;
  variables: Record<string, number>;
}

export function Visualizer({ schema, variables }: VisualizerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    const updateProgress = (time: number) => {
      if (isPlaying) {
        const deltaTime = time - lastTime;
        setProgress((prev) => {
          const next = prev + deltaTime / 3000; // 3 seconds full animation
          if (next >= 1) {
            setIsPlaying(false);
            return 1;
          }
          return next;
        });
      }
      lastTime = time;
      animationFrameId = requestAnimationFrame(updateProgress);
    };

    if (isPlaying) {
      animationFrameId = requestAnimationFrame(updateProgress);
    }

    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying]);

  const reset = () => {
    setProgress(0);
    setIsPlaying(false);
  };

  if (schema.type === 'unknown') {
    return (
      <div className="flex h-full items-center justify-center bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 p-8 text-center text-gray-500">
        <p>Type a recognized math word problem to see the visualization.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Canvas Area */}
      <div className="flex-1 relative p-6 bg-slate-50 flex items-center justify-center">
        {schema.type === 'train' && <TrainCanvas progress={progress} variables={variables} />}
        {schema.type === 'work' && <WorkCanvas progress={progress} variables={variables} />}
      </div>

      {/* Controls & Output Area */}
      <div className="border-t border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex items-center justify-center w-12 h-12 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors shadow-sm"
            >
              {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
            </button>
            <button
              onClick={reset}
              className="flex items-center justify-center w-10 h-10 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <div className="text-sm font-medium text-gray-500">
              Time: {(progress * 3).toFixed(1)}s
            </div>
          </div>
        </div>

        {/* Live Calculation Output */}
        <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-100">
          <h3 className="text-indigo-800 font-semibold mb-2">Real-time Solution</h3>
          {schema.type === 'train' && <TrainSolution variables={variables} progress={progress} />}
          {schema.type === 'work' && <WorkSolution variables={variables} progress={progress} />}
        </div>
      </div>
    </div>
  );
}

function TrainCanvas({ progress, variables }: { progress: number; variables: Record<string, number> }) {
  const { speedA = 60, speedB = 40, distance = 500 } = variables;
  const timeToMeet = distance / (speedA + speedB);
  const meetDistanceA = speedA * timeToMeet;
  
  // Canvas parameters
  const trackWidth = 800;
  const trackHeight = 100;
  
  // Positions at current progress
  const currentDistA = meetDistanceA * progress;
  const currentDistB = (speedB * timeToMeet) * progress;
  
  const posA = (currentDistA / distance) * trackWidth;
  const posB = trackWidth - ((currentDistB / distance) * trackWidth);

  return (
    <div className="w-full max-w-4xl relative" style={{ height: trackHeight }}>
      {/* Track */}
      <div className="absolute top-1/2 left-0 right-0 h-4 bg-gray-300 rounded-full -translate-y-1/2 overflow-hidden shadow-inner">
        <div 
          className="h-full bg-indigo-200"
          style={{ width: `${(posA / trackWidth) * 100}%` }}
        />
      </div>
      
      {/* Meet Point Marker */}
      <div 
        className="absolute top-1/2 -translate-y-1/2 w-1 h-12 bg-red-400 opacity-50 transition-all duration-300"
        style={{ left: `${(meetDistanceA / distance) * 100}%` }}
      >
        <div className="absolute -bottom-6 -translate-x-1/2 text-[10px] text-red-500 font-semibold uppercase tracking-wider">Meet</div>
      </div>
      
      {/* Train A */}
      <div 
        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center"
        style={{ left: `${(posA / trackWidth) * 100}%` }}
      >
        <div className="w-12 h-8 bg-indigo-600 rounded-md shadow-md flex items-center justify-center text-white text-xs font-bold mb-1">A</div>
        <div className="text-xs font-mono text-gray-600">{currentDistA.toFixed(0)}m</div>
      </div>
      
      {/* Train B */}
      <div 
        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center"
        style={{ left: `${(posB / trackWidth) * 100}%` }}
      >
        <div className="w-12 h-8 bg-emerald-500 rounded-md shadow-md flex items-center justify-center text-white text-xs font-bold mb-1">B</div>
        <div className="text-xs font-mono text-gray-600">{(distance - currentDistB).toFixed(0)}m</div>
      </div>
    </div>
  );
}

function TrainSolution({ variables, progress }: { variables: Record<string, number>, progress: number }) {
  const { speedA = 60, speedB = 40, distance = 500 } = variables;
  const relativeSpeed = speedA + speedB;
  const timeToMeet = distance / relativeSpeed;
  
  return (
    <div className="space-y-2 text-sm text-indigo-900">
      <div className="flex justify-between items-center bg-white/50 px-3 py-2 rounded">
        <span>Relative Speed = {speedA} + {speedB}</span>
        <span className="font-mono font-bold">{relativeSpeed} mph</span>
      </div>
      <div className="flex justify-between items-center bg-white/50 px-3 py-2 rounded">
        <span>Time = Distance / Relative Speed</span>
        <span className="font-mono font-bold">{timeToMeet.toFixed(2)} hours</span>
      </div>
      <div className="flex justify-between items-center bg-indigo-100/50 px-3 py-2 rounded font-medium mt-2">
        <span>Trains meet at distance from A:</span>
        <span className="font-mono font-bold text-indigo-700">{(speedA * timeToMeet * progress).toFixed(1)} miles</span>
      </div>
    </div>
  );
}

function WorkCanvas({ progress, variables }: { progress: number; variables: Record<string, number> }) {
  const { timeA = 5, timeB = 8, jobCount = 1 } = variables;
  const rateA = 1 / timeA;
  const rateB = 1 / timeB;
  const totalRate = rateA + rateB;
  const totalTime = jobCount / totalRate;
  
  const currentWorkA = rateA * (totalTime * progress);
  const currentWorkB = rateB * (totalTime * progress);
  const totalCompleted = currentWorkA + currentWorkB;

  return (
    <div className="w-full max-w-lg flex flex-col space-y-8">
      <div className="relative">
        <div className="flex justify-between text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">
          <span>Person A Work Contribution</span>
          <span className="font-mono">{(currentWorkA * 100).toFixed(1)}%</span>
        </div>
        <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-indigo-500"
            style={{ width: `${Math.min(100, (currentWorkA / jobCount) * 100)}%` }}
          />
        </div>
      </div>
      
      <div className="relative">
        <div className="flex justify-between text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">
          <span>Person B Work Contribution</span>
          <span className="font-mono">{(currentWorkB * 100).toFixed(1)}%</span>
        </div>
        <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-emerald-500"
            style={{ width: `${Math.min(100, (currentWorkB / jobCount) * 100)}%` }}
          />
        </div>
      </div>
      
      <div className="relative pt-4 border-t border-gray-200">
        <div className="flex justify-between text-sm font-bold text-gray-700 mb-2">
          <span>Total Job Completion</span>
          <span className="font-mono">{(totalCompleted * 100).toFixed(1)}%</span>
        </div>
        <div className="h-6 bg-gray-200 rounded-full overflow-hidden shadow-inner">
          <div className="h-full flex" style={{ width: `${Math.min(100, (totalCompleted / jobCount) * 100)}%` }}>
            <div 
              className="h-full bg-indigo-500"
              style={{ width: `${(currentWorkA / totalCompleted) * 100}%` }}
            />
            <div 
              className="h-full bg-emerald-500"
              style={{ width: `${(currentWorkB / totalCompleted) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function WorkSolution({ variables, progress }: { variables: Record<string, number>, progress: number }) {
  const { timeA = 5, timeB = 8, jobCount = 1 } = variables;
  const rateA = 1 / timeA;
  const rateB = 1 / timeB;
  const totalRate = rateA + rateB;
  const totalTime = jobCount / totalRate;
  
  return (
    <div className="space-y-2 text-sm text-indigo-900">
      <div className="flex justify-between items-center bg-white/50 px-3 py-2 rounded">
        <span>Combined Rate = 1/{timeA} + 1/{timeB}</span>
        <span className="font-mono font-bold">{totalRate.toFixed(3)} jobs/hr</span>
      </div>
      <div className="flex justify-between items-center bg-white/50 px-3 py-2 rounded">
        <span>Total Time = {jobCount} / Combined Rate</span>
        <span className="font-mono font-bold">{totalTime.toFixed(2)} hours</span>
      </div>
      <div className="flex justify-between items-center bg-indigo-100/50 px-3 py-2 rounded font-medium mt-2">
        <span>Work done so far:</span>
        <span className="font-mono font-bold text-indigo-700">{(totalRate * totalTime * progress).toFixed(2)} jobs</span>
      </div>
    </div>
  );
}
