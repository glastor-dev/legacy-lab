
import React, { useState, useRef } from 'react';
import { INITIAL_DATA } from '../constants';
import { PortfolioData } from '../types';
import { optimizeBio, suggestSkills, polishExperience } from '../services/geminiService';

interface BuilderProps {
  data: PortfolioData;
  onChange: (newData: PortfolioData) => void;
}

const Builder: React.FC<BuilderProps> = ({ data, onChange }) => {
  const [activeTab, setActiveTab] = useState<'basics' | 'skills' | 'projects' | 'experience' | 'theme'>('basics');
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cloneData = (): PortfolioData => {
    // PortfolioData es serializable (JSON), así que este clone es suficiente y predecible.
    return JSON.parse(JSON.stringify(data)) as PortfolioData;
  };

  const updateNested = (path: string, value: any) => {
    const newData = cloneData();
    const keys = path.split('.');
    let current: any = newData;
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
    onChange(newData);
  };

  const coerceImportedData = (imported: unknown): PortfolioData | null => {
    if (!imported || typeof imported !== 'object') return null;
    const i = imported as any;
    return {
      ...INITIAL_DATA,
      ...i,
      basics: { ...INITIAL_DATA.basics, ...(i.basics ?? {}) },
      theme: { ...INITIAL_DATA.theme, ...(i.theme ?? {}) },
      skills: Array.isArray(i.skills) ? i.skills : INITIAL_DATA.skills,
      projects: Array.isArray(i.projects) ? i.projects : INITIAL_DATA.projects,
      experience: Array.isArray(i.experience) ? i.experience : INITIAL_DATA.experience,
    };
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const imported = JSON.parse(ev.target?.result as string);
          const next = coerceImportedData(imported);
          if (!next) throw new Error('Invalid JSON');
          onChange(next);
        } catch (err) {
          alert('Invalid JSON file');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleAISuggestSkills = async () => {
    setIsProcessing('skills');
    const suggestions = await suggestSkills(data.basics.role);
    if (suggestions.length > 0) {
      const newSkills = [...data.skills];
      if (newSkills.length === 0) newSkills.push({ category: 'Suggested', items: [] });
      newSkills[0].items = [...new Set([...newSkills[0].items, ...suggestions])].slice(0, 15);
      onChange({ ...data, skills: newSkills });
    }
    setIsProcessing(null);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800">
      {/* Navigation Tabs */}
      <div className="flex bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-2 pt-2 gap-1 overflow-x-auto no-scrollbar">
        {(['basics', 'skills', 'projects', 'experience', 'theme'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all border-b-2 ${
              activeTab === tab
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Import Action */}
        <div className="flex justify-between items-center bg-indigo-50 dark:bg-slate-900 p-3 rounded-xl border border-indigo-100 dark:border-slate-800 mb-4">
           <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">Have a previous JSON?</span>
           <button 
             onClick={() => fileInputRef.current?.click()}
             className="text-xs bg-white dark:bg-slate-950 text-indigo-600 dark:text-indigo-300 px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-slate-700 hover:bg-indigo-600 hover:text-white transition shadow-sm"
           >
             <i className="fas fa-file-import mr-2"></i>Import
           </button>
           <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
        </div>

        {activeTab === 'basics' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-left-2">
            <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">Profile Basics</h3>
            <div className="grid grid-cols-2 gap-4">
              <InputField label="Full Name" value={data.basics.name} onChange={v => updateNested('basics.name', v)} />
              <InputField label="Role" value={data.basics.role} onChange={v => updateNested('basics.role', v)} />
              <div className="col-span-2">
                <div className="flex justify-between mb-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Professional Bio</label>
                  <button 
                    disabled={!!isProcessing}
                    onClick={async () => {
                      setIsProcessing('bio');
                      const opt = await optimizeBio(data.basics.bio, data.basics.role);
                      updateNested('basics.bio', opt);
                      setIsProcessing(null);
                    }}
                    className="text-[10px] text-indigo-600 dark:text-indigo-300 font-bold hover:underline"
                  >
                    {isProcessing === 'bio' ? 'Polishing...' : '✨ AI Rewrite'}
                  </button>
                </div>
                <textarea 
                  value={data.basics.bio} 
                  onChange={e => updateNested('basics.bio', e.target.value)}
                  className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 outline-none h-32"
                />
              </div>
              <InputField label="Avatar URL" value={data.basics.avatar} onChange={v => updateNested('basics.avatar', v)} />
              <InputField label="Location" value={data.basics.location} onChange={v => updateNested('basics.location', v)} />
              <InputField label="Copywriter" value={data.basics.copywriter} onChange={v => updateNested('basics.copywriter', v)} />
              <InputField label="Marca registrada" value={data.basics.trademark} onChange={v => updateNested('basics.trademark', v)} />
              <div className="col-span-2">
                <InputField label="Versión" value={data.basics.version} onChange={v => updateNested('basics.version', v)} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-left-2">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">Stack & Skills</h3>
              <button 
                onClick={handleAISuggestSkills}
                className="text-[10px] bg-indigo-600 text-white px-3 py-1.5 rounded-full font-bold hover:bg-indigo-700 transition"
              >
                {isProcessing === 'skills' ? <i className="fas fa-spinner fa-spin mr-2"></i> : <i className="fas fa-magic mr-2"></i>}
                Suggest Skills
              </button>
            </div>
            {data.skills.map((cat, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <input 
                  value={cat.category}
                  onChange={e => {
                    const newSkills = [...data.skills];
                    newSkills[idx].category = e.target.value;
                    onChange({ ...data, skills: newSkills });
                  }}
                  className="font-bold text-slate-700 dark:text-slate-100 bg-transparent border-none p-0 focus:ring-0 w-full"
                />
                <div className="flex flex-wrap gap-2">
                  {cat.items.map((item, iIdx) => (
                    <span key={iIdx} className="group bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-200 px-2 py-1 rounded-md text-xs border dark:border-slate-700 flex items-center gap-2">
                      {item}
                      <button onClick={() => {
                        const newSkills = [...data.skills];
                        newSkills[idx].items.splice(iIdx, 1);
                        onChange({ ...data, skills: newSkills });
                      }} className="text-slate-300 dark:text-slate-400 hover:text-red-500 transition">×</button>
                    </span>
                  ))}
                  <input 
                    placeholder="+"
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const val = (e.target as HTMLInputElement).value;
                        const trimmed = val.trim();
                        if (!trimmed) return;
                        const newSkills = [...data.skills];
                        if (!newSkills[idx].items.includes(trimmed)) {
                          newSkills[idx].items.push(trimmed);
                        }
                        onChange({ ...data, skills: newSkills });
                        (e.target as HTMLInputElement).value = '';
                      }
                    }}
                    className="w-12 bg-transparent border-none text-xs text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-0 p-0 italic"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'experience' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">Experience</h3>
              <button
                onClick={() => {
                  const newExp = {
                    id: Date.now().toString(),
                    company: 'Company',
                    position: 'Role',
                    duration: 'YYYY — YYYY',
                    description: 'What you did and the impact…',
                  };
                  onChange({ ...data, experience: [newExp, ...data.experience] });
                }}
                className="bg-slate-900 text-white px-3 py-1.5 rounded-lg text-xs font-bold"
              >
                + Experience
              </button>
            </div>

            {data.experience.map((exp) => (
              <div
                key={exp.id}
                className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative group transition-all hover:shadow-md space-y-3"
              >
                <button
                  onClick={() => onChange({ ...data, experience: data.experience.filter((e) => e.id !== exp.id) })}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-slate-300 dark:text-slate-400 hover:text-red-500 transition"
                >
                  <i className="fas fa-trash-alt text-xs"></i>
                </button>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={exp.position}
                    onChange={(e) => {
                      const next = data.experience.map((x) => (x.id === exp.id ? { ...x, position: e.target.value } : x));
                      onChange({ ...data, experience: next });
                    }}
                    className="font-bold text-slate-800 dark:text-slate-100 bg-transparent w-full border-none p-0 focus:ring-0"
                    placeholder="Position"
                  />
                  <input
                    value={exp.company}
                    onChange={(e) => {
                      const next = data.experience.map((x) => (x.id === exp.id ? { ...x, company: e.target.value } : x));
                      onChange({ ...data, experience: next });
                    }}
                    className="font-bold text-slate-600 dark:text-slate-300 bg-transparent w-full border-none p-0 focus:ring-0 text-right"
                    placeholder="Company"
                  />
                </div>

                <input
                  value={exp.duration}
                  onChange={(e) => {
                    const next = data.experience.map((x) => (x.id === exp.id ? { ...x, duration: e.target.value } : x));
                    onChange({ ...data, experience: next });
                  }}
                  className="text-xs text-slate-500 dark:text-slate-400 bg-transparent w-full border-none p-0 focus:ring-0 font-mono"
                  placeholder="Duration"
                />

                <div>
                  <div className="flex justify-between mb-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Description</label>
                    <button
                      disabled={!!isProcessing}
                      onClick={async () => {
                        setIsProcessing(`exp:${exp.id}`);
                        const polished = await polishExperience(exp.description);
                        const next = data.experience.map((x) => (x.id === exp.id ? { ...x, description: polished } : x));
                        onChange({ ...data, experience: next });
                        setIsProcessing(null);
                      }}
                      className="text-[10px] text-indigo-600 dark:text-indigo-300 font-bold hover:underline"
                    >
                      {isProcessing === `exp:${exp.id}` ? 'Polishing...' : '✨ AI Polish'}
                    </button>
                  </div>
                  <textarea
                    value={exp.description}
                    onChange={(e) => {
                      const next = data.experience.map((x) => (x.id === exp.id ? { ...x, description: e.target.value } : x));
                      onChange({ ...data, experience: next });
                    }}
                    className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 outline-none h-28"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'theme' && (
           <div className="space-y-6 animate-in fade-in slide-in-from-left-2">
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">Visual Identity</h3>
              <div className="grid grid-cols-2 gap-4">
                 <ColorPicker label="Primary Color" value={data.theme.primaryColor} onChange={v => updateNested('theme.primaryColor', v)} />
                 <ColorPicker label="Secondary Color" value={data.theme.secondaryColor} onChange={v => updateNested('theme.secondaryColor', v)} />
              </div>
              <div className="space-y-3">
                 <label className="text-[10px] font-bold text-slate-400 uppercase">Base Layout</label>
                 <div className="grid grid-cols-3 gap-2">
                    {(['modern', 'minimalist', 'glass'] as const).map(layout => (
                       <button
                         key={layout}
                         onClick={() => updateNested('theme.layout', layout)}
                         className={`px-2 py-3 rounded-xl border-2 text-[10px] font-bold uppercase transition ${
                      data.theme.layout === layout
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-600 dark:border-indigo-500 dark:bg-slate-950 dark:text-indigo-300'
                        : 'border-slate-100 bg-white text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
                         }`}
                       >
                         {layout}
                       </button>
                    ))}
                 </div>
              </div>
           </div>
        )}

        {activeTab === 'projects' && (
          <div className="space-y-4">
             <div className="flex justify-between items-center">
               <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">Projects</h3>
                <button onClick={() => {
                  const newProj = { id: Date.now().toString(), title: "New Project", description: "...", tags: [], link: "#", image: "https://picsum.photos/400" };
                  onChange({...data, projects: [newProj, ...data.projects]});
                }} className="bg-slate-900 text-white px-3 py-1.5 rounded-lg text-xs font-bold">+ Project</button>
             </div>
             {data.projects.map(p => (
               <div key={p.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative group transition-all hover:shadow-md">
                 <button onClick={() => onChange({...data, projects: data.projects.filter(pr => pr.id !== p.id)})} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-slate-300 dark:text-slate-400 hover:text-red-500 transition">
                      <i className="fas fa-trash-alt text-xs"></i>
                   </button>
                   <input 
                     value={p.title} 
                     onChange={e => {
                        const newP = data.projects.map(pr => pr.id === p.id ? {...pr, title: e.target.value} : pr);
                        onChange({...data, projects: newP});
                     }}
                      className="font-bold text-slate-800 dark:text-slate-100 bg-transparent w-full border-none p-0 focus:ring-0 mb-1"
                   />
                   <textarea 
                      value={p.description}
                      onChange={e => {
                        const newP = data.projects.map(pr => pr.id === p.id ? {...pr, description: e.target.value} : pr);
                        onChange({...data, projects: newP});
                      }}
                       className="text-xs text-slate-500 dark:text-slate-300 bg-transparent w-full border-none p-0 focus:ring-0 h-16 resize-none"
                   />
                </div>
             ))}
          </div>
        )}
        
      </div>
    </div>
  );
};

const InputField = ({ label, value, onChange }: any) => (
  <div className="space-y-1">
    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</label>
    <input 
      type="text" 
      value={value} 
      onChange={e => onChange(e.target.value)}
      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm hover:border-slate-300 dark:hover:border-slate-700"
    />
  </div>
);

const ColorPicker = ({ label, value, onChange }: any) => (
  <div className="space-y-1">
    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</label>
    <div className="flex items-center gap-2">
      <input 
        type="color" 
        value={value} 
        onChange={e => onChange(e.target.value)}
        className="w-10 h-10 rounded-lg overflow-hidden border-none p-0 cursor-pointer shadow-sm"
      />
      <span className="text-xs font-mono text-slate-400 dark:text-slate-300 uppercase">{value}</span>
    </div>
  </div>
);

export default Builder;
