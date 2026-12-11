fetch('data/game.json').then(r=>r.json()).then(data=>{
const $=s=>document.querySelector(s);
const first=$('#first'), second=$('#second');
data.characters.forEach(c=>{[first,second].forEach(sel=>{let o=document.createElement('option');o.value=c.id;o.textContent=`${c.id}. ${c.ko}`;sel.append(o)})});
function scene(code){return data.scenes.find(s=>s.code===code)}
function showScene(code){
 const s=scene(code), box=$('#scene-detail'); if(!s)return;
 box.hidden=false; box.innerHTML=`<h3>SCENE ${s.code}</h3><div class="pairs">${s.pairs.join(' · ')}</div><p>${s.summary}</p>${s.details.map(d=>`<div class="quote"><b>${d[0]}</b><p>${d[1]}</p></div>`).join('')}${!s.details.length?'<p class="muted">이 장면은 현재 확보된 공식 페이지 요약을 바탕으로 구성했습니다. 원문 대사 전체를 확인하지 못한 부분은 요약으로 표시했습니다.</p>':''}`;
 document.querySelectorAll('.scene-card').forEach(b=>b.classList.toggle('active',b.dataset.code===code));
 box.scrollIntoView({behavior:'smooth',block:'nearest'});
}
$('#find').addEventListener('click',()=>{
 let key=`${first.value}-${second.value}`,code=data.pairMap[key];
 let c1=data.characters[+first.value-1],c2=data.characters[+second.value-1],s=scene(code);
 $('#branch-result').innerHTML=`<strong>SCENE ${code}</strong><p>야네 사건: ${c1.ko} · 아카네 사건: ${c2.ko}</p><p>${s.summary}</p><a href="#scenes" id="open-scene">장면 상세 보기 →</a>`;
 $('#open-scene').addEventListener('click',()=>showScene(code));
});
$('#scene-grid').innerHTML=data.scenes.map(s=>`<button class="scene-card" data-code="${s.code}"><b>${s.code}</b><span>${s.pairs.length}개 조합</span><span>${s.pairs.slice(0,3).join(' · ')}${s.pairs.length>3?' …':''}</span></button>`).join('');
document.querySelectorAll('.scene-card').forEach(b=>b.addEventListener('click',()=>showScene(b.dataset.code)));
$('#bomb-list').innerHTML=data.bombLocations.map((v,i)=>`<li>${i+1}. ${v}${i+1===data.bombCorrect?'<b class="tag"> · 정답</b>':''}</li>`).join('');
$('#success-text').textContent=data.endings.success;$('#failure-text').textContent=data.endings.failure;
$('#name-table').innerHTML=data.characters.slice(0,7).map(c=>`<div class="name-row"><span class="pc">PC${c.id}</span><span class="jp">${c.jp}</span><span class="ko">${c.ko}</span></div>`).join('');
$('#individuals').innerHTML=data.individualGoals.map((t,i)=>`<article><h3>GOAL 0${i+1}</h3><p>${t}</p></article>`).join('');
});