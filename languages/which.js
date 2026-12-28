// People mix languages. If the words make no ready sentence in the app's language but do in the other one, use that one, and its voice.
window.sentencesIn={en:window.sentences,pt:window.sentencesPT};
window.sentences=text=>{const other=LANG==='pt'?'en':'pt',a=sentencesIn[LANG](text);if(!a.known){const b=sentencesIn[other](text);if(b.known||b.whole&&!a.whole)return{...b,lang:other}}return{...a,lang:LANG}};
