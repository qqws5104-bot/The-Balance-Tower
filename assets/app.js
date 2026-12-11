'use strict';
const people=[
 {ko:'사이카 시오리',jp:'菜華 栞'}, {ko:'기모토 케이',jp:'木本 圭'}, {ko:'소일',jp:'ソイル'},
 {ko:'쓰네유키 다카미',jp:'常幸 貴美'}, {ko:'하야카와 히데토',jp:'早川 英人'}, {ko:'무야마 마미',jp:'六山 真美'},
 {ko:'리쿠타 르네',jp:'陸田 ルネ'}, {ko:'①~⑦ 이외의 인물',jp:'上記①～⑦以外'}
];
const locations=['홀 1층','상사실','천칭 왼쪽','천칭 오른쪽','상판실 아래','다이닝룸','숙박동 1층','숙박동 2층','다락방'];
const state={page:0,first:null,second:null,location:'',code:'',ending:''};
const app=document.getElementById('app');
const stepEls=[...document.querySelectorAll('.steps span')];
function save(){try{sessionStorage.setItem('tenbinkan-progress',JSON.stringify(state))}catch(_){}}
function restore(){try{const v=JSON.parse(sessionStorage.getItem('tenbinkan-progress')||'null');if(v&&typeof v==='object')Object.assign(state,v)}catch(_){}}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function updateSteps(){stepEls.forEach((e,i)=>e.classList.toggle('active',i===Math.min(state.page,4)))}
function choiceMarkup(key){return `<div class="choices">${people.map((p,i)=>`<button class="choice" data-choice="${i}" aria-pressed="${state[key]===i}"><span class="num">${i+1}</span><span><span class="name">${p.ko}</span><br><span class="hint">${p.jp}</span></span></button>`).join('')}</div>`}
function shell(k,title,lead,body,buttons=''){return `<div class="kicker">${k}</div><h2>${title}</h2><p class="lead">${lead}</p>${body}${buttons}`}
function actions(back,next,label='다음'){return `<div class="actions"><button class="btn" data-back ${back?'':'disabled'}>이전</button><button class="btn primary" data-next ${next?'':'disabled'}>${label}</button></div>`}
function render(){updateSteps();let html='';
 if(state.page===0){html=shell('VOTE RESULT · 01','첫 번째 사건의 범인을 지목해 주세요','야네 사건의 범인이라고 생각하는 인물을 선택하세요.',choiceMarkup('first')+'<div class="notice">지목 결과를 선택하면 다음 단계로 이동합니다. 이 화면에는 정답이나 해설이 표시되지 않습니다.</div>',actions(false,state.first!==null));}
 else if(state.page===1){html=shell('VOTE RESULT · 02','두 번째 사건의 범인을 지목해 주세요','아카네 사건의 범인이라고 생각하는 인물을 선택하세요.',choiceMarkup('second')+'<div class="notice">첫 번째 사건의 선택은 유지됩니다. 두 사건의 지목 조합에 따라 다음 장면이 달라집니다.</div>',actions(true,state.second!==null));}
 else if(state.page===2){const trueRoute=state.first===1&&state.second===5;html=shell('LAST SCENE','지목 결과 확인','두 사건의 지목 결과에 해당하는 장면입니다.',`<div class="scene">${trueRoute?sceneB:otherScene}</div><div class="notice">장면을 모두 읽은 뒤 다음 단계로 진행하세요.</div>`,actions(true,true,'LAST MISSION으로'));}
 else if(state.page===3){html=shell('LAST MISSION','폭탄이 설치된 구역을 찾아라','천칭관 안에 숨겨진 폭탄의 위치를 선택하고, 다섯 자리 번호를 입력하세요.',`<div class="field"><label for="location">폭탄이 설치된 구역</label><select id="location"><option value="">구역을 선택하세요</option>${locations.map((v,i)=>`<option value="${i+1}" ${state.location===String(i+1)?'selected':''}>${i+1}. ${v}</option>`).join('')}</select></div><div class="field"><label for="code">해제 번호 (숫자 5자리)</label><input id="code" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="숫자 5자리 입력" value="${escapeHTML(state.code)}"></div><p class="feedback" id="feedback" aria-live="polite"></p><div class="notice">힌트를 바탕으로 폭탄을 해제하세요. 이 페이지에는 정답 위치나 번호가 표시되지 않습니다.</div>`,actions(true,true,'확인하기'));}
 else {const success=state.ending==='success';html=shell('ENDING','결과',success?'폭탄 해제에 성공했습니다.':'폭탄을 해제하지 못했습니다.',`<div class="ending-title">${success?'THE BALANCE IS RESTORED':'THE LAST MOMENT'}</div><div class="scene">${success?successEnding:failureEnding}</div><div class="rule"></div><p class="small">진행을 다시 시작하려면 아래 버튼을 누르세요.</p>`,`<div class="actions"><button class="btn primary" data-reset>처음부터 다시 진행</button></div>`);}
 app.innerHTML=html;
 app.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>{state[state.page===0?'first':'second']=Number(b.dataset.choice);save();render()}));
 app.querySelector('[data-back]')?.addEventListener('click',()=>{if(state.page>0){state.page--;save();render()}});
 app.querySelector('[data-next]')?.addEventListener('click',()=>advance());
 app.querySelector('#location')?.addEventListener('change',e=>{state.location=e.target.value;save()});
 app.querySelector('#code')?.addEventListener('input',e=>{state.code=e.target.value.replace(/\D/g,'').slice(0,5);e.target.value=state.code;save()});
 app.querySelector('[data-reset]')?.addEventListener('click',()=>{Object.assign(state,{page:0,first:null,second:null,location:'',code:'',ending:''});save();render()});
}
function advance(){if(state.page===0&&state.first===null)return;if(state.page===1&&state.second===null)return;if(state.page===3){if(!state.location||state.code.length!==5){const f=document.getElementById('feedback');if(f)f.textContent='구역과 다섯 자리 번호를 모두 입력해 주세요.';return;}state.ending=(state.location==='4'&&state.code==='49979')?'success':'failure';state.page=4;save();render();return;}state.page++;save();render()}
const sceneB=`기모토 케이: 제가 범인이라고요?\n\n기모토 케이는 야네의 얼굴을 불태운 것은 자신이라고 인정한다. 그는 할리퀸의 지시를 따랐지만, 마지막에는 자신의 판단으로 행동했다고 말한다. 야네가 자신의 가족을 망가뜨렸으며 후회하지 않는다고 덧붙인다.\n\n기모토 케이: 무야마 씨, 당신이 할리퀸입니까?\n\n무야마 마미: 저는 할리퀸을 모릅니다. 누구에게 지시를 받은 적도 없습니다. 에시오의 가르침을 없애고, 린과 고통받는 사람들을 구하고 싶을 뿐입니다.\n\n기모토 케이: 우리를 경찰에 넘기면 되겠죠. 하지만… 누군가 웃고 있어요. 게임은 아직 끝나지 않았습니다.\n\n사이카 시오리: 태블릿에 새로운 영상이 도착했습니다.\n\n도도 야네: 협력해 줘. 저택 어딘가에 폭탄을 숨겨 두었어. 시간이 얼마 남지 않았어. 정오가 되기 전에 해제해야 해.\n\n도도 아카네: 죽은 자의 무게는 얼마일까?`;
const otherScene=`두 사건의 범인 지목 결과가 확인되었습니다.\n\n이 조합에서는 범인을 특정하지 못했습니다. 다음 단계의 진행 안내에 따라 LAST MISSION을 진행하세요.`;
const successEnding=`폭탄이 발견되고 해제되었습니다. 저택에 있던 사람들은 무사히 탈출했습니다.\n\n수사 이후 사건의 전말이 밝혀지고, 각 인물은 저마다의 일상으로 돌아갑니다.`;
const failureEnding=`폭탄을 해제하지 못했습니다. 모두는 저택을 빠져나왔지만, 천칭관은 폭발로 무너졌습니다.\n\n이후의 수사와 각 인물의 행적은 사건의 결과에 따라 이어집니다.`;
restore();render();
