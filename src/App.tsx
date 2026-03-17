import { useState } from 'react';
import { OrbCanvas } from './components/OrbCanvas';
import { OrbSelector } from './components/OrbSelector';
import { OrbControls } from './components/OrbControls';
import { ChatInterface } from './components/ChatInterface';
import { INITIAL_SETTINGS, OrbSettings, OrbType } from './types';

export default function App() {
  const [settings, setSettings] = useState<OrbSettings>(INITIAL_SETTINGS);
  const [isLoading, setIsLoading] = useState(false);
  const [prevOrb, setPrevOrb] = useState<OrbType>(INITIAL_SETTINGS.currentOrb);

  const handleOrbChange = (orb: OrbType) => {
    if (orb !== 'thinking') {
      setPrevOrb(orb);
    }
    setSettings((prev) => ({ ...prev, currentOrb: orb }));
  };

  const handleSettingsChange = (newSettings: OrbSettings) => {
    setSettings(newSettings);
  };

  const setIsTalking = (val: boolean) => {
    setSettings(prev => ({ ...prev, isTalking: val }));
  };

  const handleLoadingChange = (loading: boolean) => {
    setIsLoading(loading);
    if (loading) {
      setPrevOrb(settings.currentOrb);
      setSettings(prev => ({ ...prev, currentOrb: 'thinking' }));
    } else {
      setSettings(prev => ({ ...prev, currentOrb: prevOrb }));
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black font-sans selection:bg-white/20">
      {/* 3D Scene */}
      <OrbCanvas settings={settings} isLoading={isLoading} />

      {/* UI Overlays */}
      <OrbControls settings={settings} onChange={handleSettingsChange} />
      
      <OrbSelector 
        currentOrb={settings.currentOrb} 
        onSelect={handleOrbChange} 
      />

      <ChatInterface 
        isTalking={settings.isTalking} 
        setIsTalking={setIsTalking} 
        color={settings.color}
        isLoading={isLoading}
        setIsLoading={handleLoadingChange}
      />

      {/* Subtle background texture/overlay */}
      <div className="pointer-events-none fixed inset-0 z-10 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]" />
      
      {/* Branding / Info */}
      <div className="fixed bottom-6 right-8 z-50 text-right pointer-events-none">
        <h1 className="text-white/20 text-xs font-bold uppercase tracking-[0.3em]">
          REDS : CORE
        </h1>
        <p className="text-white/10 text-[10px] mt-1 font-mono">
          v1.0.5-stable
        </p>
      </div>
    </div>
  );
}
