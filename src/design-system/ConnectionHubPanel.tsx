import {useEffect,useRef,useState} from 'react';
import {ConnectionHub,PROVIDERS,type ProviderId} from '../lib/connection-hub';
const names={elevenlabs:'ElevenLabs',edgetts:'Microsoft Edge TTS',gemini:'Google Gemini'};
export function ConnectionHubPanel({language}:{language:'ru'|'en'}){
 const [hub]=useState(()=>new ConnectionHub());
 const [provider,setProvider]=useState<ProviderId>('elevenlabs');
 const [accounts,setAccounts]=useState(()=>hub.listAccounts());
 const [notice,setNotice]=useState('');
 const input=useRef<HTMLInputElement>(null);
 const t=(en:string,ru:string)=>language==='ru'?ru:en;
 useEffect(()=>{const timer=setInterval(()=>setAccounts(hub.listAccounts()),1000);return()=>{clearInterval(timer);hub.clear();};},[hub]);
 function add(){
  const secret=input.current?.value??'';
  if(input.current)input.current.value='';
  try{hub.addAccount(crypto.randomUUID(),provider,secret,Date.now()+3600000);setAccounts(hub.listAccounts());setNotice(t('Saved in memory; not verified','Сохранено в памяти; не проверено'));}
  catch{setNotice(t('Invalid credential','Некорректные данные подключения'));}
 }
 return <section aria-label="Nexus Connection Hub" className="rounded-2xl border border-slate-500/30 bg-slate-900/20 p-4 space-y-4">
 <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">Nexus Connection Hub</h2><p className="text-sm opacity-70">{t('Session connections · no automatic requests','Сессионные подключения · без автоматических запросов')}</p></div><span className="rounded-full border px-3 py-1 text-xs">{accounts.filter(a=>!a.expired).length} {t('configured','настроено')}</span></div>
 <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{(Object.keys(PROVIDERS) as ProviderId[]).map(id=><article key={id} className="rounded-xl border border-slate-500/30 p-4 space-y-2"><h3 className="font-semibold">{names[id]}</h3><p className="text-xs opacity-70">{PROVIDERS[id].capabilities.join(' · ')} · {PROVIDERS[id].auth}</p><p className="text-sm">{id==='gemini'?t('Server configuration not verified','Серверная настройка не проверена'):accounts.some(a=>a.provider===id&&!a.expired)?t('Configured · not verified','Настроено · не проверено'):t('Not configured','Не настроено')}</p></article>)}</div>
 <div className="rounded-xl border border-slate-500/30 p-4 space-y-3"><h3 className="font-semibold">{t('Session account manager','Менеджер сессионных аккаунтов')}</h3><label className="block">{t('Provider','Провайдер')}<select aria-label="Connection provider" value={provider} onChange={e=>{if(input.current)input.current.value='';setProvider(e.currentTarget.value as ProviderId);}}><option value="elevenlabs">ElevenLabs</option><option value="edgetts">Microsoft Edge TTS</option></select></label><label className="block">{t('API key or access token','API-ключ или токен доступа')}<input ref={input} aria-label="Connection credential" type="password" autoComplete="off" spellCheck={false} className="w-full" /></label><button type="button" onClick={add}>{t('Add session account','Добавить сессионный аккаунт')}</button><p role="status">{notice}</p><p className="text-xs opacity-70">{t('Expires after one hour. No project permission is granted automatically.','Срок действия — один час. Разрешения проектам автоматически не выдаются.')}</p>
 {accounts.map((a,i)=><div key={a.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-500/30 py-2"><span>{names[a.provider]} · #{i+1} · {a.expired?t('Expired','Истёк'):t('Not verified','Не проверено')}</span><button type="button" aria-label={'Revoke account '+(i+1)} onClick={()=>{hub.revoke(a.id);setAccounts(hub.listAccounts());}}>{t('Revoke','Отозвать')}</button></div>)}
 <button type="button" onClick={()=>{hub.clear();if(input.current)input.current.value='';setAccounts([]);setNotice('');}}>{t('Clear session','Очистить сессию')}</button></div></section>;
}
