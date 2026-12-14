const $=s=>document.querySelector(s);
const content=window.TENBINKAN_CONTENT;
const suspects=['사이카 시오리','기모토 케이','소일','츠네유키 다카미','하야카와 히데토','무야마 마미','리쿠다 르네','위의 ①~⑦ 이외'];
const locations=['홀 1층','상사실','천칭의 왼쪽 (타고 내리는 쪽)','천칭의 오른쪽 (마네킹이 있는 쪽)','상판실 아래','다이닝룸','숙박동 1층','숙박동 2층','다락방 (숙박동 3층)'];
// 웹게임 전용 가상 퍼즐 번호. 실제 장치와 연결되지 않음.
const GAME_ONLY_CODE='16088';
let first=null,second=null,currentScene=null,selectedLocation=null,enteredCode='';
function show(id){document.querySelectorAll('.screen').forEach(x=>x.classList.remove('active'));$('#'+id).classList.add('active');window.scrollTo({top:0,behavior:'smooth'});}
function choices(target,fn){const c=$(target);c.innerHTML='';suspects.forEach((name,i)=>{const b=document.createElement('button');b.className='choice';b.innerHTML=`<span class="num">${i+1}</span><span>${name}<small>3표 이상으로 단독 최다 득표</small></span>`;b.addEventListener('click',()=>fn(i+1));c.appendChild(b);});}
function openScene(scene){currentScene=scene;$('#readerKicker').textContent='SCENE '+scene;$('#readerTitle').textContent='シーン '+scene+' · 장면 '+scene;$('#sceneCombo').textContent='원본 사이트 분기 조합: '+(content.sceneCombos[scene]||'');$('#readerText').textContent=content.scenes[scene]||'이 장면의 한국어 원문을 확인할 수 없습니다.';$('#readerPrev').disabled=true;$('#readerPage').textContent='1 / 1';show('reader');}
choices('#vote1Choices',n=>{first=n;show('vote2');});
choices('#vote2Choices',n=>{second=n;const scene=content.sceneMap[first][second-1];openScene(scene);});
$('#start').addEventListener('click',()=>{first=null;second=null;selectedLocation=null;enteredCode='';show('vote1');});
$('#backVote1').addEventListener('click',()=>show('vote1'));
$('#readerPrev').addEventListener('click',()=>{});
$('#readerNext').addEventListener('click',startMission);
$('#toResults').addEventListener('click',startMission);
$('#showAllScenes').addEventListener('click',()=>show('sceneList'));
$('#showResults').addEventListener('click',()=>show('results'));
$('#backResults').addEventListener('click',()=>show('results'));
document.querySelectorAll('[data-home]').forEach(b=>b.addEventListener('click',()=>show('home')));
const sceneMenu=$('#sceneMenu');Object.keys(content.scenes).sort().forEach(s=>{const b=document.createElement('button');b.textContent=`Scene ${s} · ${content.sceneCombos[s]||''}`;b.addEventListener('click',()=>openScene(s));sceneMenu.appendChild(b);});
const results=[['outside','선택한 장소가 정답이 아닌 경우'],['success','마지막 임무가 성공한 경우'],['failure','마지막 임무가 실패한 경우']];
const resultMenu=$('#resultMenu');results.forEach(([key,label])=>{const b=document.createElement('button');b.textContent=label+' →';b.addEventListener('click',()=>showEnding(key,label));resultMenu.appendChild(b);});
function showEnding(key,label){$('#resultTitle').textContent=label;$('#resultText').textContent=content.results[key];show('resultReader');}
function startMission(){selectedLocation=null;enteredCode='';buildLocations();show('mission');}
function buildLocations(){const c=$('#locationChoices');c.innerHTML='';locations.forEach((v,i)=>{const b=document.createElement('button');b.type='button';b.className='choice';b.dataset.location=String(i+1);b.innerHTML=`<span class="num">${String(i+1).padStart(2,'0')}</span><span>${v}</span>`;b.addEventListener('click',()=>{c.querySelectorAll('.choice').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');selectedLocation=i+1;$('#missionError').textContent='';});c.appendChild(b);});}
$('#locationSubmit').addEventListener('click',()=>{if(!selectedLocation){$('#missionError').textContent='장소를 먼저 선택해 주세요.';return;}if(selectedLocation!==4){showEnding('outside','선택한 장소가 정답이 아닌 경우');return;}enteredCode='';renderKeypad();show('keypad');});
$('#missionBack').addEventListener('click',()=>show('reader'));
function renderKeypad(){const display=enteredCode.padEnd(5,'_').split('').join(' ');$('#keypadDisplay').textContent=display;$('#keypadError').textContent='';}
const keypad=$('#keypadButtons');for(let n=1;n<=9;n++){const b=document.createElement('button');b.type='button';b.className='key';b.textContent=String(n);b.addEventListener('click',()=>appendDigit(String(n)));keypad.appendChild(b);}const zero=document.createElement('button');zero.type='button';zero.className='key zero';zero.textContent='0';zero.addEventListener('click',()=>appendDigit('0'));keypad.appendChild(zero);
function appendDigit(n){if(enteredCode.length<5){enteredCode+=n;renderKeypad();}}
$('#keypadClear').addEventListener('click',()=>{enteredCode='';renderKeypad();});
$('#keypadBack').addEventListener('click',()=>{enteredCode=enteredCode.slice(0,-1);renderKeypad();});
$('#keypadSubmit').addEventListener('click',()=>{if(enteredCode.length!==5){$('#keypadError').textContent='5자리 숫자를 모두 입력해 주세요.';return;}if(enteredCode===GAME_ONLY_CODE){showEnding('success','마지막 임무 성공');}else{showEnding('failure','마지막 임무 실패');}});
$('#homeLink').addEventListener('click',e=>{e.preventDefault();show('home');});
