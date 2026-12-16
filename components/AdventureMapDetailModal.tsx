
import React, { useState } from 'react';
import { AdventureMap, Item, AdventureMapItem } from '../types';

interface AdventureMapDetailModalProps {
  mapData: AdventureMap;
  onClose: () => void;
  itemList: Item[];
  onItemClick: (item: Item) => void;
}

const AdventureMapDetailModal: React.FC<AdventureMapDetailModalProps> = ({ mapData, onClose, itemList, onItemClick }) => {
  const [isBuddiesExpanded, setIsBuddiesExpanded] = useState(false);
  
  const renderItemList = (title: string, items: AdventureMapItem[], emptyText: string, borderColor: string) => (
      <div className="mb-8">
          <h4 className={`text-sm font-bold text-slate-300 uppercase mb-4 flex items-center gap-2`}>
              <span className={`w-1.5 h-6 rounded-full ${borderColor}`}></span>
              {title}
              <span className="text-xs font-normal text-slate-500 ml-1">({items.length})</span>
          </h4>
          {items.length === 0 ? (
              <div className="text-slate-500 text-sm italic pl-4 py-4 bg-slate-900/30 rounded-lg border border-slate-800/50">{emptyText}</div>
          ) : (
              // Dense Item Grid
              <div className="grid grid-cols-2 min-[450px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                  {items.map((mapItem, idx) => {
                      const id = typeof mapItem === 'string' ? mapItem : (mapItem?.id || ''); // Compatibility check
                      const isLowRate = typeof mapItem === 'object' && mapItem !== null ? mapItem.isLowRate : false;
                      const isPerfectQuality = typeof mapItem === 'object' && mapItem !== null ? mapItem.isPerfectQuality : false;
                      const skillName = typeof mapItem === 'object' && mapItem !== null ? mapItem.skillName : undefined;
                      const uniqueKey = typeof mapItem === 'object' && mapItem !== null && mapItem.uniqueKey ? mapItem.uniqueKey : `${id}-${idx}`;
                      const item = itemList.find(i => i.id === id);

                      return (
                          <div 
                              key={uniqueKey} 
                              onClick={() => item && onItemClick(item)}
                              className="bg-slate-800/60 p-2 rounded-lg border border-slate-700 flex flex-col items-center gap-1.5 hover:bg-slate-800 hover:border-slate-500 transition group cursor-pointer relative"
                          >
                              {isLowRate && (
                                  <div className="absolute top-1 right-1 z-10 px-1 py-0.5 bg-red-600/90 text-white text-[9px] rounded font-bold shadow-sm">
                                      低機率
                                  </div>
                              )}
                              <div className="w-10 h-10 bg-slate-900 rounded-md flex-shrink-0 flex items-center justify-center border border-slate-600/50 shadow-sm overflow-hidden mt-1">
                                  {((isPerfectQuality && item?.perfectQualityImageUrl) ? item?.perfectQualityImageUrl : item?.imageUrl) ? (
                                      <img src={(isPerfectQuality && item?.perfectQualityImageUrl) ? item?.perfectQualityImageUrl : item?.imageUrl} className="w-full h-full object-contain [image-rendering:pixelated]" />
                                  ) : (
                                      <span className="text-xs text-slate-500">?</span>
                                  )}
                              </div>
                              <span className="text-[10px] text-slate-300 text-center leading-tight line-clamp-2 w-full h-8 flex items-center justify-center font-medium group-hover:text-white">
                                  {(isPerfectQuality && item?.perfectQualityName) ? item?.perfectQualityName : (item?.name || id)}
                                  {isPerfectQuality && !item?.perfectQualityName && <span className="text-[9px] text-fuchsia-300 font-bold bg-fuchsia-900/50 rounded px-1 ml-0.5 inline-block border border-fuchsia-700/50">✨ 完美</span>}
                                  {skillName ? ` (${skillName})` : ''}
                              </span>
                          </div>
                      );
                  })}
              </div>
          )}
      </div>
  );

  // Normalize data for rendering (in case old data still exists in state before refresh)
  const normalizeMapItems = (arr: any): AdventureMapItem[] =>
    (Array.isArray(arr) ? arr : []).filter(Boolean).map((i: any) =>
      typeof i === 'string' ? { id: i, isLowRate: false } : i
    );
  const safeDrops: AdventureMapItem[] = normalizeMapItems(mapData.dropItemIds);
  const safeRewards: AdventureMapItem[] = normalizeMapItems(mapData.rewardItemIds);
  const safePossibleHeld: AdventureMapItem[] = normalizeMapItems(mapData.possibleHeldItems);
  const safeRumoredTreasures: AdventureMapItem[] = normalizeMapItems(mapData.rumoredTreasureItemIds);

  // Buddy Logic (Updated limit to 19)
  const BUDDY_LIMIT = 19;
  const sortedBuddies = [...(mapData.buddies || [])].sort((a, b) => {
      if (a.isRare && !b.isRare) return -1;
      if (!a.isRare && b.isRare) return 1;
      return 0;
  });
  const totalBuddies = sortedBuddies.length;
  const visibleBuddies = isBuddiesExpanded ? sortedBuddies : sortedBuddies.slice(0, BUDDY_LIMIT);
  const hiddenCount = totalBuddies - visibleBuddies.length;

  const isLimited = mapData.isLimitedTime;
  const isEX = mapData.isEX;

  let bgClass = isLimited ? 'bg-slate-950 border-rose-500/50' : isEX ? 'bg-slate-950 border-red-500/50' : 'bg-slate-900 border-slate-600';
  let headerClass = isLimited ? 'bg-black border-rose-900' : isEX ? 'bg-black border-red-900' : 'bg-slate-950 border-slate-800';
  let blurClass = isLimited ? 'bg-rose-600/10' : isEX ? 'bg-red-600/10' : 'bg-blue-500/5';
  let titleColor = isLimited ? 'text-rose-400' : isEX ? 'text-red-400' : 'text-white';
  let imageBorder = isLimited ? 'bg-slate-900 border-rose-900' : isEX ? 'bg-slate-900 border-red-900' : 'bg-slate-900 border-slate-700';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn" onClick={onClose}>
      <div 
        className={`border rounded-2xl max-w-4xl w-full shadow-2xl overflow-hidden relative flex flex-col max-h-[90vh] ${bgClass}`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header - Keeps stable height */}
        <div className={`p-6 border-b flex justify-between items-start relative overflow-hidden flex-shrink-0 ${headerClass}`}>
             {/* Background decoration */}
             <div className={`absolute top-0 right-0 w-64 h-64 blur-[100px] rounded-full pointer-events-none ${blurClass}`}></div>

             <div className="flex gap-5 items-center relative z-10">
                 <div className={`w-20 h-20 rounded-xl border-2 flex items-center justify-center shadow-2xl overflow-hidden flex-shrink-0 relative group ${imageBorder}`}>
                    {mapData.imageUrl ? (
                        <img src={mapData.imageUrl} alt={mapData.name} className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-4xl">🗺️</span>
                    )}
                 </div>
                 <div>
                     <div className="flex items-center gap-3 mb-1 flex-wrap">
                        {isLimited && (
                            <span className="bg-rose-600 text-white text-[10px] font-black px-1.5 py-0.5 rounded shadow-sm border border-rose-400 flex items-center gap-1"><span>⏳</span> 限時</span>
                        )}
                        {isEX && (
                            <span className="bg-red-600 text-white text-[10px] font-black px-1.5 py-0.5 rounded shadow-sm border border-red-400">EX</span>
                        )}
                        <h2 className={`text-3xl font-bold tracking-tight ${titleColor}`}>{mapData.name}</h2>
                        {/* Recommended Level Badge */}
                        <span className={`px-2 py-0.5 border text-xs font-bold rounded ${isLimited ? 'bg-rose-900/40 border-rose-700 text-rose-300' : isEX ? 'bg-red-900/40 border-red-700 text-red-300' : 'bg-yellow-900/40 border-yellow-600/50 text-yellow-200'}`}>
                            推薦等級 Lv.{mapData.recommendedLevel ?? 1}
                        </span>
                        {/* Recommended Rebirth Badge */}
                        {mapData.recommendedRebirth && (
                            <span className={`px-2 py-0.5 border text-xs font-bold rounded ${isLimited ? 'bg-orange-900/40 border-orange-700 text-orange-300' : isEX ? 'bg-orange-900/40 border-orange-700 text-orange-300' : 'bg-orange-900/40 border-orange-600/50 text-orange-200'}`}>
                                推薦轉生 {mapData.recommendedRebirth}
                            </span>
                        )}
                        {/* Progress Requirement Badge */}
                        {mapData.requiredProgress !== undefined && mapData.requiredProgress > 0 && (
                            <span className={`px-2 py-0.5 border text-xs font-bold rounded ${isEX || isLimited ? 'bg-blue-900/40 border-blue-700 text-blue-300' : 'bg-blue-900/40 border-blue-600/50 text-blue-200'}`}>
                                完成要求 {mapData.requiredProgress}pt
                            </span>
                        )}
                     </div>
                     
                     {/* Limited Date Range */}
                     {isLimited && mapData.startDate && mapData.endDate && (
                         <div className="text-xs text-rose-300 font-mono mt-1 mb-2 flex items-center gap-2">
                             <span>📅 活動期間：</span>
                             <span className="bg-rose-950/50 px-2 py-0.5 rounded border border-rose-900/50">{mapData.startDate} ~ {mapData.endDate}</span>
                         </div>
                     )}

                     {/* Multi Field Effect Display */}
                     {mapData.fieldEffects && mapData.fieldEffects.length > 0 && (
                         <div className="flex flex-wrap items-center gap-2 mt-2">
                             {mapData.fieldEffects.map((effect, idx) => (
                                <div key={idx} className="flex items-center gap-1.5">
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${isLimited ? 'text-purple-300 bg-purple-900/40 border-purple-500/40' : isEX ? 'text-red-300 bg-red-900/30 border-red-500/30' : 'text-purple-400 bg-purple-900/30 border-purple-500/30'}`}>
                                        <span>⚡ {effect.name}</span>
                                        <span className="opacity-70 font-mono">({effect.chance}%)</span>
                                    </span>
                                    {idx < mapData.fieldEffects.length - 1 && <span className="text-slate-700 text-xs">|</span>}
                                </div>
                             ))}
                         </div>
                     )}
                 </div>
             </div>
             <button onClick={onClose} className="text-slate-400 hover:text-white transition bg-slate-800 hover:bg-slate-700 rounded-full w-8 h-8 flex items-center justify-center z-10">✕</button>
        </div>

        {/* Scrollable Content Area */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
            
            {/* Unlock Condition Info Bar */}
            {mapData.unlockCondition && (
                <div className="mb-6 flex items-center gap-3 bg-blue-900/20 border border-blue-500/30 p-3 rounded-lg">
                    <span className="text-lg">🔓</span>
                    <div>
                        <span className="block text-[10px] text-blue-400 font-bold uppercase tracking-wider">解鎖條件</span>
                        <p className="text-sm text-blue-100">{mapData.unlockCondition}</p>
                    </div>
                </div>
            )}

            {/* Description Area */}
            {mapData.description && (
                <div className={`mb-6 p-3 rounded-lg border ${isLimited ? 'bg-rose-900/10 border-rose-900/30' : isEX ? 'bg-red-900/10 border-red-900/30' : 'bg-slate-800/40 border-slate-700/50'}`}>
                    <p className="text-slate-300 text-sm leading-relaxed">{mapData.description}</p>
                </div>
            )}

            {/* Buddies Section */}
            <div className="mb-8">
                <h4 className="text-sm font-bold text-slate-300 uppercase mb-4 flex items-center gap-2">
                    <span className={`w-1.5 h-6 rounded-full ${isLimited ? 'bg-rose-500' : isEX ? 'bg-red-500' : 'bg-green-500'}`}></span>
                    可遇見的夥伴
                    <span className="text-xs font-normal text-slate-500 ml-1">({totalBuddies})</span>
                </h4>
                
                {(!mapData.buddies || mapData.buddies.length === 0) ? (
                    <div className="text-slate-500 text-sm italic pl-4 py-4 bg-slate-900/30 rounded-lg border border-slate-800/50">此區域目前沒有發現夥伴</div>
                ) : (
                    <div>
                        <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-9 lg:grid-cols-10 gap-3">
                            {visibleBuddies.map((buddy, idx) => (
                                <div key={idx} className={`aspect-square rounded-lg border flex items-center justify-center p-1 group relative transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 ${buddy.isRare ? 'bg-slate-900 border-yellow-500/80 shadow-[0_0_8px_rgba(234,179,8,0.3)] hover:border-yellow-400 hover:bg-slate-800' : isLimited ? 'bg-slate-900 border-rose-900/50 hover:border-rose-500' : isEX ? 'bg-slate-900 border-red-900/50 hover:border-red-500' : 'bg-slate-800/80 border-slate-700/80 hover:border-green-400 hover:bg-slate-700'}`}>
                                    {buddy.imageUrl ? (
                                        <img src={buddy.imageUrl} className="w-full h-full object-contain [image-rendering:pixelated] group-hover:scale-110 transition-transform" />
                                    ) : (
                                        <span className="text-xl">👤</span>
                                    )}
                                    {/* Tooltip for Note */}
                                    {buddy.note && (
                                        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-max max-w-[150px] bg-black/90 text-white text-[10px] px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 whitespace-normal text-center border border-white/10">
                                            {buddy.note}
                                            {/* Arrow */}
                                            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-black/90"></div>
                                        </div>
                                    )}
                                </div>
                            ))}
                            
                            {/* Visual indicator for hidden items if not expanded and count > 0 */}
                            {!isBuddiesExpanded && hiddenCount > 0 && (
                                <div 
                                    onClick={() => setIsBuddiesExpanded(true)}
                                    className="aspect-square bg-slate-800/40 border border-slate-700 border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-slate-800 hover:border-slate-500 transition group"
                                >
                                    <span className="text-xs font-bold text-slate-400 group-hover:text-white">+{hiddenCount}</span>
                                    <span className="text-[10px] text-slate-500">更多</span>
                                </div>
                            )}
                        </div>

                        {/* Show More / Show Less Toggle */}
                        {totalBuddies > BUDDY_LIMIT && (
                            <button 
                                onClick={() => setIsBuddiesExpanded(!isBuddiesExpanded)}
                                className="w-full mt-3 py-2 text-xs font-bold text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-800 rounded-lg border border-slate-700 transition flex items-center justify-center gap-1"
                            >
                                {isBuddiesExpanded ? (
                                    <><span>🔼</span> 收起列表</>
                                ) : (
                                    <><span>🔽</span> 展開全部 ({totalBuddies})</>
                                )}
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Possible Held Items Mini Section */}
            {(safePossibleHeld.length > 0) && (
                <div className="mb-8">
                     {renderItemList("🎒 可能攜帶道具", safePossibleHeld, "此區域沒有可能攜帶道具", "bg-fuchsia-500")}
                </div>
            )}

            <div className="w-full h-px bg-slate-800 mb-8"></div>

            {/* Drop Items */}
            {renderItemList("📦 掉落道具", safeDrops, "此區域沒有掉落物", isLimited ? "bg-rose-500" : isEX ? "bg-red-500" : "bg-blue-500")}

            {/* Rumored Treasures */}
            {safeRumoredTreasures.length > 0 && renderItemList("💎 傳聞的寶藏", safeRumoredTreasures, "此區域沒有傳聞的寶藏", "bg-rose-500")}

            {/* Reward Items */}
            {renderItemList("🏆 通關獎勵", safeRewards, "此區域沒有通關獎勵", isLimited ? "bg-rose-500" : isEX ? "bg-red-500" : "bg-amber-500")}
            
        </div>
      </div>
    </div>
  );
};

export default AdventureMapDetailModal;
