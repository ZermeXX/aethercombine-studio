import {test,expect} from 'bun:test';
import {ArtRevisionGate,createArtSource,createArtDocument} from '../src/components/art/artDocument';
test('source and document are immutable snapshots',()=>{
 const source=createArtSource('data:image/png;base64,AA','source',2,3,1);
 const geometry={width:2,height:3,fit:'contain',zoom:100,x:0,y:0,rotation:0,flipH:false,flipV:false};
 const effects={brightness:100};
 const doc=createArtDocument(source,geometry,effects,0);
 geometry.width=9;effects.brightness=50;
 expect(doc.geometry.width).toBe(2);expect(doc.effects.brightness).toBe(100);
 expect(Object.isFrozen(source)).toBe(true);expect(Object.isFrozen(doc)).toBe(true);
});
test('new request invalidates previous revision',()=>{
 const gate=new ArtRevisionGate();const first=gate.begin();const second=gate.begin();
 expect(gate.current(first)).toBe(false);expect(gate.current(second)).toBe(true);
 console.log('CI314_ART_DOCUMENT_PASS');
});

test('delayed export cannot publish after a newer source request',async()=>{const gate=new ArtRevisionGate();gate.begin();const token=gate.snapshot();let release!:()=>void;const pending=new Promise<void>(r=>{release=r;});let downloads=0;const exportJob=pending.then(()=>{if(gate.current(token))downloads++;});gate.begin();release();await exportJob;expect(downloads).toBe(0);const fresh=gate.snapshot();await Promise.resolve().then(()=>{if(gate.current(fresh))downloads++;});expect(downloads).toBe(1);console.log('CI319_ART_EXPORT_REVISION_PASS');});
