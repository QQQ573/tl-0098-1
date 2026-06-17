import { _decorator, Component, Node, EventTouch, Vec3, UIOpacity, tween, UITransform, Sprite, Color } from 'cc';
import { GameManager } from '../managers/GameManager';
const { ccclass, property } = _decorator;

@ccclass('DragMask')
export class DragMask extends Component {
    @property(GameManager)
    gameManager: GameManager | null = null;

    @property
    dragThreshold: number = 200;

    @property
    slideSpeed: number = 0.3;

    private _isDragging: boolean = false;
    private _startPos: Vec3 = new Vec3();
    private _currentPos: Vec3 = new Vec3();
    private _dragDistance: number = 0;
    private _originalPos: Vec3 = new Vec3();
    private _targetPos: Vec3 = new Vec3();
    private _isRemoving: boolean = false;

    onLoad(): void {
        this._originalPos = this.node.getPosition().clone();
        this._targetPos = this._originalPos.clone();
        this.setupTouchEvents();
        this.setupAppearance();
    }

    private setupTouchEvents(): void {
        this.node.on(Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.on(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.on(Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }

    private setupAppearance(): void {
        const sprite = this.node.getComponent(Sprite);
        if (sprite) {
            sprite.color = new Color(255, 255, 255, 180);
        }

        const opacity = this.node.getComponent(UIOpacity);
        if (opacity) {
            opacity.opacity = 0.7;
        }
    }

    public reset(): void {
        this._isRemoving = false;
        this._isDragging = false;
        this._dragDistance = 0;
        this.node.setPosition(this._originalPos);
        this._targetPos = this._originalPos.clone();
        
        const opacity = this.node.getComponent(UIOpacity);
        if (opacity) {
            opacity.opacity = 0.7;
        }
        
        this.node.active = true;
    }

    private onTouchStart(event: EventTouch): void {
        if (this._isRemoving) return;
        
        event.propagationStopped = true;
        this._isDragging = true;
        this._startPos = new Vec3(event.getUILocation().x, event.getUILocation().y, 0);
        this._currentPos = this.node.getPosition().clone();
    }

    private onTouchMove(event: EventTouch): void {
        if (!this._isDragging || this._isRemoving) return;
        
        event.propagationStopped = true;
        const touchPos = new Vec3(event.getUILocation().x, event.getUILocation().y, 0);
        const deltaX = touchPos.x - this._startPos.x;
        const deltaY = touchPos.y - this._startPos.y;

        const uiTransform = this.node.parent?.getComponent(UITransform);
        if (!uiTransform) return;

        const halfWidth = uiTransform.contentSize.width / 2;
        const halfHeight = uiTransform.contentSize.height / 2;
        const maskWidth = this.node.getComponent(UITransform)?.contentSize.width || 0;
        const maskHeight = this.node.getComponent(UITransform)?.contentSize.height || 0;

        let newX = this._currentPos.x + deltaX;
        let newY = this._currentPos.y + deltaY;

        newX = Math.max(-halfWidth - maskWidth, Math.min(halfWidth, newX));
        newY = Math.max(-halfHeight, Math.min(halfHeight + maskHeight / 2, newY));

        this.node.setPosition(newX, newY, 0);
        this._dragDistance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

        this.updateOpacity();
    }

    private updateOpacity(): void {
        const opacity = this.node.getComponent(UIOpacity);
        if (!opacity) return;

        const maxDrag = this.dragThreshold * 2;
        const progress = Math.min(1, this._dragDistance / maxDrag);
        opacity.opacity = 0.7 * (1 - progress * 0.5);
    }

    private onTouchEnd(event: EventTouch): void {
        if (!this._isDragging || this._isRemoving) return;
        
        event.propagationStopped = true;
        this._isDragging = false;

        if (this._dragDistance >= this.dragThreshold) {
            this.startRemoveAnimation();
        } else {
            this.returnToOriginalPosition();
        }
    }

    private returnToOriginalPosition(): void {
        tween(this.node)
            .to(0.3, { position: this._originalPos }, { easing: 'smooth' })
            .call(() => {
                const opacity = this.node.getComponent(UIOpacity);
                if (opacity) opacity.opacity = 0.7;
            })
            .start();
    }

    private startRemoveAnimation(): void {
        this._isRemoving = true;
        
        const uiTransform = this.node.parent?.getComponent(UITransform);
        const screenWidth = uiTransform?.contentSize.width || 1920;
        const targetX = screenWidth / 2 + 500;
        
        const opacity = this.node.getComponent(UIOpacity);
        
        tween(this.node)
            .parallel(
                tween().to(this.slideSpeed, { position: new Vec3(targetX, this.node.position.y, 0) }, { easing: 'quadIn' }),
                tween().call(() => {
                    if (opacity) {
                        tween(opacity).to(this.slideSpeed, { opacity: 0 }).start();
                    }
                })
            )
            .call(() => {
                this.onRemoveComplete();
            })
            .start();
    }

    private onRemoveComplete(): void {
        if (this.gameManager) {
            this.gameManager.onMaskRemoved();
        }
    }

    update(deltaTime: number): void {
        if (this._isDragging || this._isRemoving) return;
        
        const currentPos = this.node.getPosition();
        if (!currentPos.equals(this._targetPos)) {
            const newPos = new Vec3(
                Vec3.lerp(currentPos, this._targetPos, deltaTime * 5)
            );
            this.node.setPosition(newPos);
        }
    }

    onDestroy(): void {
        this.node.off(Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.off(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.off(Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.off(Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }
}
