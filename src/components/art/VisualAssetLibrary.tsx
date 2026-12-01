import React,{useState} from 'react';
import {addVisualAsset,searchVisualAssets,type VisualAsset} from './visualAssets';
export function VisualAssetLibrary({language,onOpen}:{language:'ru'|'en';onOpen:(file:File)=>void}){
 const tr=(ru:string,en:string)=>language==='en'?en:ru;
 const [items,setItems]=useState<VisualAsset[]>([]),[query,setQuery]=useState(''),[filter,setFilter]=useState('all'),[category,setCategory]=useState<VisualAsset['category']>('image'),[error,setError]=useState(false);
 const categories=[['image',tr('Изображения','Images')],['background',tr('Фоны','Backgrounds')],['overlay',tr('Оверлеи','Overlays')]];
 return <details data-art-library className="aether-surface rounded-xl p-3 min-w-0"><summary className="cursor-pointer">{tr('Библиотека ресурсов','Visual asset library')}</summary><div className="flex flex-wrap gap-2 mt-3">
 <input data-art-library-search className="max-w-full min-w-0" aria-label={tr('Поиск ресурсов','Search assets')} placeholder={tr('Поиск','Search')} value={query} onChange={e=>setQuery(e.target.value)}/>
 <select aria-label={tr('Фильтр категории','Category filter')} value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">{tr('Все','All')}</option>{categories.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>
 <select aria-label={tr('Категория импорта','Import category')} value={category} onChange={e=>setCategory(e.target.value as VisualAsset['category'])}>{categories.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>
 <label className="max-w-full">{tr('Импорт в библиотеку','Import to library')}<input data-art-library-import className="block max-w-full" type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;try{setItems(addVisualAsset(items,{id:crypto.randomUUID(),file,category}));setError(false);}catch{setError(true);}}}/></label>
 </div>{error&&<p role="alert">{tr('Неподдерживаемый файл или превышен лимит библиотеки (30 файлов / 32 МиБ).','Unsupported file or library limit exceeded (30 files / 32 MiB).')}</p>}
 <p>{tr('Ресурсы текущей сессии','Session assets')} · {items.length}</p><div className="grid gap-2">{searchVisualAssets(items,query,filter).map(a=><div key={a.id} className="flex flex-wrap gap-2 items-center min-w-0"><span className="break-all">{a.file.name}</span><button type="button" data-art-library-open onClick={()=>onOpen(a.file)}>{tr('Открыть в Art','Open in Art')}</button><button type="button" onClick={()=>setItems(v=>v.filter(x=>x.id!==a.id))}>{tr('Удалить','Remove')}</button></div>)}</div></details>;
}
