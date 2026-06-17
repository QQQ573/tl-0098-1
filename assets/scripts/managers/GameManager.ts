import { _decorator, Component, Node, Label, Sprite, UITransform, Vec3, resources, SpriteFrame, instantiate, Prefab } from 'cc';
import { LevelManager } from './LevelManager';
import { ScoreManager } from './ScoreManager';
import { TimerManager } from './TimerManager';
import { LevelType, LevelConfig, HotspotConfig, ProblemType, LEVEL_NAMES } from '../types/GameTypes';
const { ccclass, property } = _decorator;

@ccclass('GameManager')
export class GameManager extends Component {
    @property(LevelManager)
    levelManager: LevelManager | null = null;

    @property(ScoreManager)
    scoreManager: ScoreManager | null = null;

    @property(TimerManager)
    timerManager: TimerManager | null = null;

    @property(Node)
    gameContainer: Node | null = null;

    @property(Node)
    backgroundNode: Node | null = null;

    @property(Label)
    levelLabel: Label | null = null;

    @property(Label)
    scoreLabel: Label | null = null;

    @property(Label)
    progressLabel: Label | null = null;

    @property(Node)
    typeSelectorPanel: Node | null = null;

    @property(Node)
    resultPanel: Node | null = null;

    @property(Node)
    rectificationCard: Node | null = null;

    @property(Node)
    mainMenu: Node | null = null;

    @property(Prefab)
    hotspotMarkerPrefab: Prefab | null = null;

    @property(Node)
    dragMask: Node | null = null;

    private _selectedHotspot: HotspotConfig | null = null;
    private _isMaskRemoved: boolean = false;
    private _gameState: 'menu' | 'playing' | 'paused' | 'finished' = 'menu';

    async onLoad(): Promise<void> {
        if (this.levelManager) {
            try {
                await this.levelManager.loadLevels();
            } catch (e) {
                console.error('Failed to load levels:', e);
            }
        }
        this.showMainMenu();
    }

    public showMainMenu(): void {
        this._gameState = 'menu';
        if (this.mainMenu) this.mainMenu.active = true;
        if (this.gameContainer) this.gameContainer.active = false;
        if (this.resultPanel) this.resultPanel.active = false;
        if (this.rectificationCard) this.rectificationCard.active = false;
        if (this.timerManager) this.timerManager.reset();
    }

    public startGame(levelId: LevelType = LevelType.POOL): void {
        this._gameState = 'playing';
        if (this.mainMenu) this.mainMenu.active = false;
        if (this.gameContainer) this.gameContainer.active = true;
        if (this.resultPanel) this.resultPanel.active = false;
        if (this.rectificationCard) this.rectificationCard.active = false;
        
        this.loadLevel(levelId);
    }

    public loadLevel(levelId: LevelType): void {
        if (!this.levelManager) return;
        
        const level = this.levelManager.startLevel(levelId);
        if (!level) return;

        this._isMaskRemoved = false;
        this._selectedHotspot = null;

        this.updateLevelLabel(level);
        this.loadBackground(level.backgroundImage);
        
        if (this.scoreManager) {
            this.scoreManager.init(level.scorePerCorrect, level.wrongPenalty);
            this.updateScoreLabel();
        }

        this.updateProgressLabel();
        
        if (this.timerManager && level.timeLimit) {
            this.timerManager.init(
                level.timeLimit,
                () => this.handleTimeUp(),
                () => this.updateProgressLabel()
            );
            this.timerManager.start();
        }

        this.setupDragMask(level);
        this.hideTypeSelector();
        this.clearMarkers();
    }

    private setupDragMask(level: LevelConfig): void {
        if (!this.dragMask) return;
        
        if (level.hasDragMask && level.maskImage) {
            this.dragMask.active = true;
            this.loadMaskImage(level.maskImage);
        } else {
            this.dragMask.active = false;
            this._isMaskRemoved = true;
        }
    }

