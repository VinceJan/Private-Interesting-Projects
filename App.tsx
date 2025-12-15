import React, { useState } from 'react';
import { RankItem, TierType, TIERS } from './types';
import { TierRow } from './components/TierRow';
import { DraggableItem } from './components/DraggableItem';
import { generateRankItems, GeneratedItem } from './services/geminiService';

const App: React.FC = () => {
  const [items, setItems] = useState<RankItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Inputs
  const [listTitle, setListTitle] = useState('自定义排行榜'); // 1. 自定义标题状态
  const [topicInput, setTopicInput] = useState('');
  const [itemCount, setItemCount] = useState<number>(20);
  const [manualInput, setManualInput] = useState(''); // 2. 手动输入文字状态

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

  // --- Feature: Manual Add Text ---
  
  const handleManualAdd = () => {
    if (!manualInput.trim()) return;
    
    const newItem: RankItem = {
      id: `manual-${Date.now()}`,
      name: manualInput.trim(),
      imageUrl: '', // 纯文字没有图片
      currentTier: TierType.POOL,
    };
    
    setItems((prev) => [...prev, newItem]);
    setManualInput(''); // 清空输入框
  };

  // --- Feature: AI Generation ---

  const handleGenerate = async () => {
    if (!topicInput.trim()) return;
    setLoading(true);
    setError(null);
    try {
      // 自动更新标题为生成的主题，除非用户已经改过标题
      if (listTitle === '自定义排行榜') {
        setListTitle(`${topicInput} 排行榜`);
      }

      const generatedList: GeneratedItem[] = await generateRankItems(topicInput, itemCount);
      
      if (generatedList.length === 0) {
        throw new Error("No items were generated. Please try a different topic.");
      }

      const newItems: RankItem[] = generatedList.map((gItem, index) => {
        return {
          id: `gen-${Date.now()}-${index}`,
          name: gItem.name,
          imageUrl: gItem.imageUrl || '',
          currentTier: TierType.POOL,
        };
      });

      setItems((prev) => [...prev, ...newItems]); // 改为追加模式，不覆盖旧数据
      setTopicInput(''); // 清空 AI 输入框
    } catch (err) {
      setError("AI generation failed. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // --- Feature: File Upload ---

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files) as File[];
      const newItems: RankItem[] = files.map((file, index) => ({
        id: `upload-${Date.now()}-${index}`,
        name: file.name.split('.')[0].substring(0, 10),
        imageUrl: URL.createObjectURL(file),
        currentTier: TierType.POOL,
      }));
      setItems((prev) => [...prev, ...newItems]);
      e.target.value = '';
    }
  };

  const resetBoard = () => {
      if (window.confirm("确定要清空所有选项吗？")) {
        setItems([]);
        setError(null);
      }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-white overflow-hidden">
      
      {/* Header Area */}
      <header className="bg-gray-900 border-b border-gray-800 shadow-md z-20 flex-shrink-0 flex flex-col gap-3 p-4">
        
        {/* Row 1: Logo & Editable Title */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-shrink-0">
            <h1 className="text-2xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400 hidden sm:block">
              RANK<span className="text-white">MASTER</span>
            </h1>
          </div>

          {/* Editable Title Input */}
          <div className="flex-1 max-w-2xl mx-auto">
             <input 
               type="text" 
               value={listTitle}
               onChange={(e) => setListTitle(e.target.value)}
               className="w-full bg-transparent text-center text-xl md:text-2xl font-bold text-white border-b-2 border-transparent hover:border-gray-700 focus:border-blue-500 focus:outline-none transition-all placeholder-gray-600"
               placeholder="点击输入榜单标题..."
             />
          </div>

          <div className="w-24 hidden sm:block"></div> {/* Spacer for balance */}
        </div>

        {/* Row 2: Toolbars */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-3">
          
          {/* Group 1: AI Generate */}
          <div className="flex gap-2 w-full md:w-auto p-1 bg-gray-800/50 rounded-lg border border-gray-700/50">
             <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="AI 生成: 输入主题..."
                className="flex-1 md:w-48 bg-gray-900 border border-gray-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-500"
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              />
              <input 
                  type="number" 
                  min="3" 
                  max="100" 
                  value={itemCount}
                  onChange={(e) => setItemCount(parseInt(e.target.value))}
                  className="w-12 bg-gray-900 border border-gray-700 rounded px-1 text-sm text-center focus:outline-none"
                  title="生成数量"
                />
              <button
                onClick={handleGenerate}
                disabled={loading || !topicInput}
                className={`px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider ${loading ? 'bg-gray-700' : 'bg-blue-600 hover:bg-blue-500'} transition-colors`}
              >
                {loading ? '...' : 'AI'}
              </button>
          </div>

          {/* Group 2: Manual Add Text */}
          <div className="flex gap-2 w-full md:w-auto p-1 bg-gray-800/50 rounded-lg border border-gray-700/50">
            <input
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="手动添加选项..."
              className="flex-1 md:w-40 bg-gray-900 border border-gray-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-green-500"
              onKeyDown={(e) => e.key === 'Enter' && handleManualAdd()}
            />
            <button
              onClick={handleManualAdd}
              disabled={!manualInput.trim()}
              className="px-3 py-1.5 bg-green-600 hover:bg-green-500 rounded text-xs font-bold uppercase disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              + Add
            </button>
          </div>

          {/* Group 3: File Upload & Reset */}
          <div className="flex gap-2">
            <label className="cursor-pointer px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded text-gray-300 hover:text-white transition-all flex items-center justify-center h-[34px]" title="上传图片">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileUpload} />
            </label>

            <button 
                onClick={resetBoard}
                className="px-3 py-1.5 bg-gray-800 hover:bg-red-900/50 border border-gray-600 hover:border-red-500 text-gray-400 hover:text-red-400 rounded transition-all h-[34px]"
                title="清空榜单"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
            </button>
          </div>

        </div>
        
        {/* Error Banner */}
        {error && (
            <div className="text-center text-red-400 text-sm font-medium animate-pulse">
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
        
        <div className="w-full h-full overflow-x-auto overflow-y-hidden p-4">
           <div className="flex flex-col flex-wrap h-full gap-2 content-start">
              {items.filter((i) => i.currentTier === TierType.POOL).length === 0 && !loading && (
                <div className="w-full text-center text-gray-500 text-sm italic mt-4 select-none">
                  池子是空的。请使用上方工具栏添加选项。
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