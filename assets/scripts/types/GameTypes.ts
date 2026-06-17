export enum ProblemType {
    IDENTIFICATION = 'identification',
    FACILITY = 'facility',
    PERSONNEL = 'personnel',
    EMERGENCY = 'emergency'
}

export enum LevelType {
    POOL = 'pool',
    LAKE = 'lake',
    BEACH = 'beach',
    RIVER = 'river',
    FINAL = 'final'
}

export interface HotspotPoint {
    x: number;
    y: number;
}

export interface HotspotConfig {
    id: string;
    name: string;
    polygon: HotspotPoint[];
    type: ProblemType;
    hint: string;
    sequence?: number;
    requiresMaskRemoval?: boolean;
}

export interface LevelConfig {
    id: LevelType;
    name: string;
    description: string;
    backgroundImage: string;
    timeLimit?: number;
    wrongPenalty: number;
    scorePerCorrect: number;
    hotspots: HotspotConfig[];
    hasDragMask?: boolean;
    maskImage?: string;
    requiresSequence?: boolean;
    layout?: 'single' | 'split';
}

export interface GameState {
    currentLevel: LevelType | null;
    score: number;
    timeRemaining: number;
    foundHotspots: string[];
    wrongClicks: number;
    isPaused: boolean;
    isGameOver: boolean;
    currentSequence: number;
}

export interface TypeOption {
    type: ProblemType;
    label: string;
    icon: string;
}

export const TYPE_OPTIONS: TypeOption[] = [
    { type: ProblemType.IDENTIFICATION, label: '类型标识', icon: 'icon_sign' },
    { type: ProblemType.FACILITY, label: '设施', icon: 'icon_facility' },
    { type: ProblemType.PERSONNEL, label: '人员配置', icon: 'icon_person' },
    { type: ProblemType.EMERGENCY, label: '应急预案', icon: 'icon_emergency' }
];

export const LEVEL_NAMES: Record<LevelType, string> = {
    [LevelType.POOL]: '第一关 · 泳池区',
    [LevelType.LAKE]: '第二关 · 人工湖',
    [LevelType.BEACH]: '第三关 · 沙滩区',
    [LevelType.RIVER]: '第四关 · 漂流河',
    [LevelType.FINAL]: '第五关 · 综合考核'
};
