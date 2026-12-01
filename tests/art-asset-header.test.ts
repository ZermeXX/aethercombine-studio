import {test,expect} from 'bun:test';
import {inspectHeader} from '../src/components/art/assetHeader';
test('PNG preflight rejects oversized and wrong MIME',()=>{const b=new Uint8Array(33);b.set([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82]);const v=new DataView(b.buffer);v.setUint32(16,4096);v.setUint32(20,2160);expect(inspectHeader(b,'image/png')).toEqual([4096,2160]);v.setUint32(20,8192);expect(()=>inspectHeader(b,'image/png')).toThrow();expect(()=>inspectHeader(b,'image/jpeg')).toThrow();console.log('CI319_ART_HEADER_PASS');});
