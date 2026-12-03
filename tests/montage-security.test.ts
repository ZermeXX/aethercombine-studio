import {expect,test} from 'bun:test';
import {escapeStoryboardHtml,storyboardScriptString,storyboardStorageKey,createMontageOperation} from '../src/utils/montageSecurity';
const a='11111111-1111-4111-8111-111111111111', b='22222222-2222-4222-8222-222222222222';
test('HTML and inline script contexts preserve data without markup',()=>{
 const input='</script><img src=x onerror="alert(1)">&\u2028\u2029';
 expect(escapeStoryboardHtml(input)).not.toContain('<');
 const encoded=storyboardScriptString(input);
 expect(encoded).not.toMatch(/[<>&\u2028\u2029]/);
 expect(JSON.parse(encoded)).toBe(input);
 console.log('CI323_STORYBOARD_ESCAPE_PASS');
});
test('scope uses UUID and workspace, never title or legacy prefix',()=>{
 const first=storyboardStorageKey({workspaceId:'histoviva',projectId:a},b);
 expect(first).toBe(storyboardStorageKey({workspaceId:'histoviva',projectId:a},a));
 expect(first).not.toBe(storyboardStorageKey({workspaceId:'histoviva',projectId:b},a));
 expect(first).not.toBe(storyboardStorageKey({workspaceId:'the_whisker_trio',projectId:a},b));
 expect(storyboardStorageKey(undefined,a)).not.toBe(storyboardStorageKey(undefined,b));
 expect(()=>storyboardStorageKey({workspaceId:'histoviva',projectId:'same title'},a)).toThrow();
 console.log('CI323_STORYBOARD_SCOPE_PASS');
});
test('latest operation wins and cleanup is once only',()=>{
 const op=createMontageOperation();let released=0;
 const first=op.begin();op.attach(first,()=>released++);
 const second=op.begin();expect(released).toBe(1);expect(op.current(first)).toBe(false);
 op.attach(first,()=>released++);expect(released).toBe(2);
 op.attach(second,()=>released++);op.invalidate();op.invalidate();
 expect(released).toBe(3);expect(op.current(second)).toBe(false);
 console.log('CI323_ASYNC_LIFECYCLE_PASS');
});
