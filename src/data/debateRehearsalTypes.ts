export interface RehearsalChoice {
  id: string;
  de: string;
  tr: string;
  replyDe: string;
  replyTr: string;
  quality: 'best' | 'weak' | 'aggressive';
  points: number;
  feedbackTr: string;
  grammarTip?: string;
}

export interface RehearsalRound {
  id: string;
  stageLabel: string;
  opponentName: string;
  opponentDe: string;
  opponentTr: string;
  choices: RehearsalChoice[];
}

export interface RehearsalCase {
  id: string;
  title: string;
  subtitle: string;
  level: 'B1.2' | 'B2';
  roleDesc: string;
  rounds: RehearsalRound[];
}
