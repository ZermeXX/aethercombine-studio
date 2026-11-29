import { test, expect } from 'bun:test';
import { classifyVoiceLanguage, matchesStrictVoice, type StudioVoiceItem } from '../src/components/VoiceStudioView';

test('language classification never confuses Ukrainian with British English', () => {
  expect(classifyVoiceLanguage({language:'uk'})).toBe('Українська');
  expect(classifyVoiceLanguage({language:'en',accent:'british'})).toBe('English UK');
  expect(classifyVoiceLanguage({language:'en-US'})).toBe('English US');
  expect(classifyVoiceLanguage({language:'en'})).toBe('unknown');
  expect(classifyVoiceLanguage({accent:'american'})).toBe('unknown');
  expect(classifyVoiceLanguage({})).toBe('unknown');
});
test('strict filters exclude unknown or mismatched metadata and accept verified languages', () => {
  const voice: StudioVoiceItem = {id:'fixture',name:'Fixture',provider:'elevenlabs',language:'Українська',gender:'female',description:'',verifiedLanguages:['Deutsch']};
  expect(matchesStrictVoice(voice,'English UK','all')).toBeFalsy();
  expect(matchesStrictVoice(voice,'Українська','male')).toBeFalsy();
  expect(matchesStrictVoice(voice,'Deutsch','female')).toBe(true);
  const unknown: StudioVoiceItem = {...voice,language:'unknown',gender:'universal',verifiedLanguages:[]};
  expect(matchesStrictVoice(unknown,'English US','all')).toBeFalsy();
  expect(matchesStrictVoice(unknown,'all','female')).toBeFalsy();
  expect(matchesStrictVoice(unknown,'all','all')).toBe(true);
});
