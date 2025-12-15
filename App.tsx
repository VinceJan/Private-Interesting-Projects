import React, { useState, useCallback } from 'react';
import { RankItem, TierType, TIERS } from './types';
import { TierRow } from './components/TierRow';
import { DraggableItem } from './components/DraggableItem';
import { generateRankItems, GeneratedItem } from './services/geminiService';

const App: React.FC = () => {
  const [items, setItems] = useState<RankItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [topicInput, setTopicInput] = useState('');
  const [itemCount, setItemCount] = useState<number>(20); // 默认改为20
  const [error, setError] = useState<string | null>(null);

  // --- Drag and Drop Logic ---

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, id: string) => {
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetTier: TierType) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain');
    
    setItems((prevItems) => 
      prevItems.map((item) => 
        item.id === id ? { ...item, currentTier: targetTier } : item
      )
    );
  };

  // --- Feature Logic: AI Generation ---

  const handleGenerate = async () => {
    if (!topicInput.trim()) return;
    setLoading(true);
    setError(null);
    try {
      // 1. Get List of Names (Fast Text Mode)
      const generatedList: GeneratedItem[] = await generateRankItems(topicInput, itemCount);
      
      if (generatedList.length === 0) {
        throw new Error("No items were generated. Please try a different topic.");
      }

      // 2. Transform into RankItems
      const newItems: RankItem[] = generatedList.map((gItem, index) => {
        return {
          id: `gen-${Date.now()}-${index}`,
          name: gItem.name,
          imageUrl: gItem.imageUrl || '', // 纯文字模式下为空
          currentTier: TierType.POOL,
        };
      });

      setItems(newItems);
    } catch (err) {
      setError("AI generation failed. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // --- Feature Logic: File Upload ---

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      const newItems: RankItem[] = files.map((file, index) => ({
        id: `upload-${Date.now()}-${index}`,
        name: file.name.split('.')[0].substring(0, 10), // Truncate name
        imageUrl: URL.createObjectURL(file), // Uploads still use images
        currentTier: TierType.POOL,
      }));
      setItems((prev) => [...prev, ...newItems]);
      
      // Reset input value to allow re-uploading same file if needed
      e.target.value = '';
    }
  };

  const resetBoard = () => {
      setItems([]);
      setTopicInput('');
      setError(null);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-white overflow-hidden">
      
      {/* Header / Controls */}
      <header className="p-4 bg-gray-900 border-b border-gray-800 shadow-md z-20 flex-shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400">
              RANK<span className="text-white">MASTER</span>
            </h1>
            <span className="px-2 py-0.5 text-xs bg-gray-800 rounded border border-gray-700 text-gray-400">从夯到拉</span>
          </div>

          <div className="flex flex-1 w-full md:w-auto items-center gap-2 max-w-3xl">
            {/* Input Group */}
            <div className="flex-1 flex gap-2">
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="输入类目 (e.g. 华语男歌手)..."
                className="flex-1 bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              />
              
              <div className="flex items-center bg-gray-800 border border-gray-700 rounded-md px-2" title="数量 (3-100)">
                <span className="text-xs text-gray-500 mr-1">Qty:</span>
                <input 
                  type="number" 
                  min="3" 
                  max="100" 
                  value={itemCount}
                  onChange={(e) => setItemCount(parseInt(e.target.value))}
                  className="w-10 bg-transparent text-sm focus:outline-none text-center"
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading || !topicInput}
                className={`
                  px-4 py-2 rounded-md font-bold text-sm uppercase tracking-wide transition-all whitespace-nowrap
                  ${loading 
                    ? 'bg-gray-700 text-gray-400 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]'
                  }
                `}
              >
                {loading ? 'Generating...' : 'AI Generate'}
              </button>
            </div>

            <div className="w-px h-8 bg-gray-700 mx-2 hidden md:block"></div>

            {/* Upload Button */}
            <label className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-md transition-all group shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span className="text-sm font-medium text-gray-300 group-hover:text-white hidden sm:block">Upload</span>
              <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileUpload} />
            </label>

            <button 
                onClick={resetBoard}
                className="p-2 text-gray-500 hover:text-red-400 transition-colors shrink-0"
                title="Reset Board"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
            </button>
          </div>
        </div>
        
        {/* Error Banner */}
        {error && (
            <div className="mt-2 text-center text-red-400 text-sm font-medium animate-pulse">
                {error}
            </div>
        )}
      </header>

      {/* Main Board Area */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden p-2 md:p-6 flex flex-col items-center">
        <div className="w-full max-w-7xl flex flex-col gap-1 pb-40 md:pb-48">
          {TIERS.map((tier) => (
            <TierRow
              key={tier.id}
              tier={tier}
              items={items.filter((i) => i.currentTier === tier.id)}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragStart={handleDragStart}
            />
          ))}
        </div>
      </main>

      {/* Item Pool (Fixed Bottom) */}
      <div 
        className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-md border-t border-gray-700 h-36 md:h-44 transition-transform z-30"
        onDrop={(e) => handleDrop(e, TierType.POOL)}
        onDragOver={handleDragOver}
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800 px-4 py-1 rounded-t-lg border border-gray-700 text-xs font-bold uppercase text-gray-400 tracking-wider pointer-events-none">
          Unranked Items ({items.filter(i => i.currentTier === TierType.POOL).length})
        </div>
        
        {/* 使用 flex-wrap 允许在池子里也换行，或者保持横向滚动 */}
        {/* 为了支持大量选项，Pool 区域建议保持横向滚动，但内部元素更紧凑 */}
        <div className="w-full h-full overflow-x-auto overflow-y-hidden p-4">
           <div className="flex flex-col flex-wrap h-full gap-2 content-start">
              {items.filter((i) => i.currentTier === TierType.POOL).length === 0 && !loading && (
                <div className="w-full text-center text-gray-500 text-sm italic mt-4">
                  Pool is empty. Generate a list or upload images.
                </div>
              )}
              
              {loading && (
                <div className="flex gap-2 flex-wrap">
                   {[...Array(Math.min(itemCount, 20))].map((_, i) => (
                       <div key={i} className="h-10 w-24 bg-gray-800 rounded animate-pulse"></div>
                   ))}
                </div>
              )}

              {items
                .filter((i) => i.currentTier === TierType.POOL)
                .map((item) => (
                  <DraggableItem
                    key={item.id}
                    item={item}
                    onDragStart={handleDragStart}
                  />
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default App;