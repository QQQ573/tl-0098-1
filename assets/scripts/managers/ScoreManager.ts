import { _decorator, Component } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('ScoreManager')
export class ScoreManager extends Component {
    private _score: number = 0;
    private _wrongClicks: number = 0;
    private _scorePerCorrect: number = 100;
    private _wrongPenalty: number = 5;

    public init(scorePerCorrect: number, wrongPenalty: number): void {
        this._scorePerCorrect = scorePerCorrect;
        this._wrongPenalty = wrongPenalty;
        this._score = 0;
        this._wrongClicks = 0;
    }

    public addCorrect(): void {
        this._score += this._scorePerCorrect;
    }

    public addWrong(): number {
        this._wrongClicks++;
        return this._wrongPenalty;
    }

    public getScore(): number {
        return this._score;
    }

    public getWrongClicks(): number {
        return this._wrongClicks;
    }

    public reset(): void {
        this._score = 0;
        this._wrongClicks = 0;
    }

    public getScorePerCorrect(): number {
        return this._scorePerCorrect;
    }

    public getWrongPenalty(): number {
        return this._wrongPenalty;
    }
}
