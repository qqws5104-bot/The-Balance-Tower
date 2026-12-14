const $=s=>document.querySelector(s);
let selectedFirst=null,selectedSecond=null,readerDoc=null,readerIndex=0,readerEnd=null,readerAfter=null;
const suspects=['사이카 시오리','기모토 케이','소일','쓰네유키 다카미','하야카와 히데토','무야마 마미','리쿠다 르네','위의 ①~⑦ 이외의 인물'];
const docs=window.TENBINKAN_DOCS||[];
buildIndividualMenu();buildArchiveMenu();buildMissionBranches();
function show(id){document.querySelectorAll('.screen').forEach(x=>x.classList.remove('active'));$('#'+id).classList.add('active');window.scrollTo({top:0,behavior:'smooth'});}
function setStory(label,title,text,opts,callback){
  $('#stepLabel').textContent=label;$('#storyTitle').textContent=title;$('#storyText').textContent=text;
  const c=$('#choices');c.innerHTML='';
  opts.forEach((o,i)=>{const b=document.createElement('button');b.className='choice';const n=document.createElement('span');n.className='num';n.textContent=String(i+1).padStart(2,'0');const t=document.createElement('span');t.textContent=o;b.append(n,t);b.onclick=()=>{c.querySelectorAll('button').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');callback(i);};c.append(b);});
  $('#continue').hidden=true;show('story');
}
function firstVote(){setStory('LAST SCENE · 01','첫 번째 범인 지목','텐도 야네 살해 사건의 범인을 선택하세요.',suspects,i=>{selectedFirst=i;if(i===1)secondVote();else failVote('첫 번째 사건의 범인을 특정하지 못했습니다.');});}
function secondVote(){setStory('LAST SCENE · 02','두 번째 범인 지목','텐도 아카네 살해 사건의 범인을 선택하세요.',suspects,i=>{selectedSecond=i;if(i===5)sceneB();else failVote('두 사건의 범인을 모두 특정하지 못했습니다.');});}
function failVote(msg){$('#resultTitle').textContent='범인을 특정하지 못했다';$('#resultText').textContent=msg+'\n\n전체 엔딩 자료에서 다른 분기를 확인할 수 있습니다.';$('#resultNext').textContent='전체 엔딩 자료 보기';$('#resultNext').onclick=()=>show('archive');show('result');}
function sceneB(){openReader('doc1',36,38,'mission');}
function missionStart(){show('mission');}
function buildMissionBranches(){
  const c=$('#missionBranches');if(!c)return;
  const branches=[
    {label:'④번을 제외한 장소를 선택한 경우',desc:'결과 엔딩 PDF 5~6페이지',start:4,end:5},
    {label:'④번 · 해제 키가 정답인 경우',desc:'결과 엔딩 PDF 7~9페이지',start:6,end:8},
    {label:'④번 · 해제 키가 오답인 경우',desc:'결과 엔딩 PDF 10~12페이지',start:9,end:11}
  ];
  branches.forEach((item,i)=>{const b=document.createElement('button');b.className='branch-choice';const title=document.createElement('strong');title.textContent=item.label;const sub=document.createElement('small');sub.textContent=item.desc;b.append(title,sub);b.onclick=()=>openReader('doc2',item.start,item.end);c.append(b);});
}
function buildIndividualMenu(){const c=$('#individualMenu');if(!c)return;docs.filter(d=>!['doc1','doc2'].includes(d.id)).forEach(d=>{const b=document.createElement('button');b.textContent=d.title+' 개인 엔딩 보기 →';b.onclick=()=>openReader(d.id,0);c.append(b);});}
function buildArchiveMenu(){const c=$('#archiveMenu');if(!c)return;docs.forEach(d=>{const b=document.createElement('button');b.textContent=d.title+' · '+d.pages.length+'페이지 전체 읽기 →';b.onclick=()=>openReader(d.id,0);c.append(b);});}
function openReader(id,index,end=null,after=null){readerDoc=docs.find(d=>d.id===id);if(!readerDoc)return;readerIndex=Math.max(0,index);readerEnd=end===null?readerDoc.pages.length-1:end;readerAfter=after;renderReader();show('reader');}
function renderReader(){
  if(!readerDoc)return;
  const p=readerDoc.pages[readerIndex],host=$('#readerText');
  $('#readerKicker').textContent=readerDoc.title.toUpperCase();$('#readerTitle').textContent=readerDoc.title;
  $('#readerPdfLink').hidden=readerDoc.id!=='doc2';
  host.replaceChildren();
  if(p.image){
    const img=document.createElement('img');img.className='source-page-image';img.src=p.image;img.alt=`${readerDoc.title} 원본 ${p.page}페이지`;img.loading='eager';host.append(img);
    const details=document.createElement('details');details.className='transcript-details';
    const summary=document.createElement('summary');summary.textContent='텍스트로 읽기';
    const transcript=document.createElement('pre');transcript.className='transcript-text';transcript.textContent=p.text||'';
    details.append(summary,transcript);host.append(details);
  }else{
    const text=document.createElement('div');text.className='reader-copy';text.textContent=p.text||'이 페이지에서는 판독 가능한 본문 텍스트를 추출하지 못했습니다.';host.append(text);
  }
  $('#readerPage').textContent=`${readerIndex+1} / ${readerDoc.pages.length}`;
  $('#readerPrev').disabled=readerIndex===0;
  $('#readerNext').textContent=readerIndex===readerEnd?(readerAfter?'계속하기 →':'목록으로'):'다음 →';
}
$('#readerPrev').onclick=()=>{readerIndex=Math.max(0,readerIndex-1);renderReader();};
$('#readerNext').onclick=()=>{if(readerIndex<readerEnd){readerIndex++;renderReader();}else if(readerAfter==='mission'){missionStart();}else if(readerAfter){show(readerAfter);}else show('archive');};
$('#start').onclick=firstVote;$('#backHome').onclick=()=>show('home');
document.querySelectorAll('[data-home]').forEach(b=>b.onclick=()=>show('home'));
document.querySelectorAll('[data-open="individual"]').forEach(b=>b.onclick=()=>show('individual'));
document.querySelectorAll('[data-open="archive"]').forEach(b=>b.onclick=()=>show('archive'));
document.querySelectorAll('[data-open="mission"]').forEach(b=>b.onclick=missionStart);
$('#homeLink').onclick=e=>{e.preventDefault();show('home');};
