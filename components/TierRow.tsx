import React from 'react';
import { RankItem, TierConfig, TierType } from '../types';
import { DraggableItem } from './DraggableItem';

interface TierRowProps {
  tier: TierConfig;
  items: RankItem[];
  onDrop: (e: React.DragEvent<HTMLDivElement>, tierId: TierType) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, id: string) => void;
}

export const TierRow: React.FC<TierRowProps> = ({ tier, items, onDrop, onDragOver, onDragStart }) => {
  return (
    <div className="flex w-full min-h-[120px] mb-2 bg-gray-900 border-b border-gray-700">
      {/* Label Section */}
      <div 
        className={`${tier.color} w-24 md:w-32 flex-shrink-0 flex flex-col items-center justify-center p-2 text-center select-none shadow-lg z-10`}
      >
        <span className="text-2xl md:text-3xl font-black text-gray-900 uppercase drop-shadow-sm">
          {tier.label}
        </span>
        <span className="text-xs font-bold text-gray-800 opacity-75 hidden md:block mt-1">
          {tier.description}
        </span>
      </div>

      {/* Drop Zone */}
      <div
        onDrop={(e) => onDrop(e, tier.id)}
        onDragOver={onDragOver}
        className="flex-1 flex flex-wrap gap-2 p-2 items-center content-center bg-gray-800/50 transition-colors hover:bg-gray-800/80 min-h-[110px]"
      >
        {items.map((item) => (
          <DraggableItem key={item.id} item={item} onDragStart={onDragStart} />
        ))}
      </div>
    </div>
  );
};