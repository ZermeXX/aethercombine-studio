export type ArtSource = Readonly<{dataUrl:string; label:string; width:number; height:number; revision:number}>;
export function createArtSource(dataUrl:string,label:string,width:number,height:number,revision:number):ArtSource {
 return Object.freeze({dataUrl,label,width,height,revision});
}
export class ArtRevisionGate {
 private revision=0;
 snapshot():number { return this.revision; }
 begin():number { return ++this.revision; }
 current(token:number):boolean { return token===this.revision; }
}
export type ArtDocument = Readonly<{version:1; source:ArtSource; geometry:Readonly<{width:number;height:number;fit:string;zoom:number;x:number;y:number;rotation:number;flipH:boolean;flipV:boolean}>; effects:Readonly<Record<string,number>>; maskRevision:number}>;
export function createArtDocument(source:ArtSource,geometry:ArtDocument['geometry'],effects:Record<string,number>,maskRevision:number):ArtDocument {
 return Object.freeze({version:1,source,geometry:Object.freeze({...geometry}),effects:Object.freeze({...effects}),maskRevision});
}
