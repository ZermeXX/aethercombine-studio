import { isWorkspaceId } from '../design-system/workspaces';
import type { ProjectScope } from './workspaceProjectContext';

export function escapeStoryboardHtml(value: string): string {
  return value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
export function storyboardScriptString(value: string): string {
  return JSON.stringify(value).replace(/[<>&\u2028\u2029]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
}
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function storyboardStorageKey(scope: ProjectScope | undefined, exportId: string): string {
  if(scope) {
    if(!isWorkspaceId(scope.workspaceId)||!uuid.test(scope.projectId)) throw new Error('Invalid storyboard project scope');
    return 'nexus_sb_v2:'+scope.workspaceId+':'+scope.projectId.toLowerCase();
  }
  if(!uuid.test(exportId)) throw new Error('Invalid storyboard export identity');
  return 'nexus_sb_v2:legacy:'+exportId.toLowerCase();
}
/** Latest operation wins; invalidation also releases registered resources. */
export function createMontageOperation() {
  let version=0, cleanup: (()=>void)|undefined;
  const invalidate=()=>{version++;const release=cleanup;cleanup=undefined;release?.();};
  return {
    begin(){invalidate();return version;},
    current(ticket:number){return ticket===version;},
    attach(ticket:number,release:()=>void){if(ticket!==version){release();return;}cleanup=release;},
    invalidate
  };
}
export const MAX_SCENARIO_BYTES=8*1024*1024;
