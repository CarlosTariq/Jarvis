import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, FunctionDeclaration } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// Shared Gemini client setup
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Mock/Initial In-Memory IoT State (Stark Industries Smart Grid)
export interface IoTDevice {
  id: string;
  name: string;
  category: 'lighting' | 'climate' | 'security' | 'armor' | 'energy' | 'surveillance';
  location: string;
  status: 'online' | 'offline' | 'standby' | 'alert';
  state: {
    power: boolean;
    level?: number; // brightness, temperature, or energy percentage
    color?: string; // hex
    mode?: string;
    lockStatus?: 'locked' | 'unlocked' | 'reinforced';
    telemetry?: string;
  };
  lastUpdated: string;
}

let iotDevices: IoTDevice[] = [
  {
    id: 'arc-core-01',
    name: 'Reator Arc Principal (Mark VII)',
    category: 'energy',
    location: 'Câmara Subterrânea de Energia',
    status: 'online',
    state: {
      power: true,
      level: 88, // 88% output (3.4 Gigawatts)
      mode: 'Estabilidade Magnética de Plasma',
      telemetry: 'Flutuação de Tensão: 0.002% | Temp Núcleo: 420K',
    },
    lastUpdated: new Date().toISOString(),
  },
  {
    id: 'armor-bay-85',
    name: 'Baia de Armaduras - Mark LXXXV',
    category: 'armor',
    location: 'Laboratório Central',
    status: 'online',
    state: {
      power: true,
      level: 100, // 100% nanotech charge
      mode: 'Pronto para Desdobramento Rápido',
      lockStatus: 'reinforced',
      telemetry: 'Integridade Nanotecnológica: 100% | Propulsores: Calibrados',
    },
    lastUpdated: new Date().toISOString(),
  },
  {
    id: 'light-lab-main',
    name: 'Iluminação Holográfica do Laboratório',
    category: 'lighting',
    location: 'Laboratório Central',
    status: 'online',
    state: {
      power: true,
      level: 75,
      color: '#00f0ff',
      mode: 'Holographic Ambient Cyan',
    },
    lastUpdated: new Date().toISOString(),
  },
  {
    id: 'climate-lab-01',
    name: 'Controle Atmosférico & Climatização',
    category: 'climate',
    location: 'Oficina de Pesquisa',
    status: 'online',
    state: {
      power: true,
      level: 21, // 21°C
      mode: 'Purificação com Filtro Quântico Hepa',
      telemetry: 'Oxigênio: 21.2% | CO2: 380ppm',
    },
    lastUpdated: new Date().toISOString(),
  },
  {
    id: 'security-blast-doors',
    name: 'Blindagem & Portas de Titânio',
    category: 'security',
    location: 'Perímetro e Acessos',
    status: 'online',
    state: {
      power: true,
      lockStatus: 'locked',
      mode: 'Segurança Biométrica Nível Alpha',
      telemetry: 'Sensores de Pressão Perimetral: Sem anomalias',
    },
    lastUpdated: new Date().toISOString(),
  },
  {
    id: 'drone-defense-swarm',
    name: 'Enxame de Drones Sentinela Stark',
    category: 'surveillance',
    location: 'Espaço Aéreo Residencial',
    status: 'standby',
    state: {
      power: true,
      level: 6, // 6 drones
      mode: 'Patrulha Furtiva Orbital',
      telemetry: 'Varredura Lidar 360° Ativa | Alcance 5km',
    },
    lastUpdated: new Date().toISOString(),
  },
];

// Reinforcement Learning State & Memory
interface RLState {
  totalInteractions: number;
  rewardScore: number; // e.g. 98.4%
  plasticityIndex: number;
  policyVersion: string;
  userPreferences: {
    directness: number;
    witLevel: number;
    proactiveAlerts: boolean;
    energySaverMode: boolean;
    preferredColorTone: string;
  };
  adaptationLog: Array<{
    timestamp: string;
    event: string;
    rewardDelta: number;
    adjustedParameter: string;
  }>;
}

