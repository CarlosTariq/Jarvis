import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Globe,
  ExternalLink,
  Cpu,
  Sparkles,
  Search,
  CheckCircle2,
  Terminal,
} from 'lucide-react';
import { ChatMessage } from '../types/jarvis';
import { JarvisVoiceConfig, speakJarvis, stopSpeaking } from '../utils/jarvisVoice';
import { playJarvisChime, playArcPulse } from '../utils/soundEffects';

interface ChatHUDProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  isLoading: boolean;
  voiceConfig: JarvisVoiceConfig;
  onSpeakingChange: (speaking: boolean) => void;
  isSpeaking: boolean;
}

export const ChatHUD: React.FC<ChatHUDProps> = ({
  messages,
  onSendMessage,
  isLoading,
  voiceConfig,
  onSpeakingChange,
  isSpeaking,
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [recognitionSupported, setRecognitionSupported] = useState(true);
  const recognitionRef = useRef<any>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Setup Web Speech Recognition
  useEffect(() => {
    const SpeechRecognitionClass =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognitionClass) {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = voiceConfig.lang;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInputText(transcript);
      };

      recognition.onerror = (event: any) => {
        if (event.error === 'aborted' || event.error === 'no-speech') {
          // Normal user abort or silence, do not warn or break
          setIsListening(false);
          return;
        }
        console.warn('Speech recognition notice:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } else {
      setRecognitionSupported(false);
    }
  }, [voiceConfig.lang]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      playArcPulse(voiceConfig.soundSfx);
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.warn('Could not start recognition:', err);
      }
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isLoading) return;

    playJarvisChime(voiceConfig.soundSfx);
    setInputText('');
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
    await onSendMessage(trimmed);
  };

  const handlePlayVoice = (text: string) => {
    if (isSpeaking) {
      stopSpeaking();
      onSpeakingChange(false);
    } else {
      onSpeakingChange(true);
      speakJarvis(
        text,
        voiceConfig,
        () => onSpeakingChange(true),
        () => onSpeakingChange(false),
      );
    }
  };

  const quickPrompts = [
    'Pesquise notícias mundiais sobre tecnologia e IA em tempo real hoje',
    'Jarvis, aumente a potência do Reator Arc para 95% e trave as portas',
    'Qual é a previsão do tempo para amanhã e prepare a armadura Mark 85',
    'Execute diagnóstico quântico completo e análise preditiva do laboratório',
  ];

  return (
    <div className="flex flex-col h-full bg-slate-950/80 border border-cyan-500/30 rounded-xl overflow-hidden shadow-[0_0_25px_rgba(0,240,255,0.15)]">
      {/* HUD Header */}
      <div className="p-3 bg-black/70 border-b border-cyan-500/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-400" />
          <span className="font-mono text-xs font-bold text-white tracking-widest uppercase">
            TERMINAL DE COMANDO NEURAL J.A.R.V.I.S.
          </span>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-mono text-cyan-400/80">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            STARK-NET: ONLINE
          </span>
          <span className="hidden sm:inline">PESQUISA WEB: ATIVA</span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 max-h-[380px] sm:max-h-[460px]">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-mono text-cyan-400/70 uppercase">
                  {isUser ? 'Comandante Stark' : 'J.A.R.V.I.S. Mark VII'}
                </span>
                <span className="text-[9px] font-mono text-slate-500">{msg.timestamp}</span>
              </div>

              <div
                className={`relative max-w-[90%] sm:max-w-[80%] rounded-xl p-3.5 text-xs sm:text-sm font-mono leading-relaxed transition-all ${
                  isUser
                    ? 'bg-cyan-950/60 border border-cyan-500/50 text-cyan-100 shadow-[0_0_15px_rgba(0,240,255,0.2)]'
                    : 'bg-black/85 border border-cyan-500/40 text-cyan-300 shadow-[0_0_20px_rgba(0,240,255,0.1)]'
                }`}
              >
                {/* Visual HUD Corner accents */}
                <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyan-400/80" />
                <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-cyan-400/80" />
                <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-cyan-400/80" />
                <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-cyan-400/80" />

                {/* Message Body */}
                <div className="whitespace-pre-wrap">{msg.text}</div>

                {/* Execution Logs (IoT actions performed) */}
                {msg.executionLogs && msg.executionLogs.length > 0 && (
                  <div className="mt-2.5 pt-2 border-t border-cyan-500/20 space-y-1">
                    <div className="text-[10px] font-mono text-emerald-400 font-bold flex items-center gap-1">
                      <Cpu className="w-3.5 h-3.5" /> COMANDOS EXECUTADOS NA INFRAESTRUTURA:
                    </div>
                    {msg.executionLogs.map((log, i) => (
                      <div
                        key={i}
                        className="text-[10px] font-mono text-emerald-300/90 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        {log}
                      </div>
                    ))}
                  </div>
                )}

                {/* Real-time Web Search Grounding Sources */}
                {msg.webSources && msg.webSources.length > 0 && (
                  <div className="mt-2.5 pt-2 border-t border-cyan-500/20">
                    <div className="text-[10px] font-mono text-amber-400 font-bold flex items-center gap-1 mb-1">
                      <Globe className="w-3.5 h-3.5" /> FONTES EM TEMPO REAL VERIFICADAS:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.webSources.map((source, sIdx) => (
                        <a
                          key={sIdx}
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[9px] font-mono text-cyan-200 bg-cyan-950/80 hover:bg-cyan-900 px-2 py-0.5 rounded border border-cyan-500/40 flex items-center gap-1 hover:border-cyan-300 transition-colors"
                        >
                          <span className="truncate max-w-[160px]">{source.title}</span>
                          <ExternalLink className="w-2.5 h-2.5 text-cyan-400" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action buttons (Voice TTS replay) */}
                {!isUser && (
                  <div className="mt-2 pt-1 flex justify-end">
                    <button
                      onClick={() => handlePlayVoice(msg.text)}
                      className="text-cyan-400 hover:text-white p-1 rounded hover:bg-cyan-950/60 transition-colors cursor-pointer flex items-center gap-1 text-[10px]"
                      title="Reproduzir Voz Jarvis"
                    >
                      {isSpeaking ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-red-400" /> PARAR
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" /> REPRODUZIR VOZ
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-3 p-3 bg-black/70 border border-cyan-500/30 rounded-xl max-w-sm">
            <div className="w-5 h-5 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
            <div className="font-mono text-xs text-cyan-300 animate-pulse">
              Consultando rede neural & satélites orbitais...
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="px-4 py-2 bg-black/40 border-t border-cyan-500/20 overflow-x-auto whitespace-nowrap flex gap-2">
        {quickPrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => {
              setInputText(p);
            }}
            className="text-[10px] font-mono text-cyan-400/80 bg-slate-900/80 hover:bg-cyan-950 hover:text-cyan-200 px-2.5 py-1 rounded border border-cyan-500/20 transition-colors cursor-pointer shrink-0"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSend} className="p-3 bg-black/80 border-t border-cyan-500/30">
        <div className="flex items-center gap-2">
          {/* Voice Microphone Button */}
          <button
            type="button"
            onClick={toggleListening}
            className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
              isListening
                ? 'bg-red-950 border-red-500 text-red-300 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]'
                : 'bg-cyan-950/60 border-cyan-500/40 text-cyan-400 hover:bg-cyan-900/60'
            }`}
            title={
              recognitionSupported
                ? isListening
                  ? 'Ouvindo... Clique para pausar microfone'
                  : 'Falar com Jarvis (Reconhecimento de Voz)'
                : 'Microfone não suportado no navegador'
            }
          >
            {isListening ? <Mic className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              isListening
                ? 'Ouvindo sua voz com precisão neural...'
                : 'Fale ou digite qualquer comando ou pergunta para o Jarvis...'
            }
            className="flex-1 bg-black/70 border border-cyan-500/40 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-mono text-cyan-200 placeholder:text-cyan-500/50 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(0,240,255,0.25)]"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:hover:bg-cyan-500 text-slate-950 font-mono text-xs font-bold rounded-lg cursor-pointer transition-all shadow-[0_0_15px_rgba(0,240,255,0.4)] flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">ENVIAR</span>
          </button>
        </div>
      </form>
    </div>
  );
};
