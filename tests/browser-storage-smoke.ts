import {createArtBackup,validateArtBackup,ART_BACKUP_FILE_LIMIT} from '../src/components/art/artBackup';
import {createAssetMetadata,createDerivative} from '../src/components/art/assetMetadata';
import {AssetStore} from '../src/components/art/assetStore';
import {WorkspaceProjectContext,WorkspaceSwitchCoordinator,emptyProjectPayload} from '../src/utils/workspaceProjectContext';
import {saveModulePatch} from '../src/utils/scopedModulePersistence';
import {attachMigrationAsset,auditMigrationAssets,persistExternalAssetReferences,readExternalAssetReferences} from '../src/utils/migrationAssets';
import {migrateLegacyDraft,restoreMigrationBackup,rollbackLegacyImport,LEGACY_DRAFT_KEY} from '../src/utils/legacyMigration';
import {openProjectDatabase, ProjectStorage} from '../src/utils/projectStorage';
import {createProject} from '../src/design-system/projectRegistry';
async function main(){
 const p=createProject('histoviva','Browser smoke');
 const payload={schemaVersion:1 as const,script:'Narration',seoScript:'SEO',thumbnailTitle:'Title',thumbnailBadge:'Badge',chapters:'Intro'};
 let storage=new ProjectStorage(await openProjectDatabase());
 try {
  await storage.createProject(p);
  await storage.saveProject(p,1,payload);
  await storage.putAsset('histoviva',p.projectId,{assetId:'a1',name:'test.bin',blob:new Blob([new Uint8Array([1,2,3])])});
 } finally {storage.close();}
 storage=new ProjectStorage(await openProjectDatabase());
 try {
  const restored=await storage.getPayload('histoviva',p.projectId);
  if(JSON.stringify(restored)!==JSON.stringify(payload))throw new Error('Payload mismatch');
  if(await storage.getPayload('the_whisker_trio',p.projectId)!==null)throw new Error('Workspace isolation failed');
  const asset=await storage.getAsset('histoviva',p.projectId,'a1');
  if(!asset||Array.from(new Uint8Array(await asset.blob.arrayBuffer())).join(',')!=='1,2,3')throw new Error('Asset mismatch');
 } finally {storage.close();}
 const legacy={version:1,project:{name:'Migration smoke',seo_script_text:'SEO',thumb_title:'Title',thumb_badge:'Badge',verbaflow_chapters_txt:'Intro'},verbaflow:{source_text:'Narration'},render_settings:{video_fps:24,video_codec:'libx264',loop_resolution:'4k',loop_hours:3,timeline_slots:[],video_crf:20,audio_bitrate_kbps:320,act_crossfade_sec:90,internal_loop_crossfade_sec:1,final_black_screen_enabled:true,final_black_screen_sec:2,bitrate_preset:'cinema',seamless_transition_mode:'crossfade',use_embedded_audio:true}};
 const scene={scene_index:1,scene_id:'s1',file_name:'scene.mp4',start_time:0,duration:8,text_overlay:'Upano',camera_policy:'cinematic',video_duration_mode:'hybrid',allow_video_reuse:false,transition:{type:'fade',duration_sec:0.5},brand_identity_visible:true,cta_config:{enabled:true,style:'subscribe_bell',show_sec:[1,7],click_sec:3,bell_sec:5,sfx_enabled:true,sfx_volume:1},audio_processing:{video_ambient_mute:false,sfx_gain_db:1},subtitles:{en:'Hello',ru:'Привет'},historical_location:'Upano Valley'};
 const raw=JSON.stringify({...legacy,combine:{narrative_scenes:[scene]}});
 // Isolated CI browser context, never production user data.
 localStorage.setItem(LEGACY_DRAFT_KEY,raw);
 const db=await openProjectDatabase();
 const migrationStorage=new ProjectStorage(db);
 try {
 const result=await migrateLegacyDraft(db,localStorage,'histoviva',true);
 if(result.status!=='imported_partial')throw new Error('Migration failed');
 const content=await migrationStorage.getPayload('histoviva',result.projectId);
 if(content?.production?.narrative_scenes?.[0]?.scene_id!=='s1'||content.production.narrative_scenes[0].cta_config?.sfx_volume!==1)throw new Error('Scene migration failed');
 const duplicate=await migrateLegacyDraft(db,localStorage,'histoviva',true);
 if(duplicate.status!=='already_imported'||duplicate.projectId!==result.projectId)throw new Error('Duplicate guard failed');
 const copy=await restoreMigrationBackup(db,'histoviva');
 if(JSON.stringify(await migrationStorage.getPayload('histoviva',copy.projectId))!==JSON.stringify(content))throw new Error('Recovery mismatch');
 await attachMigrationAsset(migrationStorage,'histoviva',result.projectId,'scene.mp4',new Blob(['fixture media']));
 await persistExternalAssetReferences(db,'histoviva',result.projectId,[{name:'scene.mp4',fileId:'fixtureFile123',folderId:'fixtureFolder123'}]);
 const assetCopy=await restoreMigrationBackup(db,'histoviva');
 let refused=false;try{await rollbackLegacyImport(db,'histoviva',result.projectId);}catch{refused=true;}
 if(!refused||!await migrationStorage.getProject('histoviva',result.projectId)||localStorage.getItem(LEGACY_DRAFT_KEY)!==raw)throw new Error('Unsafe rollback protection failed');
 const reopen=await openProjectDatabase();const reopened=new ProjectStorage(reopen);
 try{
 const refs=await readExternalAssetReferences(reopen,'histoviva',assetCopy.projectId);
 if(refs.length!==1||refs[0].fileId!=='fixtureFile123')throw new Error('Registry persistence failed');
 if((await readExternalAssetReferences(reopen,'the_whisker_trio',assetCopy.projectId)).length)throw new Error('Registry isolation failed');
 if((await auditMigrationAssets(reopened,'histoviva',assetCopy.projectId,refs))[0]?.status!=='local_verified')throw new Error('Binary attachment verification failed');
 const asset=await reopened.getAsset('histoviva',assetCopy.projectId,'legacy-file:scene.mp4');
 if(!asset||await asset.blob.text()!=='fixture media')throw new Error('Recovered binary mismatch');
 }finally{reopened.close();}
 console.log('BROWSER_MIGRATION_PASS');
 }finally{migrationStorage.close();}
 const scoped=new ProjectStorage(await openProjectDatabase());
 try{
 const c=new WorkspaceProjectContext(scoped),sw=new WorkspaceSwitchCoordinator(c);
 const h=await c.create('histoviva','Scoped H'),w=await c.create('the_whisker_trio','Scoped W');
 const hs={workspaceId:'histoviva' as const,projectId:h.project.projectId},ws={workspaceId:'the_whisker_trio' as const,projectId:w.project.projectId};
 const image=new Blob(['synthetic storage fixture'],{type:'image/png'});
 await scoped.replaceProjectImage(hs.workspaceId,hs.projectId,'C',image);
 await scoped.replaceProjectImage(ws.workspaceId,ws.projectId,'C',image);
 let wrongOwner=false;
 try{await scoped.removeProjectThumbnail(ws.workspaceId,hs.projectId,'C');}catch{wrongOwner=true;}
 if(!wrongOwner||!await scoped.getAsset(hs.workspaceId,hs.projectId,'project-image:C'))throw new Error('Thumbnail ownership guard failed');
 await scoped.removeProjectThumbnail(hs.workspaceId,hs.projectId,'C');
 if(await scoped.getAsset(hs.workspaceId,hs.projectId,'project-image:C')||!await scoped.getAsset(ws.workspaceId,ws.projectId,'project-image:C'))throw new Error('Thumbnail deletion isolation failed');
 console.log('THUMBNAIL_ASSET_OWNERSHIP_PASS');
 const voice=new Blob([new Uint8Array([255,251,144,0,1])],{type:'audio/mpeg'});
 const meta={provider:'edgetts' as const,duration:1,createdAt:Date.now(),sourceRevision:h.project.revision};
 await scoped.saveMasterVoiceover(hs.workspaceId,hs.projectId,h.project.revision,voice,()=>true,meta);
 let checks=0,aborted=false;
 try{await scoped.saveMasterVoiceover(hs.workspaceId,hs.projectId,h.project.revision,new Blob([new Uint8Array([255,251,144,0,2])],{type:'audio/mpeg'}),()=>++checks<3,meta);}catch{aborted=true;}
 if(!aborted||checks!==3)throw new Error('Voice atomic authorization failed');
 const backup=await scoped.exportProject(hs.workspaceId,hs.projectId,h.project.revision);
 const copy=await scoped.importProject(hs.workspaceId,JSON.parse(JSON.stringify(backup)));
 const reopenedVoice=new ProjectStorage(await openProjectDatabase());
 try{
 for(const id of [hs.projectId,copy.projectId]){
 const asset=await reopenedVoice.getAsset(hs.workspaceId,id,'master-voiceover');
 if(!asset||JSON.stringify(asset.voice)!==JSON.stringify(meta)||new Uint8Array(await asset.blob.arrayBuffer())[4]!==1)throw new Error('Voice recovery or metadata mismatch');
 }
 if(await reopenedVoice.getAsset(ws.workspaceId,hs.projectId,'master-voiceover')||await reopenedVoice.getAsset(ws.workspaceId,ws.projectId,'master-voiceover'))throw new Error('Voice isolation failed');
 }finally{reopenedVoice.close();}
 console.log('CI300_VOICE_ASSET_BROWSER_PASS');
 await sw.switchTo(hs,async()=>{});
 await sw.switchTo(ws,async old=>{await saveModulePatch(c,old,h.project.revision,{module:'verbaflow',script:'History',chapters:'Intro'});});
 if((await c.read(hs)).payload?.script!=='History'||JSON.stringify((await c.read(ws)).payload)!==JSON.stringify(emptyProjectPayload()))throw new Error('Scoped persistence isolation failed');
 let refused=false;try{await sw.switchTo(hs,async()=>{throw new Error('Fixture flush error');});}catch{refused=true;}
 if(!refused||sw.scope?.projectId!==w.project.projectId)throw new Error('Failed flush changed context');
 }finally{scoped.close();}
 // Actual IndexedDB transactions in the isolated browser smoke origin.
 const catalogs=Array.from({length:5},(_,i)=>createProject(i===4?'the_whisker_trio':'histoviva','Quota '+i));
 const quotaRegistry=new ProjectStorage(await openProjectDatabase());
 try{for(const p of catalogs)await quotaRegistry.createProject(p);}finally{quotaRegistry.close();}
 // Seed the actual V1 database before opening V2.
 const legacyAsset={id:crypto.randomUUID(),file:new File([new Uint8Array([1])],'legacy.png',{type:'image/png'}),category:'image' as const};
 const legacyKey=JSON.stringify([catalogs[0].workspaceId,catalogs[0].projectId]);
 await new Promise<void>((resolve,reject)=>{const r=indexedDB.open('nexus-art-assets-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('catalogs');r.onerror=()=>reject(r.error);r.onsuccess=()=>{const db=r.result;const tx=db.transaction('catalogs','readwrite');tx.objectStore('catalogs').put([legacyAsset],legacyKey);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};});
 const store=await AssetStore.open();
 const mib=1024*1024;
 const asset=(size:number)=>({id:crypto.randomUUID(),file:new File([new Uint8Array(size)],'quota.png',{type:'image/png'}),category:'image' as const});
 const reject=async (work:Promise<void>,message:string)=>{let error:unknown;try{await work;}catch(e){error=e;}if(!(error instanceof Error)||error.message!==message)throw new Error('Expected quota rejection: '+message+'; got '+String(error));};
 try{
  const migrated=await store.list(catalogs[0]);
  if(migrated.length!==1||migrated[0].id!==legacyAsset.id||migrated[0].file.size!==1)throw new Error('V1 migration lost asset');
  await store.remove(catalogs[0],legacyAsset.id);
  await reject(store.add(catalogs[0],legacyAsset),'Asset ID already used');
  for(let i=0;i<30;i++)await store.add(catalogs[0],asset(1));
  await reject(store.add(catalogs[0],asset(1)),'asset-limit-or-type');
  const count=await store.list(catalogs[0]);if(count.length!==30)throw new Error('Count quota rollback');
  await store.remove(catalogs[0],count[0].id);await store.add(catalogs[0],asset(1));
  await store.clear(catalogs[0]);
  const full=asset(32*mib);
  for(let i=0;i<4;i++)await store.add(catalogs[i],full);
  await reject(store.add(catalogs[0],asset(1)),'asset-limit-or-type');
  await reject(store.add(catalogs[4],asset(1)),'global quota');
  if((await store.list(catalogs[4])).length!==0||(await store.list(catalogs[0])).length!==1)throw new Error('Quota rollback');
  const quotaCanvas=document.createElement('canvas');quotaCanvas.width=2;quotaCanvas.height=2;
  const quotaBlob=await new Promise<Blob>((resolve,reject)=>quotaCanvas.toBlob(b=>b?resolve(b):reject(new Error('encode'))));
  const quotaFile=new File([quotaBlob],'restore.png',{type:'image/png'});
  const quotaItem={id:crypto.randomUUID(),file:quotaFile,category:'image' as const,metadata:await createAssetMetadata(quotaFile)};
  const quotaBackup=await createArtBackup(catalogs[4],[quotaItem],[quotaItem.id]);
  const quotaInput=new Blob([JSON.stringify(quotaBackup)]);
  await reject(store.restoreBackup(catalogs[4],quotaInput,()=>true),'global quota');
  if((await store.list(catalogs[4])).length||(await store.exportBackup(catalogs[4])).content.usedIds.length)throw new Error('Restore quota leaked data or IDs');
  await store.remove(catalogs[0],full.id);
  await store.restoreBackup(catalogs[4],quotaInput,()=>true);
  if((await store.list(catalogs[4]))[0]?.metadata?.sha256!==quotaItem.metadata.sha256)throw new Error('Restore quota recovery failed');
  await store.remove(catalogs[4],quotaItem.id);
  console.log('CI321_ART_RESTORE_QUOTA_BROWSER_PASS');
  await store.add(catalogs[4],asset(1));
  if((await store.list(catalogs[4])).length!==1)throw new Error('Global quota recovery');
  await store.add(catalogs[0],asset(32*mib-1));
  console.log('CI319_ART_QUOTAS_BROWSER_PASS');
 }finally{try{for(const p of catalogs)await store.clear(p);}finally{store.close();}}
 const registry=new ProjectStorage(await openProjectDatabase()), lifecycle=await AssetStore.open();
 const owner=createProject('histoviva','Lifecycle owner'),other=createProject('the_whisker_trio','Lifecycle other');
 try{
  await registry.createProject(owner);await registry.createProject(other);
  const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const ctx=canvas.getContext('2d')!;ctx.fillRect(0,0,1,1);
  const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('encode'))));
  const file=new File([blob],'original.png',{type:'image/png'});
  const original={id:crypto.randomUUID(),file,category:'image' as const,metadata:await createAssetMetadata(file)};
  await lifecycle.add(owner,original);
  const derived=await createDerivative(original,file,crypto.randomUUID());
  await reject(lifecycle.addDerivative(other,derived,()=>true),'Missing original');
  await reject(lifecycle.addDerivative(owner,derived,()=>false),'Project revision conflict');
  const updated=await registry.saveProject({...owner,name:'Updated lifecycle owner'},owner.revision);
  await reject(lifecycle.add(owner,{...original,id:crypto.randomUUID()}),'Project revision conflict');
  await reject(lifecycle.remove(owner,original.id),'Project revision conflict');
  await reject(lifecycle.recategorize(owner,original.id,'reference'),'Project revision conflict');
  if((await lifecycle.list(updated)).length!==1||(await lifecycle.list(updated))[0].category!==original.category)throw new Error('Stale mutation changed catalog');
  await reject(lifecycle.addDerivative(owner,derived,()=>true),'Project revision conflict');
  const provenance={sourceType:'archival' as const,sourceUrl:'https://example.org/archive',author:'Author',license:'Unknown',comment:'Context',reconstruction:true};
  await lifecycle.saveProvenance(updated,original.id,undefined,provenance);
  await reject(lifecycle.saveProvenance(updated,original.id,undefined,{...provenance,author:'Conflict'}),'Metadata conflict');
  await lifecycle.saveProvenance(updated,original.id,provenance,{...provenance,author:'B'},1);
  await lifecycle.saveProvenance(updated,original.id,{...provenance,author:'B'},provenance,2);
  await reject(lifecycle.saveProvenance(updated,original.id,provenance,provenance,1),'Metadata conflict');
  if((await lifecycle.list(updated))[0].metadata?.provenanceRevision!==3)throw new Error('ABA revision failed');
  const peer=await AssetStore.open();
  try{
   const snapshot=(await peer.list(updated))[0].metadata!;
   const results=await Promise.allSettled([
    lifecycle.saveProvenance(updated,original.id,provenance,{...provenance,author:'Concurrent A'},3),
    peer.saveProvenance(updated,original.id,snapshot.provenance,{...provenance,author:'Concurrent B'},snapshot.provenanceRevision)
   ]);
   if(results.filter(r=>r.status==='fulfilled').length!==1||results.filter(r=>r.status==='rejected'&&String(r.reason).includes('Metadata conflict')).length!==1)throw new Error('Concurrent CAS failed');
   const winner=(await peer.list(updated))[0].metadata!;
   if(winner.provenanceRevision!==4||!winner.provenance)throw new Error('Concurrent revision failed');
   await peer.saveProvenance(updated,original.id,winner.provenance,provenance,4);
  }finally{peer.close();}
  await reject(lifecycle.saveProvenance(owner,original.id,provenance,provenance),'Project revision conflict');
  await lifecycle.addDerivative(updated,derived,()=>true);
  const inherited=(await lifecycle.list(updated)).find(a=>a.id===derived.id);
  if(JSON.stringify(inherited?.metadata?.provenance)!==JSON.stringify(provenance))throw new Error('Provenance inheritance failed');
  const backup=await lifecycle.exportBackup(updated);
  const decoded=await validateArtBackup(JSON.parse(JSON.stringify(backup)),updated);
  if(decoded.items.length!==2||decoded.items.find(a=>a.id===derived.id)?.metadata?.parentAssetId!==original.id||decoded.items.find(a=>a.id===original.id)?.metadata?.provenance?.author!=='Author')throw new Error('Backup roundtrip failed');
  await reject(validateArtBackup(backup,other),'Backup ownership mismatch');
  await reject(validateArtBackup({...backup,sha256:'bad'},updated),'Backup checksum mismatch');
  await lifecycle.remove(updated,derived.id);
  await reject(lifecycle.addDerivative(updated,derived,()=>true),'Asset ID already used');
  const reopenedIds=await AssetStore.open();
  try{await reject(reopenedIds.addDerivative(updated,derived,()=>true),'Asset ID already used');}finally{reopenedIds.close();}
  const raceDerived=await createDerivative(original,file,crypto.randomUUID());
  const provenanceOwner=createProject('histoviva','Provenance race');
  await registry.createProject(provenanceOwner);
  await lifecycle.add(provenanceOwner,original);
  const readProject=ProjectStorage.prototype.getProject;
  let provenanceReads=0,provenanceObserved=false;
  ProjectStorage.prototype.getProject=async function(workspaceId,projectId){
   if(projectId===provenanceOwner.projectId&&++provenanceReads===3){
    provenanceObserved=(await lifecycle.list(provenanceOwner))[0].metadata?.provenance?.author==='Author';
    await registry.archiveProject(provenanceOwner.workspaceId,provenanceOwner.projectId,provenanceOwner.revision);
   }
   return readProject.call(this,workspaceId,projectId);
  };
  try{
   await reject(lifecycle.saveProvenance(provenanceOwner,original.id,undefined,provenance),'Project revision conflict after write');
   const restored=(await lifecycle.list(provenanceOwner))[0];
   if(!provenanceObserved||provenanceReads!==3||restored.metadata?.provenanceRevision!==2||restored.metadata?.provenance!==undefined||restored.metadata?.sha256!==original.metadata.sha256)throw new Error('Provenance compensation failed');
  }finally{ProjectStorage.prototype.getProject=readProject;await lifecycle.clear(provenanceOwner);}
  console.log('CI320_ART_PROVENANCE_SAFETY_BROWSER_PASS');
  // Intercept only the third real registry read (postcommit), archive through the public API.
  const originalGet=ProjectStorage.prototype.getProject;
  let reads=0,observed=false;
  const competing=await AssetStore.open();
  let pending:Promise<unknown>|undefined;
  ProjectStorage.prototype.getProject=async function(workspaceId,projectId){
   if(projectId===owner.projectId&&++reads===3){
    observed=(await lifecycle.list(updated)).some(a=>a.id===raceDerived.id);
    pending=competing.remove(updated,original.id).then(()=>null,e=>e);
    await registry.archiveProject(updated.workspaceId,updated.projectId,updated.revision);
   }
   return originalGet.call(this,workspaceId,projectId);
  };
  try{
   await reject(lifecycle.addDerivative(updated,raceDerived,()=>true),'Project revision conflict after write');
  }finally{ProjectStorage.prototype.getProject=originalGet;}
  try{if(!pending||!(await pending instanceof Error))throw new Error('Competing write escaped compensation guard');}finally{competing.close();}
  if(!observed||reads!==3||(await lifecycle.list(updated)).some(a=>a.id===raceDerived.id))throw new Error('Compensation did not remove committed derivative');
  console.log('CI320_ART_COMPENSATION_BROWSER_PASS');
  await reject(lifecycle.addDerivative(owner,derived,()=>true),'Project revision conflict');
  if((await lifecycle.list(owner)).length!==1||(await lifecycle.list(other)).length!==0)throw new Error('Lifecycle rollback failed');
  console.log('CI320_ART_REVISION_GUARD_PASS');
  const archived=await registry.getProject(updated.workspaceId,updated.projectId);
  if(!archived?.archived)throw new Error('Expected archived project');
  const archivedAssets=await lifecycle.lifecycleSnapshot(archived);
  if(archivedAssets.length!==1||archivedAssets[0].metadata?.sha256!==original.metadata.sha256)throw new Error('Archived snapshot lost original');
  let staleRejected=false;
  try{await lifecycle.lifecycleSnapshot(updated);}catch(e){staleRejected=e instanceof Error&&e.message==='Project revision conflict';}
  if(!staleRejected)throw new Error('Stale lifecycle snapshot accepted');
  let crossRejected=false;
  try{await lifecycle.lifecycleSnapshot({...archived,workspaceId:other.workspaceId});}catch(e){crossRejected=e instanceof Error&&e.message==='Project revision conflict';}
  if(!crossRejected)throw new Error('Cross workspace snapshot accepted');
  console.log('CI321_ART_LIFECYCLE_SNAPSHOT_BROWSER_PASS');
  const archivedBackup=await lifecycle.exportBackup(archived);
  const archivedDecoded=await validateArtBackup(archivedBackup,archived);
  if(archivedDecoded.items.length!==1||!archivedDecoded.usedIds.includes(derived.id))throw new Error('Backup lost deleted ID history');
  await reject(lifecycle.exportBackup(updated),'Project revision conflict');
  console.log('CI321_ART_BACKUP_BROWSER_PASS');
  const target=createProject('histoviva','Restore target'),raceTarget=createProject('histoviva','Restore race');
  await registry.createProject(target);await registry.createProject(raceTarget);
  const asFile=(value:unknown)=>new Blob([JSON.stringify(value)]);
  const fixture=await createArtBackup(target,decoded.items,[...decoded.usedIds,raceDerived.id]);
  try{
   await reject(lifecycle.restoreBackup(target,asFile({...fixture,sha256:'bad'}),()=>true),'Backup checksum mismatch');
   await reject(lifecycle.restoreBackup(target,asFile(backup),()=>true),'Backup ownership mismatch');
   await reject(lifecycle.restoreBackup(target,new Blob([new Uint8Array(ART_BACKUP_FILE_LIMIT+1)]),()=>true),'Backup file size');
   await reject(lifecycle.restoreBackup(target,asFile(fixture),()=>false),'Project revision conflict');
   if((await lifecycle.list(target)).length)throw new Error('Invalid restore wrote data');
   await lifecycle.restoreBackup(target,asFile(fixture),()=>true);
   const restoredBackup=await lifecycle.exportBackup(target);
   if(restoredBackup.content.assets.length!==2||!restoredBackup.content.usedIds.includes(raceDerived.id)||restoredBackup.content.assets[0].sha256!==fixture.content.assets[0].sha256)throw new Error('Restore mismatch');
   await reject(lifecycle.restoreBackup(target,asFile(fixture),()=>true),'Restore requires unused catalog');
   await lifecycle.remove(target,derived.id);
   await reject(lifecycle.addDerivative(target,derived,()=>true),'Asset ID already used');
   const raceFixture=await createArtBackup(raceTarget,decoded.items,decoded.usedIds);
   let restoreReads=0,restoreObserved=false;
   const read=ProjectStorage.prototype.getProject;
   ProjectStorage.prototype.getProject=async function(w,id){
    if(id===raceTarget.projectId&&++restoreReads===3){
     restoreObserved=(await lifecycle.list(raceTarget)).length===2;
     await registry.archiveProject(w,id,raceTarget.revision);
    }
    return read.call(this,w,id);
   };
   try{await reject(lifecycle.restoreBackup(raceTarget,asFile(raceFixture),()=>true),'Project revision conflict');}
   finally{ProjectStorage.prototype.getProject=read;}
   if(!restoreObserved||(await lifecycle.list(raceTarget)).length)throw new Error('Restore compensation failed');
   console.log('CI321_ART_RESTORE_BROWSER_PASS');
   const liveAgain=await registry.restoreProject(archived.workspaceId,archived.projectId,archived.revision);
   if((await lifecycle.lifecycleSnapshot(liveAgain))[0]?.metadata?.sha256!==original.metadata.sha256)throw new Error('Archive restore lost original');
   await reject(lifecycle.deleteArchivedWithArt(liveAgain,liveAgain.name),'Archive confirmation required');
   const archivedAgain=await registry.archiveProject(liveAgain.workspaceId,liveAgain.projectId,liveAgain.revision);
   await reject(lifecycle.deleteArchivedWithArt(archivedAgain,'wrong'),'Archive confirmation required');
   await reject(lifecycle.deleteArchivedWithArt(archived,archived.name),'Project revision conflict');
   await reject(lifecycle.deleteArchivedWithArt({...archivedAgain,workspaceId:other.workspaceId},archivedAgain.name),'Project revision conflict');
   if((await lifecycle.lifecycleSnapshot(archivedAgain)).length!==1)throw new Error('Rejected deletion changed catalog');
   // A journal written before deletion must not remove a still-existing project.
   const journalHook=lifecycle as unknown as {journal:(key:string,project:typeof archivedAgain)=>Promise<void>};
   await journalHook.journal(JSON.stringify([owner.workspaceId,owner.projectId]),archivedAgain);
   await lifecycle.recoverPendingDeletes();
   if(!(await registry.getProject(owner.workspaceId,owner.projectId))||(await lifecycle.list(owner)).length!==1)throw new Error('Pre-delete recovery removed live data');
   console.log('CI321_ART_PREDELETE_RECOVERY_PASS');
   // Simulate a crash after durable journal and project deletion, before Art cleanup.
   const originalRecover=(lifecycle as unknown as {recoverOne: (...args:any[])=>Promise<void>}).recoverOne;
   const hook=lifecycle as unknown as {recoverOne: (...args:any[])=>Promise<void>};
   hook.recoverOne=async()=>{throw new Error('Simulated crash');};
   try{await reject(lifecycle.deleteArchivedWithArt(archivedAgain,archivedAgain.name),'Simulated crash');}
   finally{hook.recoverOne=originalRecover;}
   if(await registry.getProject(owner.workspaceId,owner.projectId)||(await lifecycle.list(owner)).length!==1)throw new Error('Crash fixture failed');
   // Abort the actual catalog transaction after its write is queued.
   const raw=(lifecycle as unknown as {db:IDBDatabase}).db;
   const nativeTransaction=raw.transaction.bind(raw);
   let injected=false;
   raw.transaction=((...args:Parameters<IDBDatabase['transaction']>)=>{
    const tx=nativeTransaction(...args);
    if(!injected&&args[1]==='readwrite'&&Array.from(tx.objectStoreNames).includes('catalogs')){
     injected=true;
     const store=tx.objectStore('catalogs');
     const put=store.put.bind(store);
     store.put=((...values:Parameters<IDBObjectStore['put']>)=>{
      const request=put(...values);
      request.addEventListener('success',()=>tx.abort());
      return request;
     }) as IDBObjectStore['put'];
     const objectStore=tx.objectStore.bind(tx);
     tx.objectStore=(name:string)=>name==='catalogs'?store:objectStore(name);
    }
    return tx;
   }) as IDBDatabase['transaction'];
   let aborted=false;
   try{await lifecycle.recoverPendingDeletes();}catch{aborted=true;}
   finally{raw.transaction=nativeTransaction;}
   if(!injected||!aborted||(await lifecycle.list(owner)).length!==1)throw new Error('Cleanup abort did not preserve catalog');
   console.log('CI321_ART_CLEANUP_ABORT_PASS');
   const recovery=await AssetStore.open();
   try{
    await Promise.all([recovery.recoverPendingDeletes(),lifecycle.recoverPendingDeletes()]);
    if((await recovery.list(owner)).length)throw new Error('Orphan recovery failed');
    const history=await new Promise<string[]>((resolve,reject)=>{
     const r=indexedDB.open('nexus-art-assets-v1',3);
     r.onerror=()=>reject(r.error);
     r.onsuccess=()=>{const db=r.result,tx=db.transaction('usedIds','readonly'),q=tx.objectStore('usedIds').get(JSON.stringify([owner.workspaceId,owner.projectId]));tx.oncomplete=()=>{db.close();resolve(q.result??[]);};tx.onabort=()=>{db.close();reject(tx.error);};};
    });
    if(!history.includes(original.id)||!history.includes(derived.id))throw new Error('Recovery lost ID history');
    console.log('CI321_ART_CRASH_RECOVERY_PASS');
    console.log('CI321_ART_ID_HISTORY_RECOVERY_PASS');
    const recreated={...owner,revision:1,archived:false};
    const outcomes=await Promise.allSettled([registry.createProject(recreated),registry.createProject(recreated)]);
    if(outcomes.some(x=>x.status==='fulfilled'))throw new Error('Deleted project ID reused');
    console.log('CI321_PROJECT_ID_TOMBSTONE_PASS');
    const historical=createProject('histoviva','Historical orphan');
    const historicalKey=JSON.stringify([historical.workspaceId,historical.projectId]);
    const artDb=(lifecycle as unknown as {db:IDBDatabase}).db;
    await new Promise<void>((resolve,reject)=>{
     const tx=artDb.transaction(['catalogs','usedIds'],'readwrite');
     tx.objectStore('catalogs').put([],historicalKey);
     tx.objectStore('usedIds').put(['historical-asset'],historicalKey);
     tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);
    });
    const [firstDb,secondDb]=await Promise.all([openProjectDatabase(),openProjectDatabase()]);
    const firstRegistry=new ProjectStorage(firstDb),secondRegistry=new ProjectStorage(secondDb);
    try{
     const tombstone=await new Promise<{deleted:boolean}>((resolve,reject)=>{
      const tx=firstDb.transaction('metadata','readonly'),req=tx.objectStore('metadata').get('project-identity:'+historical.projectId);
      tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error);
     });
     if(!tombstone?.deleted)throw new Error('Historical tombstone missing');
     const attempts=await Promise.allSettled([firstRegistry.createProject(historical),secondRegistry.createProject(historical)]);
     if(attempts.some(a=>a.status!=='rejected'))throw new Error('Historical identity reused');
     if(await firstRegistry.getProject(historical.workspaceId,historical.projectId))throw new Error('Historical project resurrected');
     console.log('CI321_HISTORICAL_PROJECT_ID_PASS');
    }finally{firstRegistry.close();secondRegistry.close();}
   }finally{recovery.close();}
   if(await registry.getProject(owner.workspaceId,owner.projectId)||(await lifecycle.list(owner)).length||(await lifecycle.list(target)).length!==1)throw new Error('Permanent deletion isolation failed');
   await reject(lifecycle.exportBackup(archivedAgain),'Project revision conflict');
   console.log('CI321_ART_ARCHIVE_DELETE_BROWSER_PASS');
  }finally{await lifecycle.clear(target);await lifecycle.clear(raceTarget);}
 }finally{try{await lifecycle.clear(owner);await lifecycle.clear(other);}finally{lifecycle.close();registry.close();}}
 document.body.textContent='BROWSER_STORAGE_PASS';
}
main().catch(e=>{document.body.textContent='BROWSER_STORAGE_FAIL: '+String(e);});
