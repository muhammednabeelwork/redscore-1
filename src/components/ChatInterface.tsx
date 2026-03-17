import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Bot, User, Loader2, X, MessageSquare } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import Markdown from 'react-markdown';
import { cn } from '../lib/utils';

interface Message {
  role: 'user' | 'model';
  content: string;
}

interface ChatInterfaceProps {
  isTalking: boolean;
  setIsTalking: (val: boolean) => void;
  color: string;
  isLoading: boolean;
  setIsLoading: (val: boolean) => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ isTalking, setIsTalking, color, isLoading, setIsLoading }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      setMessages(prev => [...prev, { role: 'model', content: "Quantum Core Error: GEMINI_API_KEY is missing. Please check your environment settings." }]);
      return;
    }

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);
    setIsTalking(true);

    try {
      const ai = new GoogleGenAI({ apiKey });
      console.log("Sending request to Quantum Core...");
      const history = messages.map(m => ({ 
        role: m.role === 'user' ? 'user' : 'model', 
        parts: [{ text: m.content }] 
      }));

      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          ...history,
          { role: 'user', parts: [{ text: userMessage }] }
        ],
        config: {
            systemInstruction: `You are REDS : CORE, the sentient intelligence residing within this particle visualization. 
            Your personality is futuristic, analytical, yet helpful. 
            You have deep knowledge of the programming industry, software engineering, and the math behind this visualization.
            When you speak, the particles around you vibrate with your voice.
            Keep your responses concise but insightful. 
            Use technical terminology where appropriate but remain accessible.`,
        }
      });

      console.log("Response received:", result);
      const responseText = result.text || "I am experiencing a quantum fluctuation. Please try again.";
      setMessages(prev => [...prev, { role: 'model', content: responseText }]);
    } catch (error) {
      console.error("Quantum Link Error:", error);
      setMessages(prev => [...prev, { role: 'model', content: "Quantum link interrupted. The void is silent. (Error: " + (error instanceof Error ? error.message : "Unknown") + ")" }]);
    } finally {
      setIsLoading(false);
      setIsTalking(false);
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      <div className="fixed bottom-10 right-10 z-[60]">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-colors duration-500",
            isOpen ? "bg-white/10 backdrop-blur-xl border border-white/20" : "bg-white/5 backdrop-blur-md border border-white/10"
          )}
          style={{ borderColor: isOpen ? color : 'rgba(255,255,255,0.1)' }}
        >
          {isOpen ? <X className="text-white" /> : <MessageSquare className="text-white" />}
          {isTalking && (
            <motion.div
              layoutId="talking-ring"
              className="absolute inset-0 rounded-full border-2 border-white/50"
              animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ repeat: Infinity, duration: 1 }}
            />
          )}
        </motion.button>
      </div>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ 
              opacity: isLoading ? 0.2 : 1, 
              scale: isLoading ? 0.8 : 1,
              y: isLoading ? 100 : 0,
              width: '60%',
              height: isLoading ? '80px' : '60%',
              left: '20%',
              top: isLoading ? '85%' : '20%',
              backdropFilter: isLoading ? "blur(30px)" : "blur(20px)",
              borderColor: isLoading ? `${color}60` : "rgba(255,255,255,0.3)",
            }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={cn(
              "fixed z-20 flex flex-col bg-white/[0.01] backdrop-blur-[20px] border border-white/20 rounded-[48px] overflow-hidden transition-all duration-1000 ease-[cubic-bezier(0.23,1,0.32,1)]",
              isLoading && "pointer-events-none"
            )}
            style={{ 
              boxShadow: isLoading 
                ? `0 0 80px ${color}40, inset 0 0 30px ${color}30` 
                : `0 0 120px rgba(0,0,0,0.6), inset 0 0 40px rgba(255,255,255,0.1)` 
            }}
          >
            {/* Glass Reflection Overlay */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-white/10 via-transparent to-transparent opacity-50" />
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-red-600/50 shadow-[0_0_10px_rgba(220,38,38,0.5)]" />
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            
            {/* Header */}
            <div className="p-6 border-b border-red-600/20 flex items-center justify-between bg-white/5 relative">
              <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-red-600/30" />
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                  <Bot size={22} className="text-white/80" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white/90 tracking-[0.2em] uppercase">REDS : CORE</h3>
                  <div className="flex items-center gap-2">
                    <div className={cn("w-2 h-2 rounded-full", isTalking ? "bg-emerald-400 animate-pulse" : "bg-white/20")} />
                    <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">
                      {isTalking ? "Transmitting..." : isLoading ? "Processing Quantum Data..." : "Online"}
                    </span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X size={20} className="text-white/40" />
              </button>
            </div>

            {/* Messages */}
            {!isLoading && (
              <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar"
              >
                {messages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-6">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    >
                      <Bot size={64} className="text-white/5" />
                    </motion.div>
                    <p className="text-sm text-white/20 font-medium leading-relaxed max-w-md">
                      The manifold is open. I am REDS : CORE. Ask me anything about the digital fabric or the industry beyond.
                    </p>
                  </div>
                )}
                {messages.map((m, i) => (
                  <motion.div
                    initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={i}
                    className={cn(
                      "flex gap-4 max-w-[80%]",
                      m.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                    )}
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center",
                      m.role === 'user' ? "bg-white/10" : "bg-white/5 border border-white/10"
                    )}>
                      {m.role === 'user' ? <User size={18} className="text-white/60" /> : <Bot size={18} className="text-white/80" />}
                    </div>
                    <div className={cn(
                      "p-5 rounded-3xl text-sm leading-relaxed",
                      m.role === 'user' ? "bg-white/10 text-white/90 rounded-tr-none" : "bg-white/5 text-white/80 border border-white/5 rounded-tl-none"
                    )}>
                      <div className="markdown-body prose prose-invert prose-sm max-w-none">
                        <Markdown>{m.content}</Markdown>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Loading Indicator (when minimized) */}
            {isLoading && (
              <div className="flex-1 flex items-center justify-center gap-4">
                <Loader2 size={24} className="text-white/40 animate-spin" />
                <span className="text-xs text-white/40 font-bold uppercase tracking-widest">Processing Quantum Request...</span>
              </div>
            )}

            {/* Input */}
            {!isLoading && (
              <div className="p-6 bg-white/5 border-t border-white/5">
                <div className="relative flex items-center max-w-4xl mx-auto">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Query the core..."
                    className="w-full bg-white/5 border border-white/10 rounded-3xl py-4 pl-6 pr-16 text-base text-white placeholder:text-white/10 focus:outline-none focus:border-white/20 transition-all"
                  />
                  <button
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                    className="absolute right-3 p-3 text-white/20 hover:text-white disabled:opacity-50 transition-colors"
                  >
                    <Send size={24} />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