    private loadMaskImage(imagePath: string): void {
        if (!this.dragMask) return;
        
        const sprite = this.dragMask.getComponent(Sprite);
        if (!sprite) return;

        resources.load(`textures/${imagePath}/spriteFrame`, SpriteFrame, (err, spriteFrame) => {
            if (!err && spriteFrame) {
                sprite.spriteFrame = spriteFrame;
            }
        });
    }

    private loadBackground(imagePath: string): void {
        if (!this.backgroundNode) return;
        
        const sprite = this.backgroundNode.getComponent(Sprite);
        if (!sprite) return;

        resources.load(`textures/${imagePath}/spriteFrame`, SpriteFrame, (err, spriteFrame) => {
            if (!err && spriteFrame) {
                sprite.spriteFrame = spriteFrame;
            }
        });
    }

    private updateLevelLabel(level: LevelConfig): void {
        if (this.levelLabel) {
            this.levelLabel.string = LEVEL_NAMES[level.id];
        }
    }

    private updateScoreLabel(): void {
        if (this.scoreLabel && this.scoreManager) {
            this.scoreLabel.string = `分数: ${this.scoreManager.getScore()}`;
        }
    }

    private updateProgressLabel(): void {
        if (this.progressLabel && this.levelManager) {
            const found = this.levelManager.getFoundCount();
            const total = this.levelManager.getTotalHotspots();
            this.progressLabel.string = `进度: ${found}/${total}`;
        }
    }

    public onBackgroundClick(event: any): void {
        if (this._gameState !== 'playing') return;
        if (!this.levelManager || !this.scoreManager || !this.timerManager) return;

        const worldPos = event.getUILocation();
        const node = this.backgroundNode;
        if (!node) return;

        const uiTransform = node.getComponent(UITransform);
        if (!uiTransform) return;

        const localPos = uiTransform.convertToNodeSpaceAR(new Vec3(worldPos.x, worldPos.y, 0));
        const x = localPos.x + uiTransform.contentSize.width / 2;
        const y = localPos.y + uiTransform.contentSize.height / 2;

        const hotspot = this.levelManager.findHotspotAtPoint(x, y);
        
        if (hotspot) {
            if (hotspot.requiresMaskRemoval && !this._isMaskRemoved) {
                this.showHint('请先移开水面反光遮罩');
                return;
            }

            if (!this.levelManager.checkSequence(hotspot)) {
                this.showHint('请按正确顺序点选隐患');
                this.handleWrongClick();
                return;
            }

            this._selectedHotspot = hotspot;
            this.showTypeSelector(worldPos.x, worldPos.y);
        } else {
            this.handleWrongClick();
        }
    }

    private handleWrongClick(): void {
        if (!this.scoreManager || !this.timerManager) return;
        
        const penalty = this.scoreManager.addWrong();
        this.timerManager.penalize(penalty);
        this.showFeedback('错误！时间 -' + penalty + '秒', '#FF4444');
    }

    public onTypeSelected(type: ProblemType): void {
        if (!this._selectedHotspot || !this.levelManager || !this.scoreManager) return;

        this.hideTypeSelector();

        if (this._selectedHotspot.type === type) {
            this.handleCorrectAnswer();
        } else {
            this.showHint('类型选择错误，请重新选择');
            this.handleWrongClick();
        }
    }

    private handleCorrectAnswer(): void {
        if (!this._selectedHotspot || !this.levelManager || !this.scoreManager) return;

        this.levelManager.markHotspotFound(this._selectedHotspot.id);
        
        if (this.levelManager.getCurrentLevel()?.requiresSequence) {
            this.levelManager.advanceSequence();
        }

        this.scoreManager.addCorrect();
        this.updateScoreLabel();
        this.updateProgressLabel();

        this.createMarker(this._selectedHotspot);
        this.showHint(`正确！${this._selectedHotspot.hint}`);

        this._selectedHotspot = null;

        if (this.levelManager.isLevelComplete()) {
            this.handleLevelComplete();
        }
    }

