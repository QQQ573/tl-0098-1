import { _decorator, Component, Label } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('TimerManager')
export class TimerManager extends Component {
    @property(Label)
    timeLabel: Label | null = null;

    private _timeRemaining: number = 0;
    private _isRunning: boolean = false;
    private _isPaused: boolean = false;
    private _timerId: number = -1;
    private _onTimeUp: (() => void) | null = null;
    private _onTimeChange: ((time: number) => void) | null = null;

    public init(timeLimit: number, onTimeUp: () => void, onTimeChange?: (time: number) => void): void {
        this._timeRemaining = timeLimit;
        this._onTimeUp = onTimeUp;
        this._onTimeChange = onTimeChange || null;
        this._isRunning = false;
        this._isPaused = false;
        this.updateDisplay();
    }

    public start(): void {
        if (this._timeRemaining <= 0) return;
        this._isRunning = true;
        this._isPaused = false;
        this.schedule(this.tick, 1);
    }

    public pause(): void {
        this._isPaused = true;
    }

    public resume(): void {
        this._isPaused = false;
    }

    public stop(): void {
        this._isRunning = false;
        this.unschedule(this.tick);
    }

    public reset(): void {
        this.stop();
        this._timeRemaining = 0;
        this._isPaused = false;
        this.updateDisplay();
    }

    public penalize(seconds: number): void {
        this._timeRemaining = Math.max(0, this._timeRemaining - seconds);
        this.updateDisplay();
        this.notifyTimeChange();
        
        if (this._timeRemaining <= 0 && this._isRunning) {
            this.handleTimeUp();
        }
    }

    public getTimeRemaining(): number {
        return this._timeRemaining;
    }

    public isRunning(): boolean {
        return this._isRunning && !this._isPaused;
    }

    private tick(): void {
        if (this._isPaused || !this._isRunning) return;
        
        this._timeRemaining--;
        this.updateDisplay();
        this.notifyTimeChange();
        
        if (this._timeRemaining <= 0) {
            this.handleTimeUp();
        }
    }

    private handleTimeUp(): void {
        this.stop();
        if (this._onTimeUp) {
            this._onTimeUp();
        }
    }

    private updateDisplay(): void {
        if (this.timeLabel) {
            const minutes = Math.floor(this._timeRemaining / 60);
            const seconds = this._timeRemaining % 60;
            this.timeLabel.string = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            
            if (this._timeRemaining <= 10) {
                this.timeLabel.color.fromHEX('#FF4444');
            } else {
                this.timeLabel.color.fromHEX('#FFFFFF');
            }
        }
    }

    private notifyTimeChange(): void {
        if (this._onTimeChange) {
            this._onTimeChange(this._timeRemaining);
        }
    }

    onDestroy(): void {
        this.stop();
    }
}
