import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {VoiceStudioView} from '../src/components/VoiceStudioView';
function Fixture(){
 const [project,setProject]=useState('A');
 const [script,setScript]=useState('');
 const [events,setEvents]=useState<string[]>([]);
 return <><button onClick={()=>{setProject('B');setScript('');}}>Switch test project</button><output aria-label="Test publications">{events.join('|')}</output><VoiceStudioView key={project} initialPreferences={{activeEngine:'edgetts',selectedLang:'English US',selectedGender:'all'}} scriptText={script} onScriptTextChange={setScript} onNotify={()=>{}} onMasterVoiceoverReady={(name)=>setEvents(old=>[...old,project+':'+name])}/></>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
