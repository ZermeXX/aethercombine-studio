import {validateProject,type ProjectRecord} from '../../design-system/projectRegistry';
import {addVisualAsset,type VisualAsset} from './visualAssets';
export function assetScope(project:ProjectRecord){if(!validateProject(project)||project.archived)throw new Error('Invalid project');return JSON.stringify([project.workspaceId,project.projectId]);}
export class AssetStore {
 constructor(private db:IDBDatabase){}
 static async open():Promise<AssetStore>{return new Promise((resolve,reject)=>{const r=indexedDB.open('nexus-art-assets-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('catalogs');r.onerror=()=>reject(r.error);r.onsuccess=()=>resolve(new AssetStore(r.result));});}
 close(){this.db.close();}
 list(project:ProjectRecord):Promise<VisualAsset[]>{const key=assetScope(project);return new Promise((resolve,reject)=>{const tx=this.db.transaction('catalogs','readonly');const r=tx.objectStore('catalogs').get(key);tx.oncomplete=()=>resolve(r.result??[]);tx.onabort=()=>reject(tx.error);});}
 private change(project:ProjectRecord,update:(items:VisualAsset[])=>VisualAsset[]):Promise<void>{const key=assetScope(project);return new Promise((resolve,reject)=>{const tx=this.db.transaction('catalogs','readwrite'),s=tx.objectStore('catalogs'),r=s.get(key);let error:unknown; r.onsuccess=()=>{try{s.put(update(r.result??[]),key);}catch(e){error=e;tx.abort();}};tx.oncomplete=()=>resolve();tx.onabort=()=>reject(error??tx.error);});}
 add(project:ProjectRecord,asset:VisualAsset){return this.change(project,items=>addVisualAsset(items,asset));}
 remove(project:ProjectRecord,id:string){return this.change(project,items=>items.filter(a=>a.id!==id));}
 clear(project:ProjectRecord){return this.change(project,()=>[]);}
}
