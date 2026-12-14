const $=s=>document.querySelector(s);
const content=window.TENBINKAN_CONTENT;
const suspects=['사이카 시오리','기모토 케이','소일','츠네유키 다카미','하야카와 히데토','무야마 마미','리쿠다 르네','위의 ①~⑦ 이외'];
const locations=['홀 1층','상사실','천칭의 왼쪽 (타고 내리는 쪽)','천칭의 오른쪽 (마네킹이 있는 쪽)','상판실 아래','다이닝룸','숙박동 1층','숙박동 2층','다락방 (숙박동 3층)'];
// 웹게임 전용 가상 퍼즐 번호. 실제 장치와 연결되지 않음.
const GAME_ONLY_CODE='49979';
let first=null,second=null,currentScene=null,selectedLocation=null,enteredCode='';
let missionDeadline=0,missionTimerId=null;
function show(id){document.querySelectorAll('.screen').forEach(x=>x.classList.remove('active'));$('#'+id).classList.add('active');window.scrollTo({top:0,behavior:'smooth'});}
function choices(target,fn){const c=$(target);c.innerHTML='';suspects.forEach((name,i)=>{const b=document.createElement('button');b.className='choice';b.innerHTML=`<span class="num">${i+1}</span><span>${name}<small>3표 이상으로 단독 최다 득표</small></span>`;b.addEventListener('click',()=>fn(i+1));c.appendChild(b);});}
const speakerColors=[
  {names:['사이카 시오리','사이카'],color:'pc1'},
  {names:['기모토 케이','기모토'],color:'pc2'},
  {names:['소일'],color:'pc3'},
  {names:['츠네유키 다카미','츠네유키'],color:'pc4'},
  {names:['하야카와 히데토','하야카와'],color:'pc5'},
  {names:['무야마 마미','무야마'],color:'pc6'},
  {names:['리쿠다 르네','리쿠다'],color:'pc7'}
];
function escapeHTML(value){return value.replace(/[&<>\"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[ch]));}
function colorizeInlineNames(text){let out=escapeHTML(text);for(const group of speakerColors){for(const name of group.names){out=out.replaceAll(name,'<span class=\"speaker-name '+group.color+'\">'+escapeHTML(name)+'</span>');}}return out;}
function colorizeDialogue(text){
  return text.split('\n').map(line=>{
    // 대사 라벨은 줄 첫머리의 "캐릭터 이름:"만 색칠하고 본문은 원래 색을 유지한다.
    const match=line.match(/^(\s*)([^:：\n]{1,24}?)(\s*[:：])(?=\s|“|「|"|$)/);
    if(!match)return escapeHTML(line);
    const speaker=match[2].trim();
    const normalized=speaker.replace(/\s+/g,'');
    const group=speakerColors.find(item=>item.names.some(name=>name.replace(/\s+/g,'')===normalized));
    if(!group)return escapeHTML(line);
    return escapeHTML(match[1])+'<span class="speaker-name '+group.color+'">'+escapeHTML(speaker)+'</span>'+escapeHTML(match[3])+escapeHTML(line.slice(match[0].length));
  }).join('\n');
}
function openScene(scene){currentScene=scene;$('#readerKicker').textContent='SCENE '+scene;$('#readerTitle').textContent='シーン '+scene+' · 장면 '+scene;$('#sceneCombo').textContent='원본 사이트 분기 조합: '+(content.sceneCombos[scene]||'');$('#readerText').innerHTML=colorizeDialogue(content.scenes[scene]||'이 장면의 한국어 원문을 확인할 수 없습니다.');$('#readerPrev').disabled=true;$('#readerPage').textContent='1 / 1';show('reader');}
choices('#vote1Choices',n=>{first=n;show('vote2');});
choices('#vote2Choices',n=>{second=n;const scene=content.sceneMap[first][second-1];openScene(scene);});
$('#start').addEventListener('click',()=>{first=null;second=null;selectedLocation=null;enteredCode='';show('vote1');});
$('#backVote1').addEventListener('click',()=>show('vote1'));
$('#readerPrev').addEventListener('click',()=>{});
$('#readerNext').addEventListener('click',()=>show('missionIntro'));
$('#toResults').addEventListener('click',()=>show('missionIntro'));
$('#showAllScenes').addEventListener('click',()=>show('sceneList'));
$('#showResults').addEventListener('click',()=>show('results'));
$('#backResults').addEventListener('click',()=>show('results'));
document.querySelectorAll('[data-home]').forEach(b=>b.addEventListener('click',()=>show('home')));
const sceneMenu=$('#sceneMenu');Object.keys(content.scenes).sort().forEach(s=>{const b=document.createElement('button');b.textContent=`Scene ${s} · ${content.sceneCombos[s]||''}`;b.addEventListener('click',()=>openScene(s));sceneMenu.appendChild(b);});
const results=[['outside','선택한 장소가 정답이 아닌 경우'],['success','마지막 임무가 성공한 경우'],['failure','마지막 임무가 실패한 경우']];
const resultMenu=$('#resultMenu');results.forEach(([key,label])=>{const b=document.createElement('button');b.textContent=label+' →';b.addEventListener('click',()=>showEnding(key,label));resultMenu.appendChild(b);});
function stopMissionTimer(){if(missionTimerId!==null){clearInterval(missionTimerId);missionTimerId=null;}}
function showEnding(key,label){stopMissionTimer();$('#resultTitle').textContent=label;$('#resultText').textContent=content.results[key];if(key==='success'){$('#resultTitle').textContent='최종 인증 성공 · 가상 장치 해제 완료';$('#resultText').textContent=`인증번호가 확인되었습니다.\n\n패널의 표시등이 안정적인 초록빛으로 바뀌고, 가상 장치가 안전하게 정지되었다는 안내가 나타난다.\n\n사이카 시오리와 리쿠다 르네는 임무가 성공적으로 끝났음을 확인하고 모두에게 상황을 알렸다. 이제 천칭관을 떠날 수 있다.\n\n${content.results.success}`;}show('resultReader');}
function updateMissionTimer(){const left=Math.max(0,missionDeadline-Date.now());const sec=Math.ceil(left/1000);const display=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');['missionTimer','keypadTimer','countdownStartTimer'].forEach(id=>{const el=$('#'+id);if(el)el.textContent=display;});if(left<=0){stopMissionTimer();showEnding('failure','시간 초과 · 마지막 임무 실패');}}
function startMissionTimer(){stopMissionTimer();missionDeadline=Date.now()+5*60*1000;updateMissionTimer();missionTimerId=setInterval(updateMissionTimer,250);}
function startMission(){selectedLocation=null;enteredCode='';buildLocations();startMissionTimer();$('#beginMission').textContent='장소 선택으로 이동 →';$('#beginMission').dataset.started='true';$('#countdownStartIntro').textContent='제한 시간이 진행 중입니다. 준비가 끝나면 장소 선택으로 이동하세요. 장소 선택과 키패드 입력 중에도 카운트다운은 계속됩니다.';}
$('#toMissionCountdown').addEventListener('click',()=>{show('missionCountdown');});
$('#beginMission').addEventListener('click',()=>{if($('#beginMission').dataset.started==='true'){if(Date.now()>=missionDeadline){updateMissionTimer();return;}selectedLocation=null;enteredCode='';buildLocations();show('mission');}else{startMission();}});
function buildLocations(){const c=$('#locationChoices');c.innerHTML='';locations.forEach((v,i)=>{const b=document.createElement('button');b.type='button';b.className='choice';b.dataset.location=String(i+1);b.innerHTML=`<span class="num">${String(i+1).padStart(2,'0')}</span><span>${v}</span>`;b.addEventListener('click',()=>{c.querySelectorAll('.choice').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');selectedLocation=i+1;$('#missionError').textContent='';});c.appendChild(b);});}
$('#locationSubmit').addEventListener('click',()=>{if(Date.now()>=missionDeadline){updateMissionTimer();return;}if(!selectedLocation){$('#missionError').textContent='장소를 먼저 선택해 주세요.';return;}if(selectedLocation!==4){showEnding('outside','선택한 장소가 정답이 아닌 경우');return;}enteredCode='';renderKeypad();show('keypad');});
$('#missionBack').addEventListener('click',()=>{stopMissionTimer();show('missionIntro');});
function renderKeypad(){const display=enteredCode.padEnd(5,'_').split('').join(' ');$('#keypadDisplay').textContent=display;$('#keypadError').textContent='';}
const keypad=$('#keypadButtons');for(let n=1;n<=9;n++){const b=document.createElement('button');b.type='button';b.className='key';b.textContent=String(n);b.addEventListener('click',()=>appendDigit(String(n)));keypad.appendChild(b);}const zero=document.createElement('button');zero.type='button';zero.className='key zero';zero.textContent='0';zero.addEventListener('click',()=>appendDigit('0'));keypad.appendChild(zero);
function appendDigit(n){if(enteredCode.length<5){enteredCode+=n;renderKeypad();}}
$('#keypadClear').addEventListener('click',()=>{enteredCode='';renderKeypad();});
$('#keypadBack').addEventListener('click',()=>{enteredCode=enteredCode.slice(0,-1);renderKeypad();});
$('#keypadSubmit').addEventListener('click',()=>{if(Date.now()>=missionDeadline){updateMissionTimer();return;}if(enteredCode.length!==5){$('#keypadError').textContent='5자리 숫자를 모두 입력해 주세요.';return;}if(enteredCode===GAME_ONLY_CODE){showEnding('success','마지막 임무 성공');}else{showEnding('failure','마지막 임무 실패');}});
$('#homeLink').addEventListener('click',e=>{e.preventDefault();show('home');});

// 개별 엔딩 판정 및 원문 페이지 연결
const endingDefs=[
 {id:'saika',name:'사이카 시오리',fields:[['goal','개인 목표','달성','미달'],['prize','상금 목표','달성','미달']]},
 {id:'soyl',name:'소일',fields:[['goal','개인 목표','달성','미달'],['prize','상금 목표','달성','미달']]},
 {id:'keimoto',name:'기모토 케이',fields:[['vote','야네 살해 범인 투표 및 밀실 트릭','기모토 3표 이상 단독 최다 득표 + 트릭 해명','그 외'],['goal','개인 목표','달성','미달'],['prize','상금 목표','달성','미달']]},
 {id:'muyama',name:'무야마 마미',fields:[['vote','아카네 살해 범인 투표 및 방 교체 트릭','무야마 3표 이상 단독 최다 득표 + 트릭 해명','그 외'],['goal','개인 목표','달성','미달'],['prize','상금 목표','달성','미달']]},
 {id:'hayakawa',name:'하야카와 히데토',fields:[['goal','개인 목표','달성','미달']]},
 {id:'rene',name:'리쿠다 르네',fields:[['identified','그림자 주최자로 특정한 인원','2명 이하','3명 이상'],['mission','마지막 임무 결과','가상 키패드 인증 성공','가상 키패드 인증 실패']]},
 {id:'tsuneyuki',name:'츠네유키 다카미',fields:[['goal','개인 목표','달성','미달'],['prize','상금 목표','달성','미달']]}
];
let endingQueue=[],endingIndex=0;
function buildEndingForms(){const root=$('#endingForms');root.innerHTML='';endingDefs.forEach(def=>{const card=document.createElement('div');card.className='ending-form-card';const h=document.createElement('h3');h.textContent=def.name;card.appendChild(h);def.fields.forEach(([key,label,a,b])=>{const wrap=document.createElement('label');wrap.className='ending-field';const title=document.createElement('span');title.textContent=label;const sel=document.createElement('select');sel.dataset.character=def.id;sel.dataset.field=key;sel.innerHTML='<option value="">선택하세요</option><option value="1">'+a+'</option><option value="2">'+b+'</option>';wrap.append(title,sel);card.appendChild(wrap);});root.appendChild(card);});}
buildEndingForms();
$('#openIndividualEndings')?.addEventListener('click',()=>show('individualEndings'));
function valsFor(id){const v={};document.querySelectorAll('select[data-character="'+id+'"]').forEach(s=>v[s.dataset.field]=s.value);return v;}
function option2(a,b){return (a==='1'?(b==='1'?1:2):(b==='1'?3:4));}
$('#showIndividualResults')?.addEventListener('click',()=>{
 const v={};for(const d of endingDefs){v[d.id]=valsFor(d.id);if(Object.values(v[d.id]).some(x=>!x)){alert(d.name+'의 모든 판정 항목을 선택해 주세요.');return;}}
 const combos=[
  {name:'사이카 시오리 & 소일',src:'saika',key:option2(v.saika.goal,v.saika.prize)+'-'+option2(v.soyl.goal,v.soyl.prize)},
  {name:'기모토 케이',src:'keimoto',key:(v.keimoto.vote==='1'?'1':'2')+'-'+option2(v.keimoto.goal,v.keimoto.prize)},
  {name:'무야마 마미 & 하야카와 히데토',src:'muyama',key:(v.muyama.vote==='1'?'1':'2')+'-'+option2(v.muyama.goal,v.muyama.prize)+'-'+(v.hayakawa.goal==='1'?'1':'2')},
  {name:'리쿠다 르네 & 츠네유키 다카미',src:'rene',key:(v.rene.identified==='1'?'1':'3')+'-'+(v.rene.mission==='1'?'1':'2')+'-'+''}
 ];
 // 르네 PDF는 르네의 4분기 × 츠네유키의 4분기 조합으로 구성
 const reneOption=v.rene.identified==='1'?(v.rene.mission==='1'?'1':'2'):(v.rene.mission==='1'?'3':'4');combos[3].key=reneOption+'-'+option2(v.tsuneyuki.goal,v.tsuneyuki.prize);
 endingQueue=[];for(const c of combos){const text=window.TENBINKAN_INDIVIDUAL_ENDINGS?.[c.src]?.[c.key];if(!text){alert(c.name+'의 해당 분기 원문을 찾을 수 없습니다: '+c.key);return;}endingQueue.push({name:c.name,text});}
 endingIndex=0;renderIndividualEnding();show('individualReader');
});
function renderIndividualEnding(){const item=endingQueue[endingIndex];$('#individualTitle').innerHTML=colorizeInlineNames(item.name)+' · 개별 엔딩';$('#individualText').innerHTML=colorizeDialogue(item.text);$('#individualPrev').disabled=endingIndex===0;$('#individualNext').disabled=endingIndex===endingQueue.length-1;}
$('#individualPrev')?.addEventListener('click',()=>{if(endingIndex>0){endingIndex--;renderIndividualEnding();}});$('#individualNext')?.addEventListener('click',()=>{if(endingIndex<endingQueue.length-1){endingIndex++;renderIndividualEnding();}});$('#backIndividualForm')?.addEventListener('click',()=>show('individualEndings'));
