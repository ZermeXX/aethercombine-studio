import {test,expect} from 'bun:test';
import {ArtHistory} from '../src/components/art/artHistory';
test('undo redo and branching',()=>{const h=new ArtHistory<number>(()=>1,10,3);h.reset(1);h.record(2);h.record(3);expect(h.undo()).toBe(2);expect(h.redo()).toBe(3);expect(h.undo()).toBe(2);h.record(4);expect(h.canRedo).toBe(false);expect(h.undo()).toBe(2);});
test('budget and reset',()=>{const h=new ArtHistory<number>(()=>4,8,30);h.reset(1);h.record(2);h.record(3);expect(h.undo()).toBe(2);expect(h.undo()).toBeNull();h.reset(9);expect(h.canRedo).toBe(false);console.log('CI315_ART_HISTORY_PASS');});

test('shared large raster counted once and grouped edits undo together',()=>{const raster={};const h=new ArtHistory<{n:number}>(()=>512,64*1024*1024,30,()=>[{key:raster,bytes:48*1024*1024}]);h.reset({n:0});h.record({n:1});h.record({n:2},true);expect(h.retainedBytes).toBe(48*1024*1024+1024);expect(h.undo()?.n).toBe(0);expect(h.redo()?.n).toBe(2);console.log('CI316_ART_MEMORY_PASS');});
