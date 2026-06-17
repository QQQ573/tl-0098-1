import { _decorator, Component, Node, Label, Button, Sprite, Color, UIOpacity, tween, Vec3 } from 'cc';
import { LevelConfig, LEVEL_NAMES } from '../types/GameTypes';
import { GameManager } from '../managers/GameManager';
const { ccclass, property } = _decorator;

@ccclass('ResultPanel')
export class ResultPanel extends Component {
    @property(Node)
    successIcon: Node | null = null;

    @property(Node)
    failIcon: Node | null = null;

    @property(Label)
    titleLabel: Label | null = null;

    @property(Label)
    levelLabel: Label | null = null;

    @property(Label)
    scoreLabel: Label | null = null;

    @property(Label)
    foundLabel: Label | null = null;

    @property(Label)
    wrongLabel: Label | null = null;

    @property(Label)
    timeLabel: Label | null = null;

    @property(Label)
    messageLabel: Label | null = null;

    @property(Node)
    btnNext: Node | null = null;

    @property(Node)
    btnRetry: Node | null = null;

    @property(Node)
    btnMenu: Node | null = null;

    @property(Sprite)
    bgSprite: Sprite | null = null;

    @property(GameManager)
    gameManager: GameManager | null = null;

    private _originalScale: Vec3 = new Vec3(1, 1, 1);

    onLoad(): void {
        this._originalScale = this.node.getScale().clone();
        this.setupButtons();
        this.node.active = false;
    }

    private setupButtons(): void {
        if (this.btnNext) {
            this.btnNext.on(Button.EventType.CLICK, this.onNext, this);
        }
        if (this.btnRetry) {
            this.btnRetry.on(Button.EventType.CLICK, this.onRetry, this);
        }
        if (this.btnMenu) {
            this.btnMenu.on(Button.EventType.CLICK, this.onMenu, this);
        }
    }

    public show(
        isSuccess: boolean,
        score: number,
        found: number,
        total: number,
        wrongClicks: number,
        timeRemaining: number,
        level: LevelConfig | null
    ): void {
        this.node.active = true;
        
        this.updateDisplay(isSuccess, score, found, total, wrongClicks, timeRemaining, level);
        this.playShowAnimation();
    }

    private updateDisplay(
        isSuccess: boolean,
        score: number,
        found: number,
        total: number,
        wrongClicks: number,
        timeRemaining: number,
        level: LevelConfig | null
    ): void {
        if (this.successIcon) this.successIcon.active = isSuccess;
        if (this.failIcon) this.failIcon.active = !isSuccess;

        if (this.titleLabel) {
            this.titleLabel.string = isSuccess ? '考核通过！' : '考核未通过';
            this.titleLabel.color = isSuccess ? new Color(76, 175, 80, 255) : new Color(244, 67, 54, 255);
        }

        if (this.levelLabel && level) {
            this.levelLabel.string = LEVEL_NAMES[level.id];
        }

        if (this.scoreLabel) {
            this.scoreLabel.string = `得分: ${score}`;
        }

        if (this.foundLabel) {
            this.foundLabel.string = `已找隐患: ${found}/${total}`;
        }

        if (this.wrongLabel) {
            this.wrongLabel.string = `误点次数: ${wrongClicks}`;
        }

        if (this.timeLabel) {
            const minutes = Math.floor(timeRemaining / 60);
            const seconds = timeRemaining % 60;
            this.timeLabel.string = `剩余时间: ${minutes}:${seconds.toString().padStart(2, '0')}`;
        }

        if (this.messageLabel) {
            if (isSuccess) {
                const accuracy = total > 0 ? Math.round((found / (found + wrongClicks)) * 100) : 100;
                if (accuracy >= 90) {
                    this.messageLabel.string = '优秀！您的观察力非常出色，继续保持！';
                } else if (accuracy >= 70) {
                    this.messageLabel.string = '良好！还有提升空间，继续努力！';
                } else {
                    this.messageLabel.string = '及格！建议多加练习，提高观察能力。';
                }
            } else {
                this.messageLabel.string = '时间已到或未完成全部隐患排查，请重新考核。';
            }
        }

        if (this.btnNext && level) {
            const hasNext = this.gameManager?.levelManager?.hasNextLevel(level.id) ?? false;
            this.btnNext.active = isSuccess && hasNext;
        }

        if (this.bgSprite) {
            this.bgSprite.color = isSuccess 
                ? new Color(232, 245, 233, 255) 
                : new Color(255, 235, 238, 255);
        }
    }

    private playShowAnimation(): void {
        this.node.setScale(0.5, 0.5, 0.5);
        const opacity = this.node.getComponent(UIOpacity);
        if (opacity) opacity.opacity = 0;

        tween(this.node)
            .parallel(
                tween().to(0.3, { scale: this._originalScale }, { easing: 'backOut' }),
                tween().call(() => {
                    if (opacity) {
                        tween(opacity).to(0.3, { opacity: 255 }).start();
                    }
                })
            )
            .start();
    }

    private onNext(): void {
        if (this.gameManager) {
            this.gameManager.onNextLevel();
        }
        this.hide();
    }

    private onRetry(): void {
        if (this.gameManager) {
            this.gameManager.onRetry();
        }
        this.hide();
    }

    private onMenu(): void {
        if (this.gameManager) {
            this.gameManager.showMainMenu();
        }
        this.hide();
    }

    public hide(): void {
        const opacity = this.node.getComponent(UIOpacity);
        if (opacity) {
            tween(opacity)
                .to(0.2, { opacity: 0 })
                .call(() => {
                    this.node.active = false;
                    opacity.opacity = 255;
                    this.node.setScale(this._originalScale);
                })
                .start();
        } else {
            this.node.active = false;
        }
    }
}
