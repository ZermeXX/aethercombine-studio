import {test,expect} from 'bun:test';
import {addVisualAsset,searchVisualAssets,validAssetDimensions} from '../src/components/art/visualAssets';
test('asset validation and search',()=>{const a={id:'a',file:new File(['x'],'Map.png',{type:'image/png'}),category:'background' as const};const items=addVisualAsset([],a);expect(searchVisualAssets(items,'map','background')).toEqual([a]);expect(searchVisualAssets(items,'map','overlay')).toEqual([]);expect(()=>addVisualAsset(items,{...a,file:new File(['x'],'bad.svg',{type:'image/svg+xml'})})).toThrow();console.log('CI317_ART_LIBRARY_PASS');});

test('decoded dimension policy',()=>{expect(validAssetDimensions(4096,2160)).toBe(true);expect(validAssetDimensions(8192,8192)).toBe(false);expect(validAssetDimensions(9000,1)).toBe(false);expect(validAssetDimensions(0,1)).toBe(false);console.log('CI318_ART_LIBRARY_SAFETY_PASS');});
