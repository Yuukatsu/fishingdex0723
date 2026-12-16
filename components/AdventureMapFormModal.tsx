
import React, { useState, useEffect, useRef } from 'react';
import { AdventureMap, Item, AdventureBuddy, AdventureMapItem, FieldEffect } from '../types';

interface AdventureMapFormModalProps {
  initialData?: AdventureMap | null;
  onSave: (map: AdventureMap) => void;
  onClose: () => void;
  itemList: Item[];
}

const AdventureMapFormModal: React.FC<AdventureMapFormModalProps> = ({ initialData, onSave, onClose, itemList }) => {
  const [formData, setFormData] = useState<AdventureMap>({
    id: '',
    name: '',
    imageUrl: '',
    description: '',
    unlockCondition: '',
    isEX: false,
    isLimitedTime: false,
    startDate: '',
    endDate: '',
    order: 0,
    recommendedLevel: 1, 
    requiredProgress: 0,
    fieldEffects: [],
    dropItemIds: [],
    rewardItemIds: [],
    possibleHeldItems: [],
    rumoredTreasureItemIds: [],
    buddies: []
  });

  // Map Image
  const mapFileInputRef = useRef<HTMLInputElement>(null);

  // Item Selection State
  const [itemSearchTerm, setItemSearchTerm] = useState(''); 
  const [newItemId, setNewItemId] = useState('');
  const [targetItemCollection, setTargetItemCollection] = useState<'drop' | 'reward' | 'possibleHeld' | 'rumoredTreasure'>('drop');

  // Buddy Input State
  const buddyFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialData) {
      // Data Migration / Safety Check
      const safeDrops = (initialData.dropItemIds || []).map((item: any) => {
        const obj = typeof item === 'string' ? { id: item, isLowRate: false } : item;
        return { ...obj, uniqueKey: obj.uniqueKey || Math.random().toString(36).substring(2, 9) };
      });
      const safeRewards = (initialData.rewardItemIds || []).map((item: any) => {
        const obj = typeof item === 'string' ? { id: item, isLowRate: false } : item;
        return { ...obj, uniqueKey: obj.uniqueKey || Math.random().toString(36).substring(2, 9) };
      });
      const safePossibleHeldItems = (initialData.possibleHeldItems || []).map((item: any) => {
        const obj = typeof item === 'string' ? { id: item, isLowRate: false } : item;
        return { ...obj, uniqueKey: obj.uniqueKey || Math.random().toString(36).substring(2, 9) };
      });
      const safeRumoredTreasures = (initialData.rumoredTreasureItemIds || []).map((item: any) => {
        const obj = typeof item === 'string' ? { id: item, isLowRate: false } : item;
        return { ...obj, uniqueKey: obj.uniqueKey || Math.random().toString(36).substring(2, 9) };
      });
      
      const safeBuddies = (initialData.buddies || []).map((b: any) => ({
          imageUrl: b.imageUrl,
          note: b.note || '',
          isRare: b.isRare || false
      }));

      setFormData({
          ...initialData,
          unlockCondition: initialData.unlockCondition || '',
          isEX: initialData.isEX || false,
          isLimitedTime: initialData.isLimitedTime || false,
          startDate: initialData.startDate || '',
          endDate: initialData.endDate || '',
          recommendedLevel: initialData.recommendedLevel || 1,
          requiredProgress: initialData.requiredProgress || 0,
          fieldEffects: initialData.fieldEffects || [],
          dropItemIds: safeDrops,
          rewardItemIds: safeRewards,
          possibleHeldItems: safePossibleHeldItems,
          rumoredTreasureItemIds: safeRumoredTreasures,
          buddies: safeBuddies
      });
    } else {
      setFormData(prev => ({
        ...prev,
        id: Date.now().toString(),
        order: 99,
        fieldEffects: [],
        dropItemIds: [],
        rewardItemIds: [],
        possibleHeldItems: [],
        rumoredTreasureItemIds: [],
        buddies: []
      }));
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return alert('請輸入地圖名稱');
    if (formData.isLimitedTime && (!formData.startDate || !formData.endDate)) {
        return alert('請設定活動開始與結束日期');
    }
    
    // Clean up dates if not limited time
    const finalData: any = { ...formData };
    if (!finalData.isLimitedTime) {
        finalData.startDate = '';
        finalData.endDate = '';
    }
    
    // Clean up undefined values in nested arrays
    const cleanArray = (arr: any) => {
        if (!Array.isArray(arr)) return [];
        return arr.filter(Boolean).map(item => {
            if (typeof item !== 'object') return item;
            const cleanItem = { ...item };
            Object.keys(cleanItem).forEach(k => {
                if (cleanItem[k] === undefined) {
                    delete cleanItem[k];
                }
            });
            return cleanItem;
        });
    };

    finalData.fieldEffects = cleanArray(finalData.fieldEffects);
    finalData.dropItemIds = cleanArray(finalData.dropItemIds);
    finalData.rewardItemIds = cleanArray(finalData.rewardItemIds);
    finalData.possibleHeldItems = cleanArray(finalData.possibleHeldItems);
    finalData.rumoredTreasureItemIds = cleanArray(finalData.rumoredTreasureItemIds);
    finalData.buddies = cleanArray(finalData.buddies);

    // Cleanup undefined values at the top level
    Object.keys(finalData).forEach(key => {
        if (finalData[key] === undefined) {
            delete finalData[key];
        }
    });

    onSave(finalData as AdventureMap);
  };

  // --- Map Image Upload ---
  const handleMapImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const TARGET_SIZE = 112; 
          
          let sx = 0, sy = 0, sWidth = width, sHeight = height;
          if (width > height) {
              sWidth = height;
              sx = (width - height) / 2;
          } else {
              sHeight = width;
              sy = (height - width) / 2;
          }

          canvas.width = TARGET_SIZE;
          canvas.height = TARGET_SIZE;
          const ctx = canvas.getContext('2d');
          if (ctx) {
             ctx.imageSmoothingEnabled = false; 
             ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, TARGET_SIZE, TARGET_SIZE);
             const dataUrl = canvas.toDataURL('image/png');
             setFormData(prev => ({ ...prev, imageUrl: dataUrl }));
          }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    if (mapFileInputRef.current) mapFileInputRef.current.value = '';
  };

  // --- Field Effect Helpers ---
  const addFieldEffect = () => {
      const newEffect: FieldEffect = { name: '', chance: 100 };
      setFormData({ ...formData, fieldEffects: [...formData.fieldEffects, newEffect] });
  };

  const updateFieldEffect = (index: number, field: keyof FieldEffect, value: string | number) => {
      const updated = [...formData.fieldEffects];
      updated[index] = { ...updated[index], [field]: value };
      setFormData({ ...formData, fieldEffects: updated });
  };

  const removeFieldEffect = (index: number) => {
      setFormData({ 
          ...formData, 
          fieldEffects: formData.fieldEffects.filter((_, i) => i !== index)
      });
  };

  // --- Item Helpers ---
  const addItem = () => {
      if (!newItemId) return;
      
      const parts = newItemId.split('|');
      const actualId = parts[0];
      const isPerfect = parts.length > 1 && parts[1] === 'perfect';

      let targetListKey: 'dropItemIds' | 'rewardItemIds' | 'possibleHeldItems' | 'rumoredTreasureItemIds' = 'dropItemIds';
      if (targetItemCollection === 'reward') targetListKey = 'rewardItemIds';
      if (targetItemCollection === 'possibleHeld') targetListKey = 'possibleHeldItems';
      if (targetItemCollection === 'rumoredTreasure') targetListKey = 'rumoredTreasureItemIds';
      
      const currentList = formData[targetListKey] || [];
      const selectedItem = itemList.find(i => i.id === actualId);
      const isSkillDisc = selectedItem?.name === '主技能光碟' || selectedItem?.name === '副技能光碟';

      if (isSkillDisc || !currentList.some(i => i.id === actualId && !!i.isPerfectQuality === isPerfect)) {
          const newItem: AdventureMapItem = { 
              id: actualId, 
              isLowRate: false,
              uniqueKey: Math.random().toString(36).substring(2, 9),
              skillName: isSkillDisc ? '' : undefined,
              isPerfectQuality: isPerfect
          };
          setFormData({ ...formData, [targetListKey]: [...currentList, newItem] });
      }
      setNewItemId('');
      setItemSearchTerm('');
  };

  const removeItem = (listKey: 'dropItemIds' | 'rewardItemIds' | 'possibleHeldItems' | 'rumoredTreasureItemIds', uniqueKeyOrId: string) => {
      const currentList = formData[listKey] || [];
      setFormData({ 
          ...formData, 
          [listKey]: currentList.filter(item => (item.uniqueKey || item.id) !== uniqueKeyOrId) 
      });
  };

  const toggleLowRate = (listKey: 'dropItemIds' | 'rewardItemIds' | 'possibleHeldItems' | 'rumoredTreasureItemIds', uniqueKeyOrId: string) => {
      const currentList = formData[listKey] || [];
      const updatedList = currentList.map(item => {
          if ((item.uniqueKey || item.id) === uniqueKeyOrId) return { ...item, isLowRate: !item.isLowRate };
          return item;
      });
      setFormData({ ...formData, [listKey]: updatedList });
  };

  const updateSkillName = (listKey: 'dropItemIds' | 'rewardItemIds' | 'possibleHeldItems' | 'rumoredTreasureItemIds', uniqueKeyOrId: string, skillName: string) => {
      const currentList = formData[listKey] || [];
      const updatedList = currentList.map(item => {
          if ((item.uniqueKey || item.id) === uniqueKeyOrId) return { ...item, skillName };
          return item;
      });
      setFormData({ ...formData, [listKey]: updatedList });
  };

  const selectableOptions = itemList.flatMap(i => {
      const opts = [{ id: i.id, value: i.id, name: i.name }];
      if (i.hasPerfectQuality && i.perfectQualityName) {
          opts.push({ id: i.id, value: `${i.id}|perfect`, name: i.perfectQualityName });
      }
      return opts;
  });

  const filteredItemsForSelect = selectableOptions.filter(opt => 
      opt.name.toLowerCase().includes(itemSearchTerm.toLowerCase())
  );

  // --- Buddy Helpers ---
  const handleBuddyImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const MAX_SIZE = 64; 
          if (width > MAX_SIZE || height > MAX_SIZE) {
              const ratio = width > height ? MAX_SIZE / width : MAX_SIZE / height;
              width *= ratio;
              height *= ratio;
          }
          canvas.width = Math.round(width);
          canvas.height = Math.round(height);
          const ctx = canvas.getContext('2d');
          if (ctx) {
             ctx.imageSmoothingEnabled = false; 
             ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
             const imageUrl = canvas.toDataURL('image/png');
             const newBuddy: AdventureBuddy = { imageUrl, note: '' };
             setFormData(prev => ({ ...prev, buddies: [...prev.buddies, newBuddy] }));
          }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    if (buddyFileInputRef.current) buddyFileInputRef.current.value = '';
  };

  const removeBuddy = (idx: number) => {
      const newBuddies = [...formData.buddies];
      newBuddies.splice(idx, 1);
      setFormData({ ...formData, buddies: newBuddies });
  };

  const updateBuddyNote = (idx: number, note: string) => {
      const newBuddies = [...formData.buddies];
      newBuddies[idx] = { ...newBuddies[idx], note };
      setFormData({ ...formData, buddies: newBuddies });
  };

  const toggleBuddyRare = (idx: number) => {
      const newBuddies = [...formData.buddies];
      newBuddies[idx] = { ...newBuddies[idx], isRare: !newBuddies[idx].isRare };
      setFormData({ ...formData, buddies: newBuddies });
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn overflow-y-auto">
      <div className="bg-slate-900 border border-slate-600 rounded-2xl max-w-4xl w-full shadow-2xl my-8 flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-950 rounded-t-2xl flex-shrink-0">
          <h2 className="text-xl font-bold text-white">{initialData ? '編輯地圖' : '新增地圖'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-6 custom-scrollbar">
          
          <div className="flex flex-col md:flex-row gap-6">
              {/* Map Image Upload */}
              <div className="flex-shrink-0">
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">地圖圖片 (112x112)</label>
                  <div 
                    className="w-28 h-28 bg-slate-800 border-2 border-dashed border-slate-600 rounded-xl flex items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-slate-700 transition relative overflow-hidden group"
                    onClick={() => mapFileInputRef.current?.click()}
                  >
                      {formData.imageUrl ? (
                          <>
                            <img src={formData.imageUrl} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition text-xs text-white">更換</div>
                          </>
                      ) : (
                          <div className="text-center">
                              <span className="text-2xl">🖼️</span>
                              <div className="text-[10px] text-slate-400 mt-1">上傳圖片</div>
                          </div>
                      )}
                      <input type="file" ref={mapFileInputRef} onChange={handleMapImageUpload} accept="image/*" className="hidden" />
                  </div>
              </div>

              {/* Basic Info */}
              <div className="flex-1 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-1">地圖名稱</label>
                        <input 
                            type="text" 
                            value={formData.name} 
                            onChange={e => setFormData({...formData, name: e.target.value})} 
                            className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white focus:border-blue-500 outline-none" 
                            placeholder="例如: 啟程草原"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-1">排序 (Order)</label>
                        <input 
                            type="number" 
                            value={formData.order} 
                            onChange={e => setFormData({...formData, order: parseInt(e.target.value) || 0})} 
                            className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white" 
                        />
                      </div>
                      <div className="flex items-end gap-2">
                        <label className={`flex-1 flex items-center justify-center gap-1 border rounded px-1 py-2 cursor-pointer transition-all ${formData.isEX ? 'bg-red-900/30 border-red-500 text-red-200' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}>
                            <input 
                                type="checkbox" 
                                checked={formData.isEX || false} 
                                onChange={e => setFormData({ ...formData, isEX: e.target.checked })} 
                                className="w-3 h-3 rounded border-slate-600 text-red-600 focus:ring-red-500"
                            />
                            <span className="text-[10px] font-bold uppercase">EX</span>
                        </label>
                        <label className={`flex-1 flex items-center justify-center gap-1 border rounded px-1 py-2 cursor-pointer transition-all ${formData.isLimitedTime ? 'bg-rose-900/30 border-rose-500 text-rose-200' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}>
                            <input 
                                type="checkbox" 
                                checked={formData.isLimitedTime || false} 
                                onChange={e => setFormData({ ...formData, isLimitedTime: e.target.checked })} 
                                className="w-3 h-3 rounded border-slate-600 text-rose-600 focus:ring-rose-500"
                            />
                            <span className="text-[10px] font-bold uppercase">限時</span>
                        </label>
                        <label className={`flex-1 flex items-center justify-center gap-1 border rounded px-1 py-2 cursor-pointer transition-all ${formData.isVisible !== false ? 'bg-emerald-900/30 border-emerald-500 text-emerald-200' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}>
                            <input 
                                type="checkbox" 
                                checked={formData.isVisible !== false} 
                                onChange={e => setFormData({ ...formData, isVisible: e.target.checked })} 
                                className="w-3 h-3 rounded border-slate-600 text-emerald-600 focus:ring-emerald-500"
                            />
                            <span className="text-[10px] font-bold uppercase">顯示</span>
                        </label>
                      </div>
                  </div>

                  {formData.isLimitedTime && (
                      <div className="bg-rose-900/10 border border-rose-500/30 p-3 rounded-lg flex flex-col md:flex-row gap-3 animate-fadeIn">
                          <div className="flex-1">
                              <label className="block text-[10px] font-bold text-rose-400 uppercase mb-1">開始時間</label>
                              <input 
                                type="date" 
                                value={formData.startDate} 
                                onChange={e => setFormData({...formData, startDate: e.target.value})}
                                className="w-full bg-slate-900 border border-rose-500/30 rounded px-2 py-1 text-xs text-white"
                              />
                          </div>
                          <div className="flex-1">
                              <label className="block text-[10px] font-bold text-rose-400 uppercase mb-1">結束時間</label>
                              <input 
                                type="date" 
                                value={formData.endDate} 
                                onChange={e => setFormData({...formData, endDate: e.target.value})}
                                className="w-full bg-slate-900 border border-rose-500/30 rounded px-2 py-1 text-xs text-white"
                              />
                          </div>
                      </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                         <label className="block text-xs font-bold text-slate-400 uppercase mb-1">解鎖條件 (選填)</label>
                         <input 
                             type="text" 
                             value={formData.unlockCondition || ''} 
                             onChange={e => setFormData({...formData, unlockCondition: e.target.value})} 
                             className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white focus:border-blue-500 outline-none" 
                             placeholder="例如: 通過第一章劇情"
                         />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-yellow-500 uppercase mb-1">推薦等級</label>
                        <input 
                            type="number" 
                            value={formData.recommendedLevel || ''} 
                            onChange={e => setFormData({...formData, recommendedLevel: parseInt(e.target.value) || 1})} 
                            className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white focus:border-yellow-500" 
                            placeholder="Lv."
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-orange-400 uppercase mb-1">推薦轉生階段</label>
                        <input 
                            type="text" 
                            value={formData.recommendedRebirth || ''} 
                            onChange={e => setFormData({...formData, recommendedRebirth: e.target.value})} 
                            className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white focus:border-orange-500" 
                            placeholder="例如: 一轉"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-blue-400 uppercase mb-1">所需進度點</label>
                        <input 
                            type="number" 
                            value={formData.requiredProgress || ''} 
                            onChange={e => setFormData({...formData, requiredProgress: parseInt(e.target.value) || 0})} 
                            className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white focus:border-blue-500" 
                            placeholder="pt"
                        />
                      </div>
                  </div>
                  
                  {/* Multiple Field Effects Section */}
                  <div className="bg-purple-900/10 p-4 rounded-xl border border-purple-500/20 space-y-3">
                      <div className="flex justify-between items-center mb-1">
                        <label className="block text-xs font-bold text-purple-400 uppercase">⚡ 場地效果列表 (多個)</label>
                        <button 
                            type="button" 
                            onClick={addFieldEffect}
                            className="text-[10px] bg-purple-600 hover:bg-purple-500 text-white px-2 py-1 rounded font-bold transition shadow-sm"
                        >＋ 新增效果</button>
                      </div>
                      
                      <div className="space-y-2">
                        {formData.fieldEffects.map((effect, idx) => (
                            <div key={idx} className="flex gap-2 items-center animate-fadeIn bg-slate-900/50 p-2 rounded-lg border border-purple-500/10">
                                <div className="flex-1">
                                    <input 
                                        type="text" 
                                        value={effect.name} 
                                        onChange={e => updateFieldEffect(idx, 'name', e.target.value)} 
                                        className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-xs text-white focus:border-purple-500 outline-none" 
                                        placeholder="場地名稱 (例如: 大晴天)"
                                    />
                                </div>
                                <div className="w-24 flex items-center gap-1">
                                    <input 
                                        type="number" 
                                        min="0" max="100"
                                        value={effect.chance} 
                                        onChange={e => updateFieldEffect(idx, 'chance', parseInt(e.target.value) || 0)} 
                                        className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-xs text-white focus:border-purple-500 outline-none text-right" 
                                        placeholder="%"
                                    />
                                    <span className="text-xs text-slate-500">%</span>
                                </div>
                                <button 
                                    type="button" 
                                    onClick={() => removeFieldEffect(idx)}
                                    className="p-1.5 bg-red-900/30 text-red-400 hover:bg-red-600 hover:text-white rounded transition"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            </div>
                        ))}
                        {formData.fieldEffects.length === 0 && (
                            <p className="text-[10px] text-slate-500 italic text-center py-2">目前沒有場地效果</p>
                        )}
                      </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">描述</label>
                    <input 
                        type="text" 
                        value={formData.description} 
                        onChange={e => setFormData({...formData, description: e.target.value})} 
                        className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white focus:border-blue-500 outline-none" 
                        placeholder="關於這張地圖的簡介..."
                    />
                  </div>
              </div>
          </div>

          <div className="border-t border-slate-700"></div>

          {/* Item Management Section */}
          <div className="space-y-4">
               <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                   <span>📦 道具配置</span>
                   <span className="text-xs font-normal text-slate-500">(掉落: {formData.dropItemIds.length}, 獎勵: {formData.rewardItemIds.length}, 攜帶: {(formData.possibleHeldItems || []).length}, 寶藏: {(formData.rumoredTreasureItemIds || []).length})</span>
               </h3>
               
               {/* Search & Add Toolbar */}
               <div className="flex flex-col sm:flex-row gap-2 bg-slate-800 p-3 rounded-lg items-center border border-slate-700 shadow-sm">
                   <select 
                       value={targetItemCollection} 
                       onChange={e => setTargetItemCollection(e.target.value as 'drop' | 'reward' | 'possibleHeld' | 'rumoredTreasure')}
                       className="w-full sm:w-auto bg-slate-900 border border-slate-600 text-white text-xs rounded px-3 py-2 focus:outline-none focus:border-blue-500"
                   >
                       <option value="drop">設定為：掉落道具</option>
                       <option value="reward">設定為：通關獎勵</option>
                       <option value="possibleHeld">設定為：可能攜帶道具</option>
                       <option value="rumoredTreasure">設定為：傳聞的寶藏</option>
                   </select>
                   
                   <div className="flex-1 flex gap-2 w-full">
                       <input 
                           type="text"
                           value={itemSearchTerm}
                           onChange={e => setItemSearchTerm(e.target.value)}
                           placeholder="搜尋道具名稱..."
                           className="w-1/3 min-w-[100px] bg-slate-900 border border-slate-600 text-white text-xs rounded px-3 py-2 focus:outline-none focus:border-blue-500"
                       />
                       <select 
                           value={newItemId}
                           onChange={e => setNewItemId(e.target.value)}
                           className="flex-1 bg-slate-900 border border-slate-600 text-white text-xs rounded px-3 py-2 focus:outline-none focus:border-blue-500"
                       >
                           <option value="">{filteredItemsForSelect.length === 0 ? '無符合道具' : '選擇道具...'}</option>
                           {filteredItemsForSelect.map(opt => (
                               <option key={opt.value} value={opt.value}>{opt.name}</option>
                           ))}
                       </select>
                   </div>
                   
                   <button type="button" onClick={addItem} className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded hover:bg-blue-500 transition shadow-lg">加入</button>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                   {/* Drop List */}
                   <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 min-h-[150px] flex flex-col">
                       <label className="block text-xs font-bold text-blue-400 mb-3 border-b border-slate-700 pb-1">掉落道具列表 ({formData.dropItemIds.length})</label>
                       <div className="flex flex-col gap-2">
                           {formData.dropItemIds.map(mapItem => {
                               const item = itemList.find(i => i.id === mapItem.id);
                               const uniqueKey = mapItem.uniqueKey || mapItem.id;
                               return (
                                   <div key={uniqueKey} className="relative group bg-slate-900 border border-slate-700 rounded-lg p-2 flex items-center gap-3 hover:border-blue-500 transition">
                                       <div className="w-8 h-8 bg-slate-800 rounded flex-shrink-0 flex items-center justify-center overflow-hidden">
                                           {((mapItem.isPerfectQuality && item?.perfectQualityImageUrl) ? item?.perfectQualityImageUrl : item?.imageUrl) ? <img src={(mapItem.isPerfectQuality && item?.perfectQualityImageUrl) ? item?.perfectQualityImageUrl : item?.imageUrl} className="w-full h-full object-contain" /> : <span className="text-[10px]">?</span>}
                                       </div>
                                       <div className="flex-1 min-w-0">
                                            <span className="text-xs text-slate-300 truncate block">{(mapItem.isPerfectQuality && item?.perfectQualityName) ? item?.perfectQualityName : (item?.name || mapItem.id)}{mapItem.isPerfectQuality && !item?.perfectQualityName && <span className="ml-1 text-[10px] bg-fuchsia-900/50 text-fuchsia-300 px-1 py-0.5 rounded border border-fuchsia-700/50">✨ 完美</span>}</span>
                                            {(item?.name === '主技能光碟' || item?.name === '副技能光碟') && (
                                                <input 
                                                    type="text" 
                                                    value={mapItem.skillName || ''} 
                                                    onChange={(e) => updateSkillName('dropItemIds', uniqueKey, e.target.value)}
                                                    placeholder="輸入技能名稱..."
                                                    className="w-full mt-1 bg-slate-800 border border-slate-600 text-white text-[10px] rounded px-2 py-1 focus:outline-none focus:border-blue-500"
                                                />
                                            )}
                                            <label className="flex items-center gap-1.5 cursor-pointer mt-1 select-none">
                                                <input 
                                                    type="checkbox" 
                                                    checked={mapItem.isLowRate || false} 
                                                    onChange={() => toggleLowRate('dropItemIds', uniqueKey)}
                                                    className="w-3 h-3 rounded border-slate-500 bg-slate-800 text-red-500 focus:ring-0"
                                                />
                                                <span className={`text-[10px] ${mapItem.isLowRate ? 'text-red-400 font-bold' : 'text-slate-500'}`}>
                                                    {mapItem.isLowRate ? '低機率' : '一般機率'}
                                                </span>
                                            </label>
                                       </div>
                                       <button 
                                           type="button" 
                                           onClick={() => removeItem('dropItemIds', uniqueKey)} 
                                           className="w-6 h-6 bg-red-900/50 text-red-300 hover:bg-red-600 hover:text-white rounded-lg flex items-center justify-center text-xs transition"
                                       >×</button>
                                   </div>
                               )
                           })}
                           {formData.dropItemIds.length === 0 && <span className="text-xs text-slate-600 italic p-2">尚未加入掉落物</span>}
                       </div>
                    </div>

                {/* Reward List */}
                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 min-h-[150px] flex flex-col">
                    <label className="block text-xs font-bold text-amber-400 mb-3 border-b border-slate-700 pb-1">通關獎勵列表 ({formData.rewardItemIds.length})</label>
                    <div className="flex flex-col gap-2">
                        {formData.rewardItemIds.map(mapItem => {
                               const item = itemList.find(i => i.id === mapItem.id);
                               const uniqueKey = mapItem.uniqueKey || mapItem.id;
                               return (
                                   <div key={uniqueKey} className="relative group bg-slate-900 border border-slate-700 rounded-lg p-2 flex items-center gap-3 hover:border-amber-500 transition">
                                       <div className="w-8 h-8 bg-slate-800 rounded flex-shrink-0 flex items-center justify-center overflow-hidden">
                                           {((mapItem.isPerfectQuality && item?.perfectQualityImageUrl) ? item?.perfectQualityImageUrl : item?.imageUrl) ? <img src={(mapItem.isPerfectQuality && item?.perfectQualityImageUrl) ? item?.perfectQualityImageUrl : item?.imageUrl} className="w-full h-full object-contain" /> : <span className="text-[10px]">?</span>}
                                       </div>
                                       <div className="flex-1 min-w-0">
                                            <span className="text-xs text-slate-300 truncate block">{(mapItem.isPerfectQuality && item?.perfectQualityName) ? item?.perfectQualityName : (item?.name || mapItem.id)}{mapItem.isPerfectQuality && !item?.perfectQualityName && <span className="ml-1 text-[10px] bg-fuchsia-900/50 text-fuchsia-300 px-1 py-0.5 rounded border border-fuchsia-700/50">✨ 完美</span>}</span>
                                            {(item?.name === '主技能光碟' || item?.name === '副技能光碟') && (
                                                <input 
                                                    type="text" 
                                                    value={mapItem.skillName || ''} 
                                                    onChange={(e) => updateSkillName('rewardItemIds', uniqueKey, e.target.value)}
                                                    placeholder="輸入技能名稱..."
                                                    className="w-full mt-1 bg-slate-800 border border-slate-600 text-white text-[10px] rounded px-2 py-1 focus:outline-none focus:border-amber-500"
                                                />
                                            )}
                                            <label className="flex items-center gap-1.5 cursor-pointer mt-1 select-none">
                                                <input 
                                                    type="checkbox" 
                                                    checked={mapItem.isLowRate || false} 
                                                    onChange={() => toggleLowRate('rewardItemIds', uniqueKey)}
                                                    className="w-3 h-3 rounded border-slate-500 bg-slate-800 text-red-500 focus:ring-0"
                                                />
                                                <span className={`text-[10px] ${mapItem.isLowRate ? 'text-red-400 font-bold' : 'text-slate-500'}`}>
                                                    {mapItem.isLowRate ? '低機率' : '一般機率'}
                                                </span>
                                            </label>
                                       </div>
                                       <button 
                                           type="button" 
                                           onClick={() => removeItem('rewardItemIds', uniqueKey)} 
                                           className="w-6 h-6 bg-red-900/50 text-red-300 hover:bg-red-600 hover:text-white rounded-lg flex items-center justify-center text-xs transition"
                                       >×</button>
                                   </div>
                               )
                           })}
                           {formData.rewardItemIds.length === 0 && <span className="text-xs text-slate-600 italic p-2">尚未加入獎勵</span>}
                       </div>
                   </div>

                {/* Possible Held Items List */}
                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 min-h-[150px] flex flex-col">
                    <label className="block text-xs font-bold text-fuchsia-400 mb-3 border-b border-slate-700 pb-1">可能攜帶道具 ({(formData.possibleHeldItems || []).length})</label>
                    <div className="flex flex-col gap-2">
                        {(formData.possibleHeldItems || []).map(mapItem => {
                               const item = itemList.find(i => i.id === mapItem.id);
                               const uniqueKey = mapItem.uniqueKey || mapItem.id;
                               return (
                                   <div key={uniqueKey} className="relative group bg-slate-900 border border-slate-700 rounded-lg p-2 flex items-center gap-3 hover:border-fuchsia-500 transition">
                                       <div className="w-8 h-8 bg-slate-800 rounded flex-shrink-0 flex items-center justify-center overflow-hidden">
                                           {((mapItem.isPerfectQuality && item?.perfectQualityImageUrl) ? item?.perfectQualityImageUrl : item?.imageUrl) ? <img src={(mapItem.isPerfectQuality && item?.perfectQualityImageUrl) ? item?.perfectQualityImageUrl : item?.imageUrl} className="w-full h-full object-contain" /> : <span className="text-[10px]">?</span>}
                                       </div>
                                       <div className="flex-1 min-w-0">
                                            <span className="text-xs text-slate-300 truncate block">{(mapItem.isPerfectQuality && item?.perfectQualityName) ? item?.perfectQualityName : (item?.name || mapItem.id)}{mapItem.isPerfectQuality && !item?.perfectQualityName && <span className="ml-1 text-[10px] bg-fuchsia-900/50 text-fuchsia-300 px-1 py-0.5 rounded border border-fuchsia-700/50">✨ 完美</span>}</span>
                                            {(item?.name === '主技能光碟' || item?.name === '副技能光碟') && (
                                                <input 
                                                    type="text" 
                                                    value={mapItem.skillName || ''} 
                                                    onChange={(e) => updateSkillName('possibleHeldItems', uniqueKey, e.target.value)}
                                                    placeholder="輸入技能名稱..."
                                                    className="w-full mt-1 bg-slate-800 border border-slate-600 text-white text-[10px] rounded px-2 py-1 focus:outline-none focus:border-fuchsia-500"
                                                />
                                            )}
                                            <label className="flex items-center gap-1.5 cursor-pointer mt-1 select-none">
                                                <input 
                                                    type="checkbox" 
                                                    checked={mapItem.isLowRate || false} 
                                                    onChange={() => toggleLowRate('possibleHeldItems', uniqueKey)}
                                                    className="w-3 h-3 rounded border-slate-500 bg-slate-800 text-red-500 focus:ring-0"
                                                />
                                                <span className={`text-[10px] ${mapItem.isLowRate ? 'text-red-400 font-bold' : 'text-slate-500'}`}>
                                                    {mapItem.isLowRate ? '低機率' : '一般機率'}
                                                </span>
                                            </label>
                                       </div>
                                       <button 
                                           type="button" 
                                           onClick={() => removeItem('possibleHeldItems', uniqueKey)} 
                                           className="w-6 h-6 bg-red-900/50 text-red-300 hover:bg-red-600 hover:text-white rounded-lg flex items-center justify-center text-xs transition"
                                       >×</button>
                                   </div>
                               )
                           })}
                           {(formData.possibleHeldItems || []).length === 0 && <span className="text-xs text-slate-600 italic p-2">尚未加入攜帶道具</span>}
                       </div>
                   </div>

                {/* Rumored Treasure List */}
                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 min-h-[150px] flex flex-col">
                    <label className="block text-xs font-bold text-rose-400 mb-3 border-b border-slate-700 pb-1">傳聞的寶藏 ({(formData.rumoredTreasureItemIds || []).length})</label>
                    <div className="flex flex-col gap-2">
                        {(formData.rumoredTreasureItemIds || []).map(mapItem => {
                               const item = itemList.find(i => i.id === mapItem.id);
                               const uniqueKey = mapItem.uniqueKey || mapItem.id;
                               return (
                                   <div key={uniqueKey} className="relative group bg-slate-900 border border-slate-700 rounded-lg p-2 flex items-center gap-3 hover:border-rose-500 transition">
                                       <div className="w-8 h-8 bg-slate-800 rounded flex-shrink-0 flex items-center justify-center overflow-hidden">
                                           {((mapItem.isPerfectQuality && item?.perfectQualityImageUrl) ? item?.perfectQualityImageUrl : item?.imageUrl) ? <img src={(mapItem.isPerfectQuality && item?.perfectQualityImageUrl) ? item?.perfectQualityImageUrl : item?.imageUrl} className="w-full h-full object-contain" /> : <span className="text-[10px]">?</span>}
                                       </div>
                                       <div className="flex-1 min-w-0">
                                            <span className="text-xs text-slate-300 truncate block">{(mapItem.isPerfectQuality && item?.perfectQualityName) ? item?.perfectQualityName : (item?.name || mapItem.id)}{mapItem.isPerfectQuality && !item?.perfectQualityName && <span className="ml-1 text-[10px] bg-fuchsia-900/50 text-fuchsia-300 px-1 py-0.5 rounded border border-fuchsia-700/50">✨ 完美</span>}</span>
                                            {(item?.name === '主技能光碟' || item?.name === '副技能光碟') && (
                                                <input 
                                                    type="text" 
                                                    value={mapItem.skillName || ''} 
                                                    onChange={(e) => updateSkillName('rumoredTreasureItemIds', uniqueKey, e.target.value)}
                                                    placeholder="輸入技能名稱..."
                                                    className="w-full mt-1 bg-slate-800 border border-slate-600 text-white text-[10px] rounded px-2 py-1 focus:outline-none focus:border-rose-500"
                                                />
                                            )}
                                            <label className="flex items-center gap-1.5 cursor-pointer mt-1 select-none">
                                                <input 
                                                    type="checkbox" 
                                                    checked={mapItem.isLowRate || false} 
                                                    onChange={() => toggleLowRate('rumoredTreasureItemIds', uniqueKey)}
                                                    className="w-3 h-3 rounded border-slate-500 bg-slate-800 text-red-500 focus:ring-0"
                                                />
                                                <span className={`text-[10px] ${mapItem.isLowRate ? 'text-red-400 font-bold' : 'text-slate-500'}`}>
                                                    {mapItem.isLowRate ? '低機率' : '一般機率'}
                                                </span>
                                            </label>
                                       </div>
                                       <button 
                                           type="button" 
                                           onClick={() => removeItem('rumoredTreasureItemIds', uniqueKey)} 
                                           className="w-6 h-6 bg-red-900/50 text-red-300 hover:bg-red-600 hover:text-white rounded-lg flex items-center justify-center text-xs transition"
                                       >×</button>
                                   </div>
                               )
                           })}
                           {(formData.rumoredTreasureItemIds || []).length === 0 && <span className="text-xs text-slate-600 italic p-2">尚未加入寶藏</span>}
                       </div>
                   </div>
               </div>

          <div className="border-t border-slate-700 pt-4"></div>

          {/* Buddies Management */}
          <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                  <span>🤝 夥伴配置</span>
                  <span className="text-xs font-normal text-slate-500">({formData.buddies.length} 位夥伴)</span>
              </h3>
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                  <div className="flex flex-col sm:flex-row items-center gap-4 mb-6 bg-slate-900/50 p-3 rounded-lg border border-slate-800">
                      <div className="flex-1 text-xs text-slate-400">
                          <p>點擊按鈕上傳夥伴圖片，上傳後將自動加入列表。</p>
                          <p className="mt-1 opacity-70">您可以在下方輸入框編輯每位夥伴的備註文字。</p>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => buddyFileInputRef.current?.click()} 
                        className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white text-xs font-bold rounded-lg hover:bg-green-600 transition shadow-lg w-full sm:w-auto justify-center"
                      >
                          <span className="text-lg">＋</span> 上傳夥伴圖片
                      </button>
                      <input type="file" ref={buddyFileInputRef} onChange={handleBuddyImageUpload} accept="image/*" className="hidden" />
                  </div>

                  {/* Dense Grid for Buddies */}
                  <div className="grid grid-cols-2 min-[450px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 max-h-[400px] overflow-y-auto p-1">
                      {formData.buddies.map((buddy, idx) => (
                          <div key={idx} className={`relative group bg-slate-900 border rounded-lg flex flex-col items-center p-2 gap-2 transition-colors ${buddy.isRare ? 'border-yellow-500/80 shadow-[0_0_8px_rgba(234,179,8,0.3)]' : 'border-slate-600 hover:border-blue-400'}`}>
                               <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center relative">
                                   {buddy.imageUrl ? (
                                       <img src={buddy.imageUrl} className="w-full h-full object-contain [image-rendering:pixelated]" />
                                   ) : (
                                       <span className="text-xs">?</span>
                                   )}
                               </div>
                               
                               <label className="flex items-center gap-1.5 cursor-pointer mt-1 select-none w-full justify-center">
                                   <input 
                                       type="checkbox" 
                                       checked={buddy.isRare || false} 
                                       onChange={() => toggleBuddyRare(idx)}
                                       className="w-3 h-3 rounded border-slate-500 bg-slate-800 text-yellow-500 focus:ring-0"
                                   />
                                   <span className={`text-[9px] ${buddy.isRare ? 'text-yellow-400 font-bold' : 'text-slate-500'}`}>
                                       稀有
                                   </span>
                               </label>

                               <input 
                                  type="text" 
                                  value={buddy.note || ''} 
                                  onChange={(e) => updateBuddyNote(idx, e.target.value)}
                                  placeholder="備註..." 
                                  className="w-full bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-[10px] text-white text-center focus:border-blue-500 outline-none mt-1"
                               />

                               <button 
                                   type="button" 
                                   onClick={() => removeBuddy(idx)} 
                                   className="absolute -top-1.5 -left-1.5 w-4 h-4 bg-red-600 text-white rounded-full flex items-center justify-center text-[8px] opacity-0 group-hover:opacity-100 transition shadow-lg z-10"
                               >×</button>
                          </div>
                      ))}
                      {formData.buddies.length === 0 && (
                          <div className="col-span-full py-8 text-center text-slate-500 border-2 border-dashed border-slate-700 rounded-lg">
                              尚未新增任何夥伴
                          </div>
                      )}
                  </div>
              </div>
          </div>
        </div>
        </form>

        <div className="flex justify-end gap-3 p-4 border-t border-slate-700 bg-slate-950 rounded-b-2xl flex-shrink-0">
            <button type="button" onClick={onClose} className="px-5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition">取消</button>
            <button type="button" onClick={handleSubmit} className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-lg shadow-lg">儲存地圖</button>
        </div>
      </div>
    </div>
  );
};

export default AdventureMapFormModal;
