import React from 'react';
import { PortfolioData } from '../types';

interface PreviewProps {
   data: PortfolioData;
}

const Preview: React.FC<PreviewProps> = ({ data }) => {
   const { basics, skills, projects, experience, theme } = data;

   const primaryBg =
      theme.layout === 'glass'
         ? 'bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/40 shadow-2xl shadow-indigo-500/10'
         : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800';

   const accentColor = theme.primaryColor;
   const [firstName, ...restName] = basics.name.trim().split(/\s+/);
   const lastName = restName.join(' ');

   return (
      <div className="h-full overflow-y-auto scroll-smooth font-['Inter'] selection:bg-indigo-100 selection:text-indigo-900 bg-white dark:bg-slate-950">
         {/* Dynamic Background */}
         <div className="fixed inset-0 -z-10 pointer-events-none opacity-50 overflow-hidden">
            <div
               className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] animate-pulse"
               style={{ backgroundColor: `${theme.primaryColor}22` }}
            ></div>
            <div
               className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] animate-pulse"
               style={{ backgroundColor: `${theme.secondaryColor}22` }}
            ></div>
         </div>

         <div className="max-w-6xl mx-auto px-6 py-12 md:py-24 space-y-32 text-slate-900 dark:text-slate-100">
            {/* Navigation & Header */}
            <header className="flex flex-col md:flex-row items-center gap-12 animate-in fade-in zoom-in duration-700">
               <div className="relative group shrink-0">
                  <div
                     className="absolute -inset-4 rounded-full blur-2xl opacity-40 group-hover:opacity-60 transition duration-1000"
                     style={{ backgroundColor: accentColor }}
                  ></div>
                  <img
                     src={basics.avatar}
                     className="w-48 h-48 md:w-64 md:h-64 rounded-full object-cover relative z-10 border-8 border-white shadow-2xl grayscale hover:grayscale-0 transition-all duration-500"
                     alt={basics.name}
                  />
               </div>

               <div className="flex-1 text-center md:text-left space-y-4">
                  <div className="inline-flex items-center gap-2 bg-white/80 dark:bg-slate-900/80 border border-slate-100 dark:border-slate-800 px-3 py-1 rounded-full shadow-sm">
                     <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: accentColor }}></span>
                     <span className="text-[10px] font-bold text-slate-400 dark:text-slate-300 uppercase tracking-widest">
                        Open to collaboration
                     </span>
                  </div>

                  <h1 className="text-6xl md:text-8xl font-black text-slate-900 dark:text-slate-100 tracking-tighter leading-tight font-outfit">
                     {firstName} {lastName ? <span style={{ color: accentColor }}>{lastName}</span> : null}
                  </h1>

                  <p className="text-2xl font-medium text-slate-500 dark:text-slate-300 max-w-2xl leading-relaxed">
                     {basics.role}
                     <span className="text-slate-300 mx-2">—</span>
                     {basics.location}
                  </p>

                  <div className="flex justify-center md:justify-start gap-4 pt-4 flex-wrap">
                     {basics.socials.map((s) => (
                        <a
                           key={s.platform}
                           href={s.url}
                           target="_blank"
                           rel="noreferrer noopener"
                           className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors text-xl"
                        >
                           <i className={`fab fa-${s.platform}`}></i>
                        </a>
                     ))}

                     <a
                        href={`mailto:${basics.email}`}
                        className="ml-0 md:ml-4 bg-slate-900 text-white px-6 py-2 rounded-full font-bold hover:scale-105 transition active:scale-95 shadow-xl"
                     >
                        Get in touch
                     </a>
                  </div>
               </div>
            </header>

            {/* Bio Section */}
            <section className="animate-in fade-in slide-in-from-bottom-8 delay-150 duration-700">
               <h3 className="text-xs font-black text-slate-300 uppercase tracking-[0.3em] mb-8">Executive Summary</h3>
               <p className="text-3xl md:text-4xl font-light text-slate-700 dark:text-slate-200 leading-[1.6] max-w-4xl tracking-tight">
                  {basics.bio}
               </p>
            </section>

            {/* Experience Section - Enhanced Grid */}
            <section className="space-y-16">
               <div className="flex items-end justify-between border-b border-slate-100 dark:border-slate-800 pb-8">
                  <h2 className="text-4xl font-black font-outfit">Professional Journey</h2>
                  <span className="text-slate-300 font-mono text-sm">/ 01</span>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  {experience.map((exp) => (
                     <div key={exp.id} className="space-y-4 group">
                        <div className="flex justify-between items-start">
                           <div
                              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold"
                              style={{ backgroundColor: accentColor }}
                           >
                              {exp.company.charAt(0)}
                           </div>
                           <span className="text-xs font-mono text-slate-400">{exp.duration}</span>
                        </div>
                        <h4 className="text-2xl font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-400 transition">
                           {exp.position}
                        </h4>
                        <p className="text-slate-500 dark:text-slate-300 font-bold">{exp.company}</p>
                        <p className="text-slate-500 dark:text-slate-300 leading-relaxed text-sm border-l-2 pl-4 border-slate-100 dark:border-slate-800 group-hover:border-indigo-400 transition-colors">
                           {exp.description}
                        </p>
                     </div>
                  ))}
               </div>
            </section>

            {/* Projects - Masonry-like Cards */}
            <section className="space-y-16">
               <div className="flex items-end justify-between border-b border-slate-100 dark:border-slate-800 pb-8">
                  <h2 className="text-4xl font-black font-outfit">Featured Works</h2>
                  <span className="text-slate-300 font-mono text-sm">/ 02</span>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {projects.map((project) => (
                     <div
                        key={project.id}
                        className={`group ${primaryBg} rounded-[2rem] p-6 hover:-translate-y-2 transition-all duration-500`}
                     >
                        <div className="relative h-56 rounded-2xl overflow-hidden mb-6 shadow-lg shadow-indigo-500/10">
                           <img
                              src={project.image}
                              className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
                              alt={project.title}
                           />
                           <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                              <a
                                 href={project.link}
                                 target="_blank"
                                 rel="noreferrer noopener"
                                 className="bg-white text-slate-900 w-10 h-10 rounded-full flex items-center justify-center shadow-lg"
                              >
                                 <i className="fas fa-arrow-right -rotate-45"></i>
                              </a>
                           </div>
                        </div>
                        <div className="space-y-4">
                           <div className="flex flex-wrap gap-2">
                              {project.tags.map((t) => (
                                 <span key={t} className="text-[9px] font-black uppercase tracking-widest px-2 py-1 bg-slate-50 text-slate-400 rounded-md">
                                    {t}
                                 </span>
                              ))}
                           </div>
                           <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">{project.title}</h3>
                           <p className="text-slate-500 dark:text-slate-300 text-sm leading-relaxed line-clamp-3">{project.description}</p>
                        </div>
                     </div>
                  ))}
               </div>
            </section>

            {/* Skills - Modern Cloud */}
            <section className="py-24 bg-slate-900 rounded-[3rem] px-12 text-center overflow-hidden relative">
               <div
                  className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none"
                  style={{
                     backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                     backgroundSize: '32px 32px',
                  }}
               ></div>
               <h2 className="text-white text-4xl font-black mb-16 relative z-10">Technical Mastery</h2>
               <div className="flex flex-wrap justify-center gap-4 relative z-10">
                  {skills.flatMap((s) => s.items).map((skill, i) => (
                     <span
                        key={`${skill}-${i}`}
                        className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-2xl text-lg font-medium border border-white/5 transition cursor-default"
                     >
                        {skill}
                     </span>
                  ))}
               </div>
            </section>

            <footer className="text-center py-24 border-t border-slate-100 dark:border-slate-800">
               {(basics.copywriter || basics.trademark || basics.version) && (
                  <p className="mt-3 text-slate-500 dark:text-slate-400 font-mono text-xs uppercase tracking-widest">
                     {basics.copywriter ? `Copywriter: ${basics.copywriter}` : ''}
                     {basics.copywriter && (basics.trademark || basics.version) ? ' • ' : ''}
                     {basics.trademark ? basics.trademark : ''}
                     {basics.trademark && basics.version ? ' • ' : ''}
                     {basics.version ? `v${basics.version}` : ''}
                  </p>
               )}
            </footer>
         </div>
      </div>
   );
};

export default Preview;
