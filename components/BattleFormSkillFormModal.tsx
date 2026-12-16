import React, { useState, useRef } from 'react';
import { BattleFormSkill, BattleFormType, BattleTraitType } from '../types';

interface BattleFormSkillFormModalProps {
  initialData?: BattleFormSkill | null;
  defaultTraitType?: BattleTraitType;
  onClose: () => void;
  onSave: (skill: BattleFormSkill) => void;
}

const BattleFormSkillFormModal: React.FC<BattleFormSkillFormModalProps> = ({ initialData, defaultTraitType, onClose, onSave }) => {
  const [formData, setFormData] = useState<Omit<BattleFormSkill, 'id'>>(() => {
      const p = initialData?.partner || { imageUrl: '', note: '' };
      return {
          name: initialData?.name || '',
          cardNumber: initialData?.cardNumber,
          formType: initialData?.formType || 'mega',
          description: initialData?.description || '',
          levelEffects: initialData?.levelEffects || ['', '', '', '', '', ''],
          partner: {
              ...p,
              imageUrls: p.imageUrls?.length ? p.imageUrls : (p.imageUrl ? [p.imageUrl] : []),
              megaImageUrls: p.megaImageUrls?.length ? p.megaImageUrls : (p.megaImageUrl ? [p.megaImageUrl] : []),
              primalImageUrls: p.primalImageUrls?.length ? p.primalImageUrls : (p.primalImageUrl ? [p.primalImageUrl] : []),
          },
          traitType: initialData?.traitType || defaultTraitType || '額外特性',
          hasAdaptedVersion: initialData?.hasAdaptedVersion || false,
          acquisitionSource: initialData?.acquisitionSource || '',
          enhanceCondition: initialData?.enhanceCondition || '',
          adaptedDescription: initialData?.adaptedDescription || '',
          adaptedAttributeImageUrl: initialData?.adaptedAttributeImageUrl || '',
          adaptedAttributeName: initialData?.adaptedAttributeName || '',
      };
  });

  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const megaFileInputRef = useRef<HTMLInputElement>(null);
  const primalFileInputRef = useRef<HTMLInputElement>(null);
  const adaptedAttributeFileInputRef = useRef<HTMLInputElement>(null);

  const processImageFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const MAX_SIZE = 128;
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
            resolve(canvas.toDataURL('image/png'));
          } else {
            resolve('');
          }
        };
        img.onerror = () => resolve('');
        img.src = event.target?.result as string;
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'normal' | 'mega' | 'primal' | 'adaptedAttribute') => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length === 0) return;

    if (type === 'adaptedAttribute') {
      const dataUrl = await processImageFile(files[0]);
      if (dataUrl) setFormData(prev => ({ ...prev, adaptedAttributeImageUrl: dataUrl }));
      e.target.value = '';
      return;
    }

    const uploadedUrls = (await Promise.all(files.map(processImageFile))).filter(Boolean);
    if (uploadedUrls.length > 0) {
      let singleField: 'imageUrl' | 'megaImageUrl' | 'primalImageUrl' = 'imageUrl';
      let arrayField: 'imageUrls' | 'megaImageUrls' | 'primalImageUrls' = 'imageUrls';
      if (type === 'mega') {
        singleField = 'megaImageUrl';
        arrayField = 'megaImageUrls';
      } else if (type === 'primal') {
        singleField = 'primalImageUrl';
        arrayField = 'primalImageUrls';
      }

      setFormData(prev => {
        const existing = (prev.partner?.[arrayField] || []) as string[];
        const merged = [...existing, ...uploadedUrls];
        return {
          ...prev,
          partner: {
            ...prev.partner,
            [arrayField]: merged,
            [singleField]: merged[0] || ''
          }
        };
      });
    }
    e.target.value = '';
  };

  const handleRemovePartnerImage = (type: 'normal' | 'mega' | 'primal', index: number) => {
    let singleField: 'imageUrl' | 'megaImageUrl' | 'primalImageUrl' = 'imageUrl';
    let arrayField: 'imageUrls' | 'megaImageUrls' | 'primalImageUrls' = 'imageUrls';
    if (type === 'mega') {
      singleField = 'megaImageUrl';
      arrayField = 'megaImageUrls';
    } else if (type === 'primal') {
      singleField = 'primalImageUrl';
      arrayField = 'primalImageUrls';
    }

    setFormData(prev => {
      const existing = [...((prev.partner?.[arrayField] || []) as string[])];
      existing.splice(index, 1);
      return {
        ...prev,
        partner: {
          ...prev.partner,
          [arrayField]: existing,
          [singleField]: existing[0] || ''
        }
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!formData.name.trim()) return alert("請輸入技能名稱");

      setSaving(true);
      try {
          const id = initialData?.id || '';
          const cleanPartner: any = { ...(formData.partner || { imageUrl: '' }) };
          Object.keys(cleanPartner).forEach(k => {
            if (cleanPartner[k] === undefined) delete cleanPartner[k];
          });
          onSave({
              ...formData,
              partner: cleanPartner,
              id
          });
      } catch (error: any) {
          console.error("Error saving battle form skill:", error);
          alert(`儲存失敗: ${error.message}`);
      } finally {
          setSaving(false);
      }
  };

  const isMega = formData.formType === 'mega';
  
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn overflow-y-auto">
      <div className="bg-slate-900 border border-fuchsia-600/50 rounded-2xl max-w-4xl w-full shadow-2xl my-8 flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-fuchsia-800/50 flex justify-between items-center bg-slate-950 rounded-t-2xl">
          <h2 className="text-xl font-bold text-fuchsia-100">{initialData ? '編輯戰鬥特性' : '新增戰鬥特性'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-6 custom-scrollbar">
            <div className="flex gap-6 flex-col sm:flex-row">
            
                      {(formData.traitType === '專屬特性') && (
                    <div className="flex flex-col gap-2 flex-shrink-0 w-full sm:w-56">
                        <label className="block text-xs font-bold text-slate-400 uppercase">
                            一般型態夥伴圖示 ({(formData.partner?.imageUrls || []).length})
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {(formData.partner?.imageUrls || []).map((imgUrl, idx) => (
                                <div key={idx} className="w-16 h-16 bg-slate-800 border border-amber-500/60 rounded-xl flex items-center justify-center relative group overflow-hidden">
                                    <img src={imgUrl} className="w-full h-full object-contain [image-rendering:pixelated]" alt={`Partner ${idx + 1}`} />
                                    <button
                                        type="button"
                                        onClick={() => handleRemovePartnerImage('normal', idx)}
                                        className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-600 hover:bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition shadow"
                                        title="移除"
                                    >×</button>
                                </div>
                            ))}
                            <div 
                                className="w-16 h-16 bg-slate-800 border-2 border-dashed border-slate-600 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-amber-500 transition relative group"
                                onClick={() => fileInputRef.current?.click()}
                                title="可一次選擇多張圖片上傳"
                            >
                                <span className="text-lg text-slate-400 group-hover:text-amber-300">＋</span>
                                <span className="text-[9px] text-slate-400">上傳/多選</span>
                            </div>
                        </div>
                        <input type="file" multiple ref={fileInputRef} onChange={(e) => handleImageUpload(e, 'normal')} accept="image/*" className="hidden" />
                        
                        <input 
                            type="text" 
                            value={formData.partner?.note || ''} 
                            onChange={e => setFormData({...formData, partner: { ...formData.partner, note: e.target.value }})}
                            placeholder="夥伴名稱..."
                            className="w-full bg-slate-800 border border-slate-600 rounded px-2 py-1 text-xs text-white text-center font-bold"
                        />
                    </div>
                )}
                {formData.traitType === '額外特性' && (
                    <div className="flex flex-col gap-2 flex-shrink-0 w-full sm:w-56">
                        <input 
                            type="text" 
                            value={formData.partner?.note || ''} 
                            onChange={e => setFormData({...formData, partner: { ...formData.partner, note: e.target.value }})}
                            placeholder="夥伴名稱..."
                            className="w-full bg-slate-800 border border-slate-600 rounded px-2 py-1 text-xs text-white text-center font-bold"
                        />
                        {isMega ? (
                            <div className="flex flex-col gap-2">
                                <label className="block text-xs font-bold text-fuchsia-400 uppercase">
                                    Mega型態圖示 ({(formData.partner?.megaImageUrls || []).length})
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {(formData.partner?.megaImageUrls || []).map((imgUrl, idx) => (
                                        <div key={idx} className="w-16 h-16 bg-slate-800 border border-fuchsia-500/60 rounded-xl flex items-center justify-center relative group overflow-hidden">
                                            <img src={imgUrl} className="w-full h-full object-contain [image-rendering:pixelated]" alt={`Mega ${idx + 1}`} />
                                            <button
                                                type="button"
                                                onClick={() => handleRemovePartnerImage('mega', idx)}
                                                className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-600 hover:bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition shadow"
                                                title="移除"
                                            >×</button>
                                        </div>
                                    ))}
                                    <div 
                                        className="w-16 h-16 bg-slate-800 border-2 border-dashed border-fuchsia-900/60 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-fuchsia-500 transition relative group"
                                        onClick={() => megaFileInputRef.current?.click()}
                                        title="可一次選擇多張圖片上傳"
                                    >
                                        <span className="text-lg text-fuchsia-400">＋</span>
                                        <span className="text-[9px] text-slate-400">上傳/多選</span>
                                    </div>
                                </div>
                                <input type="file" multiple ref={megaFileInputRef} onChange={(e) => handleImageUpload(e, 'mega')} accept="image/*" className="hidden" />
                            </div>
                        ) : (
                            <div className="flex flex-col gap-2">
                                <label className="block text-xs font-bold text-red-400 uppercase">
                                    原始回歸圖示 ({(formData.partner?.primalImageUrls || []).length})
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {(formData.partner?.primalImageUrls || []).map((imgUrl, idx) => (
                                        <div key={idx} className="w-16 h-16 bg-slate-800 border border-red-500/60 rounded-xl flex items-center justify-center relative group overflow-hidden">
                                            <img src={imgUrl} className="w-full h-full object-contain [image-rendering:pixelated]" alt={`Primal ${idx + 1}`} />
                                            <button
                                                type="button"
                                                onClick={() => handleRemovePartnerImage('primal', idx)}
                                                className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-600 hover:bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition shadow"
                                                title="移除"
                                            >×</button>
                                        </div>
                                    ))}
                                    <div 
                                        className="w-16 h-16 bg-slate-800 border-2 border-dashed border-red-900/60 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-red-500 transition relative group"
                                        onClick={() => primalFileInputRef.current?.click()}
                                        title="可一次選擇多張圖片上傳"
                                    >
                                        <span className="text-lg text-red-400">＋</span>
                                        <span className="text-[9px] text-slate-400">上傳/多選</span>
                                    </div>
                                </div>
                                <input type="file" multiple ref={primalFileInputRef} onChange={(e) => handleImageUpload(e, 'primal')} accept="image/*" className="hidden" />
                            </div>
                        )}
                    </div>
                )}

                <div className="flex-1 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {formData.traitType !== '常駐特性' && (
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">圖鑑編號</label>
                                <input 
                                    type="number" 
                                    value={formData.cardNumber || ''} 
                                    onChange={e => setFormData({...formData, cardNumber: e.target.value ? Number(e.target.value) : undefined})} 
                                    className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white outline-none" 
                                    placeholder="例如: 1"
                                />
                            </div>
                        )}
                        <div className={formData.traitType === '常駐特性' ? 'col-span-full md:col-span-1' : ''}>
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">特性名稱</label>
                            <input 
                                type="text" 
                                value={formData.name} 
                                onChange={e => setFormData({...formData, name: e.target.value})} 
                                className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white outline-none" 
                                placeholder="例如: 破壞死光"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">特性分類</label>
                            <select
                                value={formData.traitType}
                                onChange={e => setFormData({...formData, traitType: e.target.value as BattleTraitType})}
                                className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white outline-none mb-2"
                            >
                                <option value="常駐特性">常駐特性</option>
                                <option value="額外特性">額外特性</option>
                                <option value="專屬特性">專屬特性</option>
                                <option value="稀有特性">稀有特性</option>
                            </select>
                            {formData.traitType === '常駐特性' && <p className="text-[10px] text-slate-400">夥伴加入隊伍時能夠隨機取得的特性</p>}
                            {formData.traitType === '專屬特性' && <p className="text-[10px] text-amber-400">當特定夥伴加入隊伍時必定能個取得的特性</p>}
                            {formData.traitType === '額外特性' && <p className="text-[10px] text-fuchsia-400">進行Mega進化或原始回歸時能夠額外取得的特性，並且能與原本型態的特性並存</p>}
                            {formData.traitType === '稀有特性' && <p className="text-[10px] text-cyan-400">必須透過重要道具「特性注射器」來取得的特性</p>}
                        </div>
                        {formData.traitType === '額外特性' && (
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">型態選擇</label>
                                <select
                                    value={formData.formType}
                                    onChange={e => setFormData({...formData, formType: e.target.value as BattleFormType})}
                                    className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white outline-none"
                                >
                                    <option value="mega">Mega狀態</option>
                                    <option value="primal">原始回歸</option>
                                </select>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-slate-900 border border-slate-700/50 p-4 rounded-xl space-y-4">
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                        技能敘述
                    </label>
                    <textarea 
                        value={formData.description} 
                        onChange={e => setFormData({...formData, description: e.target.value})} 
                        className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 min-h-[80px] text-white focus:border-fuchsia-500 outline-none text-sm leading-relaxed"
                        placeholder="輸入技能描述..."
                    />
                </div>

                {formData.traitType === '稀有特性' && (
                    <div>
                        <label className="block text-xs font-bold text-cyan-400 uppercase mb-1">
                            取得途徑
                        </label>
                        <input 
                            type="text"
                            value={formData.acquisitionSource || ''} 
                            onChange={e => setFormData({...formData, acquisitionSource: e.target.value})} 
                            className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white outline-none"
                            placeholder="例如: 透過特性注射器取得..."
                        />
                    </div>
                )}
                
                <div className="border-t border-slate-700 pt-4">
                    <div className="flex items-center gap-6 mb-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input 
                                type="checkbox" 
                                checked={formData.hasAdaptedVersion}
                                onChange={(e) => setFormData({...formData, hasAdaptedVersion: e.target.checked})}
                                className="w-4 h-4 rounded border-slate-600 text-fuchsia-500 bg-slate-800 focus:ring-fuchsia-500 focus:ring-offset-slate-900"
                            />
                            <span className="text-sm font-bold text-slate-300">有額外效果</span>
                        </label>
                        
                        <label className="flex items-center gap-2 cursor-pointer bg-slate-800 p-1.5 rounded-lg border border-slate-600 hover:border-emerald-500/50 transition">
                            <input 
                                type="checkbox" 
                                checked={formData.isVisible !== false} 
                                onChange={e => setFormData({...formData, isVisible: e.target.checked})} 
                                className="w-4 h-4 rounded border-slate-600 text-emerald-500 bg-slate-800 focus:ring-emerald-500 focus:ring-offset-slate-900"
                            />
                            <span className="text-sm font-bold text-emerald-400">👁️ 顯示此技能</span>
                        </label>
                    </div>
                    
                    {formData.hasAdaptedVersion && (
                        <div className="space-y-4 bg-slate-950/50 p-4 rounded-xl border border-slate-700">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                                    解鎖條件
                                </label>
                                <textarea 
                                    value={formData.enhanceCondition} 
                                    onChange={e => setFormData({...formData, enhanceCondition: e.target.value})} 
                                    className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 min-h-[60px] text-white focus:border-fuchsia-500 outline-none text-sm leading-relaxed mb-4"
                                    placeholder="輸入解鎖條件敘述..."
                                />
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                                    額外效果敘述
                                </label>
                                <textarea 
                                    value={formData.adaptedDescription} 
                                    onChange={e => setFormData({...formData, adaptedDescription: e.target.value})} 
                                    className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 min-h-[80px] text-white focus:border-fuchsia-500 outline-none text-sm leading-relaxed"
                                    placeholder="輸入額外效果的技能描述..."
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </form>

        <div className="p-4 border-t border-fuchsia-800/50 flex justify-end gap-3 bg-slate-950 rounded-b-2xl">
          <button type="button" onClick={onClose} className="px-4 py-2 text-slate-400 hover:text-white transition">取消</button>
          <button type="button" onClick={handleSubmit} disabled={saving} className="px-6 py-2 bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 hover:to-purple-500 text-white font-bold rounded shadow-lg transition-all disabled:opacity-50">
            {saving ? '儲存中...' : '儲存技能'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BattleFormSkillFormModal;
