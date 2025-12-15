import React from 'react';
import { RankItem } from '../types';

interface DraggableItemProps {
  item: RankItem;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, id: string) => void;
}

export const DraggableItem: React.FC<DraggableItemProps> = ({ item, onDragStart }) => {
  // 判断是否有有效的图片链接 (用户上传的通常是 blob: 开头，或者是以前生成的 http)
  // 我们现在的纯文字模式 imageUrl 为空字符串
  const hasImage = Boolean(item.imageUrl && item.imageUrl.length > 0);

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, item.id)}
      className={`
        relative group cursor-grab active:cursor-grabbing 
        rounded-md overflow-hidden border border-gray-700 hover:border-white transition-all shadow-md shrink-0
        ${hasImage ? 'w-24 h-24 md:w-28 md:h-28' : 'h-10 md:h-12 bg-gray-800 flex items-center justify-center px-3 min-w-[80px] max-w-[200px]'}
      `}
      title={item.name}
    >
      {hasImage ? (
        <>
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover bg-gray-700"
            referrerPolicy="no-referrer"
          />
          <div className="absolute bottom-0 left-0 right-0 bg-black/70 p-1 text-center backdrop-blur-sm">
            <p className="text-xs text-white font-medium truncate px-1 shadow-sm">
              {item.name}
            </p>
          </div>
        </>
      ) : (
        <span className="text-sm font-bold text-gray-200 truncate select-none pointer-events-none">
          {item.name}
        </span>
      )}
    </div>
  );
};