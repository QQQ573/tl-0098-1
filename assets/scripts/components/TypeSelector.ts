import { _decorator, Component, Node, Button, Label, EventTouch, Vec3, UIOpacity, tween } from 'cc';
import { ProblemType, TYPE_OPTIONS } from '../types/GameTypes';
import { GameManager } from '../managers/GameManager';
const { ccclass, property } = _decorator;

@ccclass('TypeSelector')
export class TypeSelector extends Component {
    @property(Node)
    btnIdentification: Node | null = null;

    @property(Node)
    btnFacility: Node | null = null;

    @property(Node)
    btnPersonnel: Node | null = null;

    @property(Node)
    btnEmergency: Node | null = null;

    @property(Node)
    btnCancel: Node | null = null;

    @property(Label)
    titleLabel: Label | null = null;

    @property(GameManager)
    gameManager: GameManager | null = null;

    private _originalScale: Vec3 = new Vec3(1, 1, 1);

    onLoad(): void {
        this._originalScale = this.node.getScale().clone();
        this.setupButtons();
        this.node.active = false;
    }

    private setupButtons(): void {
        if (this.btnIdentification) {
            this.btnIdentification.on(Button.EventType.CLICK, () => this.onTypeSelected(ProblemType.IDENTIFICATION), this);
        }
        if (this.btnFacility) {
            this.btnFacility.on(Button.EventType.CLICK, () => this.onTypeSelected(ProblemType.FACILITY), this);
        }
        if (this.btnPersonnel) {
            this.btnPersonnel.on(Button.EventType.CLICK, () => this.onTypeSelected(ProblemType.PERSONNEL), this);
        }
        if (this.btnEmergency) {
            this.btnEmergency.on(Button.EventType.CLICK, () => this.onTypeSelected(ProblemType.EMERGENCY), this);
        }
        if (this.btnCancel) {
            this.btnCancel.on(Button.EventType.CLICK, this.onCancel, this);
        }
    }

    protected onEnable(): void {
        this.playShowAnimation();
    }

    protected onDisable(): void {
        this.node.setScale(this._originalScale);
        const opacity = this.node.getComponent(UIOpacity);
        if (opacity) opacity.opacity = 255;
    }

    private playShowAnimation(): void {
        this.node.setScale(0.5, 0.5, 0.5);
        const opacity = this.node.getComponent(UIOpacity);
        if (opacity) opacity.opacity = 0;

        tween(this.node)
            .parallel(
                tween().to(0.2, { scale: this._originalScale }, { easing: 'backOut' }),
                tween().call(() => {
                    if (opacity) {
                        tween(opacity).to(0.2, { opacity: 255 }).start();
                    }
                })
            )
            .start();
    }

    public setPosition(x: number, y: number): void {
        const uiTransform = this.node.parent?.getComponent(UITransform);
        if (!uiTransform) {
            this.node.setPosition(x, y, 0);
            return;
        }

        const panelWidth = 400;
        const panelHeight = 200;
        const halfWidth = uiTransform.contentSize.width / 2;
        const halfHeight = uiTransform.contentSize.height / 2;

        let posX = x - halfWidth;
        let posY = y - halfHeight;

        if (posX + panelWidth / 2 > halfWidth) posX = halfWidth - panelWidth / 2;
        if (posX - panelWidth / 2 < -halfWidth) posX = -halfWidth + panelWidth / 2;
        if (posY + panelHeight / 2 > halfHeight) posY = halfHeight - panelHeight / 2;
        if (posY - panelHeight / 2 < -halfHeight) posY = -halfHeight + panelHeight / 2;

        this.node.setPosition(posX, posY, 0);
    }

    private onTypeSelected(type: ProblemType): void {
        if (this.gameManager) {
            this.gameManager.onTypeSelected(type);
        }
        this.hide();
    }

    private onCancel(): void {
        this.hide();
    }

    public hide(): void {
        const opacity = this.node.getComponent(UIOpacity);
        if (opacity) {
            tween(opacity)
                .to(0.15, { opacity: 0 })
                .call(() => {
                    this.node.active = false;
                    opacity.opacity = 255;
                })
                .start();
        } else {
            this.node.active = false;
        }
    }
}
