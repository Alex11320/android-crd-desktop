import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Shield, Smartphone, Activity, CheckCircle, AlertTriangle, Terminal as TerminalIcon, Cpu, HardDrive, Battery, ShieldAlert, Wrench, Image as ImageIcon, Loader2, BookOpen, Sparkles, Palette } from 'lucide-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { GoogleGenAI } from "@google/genai";
import { DeviceProfile, Plan, FSMState } from '../shared/schemas';
import KitchenWorkspace from './components/KitchenWorkspace';
import KitchenGuide from './components/KitchenGuide';
import Terminal from './components/Terminal';
import AIAssistant from './components/AIAssistant';

// Mock Data
const mockDevice: DeviceProfile = {
  apiVersion: 'acrd/v1',
  kind: 'DeviceProfile',
  metadata: {
    capturedAt: new Date().toISOString(),
    source: 'adb',
    confidence: 'high'
  },
  identity: {
    serial: 'FA9A21A01234',
    oem: 'Google',
    model: 'Pixel 6',
    codename: 'oriole',
    product: 'oriole',
    buildFingerprint: 'google/oriole/oriole:13/TQ3A.230805.001/10316531:user/release-keys'
  },
  connection: {
    mode: 'adb',
    transport: 'usb'
  },
  boot: {
    abSlots: true,
    currentSlot: 'a',
    bootloaderUnlocked: true,
    fastbootdAvailable: true
  },
  partitions: {
    dynamicPartitions: true,
    superPartition: true,
    knownPartitions: [
      { name: 'boot_a', sizeBytes: 67108864 },
      { name: 'init_boot_a', sizeBytes: 8388608 },
      { name: 'vendor_boot_a', sizeBytes: 67108864 }
    ]
  },
  security: {
    avbEnabled: true,
    dmVerityEnabled: true,
    rollbackProtection: 'enabled'
  },
  telemetry: {
    batteryPercent: 85,
    storageFreeBytes: 45000000000
  },
  capabilities: {
    tier: 0,
    supportsFlashSafe: true,
    notes: 'Tier 0 Baseline Device'
  }
};

const mockPlan: Plan = {
  apiVersion: 'acrd/v1',
  kind: 'Plan',
  metadata: {
    id: 'plan-8f9a2b1c',
    name: 'Patch Boot Image (Magisk)',
    description: 'Extracts boot image, patches it with Magisk, and flashes it back to the device.',
    createdAt: new Date().toISOString(),
    createdBy: 'ACRD-GEMINI Agent'
  },
  target: {
    deviceBinding: {
      bindingMode: 'serial',
      serial: 'FA9A21A01234'
    },
    workspacePolicy: {
      workspaceRoot: '/tmp/acrd-workspace/run-8f9a2b1c',
      allowNetwork: false
    }
  },
  risk: {
    classification: 'FLASH',
    notes: 'Requires flashing to boot partition. High risk.'
  },
  preflight: {
    checks: [
      { id: 'chk-1', type: 'device_connected' },
      { id: 'chk-2', type: 'battery_min_percent', params: { min: 50 } },
      { id: 'chk-3', type: 'slot_known' }
    ]
  },
  approvals: {
    required: ['FLASH_PREP', 'FLASHING']
  },
  steps: [
    {
      id: 'step-1',
      name: 'Pull Boot Image',
      tool: 'acrd.fetch.pull_partition',
      riskClass: 'READ_ONLY',
      args: { partition: 'boot_a', out_path: 'boot.img' },
      expects: { artifacts: ['boot.img'] }
    },
    {
      id: 'step-2',
      name: 'Patch Boot Image',
      tool: 'acrd.patch.magisk',
      riskClass: 'MUTATE_LOCAL',
      args: { in_path: 'boot.img', out_path: 'boot_patched.img' },
      expects: { artifacts: ['boot_patched.img'] }
    },
    {
      id: 'step-3',
      name: 'Flash Patched Boot',
      tool: 'acrd.flash.fastboot_flash',
      riskClass: 'FLASH',
      args: { partition: 'boot_a', image_path: 'boot_patched.img' },
      requiresApproval: ['FLASHING']
    }
  ]
};

