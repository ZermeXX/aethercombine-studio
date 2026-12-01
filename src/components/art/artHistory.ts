export class ArtHistory<T> {
 private past:T[]=[]; private future:T[]=[]; private present:T|null=null;
 constructor(private readonly bytes:(value:T)=>number,private readonly budget=64*1024*1024,private readonly limit=30,private readonly shared?: (value:T)=>readonly {key:object;bytes:number}[]){}
 reset(value:T){this.past=[];this.future=[];this.present=value;}
 record(value:T,merge=false){if(this.present!==null&&!merge)this.past.push(this.present);this.present=value;this.future=[];while(this.past.length&&(this.past.length>this.limit||this.retainedBytes>this.budget))this.past.shift();}
 get retainedBytes(){const values=[...this.past,...this.future,...(this.present===null?[]:[this.present])];const seen=new Set<object>();let total=0;for(const value of values){total+=this.bytes(value);for(const part of this.shared?.(value)??[]){if(!seen.has(part.key)){seen.add(part.key);total+=part.bytes;}}}return total;}
 get canUndo(){return this.past.length>0;}
 get canRedo(){return this.future.length>0;}
 undo():T|null{if(!this.canUndo||this.present===null)return null;this.future.push(this.present);this.present=this.past.pop()!;return this.present;}
 redo():T|null{if(!this.canRedo||this.present===null)return null;this.past.push(this.present);this.present=this.future.pop()!;return this.present;}
}
