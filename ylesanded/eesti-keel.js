'use strict';
(() => {
  const ROUNDS = 8;
  const vowels = new Set('AEIOUÕÄÖÜ');
  const consonant = c => !vowels.has(c);
  const modes = {
    kaashaalikud: {title:'Kaashäälikukütt', mark:'A K S', intro:'Püüa sõnast kõik kaashäälikud!', rule:'Täishäälikud on A, E, I, O, U, Õ, Ä, Ö ja Ü. Koputa kõigile teistele tähtedele.', task:'Leia kõik kaashäälikud.'},
    uhendid: {title:'Ühendikütt', mark:'A ST A', intro:'Leia kaashäälikud, mis on sõnas kõrvuti.', rule:'Kaashäälikuühendis on kõrvuti vähemalt kaks erinevat kaashäälikut. Märgi kõik ühendi tähed. Kui ühendit pole, vali „Ühendit ei ole”.', task:'Leia kõik kaashäälikuühendid.'},
    esimene: {title:'Esimene kaashäälik', mark:'A → R', intro:'Leia sõnast kõige esimene kaashäälik.', rule:'Loe sõna vasakult paremale. Kui alguses on täishäälik, liigu edasi. Koputa esimesele kaashäälikule.', task:'Leia esimene kaashäälik.'},
    puuduvad: {title:'Sõnaparandaja', mark:'K _ T', intro:'Pane sõna uuesti kokku!', rule:'Loe vihjet ja vali kolmest vastusest õiged puuduvad tähed.', task:'Millised tähed on puudu?'}
  };
  const query = new URLSearchParams(location.search).get('mang');
  const mode = Object.hasOwn(modes, query) ? query : 'kaashaalikud';
  const config = modes[mode];
  const words = [
    'KALA EMA ISA ÕUN LUMI KOER KASS MAJA TUBA KÄSI SAI LIND ÕDE LILL KIVI SILD PÕLD UKS LEHT NÖÖP',
    'KARTUL KORSTEN ARBUUS PIRN KÕRVITS KIRSI PÄHKEL AHVEN KAELUS TRAKTOR KÜÜLIK SÕBER SÜGIS PÄIKE KELL ÄMBER ÕUNAD TALV MÄNG KÄRBES',
    'VIKERKAAR KOHVER MAASIKAS KÄNGURU KILPKONN KROKODILL PÕRAND VÄRSKE LINNUKE TREPP AKNALAUD ÕPILANE KÜLALINE LUMEMEMM JALGRATAS VÕISTLUS KINNAS KÜÜNLAJALG PUUVILI KRÕBE'
  ].map(s => s.split(' '));
  // Ühend peab sisaldama vähemalt kahte erinevat kaashäälikut.
  // Valitakse kogu järjestikuste kaashäälikute rühm, mitte ainult selle alamosa.
  function clusters(word) {
    const out = [];
    for (let i=0;i<word.length;) {
      if (!consonant(word[i])) {i++; continue;}
      let end=i+1;
      while(end<word.length && consonant(word[end])) end++;
      if(new Set(word.slice(i,end)).size>1) for(let j=i;j<end;j++) out.push(j);
      i=end;
    }
    return out;
  }
  // Sõna, puuduv lõik, vihje, kaks segajat. Vihje välistab muud tähenduslikud sõnad.
  const fills = [
    [
      ['KALA','K','Elab vees.','P','M'],['KOER','K','Haugub.','T','L'],['LUMI','L','Sajab talvel.','T','R'],
      ['MAJA','M','Selles elavad inimesed.','K','S'],['KÄSI','K','Sellel on sõrmed.','V','P'],
      ['KASS','SS','Ütleb näu.','LL','TT'],['LILL','LL','Kasvab aias ja õitseb.','NN','SS'],
      ['LIND','ND','Tal on tiivad ja suled.','NT','NG'],['SILD','LD','Viib üle jõe.','LT','ST'],
      ['UKS','KS','Seda avatakse tuppa minnes.','ST','TS'],['LEHT','HT','Kasvab puu oksal.','KT','ST'],
      ['NÖÖP','P','Sellega saab särgi kinni panna.','T','K']
    ],
    [
      ['KARTUL','RT','Seda mugulat saab keeta ja praadida.','RK','ST'],['KORSTEN','RST','Sealt tuleb suitsu.','RTS','RKS'],
      ['ARBUUS','RB','Suur roheline vili, seest punane.','RP','RK'],['PIRN','RN','Magus puuvili, mis on alt laiem.','RM','RL'],
      ['KÕRVITS','TS','Sellest tehakse sügisel laternaid.','KS','ST'],['PÄHKEL','HK','Sellel on kõva koor ja söödav tuum.','KT','SK'],
      ['TRAKTOR','TR','Suur põllutöömasin.','PR','KR'],['ÄMBER','MB','Sellega saab vett kanda.','MP','NB'],
      ['KÄRBES','RB','Putukas, kes piriseb ja lendab.','RP','RM'],['TALV','LV','Aastaaeg pärast sügist.','LM','LS'],
      ['MÄNG','NG','Sellega saab lõbusalt aega veeta.','NK','ND'],['AHVEN','HV','Kala, kellel on triibuline külg.','HT','KV']
    ],
    [
      ['VIKERKAAR','RK','Värviline kaar taevas pärast vihma.','KR','RT'],['KOHVER','HV','Sellesse pakitakse reisiriided.','HF','KV'],
      ['KÄNGURU','NG','Austraalia loom, kes hüppab.','NK','ND'],['KILPKONN','LPK','Loom, kellel on kilp seljas.','LKP','LTK'],
      ['KROKODILL','KR','Suur teravate hammastega roomaja.','PR','TR'],['PÕRAND','ND','Pinna osa, mille peal toas kõnnid.','NT','NG'],
      ['VÄRSKE','RSK','Mitte vana, näiteks äsja küpsetatud leib.','RKS','RTK'],['TREPP','TR','Selle kaudu saab teisele korrusele.','PR','KR'],
      ['AKNALAUD','KN','Akna all olev kitsas laud.','NK','KL'],['JALGRATAS','LGR','Kaherattaline sõiduvahend.','LKR','LRG'],
      ['VÕISTLUS','STL','Üritus, kus osalejad omavahel mõõtu võtavad.','SLT','SKL'],['KRÕBE','KR','Näiteks hästi krõmpsuv küpsis.','PR','TR']
    ]
  ];
  const $ = id => document.getElementById(id);
  const shuffle = arr => {
    const a = [...arr];
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  };
  const storage = {
    get(k, fallback){try{return JSON.parse(localStorage.getItem(k)) ?? fallback;}catch{return fallback;}},
    set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch{}}
  };
  function makeTask(entry){
    if(mode==='puuduvad'){
      const [word, answer, clue, ...wrong]=entry;
      return {word,answer,clue,options:shuffle([answer,...wrong]),start:word.indexOf(answer)};
    }
    const word=entry;
    const indexes=Array.from(word,(_,i)=>i).filter(i=>consonant(word[i]));
    return {word,answer:mode==='uhendid'?clusters(word):mode==='esimene'?indexes.slice(0,1):indexes};
  }
  function show(id){['start','game','end'].forEach(s=>$(s).classList.toggle('hidden',s!==id));window.scrollTo(0,0);}
  function hidden(id,on){$(id).classList.toggle('hidden',on);}
  function message(s){$('msg').textContent=s;}
  let S;
  const key=()=> 'eesti-keel-review-v1-'+mode+'-'+S.level;
  const saveReview=()=>storage.set(key(),[...S.due]);
  const wordOf=e=>Array.isArray(e)?e[0]:e;
  function start(){
    const level=Number(document.querySelector('input[name=level]:checked').value);
    const pool=shuffle(mode==='puuduvad'?fills[level]:words[level]);
    const valid=new Set(pool.map(wordOf));
    const saved=storage.get('eesti-keel-review-v1-'+mode+'-'+level,[]);
    const due=new Set(Array.isArray(saved)?saved.filter(w=>valid.has(w)):[]);
    S={level,pool,due,seen:new Map(),repeated:new Set(),missed:new Set(),round:0,done:0,first:0,sent:false};
    show('game');nextTask();
  }
  // Eesmärk: eksitud sõna ilmub hiljem uuesti, mitte kohe järgmisel ringil.
  // Varasemate mängude sõnad võetakse ette vaheldumisi uute sõnadega.
  function nextTask(){
    const available=S.pool.filter(e=>!S.seen.has(wordOf(e)));
    const owed=S.pool.filter(e=>{
      const w=wordOf(e), previous=S.seen.get(w);
      return S.due.has(w)&&!S.repeated.has(w)&&(previous===undefined||S.round-previous>=3);
    });
    let entry;
    if(owed.length && (S.round%2===0 || !available.length)) entry=owed[0];
    else entry=available[0] || owed[0] || S.pool.find(e=>wordOf(e)!==S.task?.word);
    const word=wordOf(entry);
    const repeating=S.due.has(word);
    if(S.seen.has(word)) S.repeated.add(word);
    S.seen.set(word,S.round);
    Object.assign(S,{task:makeTask(entry),selected:new Set(),choice:null,none:false,attempts:0,solved:false,hinted:false});
    $('round').textContent=(S.round+1)+'/'+ROUNDS;
    $('done').textContent=S.done+'/'+ROUNDS;
    $('task').textContent=config.task;
    hidden('repeat',!repeating);hidden('hint',false);$('hint').textContent='Näita vihjet';
    hidden('next',true);hidden('check',false);hidden('none',mode!=='uhendid');
    hidden('options',mode!=='puuduvad');hidden('clue',mode!=='puuduvad');
    $('clue').textContent=S.task.clue||'';
    message('');render();
  }
  function button(text,cls,pressed,action){
    const b=document.createElement('button');b.type='button';b.textContent=text;b.className=cls;
    b.setAttribute('aria-pressed',String(pressed));b.disabled=S.solved;b.onclick=action;return b;
  }
  function render(){
    const {word,answer,start}=S.task, fill=mode==='puuduvad';
    const letters=$('letters');letters.replaceChildren();
    for(let i=0;i<word.length;i++){
      if(fill){
        if(i>start&&i<start+answer.length) continue;
        const el=document.createElement('span');el.className='letter static';
        if(i===start){
          el.classList.add('blank');el.textContent=S.solved?answer:S.choice||'_'.repeat(answer.length);
          if(S.solved)el.classList.add('correct');
          el.setAttribute('aria-label',S.solved?answer:S.choice||'Puuduvad tähed');
        }else el.textContent=word[i];
        letters.append(el);continue;
      }
      const selected=S.selected.has(i);
      const b=button(word[i],'letter',selected,()=>{
        if(mode==='esimene'){S.selected.clear();S.selected.add(i);}
        else if(selected)S.selected.delete(i);else S.selected.add(i);
        S.none=false;render();letters.children[i].focus({preventScroll:true});
      });
      b.setAttribute('aria-label',word[i]+', '+(i+1)+'. täht');
      if(selected)b.classList.add('selected');
      if(S.solved&&answer.includes(i))b.classList.add('correct');
      if(S.hinted&&answer.includes(i))b.classList.add('hinted');
      letters.append(b);
    }
    const opts=$('options');opts.replaceChildren();
    if(fill)S.task.options.forEach((v,i)=>{
      const b=button(v,'btn',v===S.choice,()=>{S.choice=v;render();opts.children[i].focus({preventScroll:true});});
      if(v===S.choice)b.classList.add('selected');
      if(v===answer&&S.solved)b.classList.add('correct');
      if(v===answer&&S.hinted)b.classList.add('hinted');
      opts.append(b);
    });
    $('none').classList.toggle('selected',S.none);
    $('none').classList.toggle('correct',S.solved&&S.none);
    $('none').classList.toggle('hinted',S.hinted&&!answer.length);
    $('none').setAttribute('aria-pressed',String(S.none));$('none').disabled=S.solved;
    $('check').disabled=S.solved||!(fill?S.choice:S.selected.size||S.none);
  }
  function check(){
    if(S.solved||$('check').disabled)return;
    const {answer,word}=S.task;
    const ok=mode==='puuduvad'?S.choice===answer:
      (answer.length===0?S.none:!S.none&&answer.length===S.selected.size&&answer.every(i=>S.selected.has(i)));
    if(!ok){
      S.attempts++;S.missed.add(word);S.due.add(word);saveReview();
      message('Proovi veel! Võta rahulikult.');return;
    }
    S.solved=true;S.done++;
    if(!S.attempts){S.first++;S.due.delete(word);saveReview();}
    message('Tubli! '+(mode==='puuduvad'?word+' on õigesti kirjutatud.':'Õige vastus! ⭐'));
    $('done').textContent=S.done+'/'+ROUNDS;
    hidden('check',true);hidden('hint',true);hidden('next',false);
    $('next').textContent=S.round+1===ROUNDS?'Vaata tulemust ▶':'Järgmine ▶';
    render();$('next').focus({preventScroll:true});
  }
  function hint(){
    if(S.solved||S.hinted)return;
    S.hinted=true;S.attempts++;S.missed.add(S.task.word);S.due.add(S.task.word);saveReview();
    const empty=mode==='uhendid'&&!S.task.answer.length;
    message(empty?'Selles sõnas ei ole kaashäälikuühendit.':'Vihje: vaata sinise äärega vastust.');
    hidden('hint',true);render();
  }
  function report(status){
    if(!S||S.sent||!window.saadaTulemus||!S.done)return;
    S.sent=true;
    window.saadaTulemus(config.title+' tehtud', ['Ülesandeid tehtud: '+S.done+'/'+ROUNDS,'Esimese katsega: '+S.first+'/'+S.done,'Raskusaste: '+['Lihtne','Keskmine','Keerukam'][S.level],S.missed.size?'Kordamiseks: '+[...S.missed].join(', '):'Kõik õigesti!',status].join('\n'));
  }
  function end(){
    $('endTitle').textContent=S.done?'Tubli!':'Hea, et proovisid!';
    $('score').textContent=S.done+'/'+ROUNDS;
    $('result').textContent=S.done?'Esimese katsega õigesti: '+S.first+'/'+S.done+'.':'Võid igal ajal uuesti proovida.';
    $('review').textContent=S.due.size?'Kordamiseks jäid: '+[...S.due].join(', ')+'. Neid kohtad järgmises mängus taas.':'Kordamiseks sõnu ei jäänud.';
    report(S.done===ROUNDS?'Kõik tehtud':'Lõpetas ise');show('end');
  }
  document.title=config.title;
  $('title').textContent=config.title;$('mark').textContent=config.mark;
  $('intro').textContent=config.intro;$('rule').textContent=config.rule;
  $('play').onclick=start;$('again').onclick=start;$('levels').onclick=()=>show('start');
  $('check').onclick=check;$('hint').onclick=hint;$('quit').onclick=end;
  $('next').onclick=()=>{if(!S.solved)return;S.round++;if(S.round===ROUNDS)end();else nextTask();};
  $('none').onclick=()=>{if(!S.solved){S.none=!S.none;S.selected.clear();render();}};
  window.addEventListener('pagehide',()=>{if(!$('game').classList.contains('hidden'))report('Jäi pooleli');});
})();