const FSM_STATES: FSMState[] = [
  'INIT', 'BIND_DEVICE', 'PROBE', 'STAGE', 'MUTATE_LOCAL', 
  'FLASH_PREP', 'FLASHING', 'POST_VERIFY', 'DONE'
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'orchestrator' | 'kitchen' | 'guide' | 'terminal' | 'ai' | 'theme'>('orchestrator');
  const [theme, setTheme] = useState<'emerald' | 'blue' | 'purple' | 'orange'>('emerald');
  const [currentState, setCurrentState] = useState<FSMState>('FLASH_PREP');
  const [isApproving, setIsApproving] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [isGeneratingLogo, setIsGeneratingLogo] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [device, setDevice] = useState<any>(null);

  const fetchDevices = async () => {
    try {
      const devices = await window.electron.ipcRenderer.invoke('device:list');
      if (devices && devices.length > 0) {
        setDevice(devices[0]);
      } else {
        setDevice(null);
      }
    } catch (error) {
      console.error('Failed to fetch devices:', error);
    }
  };

  useEffect(() => {
    fetchDevices();
    const interval = setInterval(fetchDevices, 5000);
    return () => clearInterval(interval);
  }, []);

  const validateMutation = useMutation({
    mutationFn: async (plan: Plan) => {
      const res = await fetch('/api/orchestrator/validate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(plan)
      });
      const json = await res.json();
      return json.data;
    }
  });

  const validationResult = validateMutation.data;

  useEffect(() => {
    // Check if logo exists
    fetch('/logo.png')
      .then(res => {
        if (res.ok) setLogoUrl('/logo.png');
      })
      .catch(() => {});

    // Check API key
    if (window.aistudio?.hasSelectedApiKey) {
      window.aistudio.hasSelectedApiKey().then(setHasApiKey);
    }
  }, []);

  const handleGenerateLogo = async () => {
    if (!hasApiKey && window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
    }

    setIsGeneratingLogo(true);
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not available in the environment.');
      }

      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: [{
          parts: [{
            text: 'A professional, modern, minimalist logo for a software tool named ACRD. The design combines a stylized smartphone, a security shield, and an AI spark or neural network node. The color palette is dark grey and neon emerald green. Clean, vector graphic style, flat design, dark background.'
          }]
        }]
      });

      let base64Data = '';
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          base64Data = part.inlineData.data;
          break;
        }
      }

      if (!base64Data) {
        throw new Error("No image data returned from model");
      }

      // Send to backend to save
      const saveRes = await fetch('/api/save-logo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base64Data })
      });
      
      const saveData = await saveRes.json();
      if (saveData.success) {
        setLogoUrl(`/logo.png?t=${Date.now()}`);
      } else {
        throw new Error(saveData.error?.message || 'Failed to save logo');
      }
    } catch (err: any) {
      console.error(err);
      alert('Failed to generate logo: ' + err.message);
      if (err.message?.includes('API key not valid') && window.aistudio?.openSelectKey) {
        await window.aistudio.openSelectKey();
      }
    } finally {
      setIsGeneratingLogo(false);
    }
  };

  const handleValidatePlan = () => {
    validateMutation.mutate(mockPlan);
  };

  const handleApprove = () => {
    setIsApproving(true);
    setTimeout(() => {
      setCurrentState('FLASHING');
      setIsApproving(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-300 font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center overflow-hidden">
                {logoUrl ? (
                  <img src={logoUrl} alt="ACRD Logo" className="w-full h-full object-cover" />
                ) : (
                  <Shield className="w-4 h-4 text-emerald-400" />
                )}
              </div>
              <div>
                <h1 className="font-mono text-sm font-bold text-white tracking-wider">ACRD ORCHESTRATOR</h1>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest">TermiGuard Policy Interposer</p>
              </div>
            </div>
            
            {/* Navigation Tabs */}
            <div className="hidden md:flex items-center gap-2 ml-8 border-l border-white/10 pl-8">
              <button 
                onClick={() => setActiveTab('orchestrator')}
                className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-colors flex items-center gap-2 ${
                  activeTab === 'orchestrator' 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5 border border-transparent'
                }`}
              >
                <Activity className="w-4 h-4" />
                ORCHESTRATOR
              </button>
              <button 
                onClick={() => setActiveTab('kitchen')}
                className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-colors flex items-center gap-2 ${
                  activeTab === 'kitchen' 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5 border border-transparent'
                }`}
              >
                <Wrench className="w-4 h-4" />
                ROM KITCHEN
              </button>
              <button 
                onClick={() => setActiveTab('guide')}
                className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-colors flex items-center gap-2 ${
                  activeTab === 'guide' 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5 border border-transparent'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                GUIDE
              </button>
              <button 
                onClick={() => setActiveTab('terminal')}
                className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-colors flex items-center gap-2 ${
                  activeTab === 'terminal' 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5 border border-transparent'
                }`}
              >
                <TerminalIcon className="w-4 h-4" />
                TERMINAL
              </button>
              <button 
                onClick={() => setActiveTab('ai')}
                className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-colors flex items-center gap-2 ${
                  activeTab === 'ai' 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5 border border-transparent'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                AI ASSISTANT
              </button>
              <button 
                onClick={() => setActiveTab('theme')}
                className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-colors flex items-center gap-2 ${
                  activeTab === 'theme' 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5 border border-transparent'
                }`}
              >
                <Palette className="w-4 h-4" />
                THEME
              </button>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div 
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/5 ${!hasApiKey ? 'cursor-pointer hover:bg-zinc-800' : ''}`}
              onClick={async () => {
                if (!hasApiKey && window.aistudio?.openSelectKey) {
                  await window.aistudio.openSelectKey();
                  setHasApiKey(true);
                }
              }}
            >
              <div className={`w-2 h-2 rounded-full ${hasApiKey ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
              <span className="text-xs font-mono text-zinc-400">
                {hasApiKey ? 'API KEY SET' : 'SETUP API KEY'}
              </span>
            </div>
            <button
              onClick={handleGenerateLogo}
              disabled={isGeneratingLogo}
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/5 text-xs font-mono text-zinc-400 transition-colors disabled:opacity-50"
            >
              {isGeneratingLogo ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ImageIcon className="w-3.5 h-3.5" />
              )}
              {isGeneratingLogo ? 'GENERATING...' : 'GENERATE LOGO'}
            </button>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-white/5">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-mono text-zinc-400">SYSTEM ONLINE</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'kitchen' ? (
          <KitchenWorkspace />
        ) : activeTab === 'guide' ? (
          <KitchenGuide />
        ) : activeTab === 'terminal' ? (
          <Terminal />
        ) : activeTab === 'ai' ? (
          <AIAssistant />
        ) : activeTab === 'theme' ? (
          <div className="bg-zinc-900/50 border border-white/5 rounded-2xl p-6">
            <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Theme Options
            </h2>
            <div className="grid grid-cols-4 gap-4">
              {['emerald', 'blue', 'purple', 'orange'].map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t as any)}
                  className={`p-4 rounded-xl border transition-colors flex flex-col items-center gap-3 ${
                    theme === t ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/5 bg-black/40 hover:border-white/20'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full bg-${t}-500`} />
                  <span className="text-xs font-bold text-zinc-200 capitalize">{t}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-zinc-500 mt-6">
              Note: Theme switching requires dynamic CSS variable setup in Tailwind. This is a placeholder for the UI.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-6">
            {/* Left Column: FSM & Device */}
            <div className="col-span-12 lg:col-span-4 space-y-6">
              
              {/* FSM State Machine */}
              <section className="bg-zinc-900/50 border border-white/5 rounded-2xl p-5">
                <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Safety State Machine
                </h2>
                <div className="space-y-2">
                  {FSM_STATES.map((state, idx) => {
                    const isActive = state === currentState;
                    const isPast = FSM_STATES.indexOf(state) < FSM_STATES.indexOf(currentState);
                    return (
                      <div key={state} className="flex items-center gap-3">
                        <div className="flex flex-col items-center">
                          <div className={`w-3 h-3 rounded-full border ${
                            isActive ? 'bg-emerald-500 border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 
                            isPast ? 'bg-zinc-700 border-zinc-700' : 'bg-transparent border-zinc-700'
                          }`} />
                          {idx < FSM_STATES.length - 1 && (
                            <div className={`w-0.5 h-4 ${isPast ? 'bg-zinc-700' : 'bg-zinc-800'}`} />
                          )}
                        </div>
                        <span className={`font-mono text-xs ${
                          isActive ? 'text-emerald-400 font-bold' : 
                          isPast ? 'text-zinc-500' : 'text-zinc-600'
                        }`}>
                          {state}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Device Profile */}
              <section className="bg-zinc-900/50 border border-white/5 rounded-2xl p-5">
                <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Smartphone className="w-4 h-4" />
                  Device Binding
                </h2>
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      {device ? (
                        <>
                          <div className="text-white font-medium">{device.model || device.product || 'Unknown Device'}</div>
                          <div className="text-xs font-mono text-zinc-500 mt-1">SN: {device.serial}</div>
                        </>
                      ) : (
                        <>
                          <div className="text-zinc-500 font-medium">No Device Detected</div>
                          <div className="text-xs font-mono text-zinc-600 mt-1">Connect via USB / ADB</div>
                        </>
                      )}
                    </div>
                    <div className={`px-2 py-1 rounded border text-[10px] font-mono uppercase ${
                      device ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-zinc-800 border-white/5 text-zinc-500'
                    }`}>
                      {device ? (device.state || 'ONLINE') : 'OFFLINE'}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-black/40 rounded-lg p-3 border border-white/5">
                      <div className="flex items-center gap-2 text-zinc-500 mb-1">
                        <Cpu className="w-3 h-3" />
                        <span className="text-[10px] uppercase">Mode</span>
                      </div>
                      <div className="text-xs font-mono text-zinc-300">{mockDevice.connection.mode}</div>
                    </div>
                    <div className="bg-black/40 rounded-lg p-3 border border-white/5">
                      <div className="flex items-center gap-2 text-zinc-500 mb-1">
                        <HardDrive className="w-3 h-3" />
                        <span className="text-[10px] uppercase">Slot</span>
                      </div>
                      <div className="text-xs font-mono text-zinc-300">{mockDevice.boot?.currentSlot?.toUpperCase()}</div>
                    </div>
                    <div className="bg-black/40 rounded-lg p-3 border border-white/5">
                      <div className="flex items-center gap-2 text-zinc-500 mb-1">
                        <Battery className="w-3 h-3" />
                        <span className="text-[10px] uppercase">Battery</span>
                      </div>
                      <div className="text-xs font-mono text-zinc-300">{mockDevice.telemetry?.batteryPercent}%</div>
                    </div>
                    <div className="bg-black/40 rounded-lg p-3 border border-white/5">
                      <div className="flex items-center gap-2 text-zinc-500 mb-1">
                        <ShieldAlert className="w-3 h-3" />
                        <span className="text-[10px] uppercase">Unlocked</span>
                      </div>
                      <div className="text-xs font-mono text-zinc-300">{mockDevice.boot?.bootloaderUnlocked ? 'YES' : 'NO'}</div>
                    </div>
                  </div>
                </div>
              </section>

            </div>

            {/* Right Column: Plan & TermiGuard */}
            <div className="col-span-12 lg:col-span-8 space-y-6">
              
              {/* Proposed Plan */}
              <section className="bg-zinc-900/50 border border-white/5 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                    <TerminalIcon className="w-4 h-4" />
                    Proposed Execution Plan
                  </h2>
                  <div className="flex gap-2">
                    <button 
                      onClick={handleValidatePlan}
                      disabled={validateMutation.isPending}
                      className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium transition-colors border border-white/5 flex items-center gap-2"
                    >
                      {validateMutation.isPending && <Loader2 className="w-3 h-3 animate-spin" />}
                      {validateMutation.isPending ? 'Validating...' : 'Validate Schema'}
                    </button>
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="text-xl font-medium text-white mb-1">{mockPlan.metadata.name}</h3>
                  <p className="text-sm text-zinc-400">{mockPlan.metadata.description}</p>
                </div>

                <div className="space-y-3">
                  {mockPlan.steps.map((step, idx) => (
                    <div key={step.id} className="bg-black/40 border border-white/5 rounded-xl p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-mono text-zinc-400">
                            {idx + 1}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-zinc-200">{step.name}</div>
                            <div className="text-xs font-mono text-zinc-500 mt-0.5">{step.tool}</div>
                          </div>
                        </div>
                        <div className={`px-2 py-1 rounded text-[10px] font-mono uppercase border ${
                          step.riskClass === 'FLASH' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                          step.riskClass === 'MUTATE_LOCAL' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                          'bg-blue-500/10 border-blue-500/20 text-blue-400'
                        }`}>
                          {step.riskClass}
                        </div>
                      </div>
                      
                      <div className="bg-zinc-900/80 rounded-lg p-3 overflow-x-auto">
                        <pre className="text-[11px] font-mono text-zinc-400">
                          {JSON.stringify(step.args, null, 2)}
                        </pre>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* TermiGuard Evaluation */}
              <section className="bg-zinc-900/50 border border-white/5 rounded-2xl p-5">
                <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  TermiGuard Policy Evaluation
                </h2>
                
                {validationResult ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-xl border ${
                      validationResult.valid ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {validationResult.valid ? (
                        <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <h4 className={`text-sm font-medium ${validationResult.valid ? 'text-emerald-400' : 'text-red-400'}`}>
                          {validationResult.valid ? 'Plan Validated & Policy Passed' : 'Policy Violation Detected'}
                        </h4>
                        <p className="text-xs text-zinc-400 mt-1">{validationResult.message || validationResult.error}</p>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="p-4 rounded-xl border border-dashed border-white/10 text-center">
                    <p className="text-sm text-zinc-500">Run validation to evaluate policy.</p>
                  </div>
                )}

                {/* Human Approval Gate */}
                {(currentState === 'FLASH_PREP' || currentState === 'FLASHING') && (
                  <div className={`mt-6 p-5 rounded-xl border ${
                    currentState === 'FLASHING' 
                      ? 'bg-emerald-500/5 border-emerald-500/20' 
                      : 'bg-amber-500/5 border-amber-500/20'
                  }`}>
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        currentState === 'FLASHING' ? 'bg-emerald-500/10' : 'bg-amber-500/10'
                      }`}>
                        {currentState === 'FLASHING' ? (
                          <CheckCircle className="w-5 h-5 text-emerald-500" />
                        ) : (
                          <AlertTriangle className="w-5 h-5 text-amber-500" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className={`text-sm font-medium ${
                          currentState === 'FLASHING' ? 'text-emerald-500' : 'text-amber-500'
                        }`}>
                          {currentState === 'FLASHING' ? 'Human Approval Granted' : 'Human Approval Required'}
                        </h4>
                        <p className="text-xs text-zinc-400 mt-1 mb-4">
                          {currentState === 'FLASHING' 
                            ? 'The plan has been authorized. Flashing operations are now permitted.'
                            : 'The current plan contains FLASH operations. TermiGuard requires explicit human approval before transitioning to FLASHING state.'}
                        </p>
                        <button 
                          onClick={handleApprove}
                          disabled={isApproving || currentState === 'FLASHING'}
                          className={`w-full py-2.5 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2 ${
                            currentState === 'FLASHING'
                              ? 'bg-emerald-500 text-black opacity-100 cursor-default'
                              : 'bg-amber-500 hover:bg-amber-400 text-black disabled:opacity-50'
                          }`}
                        >
                          {currentState === 'FLASHING' ? (
                            <>
                              <CheckCircle className="w-4 h-4" />
                              AUTHORIZATION CONFIRMED
                            </>
                          ) : isApproving ? (
                            'AUTHORIZING...'
                          ) : (
                            'AUTHORIZE FLASHING'
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </section>

            </div>
          </div>
        )}
      </main>
    </div>
  );
}
