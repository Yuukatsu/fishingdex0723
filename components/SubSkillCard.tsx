
import React, { useState, useEffect } from 'react';
import { SubSkill, SkillCategory } from '../types';

interface SubSkillCardProps {
  skill: SubSkill;
  isDevMode: boolean;
  onEdit: (skill: SubSkill) => void;
  onDelete: (id: string) => void;
  onClick: (skill: SubSkill) => void;
}

const SubSkillCard: React.FC<SubSkillCardProps> = ({ skill, isDevMode, onEdit, onDelete, onClick }) => {
  const [activeCategory, setActiveCategory] = useState<SkillCategory | '其他'>('其他');

  useEffect(() => {
      if (skill.categories && skill.categories.length > 0) {
          setActiveCategory(skill.categories[0]);
      } else {
          setActiveCategory('其他');
      }
  }, [skill]);

  let currentDescription = skill.description || '';
  let currentEffects = skill.levelEffects || [];

  if (skill.categories && skill.categories.length > 0 && activeCategory !== '其他') {
      const data = skill.categoryData?.[activeCategory];
      if (data) {
          currentDescription = data.description;
          currentEffects = data.levelEffects;
      }
  }

  if (!currentDescription) currentDescription = skill.description || '';
  if (!currentEffects || currentEffects.length === 0) currentEffects = skill.levelEffects || [];

  // Ensure we only show up to 3 for S/M/L logic on card
  const displayEffects = currentEffects.slice(0, 3);
  const effectsString = displayEffects.every(e => !e) 
      ? '無數值變化' 
      : displayEffects.map(e => e || '-').join(' / ');

  return (
    <div 
        onClick={() => onClick(skill)}
        className="relative group bg-slate-800/80 border border-slate-600 hover:border-green-500 rounded-xl px-4 py-3 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col gap-2"
    >
        {/* Header Row */}
        <div className="flex justify-between items-center gap-2">
            <div className="flex items-center gap-2 min-w-0">
                <h3 className="text-base font-bold truncate text-white">{skill.name}</h3>
            </div>
            {skill.isSpell && (
                <span className="text-[10px] px-2 py-0.5 rounded border whitespace-nowrap flex-shrink-0 bg-purple-900/60 text-purple-300 border-purple-700 font-bold flex items-center gap-1 shadow-sm">
                    🔮 咒文
                </span>
            )}
        </div>

        {/* Category Tabs */}
        {skill.categories && skill.categories.length > 0 && (
            <div className="flex gap-1 overflow-x-auto no-scrollbar">
                {skill.categories.map(cat => (
                    <button
                        key={cat}
                        onClick={(e) => { e.stopPropagation(); setActiveCategory(cat); }}
                        className={`text-[9px] px-2 py-0.5 rounded transition-colors border ${activeCategory === cat ? 'bg-slate-600 text-white border-slate-500' : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-300'}`}
                    >
                        {cat}
                    </button>
                ))}
            </div>
        )}

        {/* Description */}
        <p className="text-[10px] text-slate-400 line-clamp-1">{currentDescription}</p>

        {/* Level Effects Bar - S / M / L */}
        <div className="bg-slate-950/50 rounded px-2 py-1.5 border border-slate-700/50 flex items-center gap-2">
            <span className="text-[9px] font-bold text-slate-500 flex-shrink-0 uppercase tracking-wide">S / M / L</span>
            <div className="h-3 w-px bg-slate-700 flex-shrink-0"></div>
            <span className="text-[10px] font-mono truncate text-green-100">
                {effectsString}
            </span>
        </div>

        {skill.acquisitionType === 'special' && skill.specialAcquisitionSource && (
            <div className="text-[9px] text-amber-500 truncate mt-1">
                📍 {skill.specialAcquisitionSource}
            </div>
        )}

        {isDevMode && (
            <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 rounded p-0.5 backdrop-blur-sm z-20 pointer-events-none group-hover:pointer-events-auto">
              <button 
                onClick={(e) => { e.stopPropagation(); onEdit(skill); }} 
                className="p-1 bg-blue-600/80 hover:bg-blue-500 text-white rounded shadow-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(skill.id); }} 
                className="p-1 bg-red-600/80 hover:bg-red-500 text-white rounded shadow-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
        )}
    </div>
  );
};

export default SubSkillCard;
