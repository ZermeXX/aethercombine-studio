import {validAssetDimensions} from './visualAssets';
export function inspectHeader(bytes:Uint8Array,mime:string):[number,number]{
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const tag=(p:number,n:number)=>String.fromCharCode(...bytes.subarray(p,p+n));
 const check=(w:number,h:number):[number,number]=>{if(!validAssetDimensions(w,h))throw new Error('dimensions');return [w,h];};
 if(mime==='image/png'&&bytes.length>=33&&tag(0,8)==='\x89PNG\r\n\x1a\n'&&v.getUint32(8)===13&&tag(12,4)==='IHDR')return check(v.getUint32(16),v.getUint32(20));
 if(mime==='image/jpeg'&&bytes[0]===255&&bytes[1]===216){
  let p=2;while(p+4<=bytes.length){if(bytes[p++]!==255)break;while(bytes[p]===255)p++;const marker=bytes[p++];if(marker===218||marker===217||p+2>bytes.length)break;const n=v.getUint16(p);if(n<2||p+n>bytes.length)break;
  if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(marker)&&n>=8)return check(v.getUint16(p+5),v.getUint16(p+3));p+=n;}
 }
 if(mime==='image/webp'&&bytes.length>=30&&tag(0,4)==='RIFF'&&tag(8,4)==='WEBP'){
  const kind=tag(12,4);const n=v.getUint32(16,true);
  if(kind==='VP8X'&&n===10){if(bytes[20]&2)throw new Error('animated webp');return check(1+bytes[24]+256*bytes[25]+65536*bytes[26],1+bytes[27]+256*bytes[28]+65536*bytes[29]);}
  if(kind==='VP8 '&&n>=10&&tag(23,3)==='\x9d\x01\x2a')return check(v.getUint16(26,true)&16383,v.getUint16(28,true)&16383);
  if(kind==='VP8L'&&n>=5&&bytes[20]===47){const x=v.getUint32(21,true);return check(1+(x&16383),1+((x>>>14)&16383));}
 }
 throw new Error('invalid image header');
}
