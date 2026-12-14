const $ = s => document.querySelector(s);
const docs = window.TENBINKAN_DOCS || [];
const suspects = ['사이카 시오리','기모토 케이','소일','츠네유키 다카미','하야카와 히데토','무야마 마미','리쿠다 르네','위의 ①~⑦ 이외의 인물'];
// Each row is the Japanese site's branch page; each column is the second case's vote result.
const sceneMap = {
  1:['L','J','L','L','E','G','L','N'],
  2:['C','D','C','C','A','B','C','D'],
  3:['L','J','L','L','E','G','L','N'],
  4:['L','J','L','L','E','G','L','N'],
  5:['M','I','M','M','F','G','M','N'],
  6:['L','J','L','L','E','G','L','N'],
  7:['L','J','L','L','E','G','L','N'],
  8:['O','K','O','O','F','H','O','P']
};
// Korean PDF page ranges corresponding to the scene labels on the Japanese site.
const scenePages = {
  L:[5,7], J:[9,11], E:[13,15], G:[17,19], N:[21,23],
  C:[25,27], D:[29,31], A:[33,35], B:[37,39],
  M:[41,44], I:[46,48], F:[50,51], H:[53,54],
  O:[56,58], K:[60,62], P:[64,65]
};
let firstVote = null, secondVote = null;
let readerDoc = null, readerIndex = 0, readerStart = 0, readerEnd = 0, readerAfter = null;

function show(id){document.querySelectorAll('.screen').forEach(x=>x.classList.remove('active'));$('#'+id).classList.add('active');window.scrollTo({top:0,behavior:'smooth'});}
function getDoc(id){return docs.find(d=>d.id===id);}
function openReader(id,start=0,end=null,after=null,title=null){
  readerDoc=getDoc(id); if(!readerDoc)return;
  readerStart=Math.max(0,start); readerEnd=end===null?readerDoc.pages.length:Math.min(end,readerDoc.pages.length);
  readerIndex=readerStart; readerAfter=after; renderReader(title); show('reader');
}
function renderReader(titleOverride=null){
  const p=readerDoc.pages[readerIndex];
  $('#readerKicker').textContent=titleOverride || readerDoc.title.toUpperCase();
  $('#readerTitle').textContent=titleOverride || readerDoc.title;
  $('#readerText').textContent=(p && p.text) ? p.text : '';
  $('#readerPage').textContent=`${readerIndex+1} / ${readerEnd}`;
  $('#readerPrev').disabled=readerIndex<=readerStart;
  $('#readerNext').textContent=readerIndex>=readerEnd-1?(readerAfter==='lastMission'?'마지막 결과 보기 →':readerAfter==='home'?'처음으로':'목록으로'):'다음 →';
}
function advanceReader(){
  if(readerIndex<readerEnd-1){readerIndex++;renderReader();return;}
  if(readerAfter==='lastMission'){show('lastMission');return;}
  if(readerAfter==='home'){show('home');return;}
  show('archive');
}
function makeChoices(containerId, callback){
  const c=$('#'+containerId); c.innerHTML='';
  suspects.forEach((name,i)=>{
    const b=document.createElement('button'); b.className='choice';
    b.innerHTML=`<span class="num">${i+1}</span><span>${name}<small>3표 이상으로 단독 최다 득표</small></span>`;
    b.addEventListener('click',()=>callback(i+1)); c.appendChild(b);
  });
}
function startFirst(){firstVote=null;secondVote=null;show('vote1');}
makeChoices('vote1Choices',n=>{firstVote=n;show('vote2');});
makeChoices('vote2Choices',n=>{
  secondVote=n;
  const scene=sceneMap[firstVote]?.[secondVote-1];
  const range=scenePages[scene];
  if(!range){alert('해당 분기 자료를 찾을 수 없습니다.');return;}
  openReader('doc1',range[0]-1,range[1], 'lastMission', `SCENE ${scene} · ${firstVote}-${secondVote}`);
});
$('#start').addEventListener('click',startFirst);
$('#backVote1').addEventListener('click',()=>show('vote1'));
$('#readerPrev').addEventListener('click',()=>{readerIndex=Math.max(readerStart,readerIndex-1);renderReader();});
$('#readerNext').addEventListener('click',advanceReader);
$('#homeLink').addEventListener('click',e=>{e.preventDefault();show('home');});
document.querySelectorAll('[data-home]').forEach(b=>b.addEventListener('click',()=>show('home')));
document.querySelectorAll('[data-open="archive"]').forEach(b=>b.addEventListener('click',()=>show('archive')));
document.querySelectorAll('[data-open="individual"]').forEach(b=>b.addEventListener('click',()=>show('individual')));

const resultOptions=[
  {title:'선택한 장소가 정답으로 판정되지 않은 경우',start:5,end:6},
  {title:'최종 답안이 정답으로 판정된 경우',start:7,end:9},
  {title:'최종 답안이 오답으로 판정된 경우',start:10,end:12}
];
const missionMenu=$('#missionResults');
resultOptions.forEach((o,i)=>{const b=document.createElement('button');b.textContent=`${i+1}. ${o.title} →`;b.addEventListener('click',()=>openReader('doc2',o.start-1,o.end,'home',o.title));missionMenu.appendChild(b);});

function addDocMenu(targetId, filter){const c=$(targetId);if(!c)return;c.innerHTML='';docs.filter(filter).forEach(d=>{const b=document.createElement('button');b.textContent=`${d.title} · ${d.pages.length}페이지 전체 읽기 →`;b.addEventListener('click',()=>openReader(d.id,0,d.pages.length,'home'));c.appendChild(b);});}
addDocMenu('#archiveMenu',()=>true);
addDocMenu('#individualMenu',d=>['doc3','doc4','doc5','doc6'].includes(d.id));
