import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source = file => readFileSync(new URL('../web/'+file,import.meta.url),'utf8');
const dictionary = source('i18n.js').split('const languages')[0];
const labels = runInNewContext(dictionary+';translations');

test('El acceso a la cuenta y el inicio de entrenamiento tienen textos distintos', () => {
  const keys = [...dictionary.matchAll(/^  "([^"]+)":/gm)].map(match=>match[1]);
  assert.equal(new Set(keys).size,keys.length);
  for (let i=0;i<3;i++) {
    assert.notEqual(labels['Iniciar sesión'][i],labels['Iniciar entrenamiento'][i]);
  }
  const {version} = JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
  assert.ok(source('index.html').includes('id="app-version">Web '+version+'</output>'));
});

test('Despertar rota todos los ejercicios y mantiene 5 o 10 minutos con pausas', () => {
  const app = source('app.js');
  const preset = app.slice(app.indexOf('function presetExercises()'),app.indexOf('function resetMorning('));
  const {banks,steps} = runInNewContext(source('exercise-data.js')+'\n'+preset+`
    let settings,variation;
    const mode='preset', today=()=>'2026-12-20';
    ({banks:despertarPools,steps:(config,n)=>{settings=config;variation=n;return morningSteps();}})
  `);
  for (const [morningMode,bank] of Object.entries(banks)) {
    for (const length of [300,600]) {
      const seen = new Set();
      for (let i=0;i<bank.blocks[0].length;i++) {
        const items=steps({morningMode,length},i);
        assert.equal(items.reduce((t,item)=>t+item.seconds,0)+15*(items.length-1),length);
        for (const item of items) {
          assert.ok(!seen.has(item.name),item.name);
          seen.add(item.name);
          for (const key of [item.name,item.gear,item.detail.replace(/^\d+ seg(?:\/lado)?\s*•\s*/,'')].filter(key=>key && key!=='—'))
            assert.equal(labels[key]?.filter(Boolean).length,3,key);
        }
      }
    }
  }
});
