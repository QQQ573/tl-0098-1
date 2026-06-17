import { _decorator, Component, Node, Label, Button, UIOpacity, tween, Vec3, resources, JsonAsset } from 'cc';
import { GameManager } from '../managers/GameManager';
import { HotspotConfig } from '../types/GameTypes';
const { ccclass, property } = _decorator;

interface RectificationItem {
    hotspotId: string;
    problem: string;
    rectification: string;
    responsible: string;
    deadline: string;
}

interface RectificationData {
    items: RectificationItem[];
    header: {
        title: string;
        location: string;
        date: string;
        inspector: string;
    };
    footer: {
        signature: string;
        remarks: string;
    };
}

@ccclass('RectificationCard')
export class RectificationCard extends Component {
    @property(Label)
    titleLabel: Label | null = null;

    @property(Label)
    locationLabel: Label | null = null;

    @property(Label)
    dateLabel: Label | null = null;

    @property(Label)
    inspectorLabel: Label | null = null;

    @property(Node)
    contentContainer: Node | null = null;

    @property(Label)
    signatureLabel: Label | null = null;

    @property(Label)
    remarksLabel: Label | null = null;

    @property(Node)
    btnClose: Node | null = null;

    @property(Node)
    itemTemplate: Node | null = null;

    @property(GameManager)
    gameManager: GameManager | null = null;

    private _rectificationData: RectificationData | null = null;
    private _originalScale: Vec3 = new Vec3(1, 1, 1);

    onLoad(): void {
        this._originalScale = this.node.getScale().clone();
        this.setupButtons();
        this.node.active = false;
        this.loadRectificationData();
    }

    private setupButtons(): void {
        if (this.btnClose) {
            this.btnClose.on(Button.EventType.CLICK, this.onClose, this);
        }
    }

    private async loadRectificationData(): Promise<void> {
        return new Promise((resolve) => {
            resources.load('config/rectification', JsonAsset, (err, jsonAsset) => {
                if (!err && jsonAsset) {
                    this._rectificationData = jsonAsset.json as RectificationData;
                }
                resolve();
            });
        });
    }

    public show(foundHotspotIds: string[]): void {
        this.node.active = true;
        
        this.updateContent(foundHotspotIds);
        this.playShowAnimation();
    }

    private updateContent(foundHotspotIds: string[]): void {
        if (!this._rectificationData) return;

        const header = this._rectificationData.header;
        const footer = this._rectificationData.footer;

        if (this.titleLabel) {
            this.titleLabel.string = header.title;
        }
        if (this.locationLabel) {
            this.locationLabel.string = `地点：${header.location}`;
        }
        if (this.dateLabel) {
            this.dateLabel.string = `日期：${this.getCurrentDate()}`;
        }
        if (this.inspectorLabel) {
            this.inspectorLabel.string = `检查人：${header.inspector}`;
        }
        if (this.signatureLabel) {
            this.signatureLabel.string = footer.signature;
        }
        if (this.remarksLabel) {
            this.remarksLabel.string = footer.remarks;
        }

        this.populateItems(foundHotspotIds);
    }

    private populateItems(foundHotspotIds: string[]): void {
        if (!this.contentContainer || !this.itemTemplate || !this._rectificationData) return;

        this.contentContainer.removeAllChildren();

        const levelManager = this.gameManager?.levelManager;
        let index = 1;

        foundHotspotIds.forEach(hotspotId => {
            const hotspot = levelManager?.getHotspotById(hotspotId);
            if (!hotspot) return;

            const rectItem = this._rectificationData!.items.find(item => item.hotspotId === hotspotId);
            
            const itemNode = this.createItemNode(index, hotspot, rectItem);
            if (itemNode) {
                this.contentContainer.addChild(itemNode);
                index++;
            }
        });
    }

    private createItemNode(index: number, hotspot: HotspotConfig, rectItem?: RectificationItem): Node | null {
        if (!this.itemTemplate) return null;

        const itemNode = this.itemTemplate.clone();
        itemNode.active = true;
        itemNode.name = `Item_${index}`;

        const indexLabel = itemNode.getChildByName('IndexLabel')?.getComponent(Label);
        const problemLabel = itemNode.getChildByName('ProblemLabel')?.getComponent(Label);
        const rectificationLabel = itemNode.getChildByName('RectificationLabel')?.getComponent(Label);
        const responsibleLabel = itemNode.getChildByName('ResponsibleLabel')?.getComponent(Label);
        const deadlineLabel = itemNode.getChildByName('DeadlineLabel')?.getComponent(Label);

        if (indexLabel) indexLabel.string = `${index}.`;
        if (problemLabel) problemLabel.string = `隐患问题：${hotspot.hint}`;
        if (rectificationLabel) {
            rectificationLabel.string = `整改措施：${rectItem?.rectification || this.getDefaultRectification(hotspot)}`;
        }
        if (responsibleLabel) {
            responsibleLabel.string = `责任人：${rectItem?.responsible || '现场安全员'}`;
        }
        if (deadlineLabel) {
            deadlineLabel.string = `整改期限：${rectItem?.deadline || '立即整改'}`;
        }

        return itemNode;
    }

    private getDefaultRectification(hotspot: HotspotConfig): string {
        const rectifications: Record<string, string> = {
            'identification': '立即补充或更换规范的安全标识标牌，确保标识清晰可见。',
            'facility': '对损坏或缺失的设施进行维修或更换，确保使用安全。',
            'personnel': '调整人员配置，确保关键岗位有足够的持证救生员在岗。',
            'emergency': '完善应急预案并组织演练，确保应急设备齐全有效。'
        };
        return rectifications[hotspot.type] || '立即整改，消除安全隐患。';
    }

    private getCurrentDate(): string {
        const now = new Date();
        const year = now.getFullYear();
        const month = (now.getMonth() + 1).toString().padStart(2, '0');
        const day = now.getDate().toString().padStart(2, '0');
        return `${year}年${month}月${day}日`;
    }

    private playShowAnimation(): void {
        this.node.setScale(0.8, 0.8, 0.8);
        const opacity = this.node.getComponent(UIOpacity);
        if (opacity) opacity.opacity = 0;

        tween(this.node)
            .parallel(
                tween().to(0.4, { scale: this._originalScale }, { easing: 'backOut' }),
                tween().call(() => {
                    if (opacity) {
                        tween(opacity).to(0.4, { opacity: 255 }).start();
                    }
                })
            )
            .start();
    }

    private onClose(): void {
        if (this.gameManager) {
            this.gameManager.showMainMenu();
        }
        this.hide();
    }

    public hide(): void {
        const opacity = this.node.getComponent(UIOpacity);
        if (opacity) {
            tween(opacity)
                .to(0.3, { opacity: 0 })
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
