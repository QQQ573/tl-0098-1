import { _decorator, Component, Node, Sprite, Label, Color, UITransform, Vec3, UIOpacity, tween } from 'cc';
import { ProblemType } from '../types/GameTypes';
const { ccclass, property } = _decorator;

@ccclass('HotspotMarker')
export class HotspotMarker extends Component {
    @property(Sprite)
    markerSprite: Sprite | null = null;

    @property(Sprite)
    typeIcon: Sprite | null = null;

    @property(Label)
    typeLabel: Label | null = null;

    @property
    pulseScale: number = 1.2;

    @property
    pulseDuration: number = 1.5;

    private _hotspotId: string = '';
    private _problemType: ProblemType = ProblemType.FACILITY;
    private _originalScale: Vec3 = new Vec3(1, 1, 1);
    private _pulseTween: any = null;

    onLoad(): void {
        this.node.name = 'HotspotMarker';
        this._originalScale = this.node.getScale().clone();
        this.setupAppearance();
    }

    protected onEnable(): void {
        this.playAppearAnimation();
        this.startPulseAnimation();
    }

    protected onDisable(): void {
        this.stopPulseAnimation();
    }

    private setupAppearance(): void {
        if (this.markerSprite) {
            this.markerSprite.color = new Color(76, 175, 80, 255);
        }
    }

    public setData(hotspotId: string, type: ProblemType, hint: string): void {
        this._hotspotId = hotspotId;
        this._problemType = type;
        this.updateTypeDisplay();
        
        if (this.typeLabel) {
            this.typeLabel.string = this.getTypeLabel(type);
        }
    }

    private updateTypeDisplay(): void {
        const colors: Record<ProblemType, Color> = {
            [ProblemType.IDENTIFICATION]: new Color(33, 150, 243, 255),
            [ProblemType.FACILITY]: new Color(76, 175, 80, 255),
            [ProblemType.PERSONNEL]: new Color(255, 193, 7, 255),
            [ProblemType.EMERGENCY]: new Color(244, 67, 54, 255)
        };

        if (this.markerSprite && colors[this._problemType]) {
            this.markerSprite.color = colors[this._problemType];
        }
    }

    private getTypeLabel(type: ProblemType): string {
        const labels: Record<ProblemType, string> = {
            [ProblemType.IDENTIFICATION]: '标识',
            [ProblemType.FACILITY]: '设施',
            [ProblemType.PERSONNEL]: '人员',
            [ProblemType.EMERGENCY]: '应急'
        };
        return labels[type] || '';
    }

    private playAppearAnimation(): void {
        this.node.setScale(0, 0, 0);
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

    private startPulseAnimation(): void {
        this.stopPulseAnimation();
        
        const pulseScale = this._originalScale.clone().multiplyScalar(this.pulseScale);
        
        this._pulseTween = tween(this.node)
            .to(this.pulseDuration / 2, { scale: pulseScale }, { easing: 'sineOut' })
            .to(this.pulseDuration / 2, { scale: this._originalScale }, { easing: 'sineIn' })
            .union()
            .repeatForever()
            .start();
    }

    private stopPulseAnimation(): void {
        if (this._pulseTween) {
            this._pulseTween.stop();
            this._pulseTween = null;
        }
    }

    public getHotspotId(): string {
        return this._hotspotId;
    }

    public getProblemType(): ProblemType {
        return this._problemType;
    }

    onDestroy(): void {
        this.stopPulseAnimation();
    }
}
