// Portuguese typed in English mode, and English in Portuguese mode, must be understood without switching. Run: node tests/which-language.js
global.window=global;require('../words.js');require('../sentences.js');require('../languages/sentences-pt.js');require('../languages/which.js');
const fs=require('fs'),wants=f=>Object.entries(eval('({'+fs.readFileSync(__dirname+'/'+f,'utf8').match(/const want=\{([\s\S]*?)\};\n/)[1]+'})'));
let bad=0;const check=(lang,list,full)=>{global.LANG=lang;let ok=0;for(const [a,b] of list){const r=sentences(a);if(r.picks[0]===b)ok++;else if(full){bad++;console.log(lang,a,'=>',r.picks[0],'| wanted',b)}}console.log(`app in ${lang}: ${ok} of ${list.length}`)};
check('en',wants('sentences.js'),1);check('pt',wants('sentences-pt.js'),1);
check('en',Object.entries({'tnh fm':'Tenho fome.','a qy hrs e lmc':'A que horas é o almoço?','a qu hrs e jntr':'A que horas é o jantar?','thn sd':'Tenho sede.','tng sd':'Tenho sede.','eu thno fm':'Tenho fome.','qr ir cs bhn':'Preciso de ir à casa de banho, por favor.','qr aga pf':'Quero água, por favor.','n cnsg drmr':'Não consigo dormir.','dr cbc':'Dói-me a cabeça.','tou cnsd':'Estou cansado.','ajuda':'Ajuda-me, por favor.','tenho fome':'Tenho fome.'}),1);
check('pt',Object.entries({'i m hgry':'I am hungry.','i am tired':'I am tired.','drnk cld pls':'Could I have a cold drink, please?'}),1);
check('en',wants('sentences-pt.js'));check('pt',wants('sentences.js'));process.exit(bad?1:0);
