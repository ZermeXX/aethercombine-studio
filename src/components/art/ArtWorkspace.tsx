import React, { useRef, useState } from 'react';

const tools = [
  ['import','Импорт','Import','Загрузите исходное изображение.','Load a source image.'],
  ['geometry','Размер','Geometry','Настройте размер, кадрирование и масштаб.','Adjust dimensions, crop and scale.'],
  ['transform','Поворот','Transform','Поверните или отразите изображение.','Rotate or flip the image.'],
  ['mask','Маска','Mask','Удалите фон или настройте волшебную палочку.','Remove the background or adjust the magic wand.'],
  ['effects','Эффекты','Effects','Настройте цвет и резкость.','Adjust color and sharpness.'],
  ['timeline','Таймлайн','Timeline','Создайте историческую схему или прозрачную вставку.','Create a historical timeline or transparent overlay.'],
  ['export','Экспорт','Export','Скачивание файла не равно сохранению в проект.','Downloading a file is not the same as saving to the project.'],
] as const;
type Tool = typeof tools[number][0];
type Language = 'ru' | 'en';

export function ArtToolRail({language, active, onSelect}: {language: Language; active: Tool; onSelect: (tool: Tool) => void}) {
  return <nav aria-label={language === 'ru' ? 'Инструменты Nexus Art' : 'Nexus Art tools'} className="flex flex-wrap gap-2 min-w-0">
    {tools.map(([id,ru,en]) => <button key={id} type="button" data-art-nav={id} aria-pressed={active === id}
      onClick={() => onSelect(id)} className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 ${active === id ? 'border-cyan-400 text-cyan-200 bg-cyan-500/15' : 'border-white/10 text-white/80 bg-white/5'}`}>{language === 'ru' ? ru : en}</button>)}
  </nav>;
}

export function ArtWorkspace({children}: React.PropsWithChildren) {
  const root = useRef<HTMLDivElement>(null);
  const [language, setLanguage] = useState<Language>('ru');
  const [active, setActive] = useState<Tool>('import');
  const [help, setHelp] = useState(false);
  const current = tools.find(tool => tool[0] === active)!;
  function select(tool: Tool) {
    setActive(tool);
    const target = root.current?.querySelector<HTMLElement>(`[data-art-tool="${tool}"]`);
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:'nearest', inline:'nearest'});
  }
  return <div ref={root} data-art-workspace className="space-y-4 w-full max-w-full min-w-0 overflow-x-hidden">
    <div className="aether-surface rounded-2xl border border-cyan-400/20 p-3 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-cyan-100">Nexus Art · {language === 'ru' ? 'Рабочая область' : 'Workspace'}</h2>
        <div className="flex flex-wrap gap-2">
          {(['ru','en'] as const).map(lang => <button key={lang} type="button" aria-pressed={language === lang} data-art-language={lang} onClick={() => setLanguage(lang)} className="min-h-[44px] px-3 rounded-lg border border-white/15 focus-visible:outline focus-visible:outline-cyan-300">{lang.toUpperCase()}</button>)}
          <button type="button" data-art-help-toggle aria-expanded={help} onClick={() => setHelp(v => !v)} className="min-h-[44px] px-3 rounded-lg border border-white/15 focus-visible:outline focus-visible:outline-cyan-300">{language === 'ru' ? 'Помощь' : 'Smart Help'}</button>
        </div>
      </div>
      <ArtToolRail language={language} active={active} onSelect={select}/>
      {help && <p data-art-help role="status" className="text-sm text-white/80 break-words">{current[language === 'ru' ? 3 : 4]}</p>}
    </div>
    {children}
  </div>;
}

export function ArtInspector({children}: React.PropsWithChildren) {
  return <section data-art-inspector aria-label="Art inspector" className="order-2 xl:col-span-5 space-y-4 min-w-0">{children}</section>;
}
export function ArtCanvasViewport({children}: React.PropsWithChildren) {
  return <section data-art-viewport aria-label="Art canvas and export" className="order-1 xl:col-span-7 space-y-4 min-w-0">{children}</section>;
}
