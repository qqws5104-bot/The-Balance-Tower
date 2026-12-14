const $=s=>document.querySelector(s);
const content=window.TENBINKAN_CONTENT;
const suspects=['사이카 시오리','기모토 케이','소일','츠네유키 다카미','하야카와 히데토','무야마 마미','리쿠다 르네','위의 ①~⑦ 이외'];
let first=null,second=null,currentScene=null;
function show(id){document.querySelectorAll('.screen').forEach(x=>x.classList.remove('active'));$('#'+id).classList.add('active');window.scrollTo({top:0,behavior:'smooth'});}
function choices(target,fn){const c=$(target);c.innerHTML='';suspects.forEach((name,i)=>{const b=document.createElement('button');b.className='choice';b.innerHTML=`<span class="num">${i+1}</span><span>${name}<small>3표 이상으로 단독 최다 득표</small></span>`;b.addEventListener('click',()=>fn(i+1));c.appendChild(b);});}
function openScene(scene){currentScene=scene;$('#readerKicker').textContent='SCENE '+scene;$('#readerTitle').textContent='シーン '+scene+' · 장면 '+scene;$('#sceneCombo').textContent='원본 사이트 분기 조합: '+(content.sceneCombos[scene]||'');$('#readerText').textContent=content.scenes[scene]||'이 장면의 한국어 원문을 확인할 수 없습니다.';$('#readerPrev').disabled=true;$('#readerPage').textContent='1 / 1';show('reader');}
choices('#vote1Choices',n=>{first=n;show('vote2');});
choices('#vote2Choices',n=>{second=n;const scene=content.sceneMap[first][second-1];openScene(scene);});
$('#start').addEventListener('click',()=>{first=null;second=null;show('vote1');});
$('#backVote1').addEventListener('click',()=>show('vote1'));
$('#readerPrev').addEventListener('click',()=>{});
$('#readerNext').addEventListener('click',()=>show('results'));
$('#toResults').addEventListener('click',()=>show('results'));
$('#showAllScenes').addEventListener('click',()=>show('sceneList'));
$('#showResults').addEventListener('click',()=>show('results'));
$('#backResults').addEventListener('click',()=>show('results'));
document.querySelectorAll('[data-home]').forEach(b=>b.addEventListener('click',()=>show('home')));
const sceneMenu=$('#sceneMenu');Object.keys(content.scenes).sort().forEach(s=>{const b=document.createElement('button');b.textContent=`Scene ${s} · ${content.sceneCombos[s]||''}`;b.addEventListener('click',()=>openScene(s));sceneMenu.appendChild(b);});
const results=[['outside','선택한 결과가 정답이 아닌 경우'],['success','마지막 임무가 성공한 경우'],['failure','마지막 임무가 실패한 경우']];
const resultMenu=$('#resultMenu');results.forEach(([key,label])=>{const b=document.createElement('button');b.textContent=label+' →';b.addEventListener('click',()=>{const r=content.results[key];$('#resultTitle').textContent=label;$('#resultText').textContent=r;show('resultReader');});resultMenu.appendChild(b);});
$('#homeLink').addEventListener('click',e=>{e.preventDefault();show('home');});
