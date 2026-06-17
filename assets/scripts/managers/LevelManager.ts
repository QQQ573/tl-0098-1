import { _decorator, Component, resources, JsonAsset } from 'cc';
import { LevelConfig, LevelType, HotspotConfig } from '../types/GameTypes';
const { ccclass } = _decorator;

@ccclass('LevelManager')
export class LevelManager extends Component {
    private _levels: Map<LevelType, LevelConfig> = new Map();
    private _currentLevel: LevelConfig | null = null;
    private _foundHotspots: Set<string> = new Set();
    private _currentSequence: number = 0;

    public async loadLevels(): Promise<void> {
        return new Promise((resolve, reject) => {
            resources.load('config/levels', JsonAsset, (err, jsonAsset) => {
                if (err) {
                    reject(err);
                    return;
                }
                
                try {
                    const data = jsonAsset.json as LevelConfig[];
                    this._levels.clear();
                    data.forEach(level => {
                        this._levels.set(level.id, level);
                    });
                    resolve();
                } catch (e) {
                    reject(e);
                }
            });
        });
    }

    public getLevel(levelId: LevelType): LevelConfig | undefined {
        return this._levels.get(levelId);
    }

    public getAllLevels(): LevelConfig[] {
        return Array.from(this._levels.values());
    }

    public startLevel(levelId: LevelType): LevelConfig | null {
        const level = this._levels.get(levelId);
        if (!level) return null;
        
        this._currentLevel = level;
        this._foundHotspots.clear();
        this._currentSequence = 0;
        return level;
    }

    public getCurrentLevel(): LevelConfig | null {
        return this._currentLevel;
    }

    public getCurrentLevelType(): LevelType | null {
        return this._currentLevel?.id || null;
    }

    public getHotspots(): HotspotConfig[] {
        return this._currentLevel?.hotspots || [];
    }

    public getHotspotById(id: string): HotspotConfig | undefined {
        return this._currentLevel?.hotspots.find(h => h.id === id);
    }

    public findHotspotAtPoint(x: number, y: number): HotspotConfig | null {
        if (!this._currentLevel) return null;
        
        for (const hotspot of this._currentLevel.hotspots) {
            if (this._foundHotspots.has(hotspot.id)) continue;
            if (this.isPointInPolygon(x, y, hotspot.polygon)) {
                return hotspot;
            }
        }
        return null;
    }

    public isPointInPolygon(x: number, y: number, polygon: { x: number; y: number }[]): boolean {
        let inside = false;
        for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
            const xi = polygon[i].x, yi = polygon[i].y;
            const xj = polygon[j].x, yj = polygon[j].y;
            
            const intersect = ((yi > y) !== (yj > y))
                && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
            if (intersect) inside = !inside;
        }
        return inside;
    }

    public markHotspotFound(hotspotId: string): void {
        this._foundHotspots.add(hotspotId);
    }

    public isHotspotFound(hotspotId: string): boolean {
        return this._foundHotspots.has(hotspotId);
    }

    public getFoundCount(): number {
        return this._foundHotspots.size;
    }

    public getTotalHotspots(): number {
        return this._currentLevel?.hotspots.length || 0;
    }

    public isLevelComplete(): boolean {
        return this.getFoundCount() >= this.getTotalHotspots();
    }

    public getNextSequence(): number {
        return this._currentSequence + 1;
    }

    public advanceSequence(): void {
        this._currentSequence++;
    }

    public getCurrentSequence(): number {
        return this._currentSequence;
    }

    public checkSequence(hotspot: HotspotConfig): boolean {
        if (!this._currentLevel?.requiresSequence) return true;
        if (hotspot.sequence === undefined) return true;
        return hotspot.sequence === this.getNextSequence();
    }

    public getFoundHotspotIds(): string[] {
        return Array.from(this._foundHotspots);
    }

    public resetLevel(): void {
        this._foundHotspots.clear();
        this._currentSequence = 0;
    }

    public hasNextLevel(currentLevel: LevelType): boolean {
        const levelOrder: LevelType[] = [
            LevelType.POOL,
            LevelType.LAKE,
            LevelType.BEACH,
            LevelType.RIVER,
            LevelType.FINAL
        ];
        const currentIndex = levelOrder.indexOf(currentLevel);
        return currentIndex < levelOrder.length - 1;
    }

    public getNextLevel(currentLevel: LevelType): LevelType | null {
        const levelOrder: LevelType[] = [
            LevelType.POOL,
            LevelType.LAKE,
            LevelType.BEACH,
            LevelType.RIVER,
            LevelType.FINAL
        ];
        const currentIndex = levelOrder.indexOf(currentLevel);
        if (currentIndex < levelOrder.length - 1) {
            return levelOrder[currentIndex + 1];
        }
        return null;
    }
}