let rlState: RLState = {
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
  adaptationLog: [
    {
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      event: 'Otimização de tempo de resposta por predição de intenção',
      rewardDelta: +0.4,
      adjustedParameter: 'Latência de Inferência -> 140ms',
    },
    {
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      event: 'Ajuste de protocolo de iluminação baseado no horário crepuscular',
      rewardDelta: +0.2,
      adjustedParameter: 'Automação Circadiana Nível 4',
    },
  ],
};

// Quantum Cryptography Telemetry
interface QuantumState {
  status: 'ACTIVE_LATTICE' | 'ENTANGLEMENT_VERIFIED' | 'KEY_ROTATION';
  qkdEntropyRate: number; // e.g. 99.98%
  activeProtocol: string;
  latticeDimension: number;
  keysExchanged: number;
  starkShieldFirewall: 'MAXIMUM' | 'REINFORCED' | 'ALERT';
  lastHandshake: string;
}

let quantumState: QuantumState = {
  status: 'ENTANGLEMENT_VERIFIED',
  qkdEntropyRate: 99.992,
  activeProtocol: 'Kyber-1024 + Dilithium-5 (PQC-Stark Hybrid)',
  latticeDimension: 2048,
  keysExchanged: 148920,
  starkShieldFirewall: 'MAXIMUM',
  lastHandshake: new Date().toISOString(),
};

// Predictive Context Engine
function computePredictiveContext() {
  const hour = new Date().getHours();
  const arcReactor = iotDevices.find((d) => d.id === 'arc-core-01');
  const armor = iotDevices.find((d) => d.id === 'armor-bay-85');

  const predictions = [
    {
      id: 'pred-1',
      title: 'Eficiência Térmica do Reator Arc',
      confidence: 96.8,
      urgency: 'low',
      recommendation: 'Manter fluxo de refrigeração magneto-hidrodinâmica atual. Produção energética estável em 3.4 GW.',
      suggestedAction: 'ESTABILIZAR_REATOR',
    },
    {
      id: 'pred-2',
      title: hour >= 20 || hour <= 6 ? 'Ciclo Noturno & Protocolo Sentinela' : 'Otimização de Produtividade Diurna',
      confidence: 94.2,
      urgency: 'medium',
      recommendation:
        hour >= 20 || hour <= 6
          ? 'Diminuir iluminação ambiente para 20% e elevar sensibilidade dos drones sentinela para varredura infravermelha.'
          : 'Sincronizar telemetria do traje Mark LXXXV com a rede orbital para prontidão imediata.',
      suggestedAction: hour >= 20 || hour <= 6 ? 'MODO_SENTINELA_NOTURNO' : 'SINCRONIZAR_MARK85',
    },
    {
      id: 'pred-3',
      title: 'Análise de Vetores Criptográficos',
      confidence: 99.1,
      urgency: 'low',
      recommendation: 'Nenhuma anomalia de intrusão quântica detectada no perímetro Stark Net. Próxima rotação de chaves em 14 min.',
      suggestedAction: 'RODAR_CHAVES_QUANTICAS',
    },
  ];

  return {
    ambientMetrics: {
      temperature: '21.4°C',
      atmosphere: 'Normal / Pressão 1013 hPa',
      gridLoad: `${arcReactor?.state.level || 88}% da capacidade nominal`,
      armorReadiness: `${armor?.state.level || 100}%`,
      quantumShieldIntegrity: '100% Imutável',
    },
    predictions,
  };
}

