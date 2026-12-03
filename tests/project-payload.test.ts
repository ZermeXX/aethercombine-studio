import {test,expect} from 'bun:test';
import {projectPayload} from '../src/utils/projectPayload';
const fixture={schemaVersion:1 as const,script:'Narration',seoScript:'SEO',thumbnailTitle:'Title',thumbnailBadge:'Badge',chapters:'00:00 Intro'};
test('payload projects only approved fields',()=>{expect(projectPayload({...fixture,apiKey:'fixture',nested:{token:'fixture'}})).toEqual(fixture);});
test('invalid payload is rejected',()=>{expect(()=>projectPayload({...fixture,script:42})).toThrow();expect(()=>projectPayload({...fixture,schemaVersion:2})).toThrow();});

const slot={slot_index:0,slot_id:'s1',title:'Act',asset_id:'a1',file_name:'clip.mp4',source_clip_duration_sec:10,internal_loop_crossfade_sec:1,slot_duration_sec:20,inserts:[{insert_id:'i1',asset_id:'a2',file_name:'insert.mp4',trigger_at_sec:2,duration_sec:3,transition_in:{type:'fade',duration_sec:1},transition_out:{type:'none',duration_sec:0}}],slot_transition_out:{type:'xfade',duration_sec:1}};
const audio={loudnorm_enabled:true,integrated_lufs:-14,true_peak_dbtp:-1.5,lra:11,e3_soft_attack_compressor:true,e3_max_peak_over_bed_db:6};
const production={fps:24,codec:'libx264',resolution:'4k',loopHours:3,scenes:[],timeline_slots:[slot],audio_mastering:audio};
test('timeline and mastering survive projection with nested allowlist',()=>{
 const p=projectPayload({...fixture,production:{...production,timeline_slots:[{...slot,apiKey:'fixture'}],audio_mastering:{...audio,token:'fixture'}}});
 expect(p.production?.timeline_slots).toEqual([slot]);
 expect(p.production?.audio_mastering).toEqual(audio);
});
test('invalid timeline transition and mastering values are rejected',()=>{
 expect(()=>projectPayload({...fixture,production:{...production,timeline_slots:[{...slot,slot_transition_out:{type:'invalid',duration_sec:1}}]}})).toThrow();
 expect(()=>projectPayload({...fixture,production:{...production,audio_mastering:{...audio,lra:NaN}}})).toThrow();
});

test('CI322 Badge Studio Pro settings survive scoped payload projection without unknown fields',()=>{
 const style={fill:'#f59e0b',text:'#ffffff',border:'#22ff00',opacity:73,borderWidth:4,iconId:'fingerprint',iconColor:'#00ffff',iconScalePct:125,label:'История',font:'serif',fontScale:110,radius:18,gradient:true,gradientEnd:'#123456',iconSide:'right'};
 const extra={id:'extra_fixture-a',label:'EXTRA A',position:'right',enabled:true};
 const A={badgeFillColor:'#f59e0b',badgeTextColor:'#0a0e18',badgeFillOpacityPct:80,badgeAppearances:{history:style,custom:{iconId:'none'},[extra.id]:{label:'Custom text',iconId:'atom'}},extraBadges:[extra]};
 const B={badgeFillColor:'#991b1b',badgeFillOpacityPct:30,badgeAppearances:{history:{label:'B',iconId:'crown'}},extraBadges:[]};
 const C={badgeFillColor:'#1d4ed8',badgeAppearances:{history:{font:'mono',iconSide:'left'}}};
 const p=projectPayload({...fixture,legacyExtras:{thumbnails:{A:{...A,badgeAppearances:{...A.badgeAppearances,history:{...style,token:'secret'},unknown:{label:'unapproved'}},extraBadges:[{...extra,apiKey:'secret'}]},B,C}}});
 expect(p.legacyExtras?.thumbnails).toEqual({A,B,C});
 expect(projectPayload(JSON.parse(JSON.stringify(p)))).toEqual(p);
 expect(JSON.stringify(p)).not.toContain('secret');
 expect(JSON.stringify(p)).not.toContain('unapproved');
});
test('CI322 rejects malformed badge settings and duplicate extra IDs',()=>{
 const check=(A:unknown)=>projectPayload({...fixture,legacyExtras:{thumbnails:{A}}});
 for(const style of [{iconId:'invalid'},{font:'invalid'},{iconSide:'invalid'},{fill:'url(example)'},{opacity:101},{radius:22},{iconScalePct:49},{fontScale:151},{borderWidth:-1},{label:'a'.repeat(81)}]){
  expect(()=>check({badgeAppearances:{history:style}})).toThrow();
 }
 const extra={id:'extra_same',label:'A',position:'left',enabled:true};
 expect(()=>check({extraBadges:[extra,extra]})).toThrow();
 expect(()=>check({extraBadges:Array.from({length:13},(_,i)=>({...extra,id:'extra_'+i}))})).toThrow();
 expect(()=>check({badgeFillOpacityPct:101})).toThrow();
 expect(()=>check({badgeFillColor:'red'})).toThrow();
});
