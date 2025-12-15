export enum TierType {
  S = 'S',
  A = 'A',
  B = 'B',
  C = 'C',
  D = 'D',
  POOL = 'POOL' // The unranked holding area
}

export interface RankItem {
  id: string;
  name: string;
  imageUrl: string;
  currentTier: TierType;
}

export interface TierConfig {
  id: TierType;
  label: string;
  color: string;
  description: string;
}

export const TIERS: TierConfig[] = [
  { id: TierType.S, label: '夯 (S)', color: 'bg-red-500', description: '神级 / T0' },
  { id: TierType.A, label: '强 (A)', color: 'bg-orange-400', description: '非常强 / T1' },
  { id: TierType.B, label: '行 (B)', color: 'bg-yellow-400', description: '还不错 / T2' },
  { id: TierType.C, label: '普 (C)', color: 'bg-green-400', description: '一般般 / T3' },
  { id: TierType.D, label: '拉 (D)', color: 'bg-blue-400', description: '不行 / 下水道' },
];