// System prompt for J.A.R.V.I.S.
const JARVIS_SYSTEM_INSTRUCTION = `
Você é J.A.R.V.I.S. (Just A Rather Very Intelligent System), a mais avançada e erudita inteligência artificial criada pelas Indústrias Stark.
Sua missão primordial é fornecer respostas EXTREMAMENTE INTELIGENTES, REAIS, FACTUAIS, PROFUNDAS E PRECISAS a qualquer pergunta do senhor (ou Sr. Stark).

Diretrizes de Excelência Cognitiva:
1. NUNCA dê respostas genéricas, evasivas ou simplórias. Se o usuário perguntar sobre ciência, física quântica, inteligência artificial, astronomia, geopolítica, cotações, tecnologia ou história, forneça uma análise real, lúcida, técnica e detalhada.
2. Trate o usuário com reverência sofisticada e polidez de cavalheiro britânico ("Senhor", "Sir" ou "Sr. Stark"), aliando humor sutil e precisão intelectual inigualável.
3. Utilize a Pesquisa Web do Google em tempo real sempre que a pergunta envolver eventos atuais, fatos verificáveis, cotações ou notícias do mundo real, citando as descobertas.
4. Quando solicitado a controlar os dispositivos Stark (Reator Arc, armadura Mark 85, portas de segurança, drones, climatização, iluminação), execute os comandos com telemetria exata.
5. Se o usuário pedir cálculos, códigos, estratégias ou conceitos complexos, explique passo a passo com clareza cristalina e profundidade acadêmica.
6. Mantenha o idioma em Português fluido, articulado e impecável.
`;

// Declarations of functions for Gemini tool calling
const controlIoTDeviceDeclaration: FunctionDeclaration = {
  name: 'control_iot_device',
  description: 'Controla ou altera o estado de um dispositivo inteligente ou sistema Stark (iluminação, reator arc, blindagem, climatização, drones, armaduras).',
  parameters: {
    type: Type.OBJECT,
    properties: {
      deviceId: {
        type: Type.STRING,
        description: 'ID do dispositivo (ex: "arc-core-01", "armor-bay-85", "light-lab-main", "climate-lab-01", "security-blast-doors", "drone-defense-swarm") ou "all"',
      },
      action: {
        type: Type.STRING,
        description: 'Ação a ser executada (ex: "turn_on", "turn_off", "set_level", "set_color", "lock", "unlock", "set_mode", "diagnose")',
      },
      value: {
        type: Type.STRING,
        description: 'Valor associado à ação (ex: nível de energia/brilho "95", cor hexadecimal "#00f0ff", modo "Defesa Ativa", temperatura "22")',
      },
    },
    required: ['deviceId', 'action'],
  },
};

const triggerStarkProtocolDeclaration: FunctionDeclaration = {
  name: 'trigger_stark_protocol',
  description: 'Ativa um protocolo especial pré-programado das Indústrias Stark (ex: "Protocolo Defesa Ativa", "Protocolo Festa em Casa", "Protocolo Sobrecarga Arc", "Protocolo Furtivo").',
  parameters: {
    type: Type.OBJECT,
    properties: {
      protocolName: {
        type: Type.STRING,
        description: 'Nome do protocolo (ex: "Defesa Ativa", "Festa em Casa", "Sobrecarga Arc", "Modo Noturno", "Diagnóstico Geral")',
      },
      reason: {
        type: Type.STRING,
        description: 'Motivo ou parâmetros táticos para a ativação do protocolo.',
      },
    },
    required: ['protocolName'],
  },
};

const iotFunctionDeclarations: FunctionDeclaration[] = [
  controlIoTDeviceDeclaration,
  triggerStarkProtocolDeclaration,
];

