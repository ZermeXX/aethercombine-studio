import {test,expect} from 'bun:test';
import {pushMaskSnapshot,popMaskSnapshot,MASK_HISTORY_LIMIT} from '../src/components/art/maskHistory';
test('CI313 mask snapshots isolate mutable buffers',()=>{
 const mask=new Uint8ClampedArray([255,128,0]);
 const history=pushMaskSnapshot([],mask);
 mask[0]=0;
 expect(Array.from(history[0])).toEqual([255,128,0]);
 const restored=popMaskSnapshot(history)!;
 restored.mask[1]=0;
 expect(history[0][1]).toBe(128);
 expect(restored.history).toEqual([]);
});
test('CI313 mask history retains last fifteen entries and restores LIFO',()=>{
 let history:Uint8ClampedArray[]=[];
 for(let i=0;i<20;i++)history=pushMaskSnapshot(history,new Uint8ClampedArray([i]));
 expect(history.length).toBe(MASK_HISTORY_LIMIT);
 expect(history[0][0]).toBe(5);
 for(let i=19;i>=5;i--){const restored=popMaskSnapshot(history)!;expect(restored.mask[0]).toBe(i);history=restored.history;}
 expect(popMaskSnapshot(history)).toBeNull();
 console.log('CI313_ART_MASK_HISTORY_PASS');
});
