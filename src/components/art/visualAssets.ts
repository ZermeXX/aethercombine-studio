export const ASSET_LIMIT=32*1024*1024;
export const ASSET_TYPES=['image/png','image/jpeg','image/webp'] as const;
export type VisualAsset={id:string;file:File;category:'image'|'background'|'overlay'};
export function addVisualAsset(items:readonly VisualAsset[],asset:VisualAsset):VisualAsset[]{
 if(!ASSET_TYPES.some(t=>t===asset.file.type)||asset.file.size===0||items.length>=30||items.reduce((n,a)=>n+a.file.size,0)+asset.file.size>ASSET_LIMIT)throw new Error('asset-limit-or-type');
 return [...items,asset];
}
export function searchVisualAssets(items:readonly VisualAsset[],query:string,category:string){const q=query.trim().toLowerCase();return items.filter(a=>(category==='all'||a.category===category)&&a.file.name.toLowerCase().includes(q));}