    private createMarker(hotspot: HotspotConfig): void {
        if (!this.hotspotMarkerPrefab || !this.backgroundNode) return;

        const marker = instantiate(this.hotspotMarkerPrefab);
        const centerX = hotspot.polygon.reduce((sum, p) => sum + p.x, 0) / hotspot.polygon.length;
        const centerY = hotspot.polygon.reduce((sum, p) => sum + p.y, 0) / hotspot.polygon.length;
        
        const uiTransform = this.backgroundNode.getComponent(UITransform);
        if (!uiTransform) return;
        
        const localX = centerX - uiTransform.contentSize.width / 2;
        const localY = centerY - uiTransform.contentSize.height / 2;
        
        marker.setPosition(localX, localY, 0);
        this.backgroundNode.addChild(marker);
    }

    private clearMarkers(): void {
        if (!this.backgroundNode) return;
        
        const markers = this.backgroundNode.children.filter(child => 
            child.name === 'HotspotMarker'
        );
        markers.forEach(marker => marker.destroy());
    }

    private showTypeSelector(x: number, y: number): void {
        if (!this.typeSelectorPanel) return;
        this.typeSelectorPanel.active = true;
        this.typeSelectorPanel.setPosition(x, y, 0);
    }

    private hideTypeSelector(): void {
        if (this.typeSelectorPanel) {
            this.typeSelectorPanel.active = false;
        }
    }

    public onMaskRemoved(): void {
        this._isMaskRemoved = true;
        if (this.dragMask) {
            this.dragMask.active = false;
        }
        this.showHint('反光遮罩已移开');
    }

    private handleTimeUp(): void {
        this._gameState = 'finished';
        if (this.timerManager) this.timerManager.stop();
        this.showResult(false);
    }

    private handleLevelComplete(): void {
        this._gameState = 'finished';
        if (this.timerManager) this.timerManager.stop();
        
        if (this.levelManager?.getCurrentLevel()?.id === LevelType.FINAL) {
            this.showRectificationCard();
        } else {
            this.showResult(true);
        }
    }

    private showResult(isSuccess: boolean): void {
        if (!this.resultPanel) return;
        this.resultPanel.active = true;
        
        const resultScript = this.resultPanel.getComponent('ResultPanel');
        if (resultScript && this.scoreManager && this.levelManager) {
            resultScript.show(
                isSuccess,
                this.scoreManager.getScore(),
                this.levelManager.getFoundCount(),
                this.levelManager.getTotalHotspots(),
                this.scoreManager.getWrongClicks(),
                this.timerManager?.getTimeRemaining() || 0,
                this.levelManager.getCurrentLevel()
            );
        }
    }

    private showRectificationCard(): void {
        if (!this.rectificationCard) return;
        this.rectificationCard.active = true;
        
        const cardScript = this.rectificationCard.getComponent('RectificationCard');
        if (cardScript && this.levelManager) {
            cardScript.show(this.levelManager.getFoundHotspotIds());
        }
    }

    public onNextLevel(): void {
        if (!this.levelManager) return;
        
        const currentLevel = this.levelManager.getCurrentLevelType();
        if (!currentLevel) return;
        
        const nextLevel = this.levelManager.getNextLevel(currentLevel);
        if (nextLevel) {
            this.startGame(nextLevel);
        } else {
            this.showMainMenu();
        }
    }

    public onRetry(): void {
        if (!this.levelManager) return;
        
        const currentLevel = this.levelManager.getCurrentLevelType();
        if (currentLevel) {
            this.startGame(currentLevel);
        }
    }

    private showHint(message: string): void {
        console.log('Hint:', message);
    }

    private showFeedback(message: string, color: string): void {
        console.log('Feedback:', message, color);
    }

    public getGameState(): string {
        return this._gameState;
    }

    public isMaskRemoved(): boolean {
        return this._isMaskRemoved;
    }
}
