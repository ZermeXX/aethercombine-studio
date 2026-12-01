import {verifyAssetIntegrity} from './assetMetadata';
import {validateProject,type ProjectRecord} from '../../design-system/projectRegistry';
import {addVisualAsset,type VisualAsset} from './visualAssets';
export function assetScope(project:ProjectRecord){if(!validateProject(project)||project.archived)throw new Error('Invalid project');return JSON.stringify([project.workspaceId,project.projectId]);}
export class AssetStore {
 constructor(private db:IDBDatabase){}
 static async open():Promise<AssetStore>{return new Promise((resolve,reject)=>{const r=indexedDB.open('nexus-art-assets-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('catalogs');r.onerror=()=>reject(r.error);r.onsuccess=()=>resolve(new AssetStore(r.result));});}
 close(){this.db.close();}
 list(project:ProjectRecord):Promise<VisualAsset[]>{const key=assetScope(project);return new Promise((resolve,reject)=>{const tx=this.db.transaction('catalogs','readonly');const r=tx.objectStore('catalogs').get(key);tx.oncomplete=()=>resolve(r.result??[]);tx.onabort=()=>reject(tx.error);});}
 private change(project:ProjectRecord,update:(items:VisualAsset[])=>VisualAsset[]):Promise<void>{const key=assetScope(project);return new Promise((resolve,reject)=>{const tx=this.db.transaction('catalogs','readwrite'),s=tx.objectStore('catalogs'),r=s.get(key);let error:unknown; r.onsuccess=()=>{try{const next=update(r.result??[]);const all=s.openCursor();let total=next.reduce((n,a)=>n+a.file.size+(a.thumbnail?.length??0)*2,0);all.onsuccess=()=>{try{const c=all.result;if(c){if(c.key!==key)total+=(c.value as VisualAsset[]).reduce((n,a)=>n+a.file.size+(a.thumbnail?.length??0)*2,0);c.continue();}else{if(total>128*1024*1024)throw new Error('global quota');s.put(next,key);}}catch(e){error=e;tx.abort();}};}catch(e){error=e;tx.abort();}};tx.oncomplete=()=>resolve();tx.onabort=()=>reject(error??tx.error);});}
 async add(project:ProjectRecord,asset:VisualAsset){await verifyAssetIntegrity(asset);return this.change(project,items=>addVisualAsset(items,asset));}
 remove(project:ProjectRecord,id:string){return this.change(project,items=>{if(items.some(a=>a.metadata?.parentAssetId===id))throw new Error('Original has derivatives');return items.filter(a=>a.id!==id);});}
 recategorize(project:ProjectRecord,id:string,category:VisualAsset['category']){return this.change(project,items=>items.map(a=>a.id===id?{...a,category}:a));}
 clear(project:ProjectRecord){return this.change(project,()=>[]);}
}