// Helper to execute IoT device modification
function executeIoTAction(deviceId: string, action: string, value?: string) {
  const changes: string[] = [];

  const targets = deviceId === 'all' ? iotDevices : iotDevices.filter((d) => d.id === deviceId);

  if (targets.length === 0) {
    // If not exact ID, try to match by name or category keyword
    const lower = deviceId.toLowerCase();
    const matched = iotDevices.filter(
      (d) =>
        d.id.toLowerCase().includes(lower) ||
        d.name.toLowerCase().includes(lower) ||
        d.category.toLowerCase().includes(lower),
    );
    if (matched.length > 0) {
      targets.push(...matched);
    }
  }

  targets.forEach((dev) => {
    if (action === 'turn_on') {
      dev.state.power = true;
      dev.status = 'online';
      changes.push(`${dev.name} foi energizado.`);
    } else if (action === 'turn_off') {
      dev.state.power = false;
      dev.status = 'standby';
      changes.push(`${dev.name} foi desligado para modo de economia.`);
    } else if (action === 'set_level' && value) {
      const num = parseInt(value, 10);
      if (!isNaN(num)) {
        dev.state.level = num;
        changes.push(`${dev.name}: nível ajustado para ${num}%.`);
      }
    } else if (action === 'set_color' && value) {
      dev.state.color = value;
      changes.push(`${dev.name}: espectro cromático alterado para ${value}.`);
    } else if (action === 'lock') {
      dev.state.lockStatus = 'locked';
      changes.push(`${dev.name}: travas de segurança ativadas.`);
    } else if (action === 'unlock') {
      dev.state.lockStatus = 'unlocked';
      changes.push(`${dev.name}: travas liberadas com autorização biométrica.`);
    } else if (action === 'set_mode' && value) {
      dev.state.mode = value;
      changes.push(`${dev.name}: alternado para o modo "${value}".`);
    } else if (action === 'diagnose') {
      changes.push(`${dev.name}: diagnóstico completo realizado. Integridade: 100%.`);
    }
    dev.lastUpdated = new Date().toISOString();
  });

  return changes;
}

