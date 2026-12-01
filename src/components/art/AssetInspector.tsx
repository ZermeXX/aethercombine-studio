import {ContextHelp} from '../../design-system/ContextHelp';
import {artProvenanceHelp} from '../../design-system/helpLibrary';
import React,{useState,useEffect} from 'react';
import {emptyProvenance,verifyAssetIntegrity,validateProvenance,type Provenance} from './assetMetadata';
import type {VisualAsset} from './visualAssets';
export function AssetInspector({asset,items,language,disabled,onSave}:{asset:VisualAsset;items:VisualAsset[];language:'ru'|'en';disabled:boolean;onSave:(p:Provenance)=>void}){
 const tr=(ru:string,en:string)=>language==='en'?en:ru;
 const [draft,setDraft]=useState<Provenance>(asset.metadata?.provenance??emptyProvenance);
 const [integrity,setIntegrity]=useState<'unchecked'|'verified'|'failed'>('unchecked');
 const [invalid,setInvalid]=useState(false);
 const m=asset.metadata;
 useEffect(()=>{setDraft(asset.metadata?.provenance??emptyProvenance);setInvalid(false);},[asset.id,asset.metadata?.provenanceRevision]);
 return <details data-art-inspector className="w-full min-w-0 break-words"><summary>{tr('Инспектор ресурса','Asset Inspector')}</summary>
 <p>{tr('Происхождение и исторический контекст','Historical Provenance')}</p><ContextHelp entry={artProvenanceHelp} language={language}/>
 <label>{tr('Происхождение','Source type')}<select className="block max-w-full" data-art-provenance-type value={draft.sourceType} disabled={disabled||!m} onChange={e=>setDraft({...draft,sourceType:e.target.value as Provenance['sourceType']})}>{([['unknown',tr('Неизвестно','Unknown')],['archival',tr('Архивный материал','Archival')],['reference',tr('Исторический референс','Historical reference')],['illustration',tr('Иллюстрация','Illustration')],['ai-generated',tr('Создано ИИ','AI-generated')],['map',tr('Карта / схема','Map / diagram')]]).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
 {(['sourceUrl','author','license','comment'] as const).map((k,i)=><label key={k} className="block">{[tr('URL источника','Source URL'),tr('Автор','Author'),tr('Лицензия','License'),tr('Комментарий','Comment')][i]}<input className="block max-w-full" data-art-provenance-field={k} maxLength={2048} disabled={disabled||!m} value={draft[k]} onChange={e=>setDraft({...draft,[k]:e.target.value})}/></label>)}
 <label><input data-art-provenance-reconstruction type="checkbox" checked={draft.reconstruction} disabled={disabled||!m} onChange={e=>setDraft({...draft,reconstruction:e.target.checked})}/>{tr('Историческая реконструкция','Historical reconstruction')}</label>
 <button type="button" data-art-provenance-save disabled={disabled||!m} onClick={()=>{try{validateProvenance(draft);setInvalid(false);onSave(draft);}catch{setInvalid(true);}}}>{tr('Сохранить происхождение','Save provenance')}</button>
 {invalid&&<p role="alert">{tr('Некорректные метаданные','Invalid metadata')}</p>}
 <p>{tr('Сведения указаны пользователем; лицензия и историческая достоверность не проверены.','User-supplied information; license and historical accuracy are not verified.')}</p>
 <p data-art-inspector-help>{tr('Укажите источник и автора, если они известны. Производная получает копию происхождения при создании. SHA-256 проверяет байты, а не историческую достоверность.','Enter source and author if known. A derivative receives a provenance snapshot at creation. SHA-256 verifies bytes, not historical accuracy.')}</p>
 <p>{tr('Схема','Schema')}: {m?.schemaVersion??'—'} · {asset.width}×{asset.height} · {asset.file.type} · {asset.file.size} B</p>
 <p className="break-all">SHA-256: {m?.sha256??tr('Нет данных','Unavailable')}</p>
 <button type="button" disabled={!m||disabled} onClick={()=>void verifyAssetIntegrity(asset).then(()=>setIntegrity('verified'),()=>setIntegrity('failed'))}>{tr('Проверить SHA-256','Verify SHA-256')}</button>
 <p data-art-integrity>{integrity==='verified'?tr('Целостность подтверждена','Integrity verified'):integrity==='failed'?tr('Ошибка целостности','Integrity failed'):tr('Не проверено','Unchecked')}</p>
 <p className="break-all">{tr('Идентификатор','Asset ID')}: {asset.id} · {tr('Ревизия','Revision')}: {m?.revision??'—'} · {tr('Ревизия происхождения','Provenance revision')}: {m?.provenanceRevision??0}</p>
 <p>{tr('Связи ресурсов','Asset lineage')}</p>
 <p className="break-all">{m?.kind==='derivative'?tr('Оригинал','Original')+': '+(items.find(a=>a.id===m.parentAssetId)?.file.name??m.parentAssetId):m?.kind==='original'?tr('Оригинал','Original'):tr('Устаревшая запись','Legacy record')}</p>
 {items.filter(a=>a.metadata?.parentAssetId===asset.id).map(a=><p key={a.id} className="break-all">{tr('Производная','Derivative')}: {a.file.name}</p>)}
 </details>;
}
