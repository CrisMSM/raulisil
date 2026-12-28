// Checks shortened and misspelt words with no AI. Run: node tests/sentences.js
global.window={};require('../words.js');require('../sentences.js');
const want={'drnk cld pls':'Could I have a cold drink, please?','cn i hve wtr':'Could I have some water, please?','i wnt t go hme':'I want to go home.','my hd hrts':'My head hurts.','im tird':'I am tired.','whr is th rmt cntrl':'Where is the remote control?','bst bsnss t by':'Best business to buy','i dnt undrstnd':"I don't understand.",'pls cls th crtns':'Please close the curtains.','my cat':'My cat','no water':'No water, thank you.','xyzzy':'Xyzzy','quero água':'Quero água'};
let bad=0;for(const [a,b] of Object.entries(want)){const got=window.sentences(a).picks[0];if(got!==b){bad++;console.log(`${a}: wanted "${b}", got "${got}"`)}}
console.log(bad?bad+' wrong':'sentences ok');process.exit(bad?1:0);