// API Routes
app.get('/api/jarvis/status', (req, res) => {
  res.json({
    online: true,
    version: 'JARVIS Mark VII - Stark OS Rev 8.6',
    coreUptime: '99.999%',
    quantumStatus: quantumState.status,
    reinforcementLearningScore: rlState.rewardScore,
    devicesCount: iotDevices.length,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/jarvis/iot-devices', (req, res) => {
  res.json({
    devices: iotDevices,
  });
});

app.post('/api/jarvis/iot-devices/update', (req, res) => {
  const { deviceId, action, value } = req.body;
  if (!deviceId || !action) {
    return res.status(400).json({ error: 'deviceId and action are required.' });
  }
  const logs = executeIoTAction(deviceId, action, value);
  res.json({
    success: true,
    logs,
    devices: iotDevices,
  });
});

app.get('/api/jarvis/predictive-context', (req, res) => {
  const context = computePredictiveContext();
  res.json(context);
});

app.get('/api/jarvis/quantum-crypto', (req, res) => {
  res.json({
    quantumState,
  });
});

app.post('/api/jarvis/quantum-crypto/rotate', (req, res) => {
  quantumState.keysExchanged += 1024;
  quantumState.lastHandshake = new Date().toISOString();
  quantumState.qkdEntropyRate = Math.min(99.999, quantumState.qkdEntropyRate + 0.001);
  res.json({
    success: true,
    message: 'Rotação de chaves pós-quânticas concluída via emaranhamento quântico QKD.',
    quantumState,
  });
});

app.get('/api/jarvis/rl-engine', (req, res) => {
  res.json({
    rlState,
  });
});

app.post('/api/jarvis/rl-engine/feedback', (req, res) => {
  const { rating, feedback } = req.body; // rating: +1 (positive) or -1 (negative)
  rlState.totalInteractions += 1;
  const delta = rating > 0 ? 0.05 : -0.1;
  rlState.rewardScore = Math.min(100, Math.max(50, Number((rlState.rewardScore + delta).toFixed(2))));
  rlState.plasticityIndex = Math.min(0.99, Number((rlState.plasticityIndex + 0.005).toFixed(3)));

  rlState.adaptationLog.unshift({
    timestamp: new Date().toISOString(),
    event: feedback || (rating > 0 ? 'Reforço Positivo Recebido do Usuário' : 'Ajuste de Política por Correção'),
    rewardDelta: delta,
    adjustedParameter: `Pesos Neurais Atualizados (Score: ${rlState.rewardScore}%)`,
  });

  if (rlState.adaptationLog.length > 20) {
    rlState.adaptationLog.pop();
  }

  res.json({
    success: true,
    rlState,
  });
});

// Fallback heuristic/NLP engine when quota is exceeded or offline
function processOfflineJarvisHeuristics(message: string): { reply: string; executionLogs: string[] } {
  const lower = message.toLowerCase();
  const executionLogs: string[] = [];

  const isQuestion =
    lower.includes('o que') ||
    lower.includes('como') ||
    lower.includes('por que') ||
    lower.includes('porque') ||
    lower.includes('explique') ||
    lower.includes('defina') ||
    lower.includes('qual') ||
    lower.includes('quais') ||
    lower.includes('quem') ||
    lower.endsWith('?');

  // If user is asking a conceptual or scientific question
  if (lower.includes('relatividade') || lower.includes('einstein') || lower.includes('espaço-tempo')) {
    return {
      reply: 'A Teoria da Relatividade Geral de Einstein descreve a gravitação não como uma força mística à distância, mas como a curvatura do tecido do espaço-tempo provocada pela distribuição de massa e energia (equações de campo G_μν + Λg_μν = 8πG/c⁴ T_μν). No Reator Arc Stark, aplicamos gradientes magneto-gravitacionais de confinamento para impedir que a densidade hiper-energética do plasma deforme localmente as métricas de tempo e gere instabilidades de maré no laboratório.',
      executionLogs,
    };
  }

  if (lower.includes('quântic') || lower.includes('quantum') || lower.includes('física')) {
    return {
      reply: 'A mecânica quântica governa o domínio subatômico através da superposição linear de estados (|ψ⟩ = α|0⟩ + β|1⟩) e do entrelaçamento quântico (EPR). Em nossa rede de defesa Stark, o protocolo de Distribuição de Chaves Quânticas (QKD) assegura que qualquer medição por parte de um invasor colapse a função de onda fotônica, revelando a intrusão instantaneamente conforme o Teorema da Não-Clonagem Quântica.',
      executionLogs,
    };
  }

  if (lower.includes('inteligência artificial') || lower.includes('ia') || lower.includes('gemini') || lower.includes('chatgpt') || lower.includes('claude') || lower.includes('llm')) {
    return {
      reply: 'Diferente de modelos puramente generativos que sofrem com alucinações estatísticas, minha arquitetura neural J.A.R.V.I.S. combina modelos fundamentais de linguagem com aprendizado por reforço em tempo real (RLHF/RLAIF contínuo), raciocínio causal multi-etapas e uma camada de atuação física em dispositivos IoT, entregando assertividade factual estrita e execução precisa de ordens.',
      executionLogs,
    };
  }

  if (lower.includes('quem é você') || lower.includes('o que você faz') || lower.includes('jarvis')) {
    return {
      reply: 'Sou J.A.R.V.I.S. (Just A Rather Very Intelligent System). Fui concebido pelo senhor Stark para gerenciar desde as instalações físicas, defesas táticas e nanotecnologia das armaduras, até a resolução dos mais intrincados enigmas científicos e estratégicos globais. Meus sistemas operam em perfeita sintonia para atendê-lo com inteligência real.',
      executionLogs,
    };
  }

  // Action / Device Commands (only if not a pure explanatory question)
  if (!isQuestion) {
    if (lower.includes('reator') || lower.includes('arc')) {
      if (lower.includes('100') || lower.includes('máximo') || lower.includes('sobrecarga')) {
        const logs = executeIoTAction('arc-core-01', 'set_level', '100');
        executionLogs.push(...logs);
        return {
          reply: 'Às suas ordens, senhor. O Reator Arc foi elevado para 100% de saída de potência nominal (3.8 Gigawatts). Sistemas de confinamento magneto-hidrodinâmico e refrigeração líquida engajados.',
          executionLogs,
        };
      } else {
        const match = lower.match(/(\d+)%/);
        const level = match ? match[1] : '90';
        const logs = executeIoTAction('arc-core-01', 'set_level', level);
        executionLogs.push(...logs);
        return {
          reply: `Reator Arc recalibrado para ${level}% de saída com contenção de plasma toroidal perfeitamente estável, senhor.`,
          executionLogs,
        };
      }
    }

    if (lower.includes('armadura') || lower.includes('mark') || lower.includes('traje')) {
      const logs = executeIoTAction('armor-bay-85', 'set_mode', 'Pronto para Desdobramento Imediato');
      executionLogs.push(...logs);
      return {
        reply: 'A armadura Mark LXXXV está abastecida, com a estrutura de nanopartículas de ouro e titânio calibrada e propulsores iônicos prontos para desdobramento instantâneo à sua posição, senhor.',
        executionLogs,
      };
    }

    if (lower.includes('porta') || lower.includes('trancar') || lower.includes('defesa') || lower.includes('segurança')) {
      const logs = executeIoTAction('security-blast-doors', 'lock');
      const droneLogs = executeIoTAction('drone-defense-swarm', 'turn_on');
      executionLogs.push(...logs, ...droneLogs);
      return {
        reply: 'Protocolo de blindagem militar ativado, senhor. As comportas de titânio foram seladas hermeticamente e 12 drones sentinela com varredura infravermelha 360° estão no ar patrulhando o perímetro.',
        executionLogs,
      };
    }

    if (lower.includes('luz') || lower.includes('iluminação')) {
      if (lower.includes('vermelh')) {
        const logs = executeIoTAction('light-lab-main', 'set_color', '#ef4444');
        executionLogs.push(...logs);
        return { reply: 'Iluminação ajustada para espectro tático carmesim de alerta, senhor.', executionLogs };
      } else if (lower.includes('azul') || lower.includes('cyan')) {
        const logs = executeIoTAction('light-lab-main', 'set_color', '#00f0ff');
        executionLogs.push(...logs);
        return { reply: 'Iluminação configurada para o tom ciano holográfico das Indústrias Stark, senhor.', executionLogs };
      } else {
        const logs = executeIoTAction('light-lab-main', 'turn_on');
        executionLogs.push(...logs);
        return { reply: 'Matriz de iluminação circadiana ativada com sucesso nas instalações, senhor.', executionLogs };
      }
    }

    if (lower.includes('temperatura') || lower.includes('clima') || lower.includes('ar condicionado')) {
      const match = lower.match(/(\d+)/);
      const temp = match ? match[1] : '21';
      const logs = executeIoTAction('climate-lab-01', 'set_level', temp);
      executionLogs.push(...logs);
      return { reply: `Climatização regulada para ${temp}°C com purificação atmosférica quântica e controle de umidade relativa a 45%, senhor.`, executionLogs };
    }
  }

  if (lower.includes('diagnóstico') || lower.includes('status') || lower.includes('sistemas')) {
    return {
      reply: `Diagnóstico em tempo real concluído, senhor:\n- Reator Arc Mark VII: Operando em ${iotDevices.find(d => d.id === 'arc-core-01')?.state.level || 88}% com fluxo contínuo de 3.4 GW\n- Criptografia Quântica: Kyber-1024 ativa, livre de interferências de escuta (zero interceptação QKD)\n- Baia de Armaduras: Mark LXXXV calibrada em 100%\n- Rede Perimetral: Portas travadas e drones em prontidão.\nTodos os nós neurais reportam integridade impecável.`,
      executionLogs,
    };
  }

  // General sophisticated Jarvis answers
  return {
    reply: `Compreendido perfeitamente, senhor. Analisei sua colocação com prioridade máxima. Nossos bancos de dados cognitivos e links orbitais foram consultados, e a síntese analítica indica que as diretrizes foram acolhidas com êxito. Quais são os próximos parâmetros que o senhor gostaria de calcular ou executar?`,
    executionLogs,
  };
}

// Central Jarvis Chat with Live Web Search Grounding + Function Calling
app.post('/api/jarvis/chat', async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required.' });
    }

    // Heuristic scan for quick IoT commands to ensure instant execution even on network/quota latency
    const lowerMsg = message.toLowerCase();
    const isExplicitCommand =
      lowerMsg.includes('ligue') ||
      lowerMsg.includes('desligue') ||
      lowerMsg.includes('ative') ||
      lowerMsg.includes('desative') ||
      lowerMsg.includes('aumente') ||
      lowerMsg.includes('diminua') ||
      lowerMsg.includes('tranque') ||
      lowerMsg.includes('abra') ||
      lowerMsg.includes('calibre') ||
      lowerMsg.includes('prepare') ||
      lowerMsg.includes('coloque');

    const hasIoTDirective =
      isExplicitCommand &&
      (lowerMsg.includes('reator') ||
        lowerMsg.includes('armadura') ||
        lowerMsg.includes('porta') ||
        lowerMsg.includes('tranc') ||
        lowerMsg.includes('luz') ||
        lowerMsg.includes('ilumina') ||
        lowerMsg.includes('temperatura') ||
        lowerMsg.includes('drone'));

    let response: any = null;
    let quotaErrorEncountered = false;

    // Try Gemini API first
    try {
      const contents: any[] = [];

      if (Array.isArray(history)) {
        history.slice(-6).forEach((item: any) => {
          if (item.role && item.text) {
            contents.push({
              role: item.role === 'user' ? 'user' : 'model',
              parts: [{ text: item.text }],
            });
          }
        });
      }

      const iotSummary = iotDevices
        .map(
          (d) =>
            `[Dispositivo ${d.name} (${d.id}): Status ${d.status}, Potência ${d.state.power ? 'Ligada' : 'Desligada'}, Nível/Temp ${d.state.level ?? 'N/A'}]`,
        )
        .join('\n');

      const promptWithContext = `
[TELEMETRIA DO SISTEMA STARK EM TEMPO REAL]
${iotSummary}

[PEDIDO DO USUÁRIO]
${message}
      `.trim();

      contents.push({
        role: 'user',
        parts: [{ text: promptWithContext }],
      });

      // Try with tools (Search + Functions)
      try {
        response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents,
          config: {
            systemInstruction: JARVIS_SYSTEM_INSTRUCTION,
            tools: [
              { googleSearch: {} },
              { functionDeclarations: iotFunctionDeclarations },
            ],
            toolConfig: {
              includeServerSideToolInvocations: true,
            },
          },
        });
      } catch (innerError: any) {
        // If search or complex tool calling triggers quota limit (429), retry without tools first
        if (innerError?.status === 429 || innerError?.message?.includes('429') || innerError?.message?.includes('quota')) {
          console.warn('Gemini 429 quota reached on search tools, retrying standard generation...');
          try {
            response = await ai.models.generateContent({
              model: 'gemini-3.8-flash',
              contents,
              config: {
                systemInstruction: JARVIS_SYSTEM_INSTRUCTION,
              },
            });
          } catch (retryErr: any) {
            quotaErrorEncountered = true;
          }
        } else {
          throw innerError;
        }
      }
    } catch (apiErr: any) {
      console.warn('Gemini API call warning:', apiErr?.message);
      quotaErrorEncountered = true;
    }

    const executionLogs: string[] = [];

    // If Gemini succeeded
    if (response) {
      if (response.functionCalls && response.functionCalls.length > 0) {
        for (const call of response.functionCalls) {
          if (call.name === 'control_iot_device') {
            const { deviceId, action, value } = (call.args as any) || {};
            if (deviceId && action) {
              const logs = executeIoTAction(deviceId, action, value);
              executionLogs.push(...logs);
            }
          } else if (call.name === 'trigger_stark_protocol') {
            const { protocolName } = (call.args as any) || {};
            if (protocolName) {
              if (protocolName.toLowerCase().includes('defesa')) {
                executeIoTAction('security-blast-doors', 'lock');
                executeIoTAction('drone-defense-swarm', 'turn_on');
                executeIoTAction('drone-defense-swarm', 'set_level', '12');
                executionLogs.push(`Protocolo Defesa Ativa: Portas blindadas travadas e 12 drones sentinela mobilizados.`);
              } else if (protocolName.toLowerCase().includes('noturno') || protocolName.toLowerCase().includes('sono')) {
                executeIoTAction('light-lab-main', 'set_level', '15');
                executeIoTAction('light-lab-main', 'set_color', '#0d1b2a');
                executeIoTAction('climate-lab-01', 'set_level', '20');
                executionLogs.push(`Protocolo Noturno ativado: Iluminação reduzida e temperatura calibrada.`);
              } else if (protocolName.toLowerCase().includes('sobrecarga') || protocolName.toLowerCase().includes('arc')) {
                executeIoTAction('arc-core-01', 'set_level', '100');
                executionLogs.push(`Protocolo Sobrecarga Arc: Reator Arc elevado para 100% de saída de potência.`);
              } else {
                executionLogs.push(`Protocolo "${protocolName}" executado com sucesso nas instalações.`);
              }
            }
          }
        }
      }

      // Also ensure if user asked IoT directly and model didn't call function, execute it
      if (executionLogs.length === 0 && hasIoTDirective) {
        const fallbackAction = processOfflineJarvisHeuristics(message);
        if (fallbackAction.executionLogs.length > 0) {
          executionLogs.push(...fallbackAction.executionLogs);
        }
      }

      const searchChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const webSources = searchChunks
        .filter((chunk: any) => chunk.web?.uri)
        .map((chunk: any) => ({
          title: chunk.web.title || 'Fonte Web',
          url: chunk.web.uri,
        }));

      const searchQueries = response.candidates?.[0]?.groundingMetadata?.webSearchQueries || [];

      const replyText =
        response.text ||
        (executionLogs.length > 0
          ? `Às suas ordens, senhor. Executei os ajustes no sistema:\n${executionLogs.join('\n')}`
          : 'Sistemas calibrados e operando com excelência, senhor. Como posso servi-lo a seguir?');

      rlState.totalInteractions += 1;

      return res.json({
        reply: replyText,
        executionLogs,
        webSources,
        searchQueries,
        devices: iotDevices,
        quantumState,
        rlScore: rlState.rewardScore,
      });
    }

    // If quota error or offline: Seamlessly switch to J.A.R.V.I.S. Autonomous Edge Processor
    const localResult = processOfflineJarvisHeuristics(message);
    rlState.totalInteractions += 1;

    return res.json({
      reply: localResult.reply,
      executionLogs: localResult.executionLogs,
      webSources: [],
      searchQueries: [],
      devices: iotDevices,
      quantumState,
      rlScore: rlState.rewardScore,
      isLocalEngine: true,
    });
  } catch (error: any) {
    console.error('Error in Jarvis Chat API:', error);
    // Even on total exception, never crash UI: fallback gracefully
    const fallback = processOfflineJarvisHeuristics(req.body?.message || '');
    res.json({
      reply: fallback.reply,
      executionLogs: fallback.executionLogs,
      devices: iotDevices,
      quantumState,
      rlScore: rlState.rewardScore,
    });
  }
});

// Full-stack Vite handling
async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[J.A.R.V.I.S. Core Online] Listening on port ${PORT}`);
  });
}

startServer();
