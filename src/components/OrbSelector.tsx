import React from 'react';
import { motion } from 'motion/react';
import { OrbType } from '../types';
import { 
  ChevronRight,
  Circle, 
  Waves, 
  Gem
} from 'lucide-react';

interface OrbSelectorProps {
  currentOrb: OrbType;
  onSelect: (orb: OrbType) => void;
}

const ORB_OPTIONS: { type: OrbType; label: string; icon: React.ReactNode }[] = [
  { type: 'sphere', label: 'Quantum Sphere', icon: <Circle size={18} /> },
  { type: '4d-flow', label: '4D Manifold', icon: <Waves size={18} /> },
  { type: 'quantum-crystals', label: 'Crystal Flux', icon: <Gem size={18} /> },
];

export const OrbSelector: React.FC<OrbSelectorProps> = ({ currentOrb, onSelect }) => {
  const currentIndex = Math.max(0, ORB_OPTIONS.findIndex(opt => opt.type === currentOrb));

  const navigateNext = () => {
    const nextIndex = (currentIndex + 1) % ORB_OPTIONS.length;
    onSelect(ORB_OPTIONS[nextIndex].type);
  };

  if (currentOrb === 'thinking') {
    return (
      <div className="fixed top-6 right-24 z-50">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3 px-4 py-3 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-xl shadow-2xl"
        >
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          <span className="text-[10px] uppercase tracking-[0.2em] font-black text-white/40">Processing</span>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed top-6 right-6 z-50">
      <motion.button
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={navigateNext}
        className="flex items-center justify-center w-12 h-12 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-all shadow-xl group"
      >
        <ChevronRight size={24} className="group-hover:translate-x-0.5 transition-transform" />
      </motion.button>
    </div>
  );
};
