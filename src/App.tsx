/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Shield,
  Layers,
  Zap,
  Sliders,
  Sparkles,
  Lock,
  BrainCircuit,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Activity,
  Radio,
  Eye,
  Settings,
  Cpu,
} from 'lucide-react';
import { ArcReactorCanvas } from './components/ArcReactorCanvas';
import { HolographicAROverlay } from './components/HolographicAROverlay';
import { TacticalIoTGrid } from './components/TacticalIoTGrid';
import { PredictiveContextPanel } from './components/PredictiveContextPanel';
import { QuantumCryptoPanel } from './components/QuantumCryptoPanel';
import { ReinforcementLearningPanel } from './components/ReinforcementLearningPanel';
import { ChatHUD } from './components/ChatHUD';
import { VoiceSettingsModal } from './components/VoiceSettingsModal';
import { IoTDevice, ChatMessage, QuantumState, RLState, PredictiveContext } from './types/jarvis';
import { JarvisVoiceConfig, defaultVoiceConfig, speakJarvis } from './utils/jarvisVoice';
import { playArcPulse, playJarvisChime, playTacticalScan } from './utils/soundEffects';

type ActiveTab = 'core' | 'ar' | 'iot' | 'predictive' | 'quantum' | 'rl';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('core');
  const [devices, setDevices] = useState<IoTDevice[]>([]);
  const [quantumState, setQuantumState] = useState<QuantumState>({
    status: 'ENTANGLEMENT_VERIFIED',
    qkdEntropyRate: 99.992,
    activeProtocol: 'Kyber-1024 + Dilithium-5 (PQC-Stark Hybrid)',
    latticeDimension: 2048,
    keysExchanged: 148920,
    starkShieldFirewall: 'MAXIMUM',
    lastHandshake: new Date().toISOString(),
  });
  const [rlState, setRlState] = useState<RLState>({
    totalInteractions: 142,
    rewardScore: 99.4,
    plasticityIndex: 0.94,
    policyVersion: 'Stark-RL-NeuroV8.6',
    userPreferences: {
      directness: 0.85,
      witLevel: 0.78,
      proactiveAlerts: true,
      energySaverMode: false,
      preferredColorTone: '#00f0ff',
    },
    adaptationLog: [],
  });
  const [predictiveContext, setPredictiveContext] = useState<PredictiveContext | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-msg',
      sender: 'jarvis',
      text: 'Todos os sistemas operacionais online, senhor. O Reator Arc está calibrado em 88% da potência nominal, a criptografia pós-quântica está ativa e a conexão orbital com a Web está estabelecida. Como posso auxiliá-lo nesta sessão?',
      timestamp: '00:00',
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceConfig, setVoiceConfig] = useState<JarvisVoiceConfig>(defaultVoiceConfig);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [platformName, setPlatformName] = useState('DESKTOP / WINDOWS');

  // Detect platform (Windows, iOS, Android, macOS)
  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      const ua = navigator.userAgent;
      if (/iPad|iPhone|iPod/.test(ua)) setPlatformName('APPLE iOS');
      else if (/Android/.test(ua)) setPlatformName('GOOGLE ANDROID');
      else if (/Win/.test(ua)) setPlatformName('MICROSOFT WINDOWS');
      else if (/Mac/.test(ua)) setPlatformName('APPLE macOS');
      else setPlatformName('SISTEMA CROSS-PLATFORM');
    }
  }, []);

  // Fetch initial state from backend
  const fetchAllState = async () => {
    try {
      const [devRes, predRes, quantRes, rlRes] = await Promise.all([
        fetch('/api/jarvis/iot-devices').then((r) => r.json()),
        fetch('/api/jarvis/predictive-context').then((r) => r.json()),
        fetch('/api/jarvis/quantum-crypto').then((r) => r.json()),
        fetch('/api/jarvis/rl-engine').then((r) => r.json()),
      ]);

      if (devRes.devices) setDevices(devRes.devices);
      if (predRes.predictions) setPredictiveContext(predRes);
      if (quantRes.quantumState) setQuantumState(quantRes.quantumState);
      if (rlRes.rlState) setRlState(rlRes.rlState);
    } catch (e) {
      console.warn('Backend initial fetch error:', e);
    }
  };

  useEffect(() => {
    fetchAllState();
  }, []);

  // Send message to Jarvis
  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 25000);

      const res = await fetch('/api/jarvis/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          history: messages.map((m) => ({
            role: m.sender === 'user' ? 'user' : 'model',
            text: m.text,
          })),
        }),
      });
      clearTimeout(timeoutId);

      const data = await res.json();

      if (data.devices) setDevices(data.devices);
      if (data.quantumState) setQuantumState(data.quantumState);
      if (data.rlScore) {
        setRlState((prev) => ({ ...prev, rewardScore: data.rlScore }));
      }

      const jarvisMsg: ChatMessage = {
        id: `jarvis-${Date.now()}`,
        sender: 'jarvis',
        text: data.reply || 'Comando processado com sucesso, senhor.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        executionLogs: data.executionLogs,
        webSources: data.webSources,
        searchQueries: data.searchQueries,
      };

      setMessages((prev) => [...prev, jarvisMsg]);

      // Speak answer if autoSpeak is enabled
      if (voiceConfig.autoSpeak) {
        setIsSpeaking(true);
        speakJarvis(
          jarvisMsg.text,
          voiceConfig,
          () => setIsSpeaking(true),
          () => setIsSpeaking(false),
        );
      }
    } catch (err: any) {
      console.error('Chat error:', err);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'jarvis',
        text: 'Alerta: Uma perturbação nos links neurais de comunicação ocorreu. Tentando reconectar aos servidores Stark...',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // IoT Device update
  const handleUpdateDevice = async (deviceId: string, action: string, value?: string) => {
    try {
      const res = await fetch('/api/jarvis/iot-devices/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId, action, value }),
      });
      const data = await res.json();
      if (data.devices) {
        setDevices(data.devices);
      }
    } catch (e) {
      console.error('Failed to update device:', e);
    }
  };

  // Rotate quantum keys
  const handleRotateQuantumKeys = async () => {
    try {
      const res = await fetch('/api/jarvis/quantum-crypto/rotate', {
        method: 'POST',
      });
      const data = await res.json();
      if (data.quantumState) setQuantumState(data.quantumState);
    } catch (e) {
      console.error('Failed to rotate quantum keys:', e);
    }
  };

  // Reinforcement learning feedback
  const handleSendFeedback = async (rating: number, feedback: string) => {
    try {
      const res = await fetch('/api/jarvis/rl-engine/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, feedback }),
      });
      const data = await res.json();
      if (data.rlState) setRlState(data.rlState);
    } catch (e) {
      console.error('Failed to send RL feedback:', e);
    }
  };

  // Execute suggested predictive action
  const handleExecutePredictiveAction = async (actionCode: string) => {
    if (actionCode === 'ESTABILIZAR_REATOR') {
      await handleSendMessage('Jarvis, execute a estabilização de plasma magneto-hidrodinâmica do Reator Arc.');
    } else if (actionCode === 'MODO_SENTINELA_NOTURNO') {
      await handleSendMessage('Jarvis, ative o Modo Noturno com patrulha de drones sentinela e iluminação reduzida.');
    } else if (actionCode === 'SINCRONIZAR_MARK85') {
      await handleSendMessage('Jarvis, sincronize a telemetria do traje Mark 85 com a rede orbital.');
    } else if (actionCode === 'RODAR_CHAVES_QUANTICAS') {
      await handleRotateQuantumKeys();
      await handleSendMessage('Jarvis, confirme a rotação das chaves quânticas de rede.');
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const arcReactorDevice = devices.find((d) => d.id === 'arc-core-01');
  const arcPower = arcReactorDevice?.state.level ?? 88;

  return (
    <div className="min-h-screen bg-[#020611] text-cyan-400 font-sans selection:bg-cyan-500/30 selection:text-white flex flex-col relative overflow-hidden">
      {/* Background Holographic Grid Texture */}
      <div
        className="fixed inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 30%, rgba(0, 240, 255, 0.15) 0%, transparent 60%),
                            linear-gradient(rgba(0, 240, 255, 0.1) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(0, 240, 255, 0.1) 1px, transparent 1px)`,
          backgroundSize: '100% 100%, 48px 48px, 48px 48px',
        }}
      />

      {/* Top Stark Navigation Bar */}
      <header className="relative z-30 border-b border-cyan-500/30 bg-black/80 backdrop-blur-md px-4 py-2.5 flex items-center justify-between">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div
            onClick={() => {
              playArcPulse(soundEnabled);
              setActiveTab('core');
            }}
            className="w-9 h-9 rounded-full border-2 border-cyan-400 bg-cyan-950 flex items-center justify-center cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.6)] group"
            title="Núcleo Stark - Voltar ao Centro Holográfico"
          >
            <Zap className="w-5 h-5 text-cyan-300 group-hover:scale-110 transition-transform" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-extrabold text-sm sm:text-base text-white tracking-widest">
                J.A.R.V.I.S.
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-400/50 font-semibold tracking-wider">
                MARK VII
              </span>
            </div>
            <div className="text-[10px] font-mono text-cyan-400/70 flex items-center gap-2">
              <span>STARK INDUSTRIES OS</span>
              <span>•</span>
              <span className="text-emerald-400 font-semibold">{platformName}</span>
            </div>
          </div>
        </div>

        {/* Global Telemetry Chips */}
        <div className="hidden lg:flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/60 border border-cyan-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-white">REATOR ARC:</span>
            <span className="text-amber-400 font-bold">{arcPower}%</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/60 border border-cyan-500/30">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-white">QKD:</span>
            <span className="text-emerald-300 font-bold">{quantumState.qkdEntropyRate}%</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/60 border border-cyan-500/30">
            <BrainCircuit className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-white">RL SCORE:</span>
            <span className="text-purple-300 font-bold">{rlState.rewardScore}%</span>
          </div>
        </div>

        {/* Controls (Sound, Voice, Fullscreen) */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              setVoiceConfig({ ...voiceConfig, soundSfx: !soundEnabled });
            }}
            className="p-2 rounded-lg bg-slate-900 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-950 transition-colors cursor-pointer"
            title={soundEnabled ? 'Silenciar Efeitos Sonoros' : 'Ativar Efeitos Sonoros'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-300" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          <button
            onClick={() => setIsVoiceModalOpen(true)}
            className="p-2 rounded-lg bg-slate-900 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-950 transition-colors cursor-pointer"
            title="Configurar Voz e Sintetizador Jarvis"
          >
            <Settings className="w-4 h-4 text-cyan-300" />
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-lg bg-slate-900 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-950 transition-colors cursor-pointer"
            title="Tela Inteira HUD"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Subsystem Navigation Tabs */}
      <nav className="relative z-20 bg-black/60 border-b border-cyan-500/20 px-2 sm:px-4 py-2 overflow-x-auto whitespace-nowrap">
        <div className="flex items-center gap-1.5 sm:gap-2 max-w-7xl mx-auto">
          <button
            onClick={() => {
              playJarvisChime(soundEnabled);
              setActiveTab('core');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'core'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(0,240,255,0.5)]'
                : 'text-cyan-400/80 hover:bg-cyan-950/60 border border-transparent hover:border-cyan-500/30'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>CENTRO HOLOGRÁFICO</span>
          </button>

          <button
            onClick={() => {
              playTacticalScan(soundEnabled);
              setActiveTab('ar');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'ar'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(0,240,255,0.5)]'
                : 'text-cyan-400/80 hover:bg-cyan-950/60 border border-transparent hover:border-cyan-500/30'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>REALIDADE AUMENTADA (AR)</span>
          </button>

          <button
            onClick={() => {
              playJarvisChime(soundEnabled);
              setActiveTab('iot');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'iot'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(0,240,255,0.5)]'
                : 'text-cyan-400/80 hover:bg-cyan-950/60 border border-transparent hover:border-cyan-500/30'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>DISPOSITIVOS IOT STARK</span>
          </button>

          <button
            onClick={() => {
              playJarvisChime(soundEnabled);
              setActiveTab('predictive');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'predictive'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(0,240,255,0.5)]'
                : 'text-cyan-400/80 hover:bg-cyan-950/60 border border-transparent hover:border-cyan-500/30'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>ANÁLISE PREDITIVA</span>
          </button>

          <button
            onClick={() => {
              playJarvisChime(soundEnabled);
              setActiveTab('quantum');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'quantum'
                ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.5)]'
                : 'text-emerald-400/80 hover:bg-emerald-950/60 border border-transparent hover:border-emerald-500/30'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>CRIPTOGRAFIA QUÂNTICA</span>
          </button>

          <button
            onClick={() => {
              playJarvisChime(soundEnabled);
              setActiveTab('rl');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'rl'
                ? 'bg-purple-500 text-slate-950 shadow-[0_0_15px_rgba(168,85,247,0.5)]'
                : 'text-purple-400/80 hover:bg-purple-950/60 border border-transparent hover:border-purple-500/30'
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>APRENDIZADO POR REFORÇO</span>
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 relative z-10 max-w-7xl w-full mx-auto p-3 sm:p-4 md:p-6 overflow-y-auto">
        {/* TAB 1: CORE HOLOGRAPHIC MODE */}
        {activeTab === 'core' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Arc Reactor Core Visualizer & Tactical Telemetry */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center space-y-4 bg-slate-950/60 border border-cyan-500/30 rounded-xl p-5 shadow-[0_0_25px_rgba(0,240,255,0.1)]">
              <div className="w-full flex items-center justify-between border-b border-cyan-500/20 pb-2">
                <span className="text-xs font-mono font-bold text-white flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
                  NÚCLEO DO REATOR ARC (MARK VII)
                </span>
                <span className="text-[10px] font-mono text-cyan-400/80">3.4 GIGAWATTS</span>
              </div>

              {/* The Interactive Rotating 3D Arc Reactor */}
              <ArcReactorCanvas
                isSpeaking={isSpeaking}
                isProcessing={isLoading}
                powerLevel={arcPower}
                onClick={() => {
                  playArcPulse(soundEnabled);
                  handleSendMessage('Jarvis, qual é o status e estabilidade atual do Reator Arc?');
                }}
              />

              {/* Quick status telemetry pill strip */}
              <div className="w-full grid grid-cols-2 gap-2 text-[10px] font-mono">
                <div className="bg-black/60 border border-cyan-500/30 rounded p-2 text-center">
                  <span className="text-cyan-400/70 block">TEMPERATURA NÚCLEO</span>
                  <span className="text-white font-bold">420 K (ESTÁVEL)</span>
                </div>
                <div className="bg-black/60 border border-cyan-500/30 rounded p-2 text-center">
                  <span className="text-cyan-400/70 block">CONFINAMENTO MAGNÉTICO</span>
                  <span className="text-emerald-400 font-bold">100.0% COERENTE</span>
                </div>
              </div>

              {/* Quick Stark Protocol Trigger Buttons */}
              <div className="w-full pt-2 border-t border-cyan-500/20">
                <span className="text-[10px] font-mono text-cyan-400/70 block mb-1.5">
                  AÇÕES DIRETAS DO LABORATÓRIO:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      playTacticalScan(soundEnabled);
                      setActiveTab('ar');
                    }}
                    className="p-2 bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-500/40 rounded text-[11px] font-mono text-cyan-300 font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_0_10px_rgba(0,240,255,0.2)]"
                  >
                    <Eye className="w-3.5 h-3.5 text-cyan-400" /> ATIVAR MODO AR
                  </button>

                  <button
                    onClick={() => {
                      playJarvisChime(soundEnabled);
                      handleSendMessage('Jarvis, prepare o traje Mark LXXXV para voo e faça diagnóstico dos propulsores.');
                    }}
                    className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded text-[11px] font-mono text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5 text-red-400" /> DEPLOY MARK 85
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Chat Terminal HUD */}
            <div className="lg:col-span-7 h-[580px] sm:h-[620px]">
              <ChatHUD
                messages={messages}
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
                voiceConfig={voiceConfig}
                onSpeakingChange={setIsSpeaking}
                isSpeaking={isSpeaking}
              />
            </div>
          </div>
        )}

        {/* TAB 2: AUGMENTED REALITY (AR) MODE */}
        {activeTab === 'ar' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-mono font-bold text-white flex items-center gap-2">
                  <Eye className="w-5 h-5 text-cyan-400" />
                  INTERFACE HOLOGRÁFICA DE REALIDADE AUMENTADA (AR HUD)
                </h2>
                <p className="text-xs font-mono text-cyan-400/80">
                  Sobreponha a telemetria do Homem de Ferro ao seu ambiente via câmera ou simulação espacial 3D.
                </p>
              </div>
              <button
                onClick={() => {
                  playJarvisChime(soundEnabled);
                  setActiveTab('core');
                }}
                className="text-xs font-mono px-3 py-1.5 bg-black/60 border border-cyan-500/40 rounded text-cyan-300 hover:bg-cyan-950 cursor-pointer"
              >
                VOLTAR AO CHAT &rarr;
              </button>
            </div>

            <HolographicAROverlay
              devices={devices}
              onSelectDevice={(device) => {
                handleSendMessage(`Jarvis, forneça o diagnóstico detalhado de ${device.name}.`);
              }}
              soundEnabled={soundEnabled}
            />
          </div>
        )}

        {/* TAB 3: IOT SMART DEVICES & PROTOCOLS */}
        {activeTab === 'iot' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-mono font-bold text-white flex items-center gap-2">
                <Radio className="w-5 h-5 text-cyan-400" />
                ECOSSISTEMA IOT STARK INDUSTRIES & RESIDENCIAL
              </h2>
              <p className="text-xs font-mono text-cyan-400/80">
                Controle inteligente de iluminação, reatores, trajes Mark, climatização e automação multi-dispositivo por processamento de linguagem natural.
              </p>
            </div>

            <TacticalIoTGrid
              devices={devices}
              onUpdateDevice={handleUpdateDevice}
              soundEnabled={soundEnabled}
            />
          </div>
        )}

        {/* TAB 4: PREDICTIVE CONTEXT ENGINE */}
        {activeTab === 'predictive' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-mono font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                MOTOR DE ANÁLISE PREDITIVA DE CONTEXTO
              </h2>
              <p className="text-xs font-mono text-cyan-400/80">
                Antecipação de necessidades operacionais, avaliação preditiva climática e alocação energética em tempo real.
              </p>
            </div>

            <PredictiveContextPanel
              context={predictiveContext}
              onExecuteAction={handleExecutePredictiveAction}
              soundEnabled={soundEnabled}
            />
          </div>
        )}

        {/* TAB 5: QUANTUM CRYPTOGRAPHY */}
        {activeTab === 'quantum' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-mono font-bold text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-emerald-400" />
                SUBSISTEMA DE SEGURANÇA POR CRIPTOGRAFIA QUÂNTICA
              </h2>
              <p className="text-xs font-mono text-cyan-400/80">
                Distribuição de Chaves Quânticas (QKD) por emaranhamento fotônico e criptografia baseada em reticulados pós-quânticos NIST.
              </p>
            </div>

            <QuantumCryptoPanel
              quantumState={quantumState}
              onRotateKeys={handleRotateQuantumKeys}
              soundEnabled={soundEnabled}
            />
          </div>
        )}

        {/* TAB 6: REINFORCEMENT LEARNING */}
        {activeTab === 'rl' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-mono font-bold text-white flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-purple-400" />
                MOTOR DE AUTO-EVOLUÇÃO POR APRENDIZADO POR REFORÇO (RL)
              </h2>
              <p className="text-xs font-mono text-cyan-400/80">
                Adaptação contínua e dinâmica da inteligência do Jarvis às necessidades específicas e feedback do usuário.
              </p>
            </div>

            <ReinforcementLearningPanel
              rlState={rlState}
              onSendFeedback={handleSendFeedback}
              soundEnabled={soundEnabled}
            />
          </div>
        )}
      </main>

      {/* Voice Settings Modal */}
      <VoiceSettingsModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        config={voiceConfig}
        onChangeConfig={setVoiceConfig}
      />
    </div>
  );
}
