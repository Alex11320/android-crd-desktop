import { useState } from 'react';
import { motion } from 'motion/react';
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { Send, Loader2, Sparkles, Brain, Zap } from 'lucide-react';

export default function AIAssistant() {
  const [input, setInput] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<'fast' | 'thinking'>('fast');

  const handleSend = async () => {
    if (!input.trim()) return;

    setIsLoading(true);
    setResponse('');
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error('API Key not found');

      const ai = new GoogleGenAI({ apiKey });
      
      const modelName = mode === 'fast' ? 'gemini-3.1-flash-lite-preview' : 'gemini-3.1-pro-preview';
      const config = mode === 'thinking' ? { thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH } } : {};

      const result = await ai.models.generateContent({
        model: modelName,
        contents: input,
        config: {
            ...config,
            systemInstruction: "You are an expert Android ROM developer and security researcher. Provide technical, accurate, and safe advice for device modification."
        }
      });

      setResponse(result.text || 'No response received.');
    } catch (err: any) {
      console.error(err);
      setResponse(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-zinc-900/50 border border-white/5 rounded-2xl p-6 flex flex-col h-[600px]">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          ACRD AI Assistant
        </h2>
        <div className="flex bg-black/40 p-1 rounded-lg border border-white/5">
          <button
            onClick={() => setMode('fast')}
            className={`px-3 py-1.5 rounded-md text-[10px] font-mono font-bold transition-all flex items-center gap-2 ${
              mode === 'fast' ? 'bg-emerald-500 text-black' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Zap className="w-3 h-3" />
            FAST
          </button>
          <button
            onClick={() => setMode('thinking')}
            className={`px-3 py-1.5 rounded-md text-[10px] font-mono font-bold transition-all flex items-center gap-2 ${
              mode === 'thinking' ? 'bg-purple-500 text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Brain className="w-3 h-3" />
            THINKING
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto mb-4 space-y-4 pr-2 custom-scrollbar">
        {response && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/40 border border-white/5 rounded-xl p-4 text-sm leading-relaxed text-zinc-300 whitespace-pre-wrap"
          >
            {response}
          </motion.div>
        )}
        {!response && !isLoading && (
          <div className="h-full flex flex-col items-center justify-center text-zinc-600 text-center px-8">
            <Sparkles className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-sm">Ask me about ROM building, kernel patching, or device security.</p>
            <p className="text-[10px] mt-2 uppercase tracking-widest opacity-50">Powered by Gemini 3.1</p>
          </div>
        )}
        {isLoading && (
          <div className="flex items-center gap-3 text-emerald-400 font-mono text-xs">
            <Loader2 className="w-4 h-4 animate-spin" />
            {mode === 'thinking' ? 'AI is analyzing complex query...' : 'AI is generating response...'}
          </div>
        )}
      </div>

      <div className="relative">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Type your query here..."
          className="w-full bg-black/60 border border-white/10 rounded-xl p-4 pr-12 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 transition-colors resize-none h-24"
        />
        <button
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className="absolute right-3 bottom-3 p-2 rounded-lg bg-emerald-500 text-black hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
