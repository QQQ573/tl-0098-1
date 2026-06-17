import { _decorator, Component, Node, Button, Label, UIOpacity, tween, Vec3, Sprite, SpriteFrame, resources } from 'cc';
import { GameManager } from '../managers/GameManager';
import { LevelType, LEVEL_NAMES } from '../types/GameTypes';
const { ccclass, property } = _decorator;

@ccclass('MainMenuUI')
export class MainMenuUI extends Component {
    @property(Node)
    titleContainer: Node | null = null;

    @property(Node)
    levelButtonsContainer: Node | null = null;

    @property(Node)
    btnQuickStart: Node | null = null;

    @property(Label)
    titleLabel: Label | null = null;

    @property(Label)
    subtitleLabel: Label | null = null;

    @property(Label)
    descriptionLabel: Label | null = null;

    @property(Sprite)
    logoSprite: Sprite | null = null;

    @property(GameManager)
    gameManager: GameManager | null = null;

    private _levelButtons: Map<LevelType, Node> = new Map();
    private _originalPositions: Map<Node, Vec3> = new Map();

    onLoad(): void {
        this.setupButtons();
        this.loadLogo();
    }

    protected onEnable(): void {
        this.playEnterAnimation();
    }

    private setupButtons(): void {
        if (this.btnQuickStart) {
            this.btnQuickStart.on(Button.EventType.CLICK, () => this.onStartGame(LevelType.POOL), this);
        }

        this.createLevelButtons();
    }

    private createLevelButtons(): void {
        if (!this.levelButtonsContainer) return;

        const levels: LevelType[] = [
            LevelType.POOL,
            LevelType.LAKE,
            LevelType.BEACH,
            LevelType.RIVER,
            LevelType.FINAL
        ];

        const template = this.levelButtonsContainer.getChildByName('LevelButtonTemplate');
        if (!template) return;

        template.active = false;

        levels.forEach((level, index) => {
            const button = template.clone();
            button.active = true;
            button.name = `Btn_${level}`;
            
            const btnComponent = button.getComponent(Button);
            if (btnComponent) {
                button.on(Button.EventType.CLICK, () => this.onStartGame(level), this);
            }

            const label = button.getChildByName('Label')?.getComponent(Label);
            if (label) {
                label.string = LEVEL_NAMES[level];
            }

            const levelNum = button.getChildByName('LevelNum')?.getComponent(Label);
            if (levelNum) {
                levelNum.string = `第${index + 1}关`;
            }

            const levelIcon = button.getChildByName('Icon');
            if (levelIcon) {
                this.loadLevelIcon(levelIcon, level);
            }

            const posX = (index - 2) * 180;
            button.setPosition(posX, 0, 0);
            
            this.levelButtonsContainer!.addChild(button);
            this._levelButtons.set(level, button);
            this._originalPositions.set(button, new Vec3(posX, -50, 0));
        });
    }

    private loadLevelIcon(iconNode: Node, level: LevelType): void {
        const iconSprite = iconNode.getComponent(Sprite);
        if (!iconSprite) return;

        const iconNames: Record<LevelType, string> = {
            [LevelType.POOL]: 'icon_pool',
            [LevelType.LAKE]: 'icon_lake',
            [LevelType.BEACH]: 'icon_beach',
            [LevelType.RIVER]: 'icon_river',
            [LevelType.FINAL]: 'icon_final'
        };

        resources.load(`textures/icons/${iconNames[level]}/spriteFrame`, SpriteFrame, (err, spriteFrame) => {
            if (!err && spriteFrame) {
                iconSprite.spriteFrame = spriteFrame;
            }
        });
    }

    private loadLogo(): void {
        if (!this.logoSprite) return;

        resources.load('textures/logo/spriteFrame', SpriteFrame, (err, spriteFrame) => {
            if (!err && spriteFrame) {
                this.logoSprite.spriteFrame = spriteFrame;
            }
        });
    }

    private playEnterAnimation(): void {
        if (this.titleContainer) {
            this.titleContainer.setPosition(0, 100, 0);
            const opacity = this.titleContainer.getComponent(UIOpacity);
            if (opacity) opacity.opacity = 0;

            tween(this.titleContainer)
                .delay(0.2)
                .parallel(
                    tween().to(0.5, { position: new Vec3(0, 0, 0) }, { easing: 'backOut' }),
                    tween().call(() => {
                        if (opacity) {
                            tween(opacity).to(0.5, { opacity: 255 }).start();
                        }
                    })
                )
                .start();
        }

        if (this.btnQuickStart) {
            this.btnQuickStart.setScale(0, 0, 0);
            
            tween(this.btnQuickStart)
                .delay(0.4)
                .to(0.3, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
                .start();
        }

        this._levelButtons.forEach((button, level) => {
            const originalPos = this._originalPositions.get(button);
            if (!originalPos) return;

            button.setPosition(originalPos.x, originalPos.y - 50, 0);
            const opacity = button.getComponent(UIOpacity);
            if (opacity) opacity.opacity = 0;

            const index = [LevelType.POOL, LevelType.LAKE, LevelType.BEACH, LevelType.RIVER, LevelType.FINAL].indexOf(level);
            
            tween(button)
                .delay(0.5 + index * 0.1)
                .parallel(
                    tween().to(0.4, { position: new Vec3(originalPos.x, originalPos.y, 0) }, { easing: 'backOut' }),
                    tween().call(() => {
                        if (opacity) {
                            tween(opacity).to(0.4, { opacity: 255 }).start();
                        }
                    })
                )
                .start();
        });
    }

    private onStartGame(level: LevelType): void {
        this.playButtonClickAnimation(() => {
            if (this.gameManager) {
                this.gameManager.startGame(level);
            }
        });
    }

    private playButtonClickAnimation(callback: () => void): void {
        if (this.btnQuickStart) {
            tween(this.btnQuickStart)
                .to(0.1, { scale: new Vec3(0.95, 0.95, 1) })
                .to(0.1, { scale: new Vec3(1, 1, 1) })
                .call(callback)
                .start();
        } else {
            callback();
        }
    }

    public hide(): void {
        const opacity = this.node.getComponent(UIOpacity);
        if (opacity) {
            tween(opacity)
                .to(0.3, { opacity: 0 })
                .call(() => {
                    this.node.active = false;
                    opacity.opacity = 255;
                })
                .start();
        } else {
            this.node.active = false;
        }
    }

    public show(): void {
        this.node.active = true;
        const opacity = this.node.getComponent(UIOpacity);
        if (opacity) {
            opacity.opacity = 255;
        }
        this.playEnterAnimation();
    }
}
