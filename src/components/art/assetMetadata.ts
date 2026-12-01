import type {VisualAsset} from './visualAssets';
export type Provenance=Readonly<{sourceType:'unknown'|'illustration'|'archival'|'reference'|'ai-generated'|'map';sourceUrl:string;author:string;license:string;comment:string;reconstruction:boolean}>;
export const emptyProvenance:Provenance={sourceType:'unknown',sourceUrl:'',author:'',license:'',comment:'',reconstruction:false};
export function validateProvenance(p:Provenance){
 if(!['unknown','illustration','archival','reference','ai-generated','map'].includes(p.sourceType)||typeof p.reconstruction!=='boolean'||[p.sourceUrl,p.author,p.license,p.comment].some(v=>typeof v!=='string'||v.length>2048))throw new Error('Invalid provenance');
 if(p.sourceUrl){const u=new URL(p.sourceUrl);if(!/^https?:\/\//i.test(p.sourceUrl)||/[\s\u0000-\u001f\u007f]/.test(p.sourceUrl)||!['https:','http:'].includes(u.protocol)||u.username||u.password)throw new Error('Invalid source URL');}
}
export type AssetMetadata=Readonly<{schemaVersion:2;kind:'original'|'derivative';parentAssetId:string|null;sha256:string;mimeType:string;byteSize:number;createdAt:number;revision:1;sourceType:'unknown'|'illustration'|'archival'|'reference'|'ai-generated'|'map';licenseStatus:'unknown';provenance?:Provenance;provenanceRevision?:number}>;
export async function assetDigest(blob:Blob):Promise<string>{
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');
}
export async function createAssetMetadata(file:File,parentAssetId:string|null=null):Promise<AssetMetadata>{
 if(!file.size||!['image/png','image/jpeg','image/webp'].includes(file.type)||parentAssetId==='')throw new Error('Invalid asset metadata');
 return Object.freeze({schemaVersion:2,kind:parentAssetId===null?'original':'derivative',parentAssetId,sha256:await assetDigest(file),mimeType:file.type,byteSize:file.size,createdAt:Date.now(),revision:1,sourceType:'unknown',licenseStatus:'unknown'});
}
export async function verifyAssetIntegrity(asset:VisualAsset):Promise<void>{
 const m=asset.metadata;
 if(!m)return; // Legacy CI319 record; no claim of verified integrity.
 if(m.provenanceRevision!==undefined&&(!Number.isSafeInteger(m.provenanceRevision)||m.provenanceRevision<0))throw new Error('Invalid provenance revision');
 if(m.provenance)validateProvenance(m.provenance);
 if(m.schemaVersion!==2||m.revision!==1||!Number.isSafeInteger(m.createdAt)||m.createdAt<=0||m.mimeType!==asset.file.type||m.byteSize!==asset.file.size||!['original','derivative'].includes(m.kind)||(m.kind==='original'?m.parentAssetId!==null:typeof m.parentAssetId!=='string'||!m.parentAssetId||m.parentAssetId===asset.id)||!['unknown','illustration','archival','reference','ai-generated','map'].includes(m.sourceType)||m.licenseStatus!=='unknown'||await assetDigest(asset.file)!==m.sha256)throw new Error('Asset integrity mismatch');
}
export async function createDerivative(original:VisualAsset,file:File,id:string):Promise<VisualAsset>{
 if(!id||id===original.id||original.metadata?.kind!=='original')throw new Error('Invalid derivative parent');
 await verifyAssetIntegrity(original);
 return {id,file,category:original.category,metadata:{...await createAssetMetadata(file,original.id),...(original.metadata.provenance?{provenance:{...original.metadata.provenance}}:{})}};
}
export function validateAssetLineage(items:readonly VisualAsset[],asset:VisualAsset):void{
 if(!asset.id||items.some(a=>a.id===asset.id))throw new Error('Duplicate asset ID');
 if(asset.metadata?.kind==='derivative'&&!items.some(a=>a.id===asset.metadata?.parentAssetId&&a.metadata?.kind==='original'))throw new Error('Missing original');
}
