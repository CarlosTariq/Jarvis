export interface IoTDevice {
  id: string;
  name: string;
  category: 'lighting' | 'climate' | 'security' | 'armor' | 'energy' | 'surveillance';
  location: string;
  status: 'online' | 'offline' | 'standby' | 'alert';
  state: {
    power: boolean;
    level?: number;
    color?: string;
    mode?: string;
    lockStatus?: 'locked' | 'unlocked' | 'reinforced';
    telemetry?: string;
  };
  lastUpdated: string;
}

export interface WebSource {
  title: string;
  url: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'jarvis';
  text: string;
  timestamp: string;
  executionLogs?: string[];
  webSources?: WebSource[];
  searchQueries?: string[];
  isSpeaking?: boolean;
}

export interface QuantumState {
  status: 'ACTIVE_LATTICE' | 'ENTANGLEMENT_VERIFIED' | 'KEY_ROTATION';
  qkdEntropyRate: number;
  activeProtocol: string;
  latticeDimension: number;
  keysExchanged: number;
  starkShieldFirewall: 'MAXIMUM' | 'REINFORCED' | 'ALERT';
  lastHandshake: string;
}

export interface RLState {
  totalInteractions: number;
  rewardScore: number;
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

export interface PredictionItem {
  id: string;
  title: string;
  confidence: number;
  urgency: 'low' | 'medium' | 'high';
  recommendation: string;
  suggestedAction: string;
}

export interface PredictiveContext {
  ambientMetrics: {
    temperature: string;
    atmosphere: string;
    gridLoad: string;
    armorReadiness: string;
    quantumShieldIntegrity: string;
  };
  predictions: PredictionItem[];
}
