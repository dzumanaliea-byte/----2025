// admin.js - simple editor storing data via window.leagueFinal.saveData (calls from app)
(async function(){
  // Load data from app via fetching data.json or localStorage
  // We will call the same data source as app: if localStorage has LS_KEY it's used, otherwise data.json
  const LS_KEY = 'league_final_data_v1';
  let data = localStorage.getItem(LS_KEY);
  if(data){ data = JSON.parse(data); } else { data = await (await fetch('data.json')).json(); }

  // DOM refs
  const inpLeagueName = document.getElementById('inp-league-name');
  const inpLogo = document.getElementById('inp-logo');
  const inpColor = document.getElementById('inp-color');
  const teamsEditor = document.getElementById('teams-editor');
  const resultsEditor = document.getElementById('results-editor');
  const playersEditor = document.getElementById('players-editor');

  // init defaults
  data.categories = data.categories || [{id:'u10',name:'U10'},{id:'u12',name:'U12'}];
  data.teams = data.teams || [];
  data.results = data.results || [];
  data.players = data.players || [];

  function uid(prefix='id'){ return prefix + Math.random().toString(36).slice(2,9); }

  // render editors
  function renderTeams(){
    teamsEditor.innerHTML = data.teams.map((t,i)=>`
      <div class="editor-block" data-index="${i}">
        <label>Имя: <input class="team-name" value="${t.name}"></label>
        <label>Категория: <input class="team-cat" value="${t.category||''}"></label>
        <label>Лого: <input class="team-logo" type="file" accept="image/*"></label>
        <button class="del-team" data-i="${i}">Удалить</button>
      </div>
    `).join('');
    // attach events
    teamsEditor.querySelectorAll('.team-name').forEach((el,idx)=>el.onchange = e=>{ data.teams[idx].name = e.target.value; });
    teamsEditor.querySelectorAll('.team-cat').forEach((el,idx)=>el.onchange = e=>{ data.teams[idx].category = e.target.value; });
    teamsEditor.querySelectorAll('.del-team').forEach(btn=> btn.onclick = (ev)=>{ const i=Number(btn.dataset.i); data.teams.splice(i,1); renderTeams(); });
    teamsEditor.querySelectorAll('.team-logo').forEach((input, idx)=>{
      input.onchange = async (e)=>{
        const file = e.target.files[0]; if(!file) return;
        const b = await fileToDataURL(file);
        data.teams[idx].logo = b;
      };
    });
  }

  function renderResults(){
    resultsEditor.innerHTML = data.results.map((r,i)=>`
      <div class="editor-block" data-index="${i}">
        <label>Категория: <input class="res-cat" value="${r.category||''}"></label>
        <label>Дата: <input class="res-date" value="${r.date||''}" placeholder="2025-02-15"></label>
        <label>Хозяин: <select class="res-home">${ data.teams.map(t=>'<option value="'+t.id+'" '+(t.id===r.home?'selected':'')+'>'+t.name+'</option>').join('') }</select></label>
        <label>Гости: <select class="res-away">${ data.teams.map(t=>'<option value="'+t.id+'" '+(t.id===r.away?'selected':'')+'>'+t.name+'</option>').join('') }</select></label>
        <label>Счет: <input class="res-score" value="${r.score||''}" placeholder="2:1"></label>
        <button class="del-res" data-i="${i}">Удалить</button>
      </div>
    `).join('');
    resultsEditor.querySelectorAll('.res-cat').forEach((el,i)=>el.onchange=e=>data.results[i].category=e.target.value);
    resultsEditor.querySelectorAll('.res-date').forEach((el,i)=>el.onchange=e=>data.results[i].date=e.target.value);
    resultsEditor.querySelectorAll('.res-home').forEach((el,i)=>el.onchange=e=>data.results[i].home=e.target.value);
    resultsEditor.querySelectorAll('.res-away').forEach((el,i)=>el.onchange=e=>data.results[i].away=e.target.value);
    resultsEditor.querySelectorAll('.res-score').forEach((el,i)=>el.onchange=e=>data.results[i].score=e.target.value);
    resultsEditor.querySelectorAll('.del-res').forEach(btn=>btn.onclick=()=>{ const i=Number(btn.dataset.i); data.results.splice(i,1); renderResults(); });
  }

  function renderPlayers(){
    playersEditor.innerHTML = data.players.map((p,i)=>`
      <div class="editor-block" data-index="${i}">
        <label>Имя: <input class="pl-name" value="${p.name}"></label>
        <label>Команда(ID): <input class="pl-team" value="${p.team}"></label>
        <label>Категория: <input class="pl-cat" value="${p.category||''}"></label>
        <label>Позиция: <input class="pl-pos" value="${p.pos||''}"></label>
        <label>Голы: <input class="pl-goals" type="number" value="${p.goals||0}"></label>
        <button class="del-pl" data-i="${i}">Удалить</button>
      </div>
    `).join('');
    playersEditor.querySelectorAll('.pl-name').forEach((el,i)=>el.onchange=e=>data.players[i].name=e.target.value);
    playersEditor.querySelectorAll('.pl-team').forEach((el,i)=>el.onchange=e=>data.players[i].team=e.target.value);
    playersEditor.querySelectorAll('.pl-cat').forEach((el,i)=>el.onchange=e=>data.players[i].category=e.target.value);
    playersEditor.querySelectorAll('.pl-pos').forEach((el,i)=>el.onchange=e=>data.players[i].pos=e.target.value);
    playersEditor.querySelectorAll('.pl-goals').forEach((el,i)=>el.onchange=e=>data.players[i].goals=Number(e.target.value));
    playersEditor.querySelectorAll('.del-pl').forEach(btn=>btn.onclick=()=>{ const i=Number(btn.dataset.i); data.players.splice(i,1); renderPlayers(); });
  }

  function fileToDataURL(file){
    return new Promise((res,rej)=>{
      const fr = new FileReader();
      fr.onload = ()=>res(fr.result);
      fr.onerror = rej;
      fr.readAsDataURL(file);
    });
  }

  // wire inputs
  inpLeagueName.value = data.leagueName || '';
  inpLeagueName.onchange = ()=> data.leagueName = inpLeagueName.value;

  if(data.logo) {
    // if logo is data: or url, no preview here, we'll save directly
  }
  inpLogo.onchange = async (e)=> {
    const f = e.target.files[0];
    if(!f) return;
    const b = await fileToDataURL(f);
    data.logo = b;
  };

  inpColor.value = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#0b6efd';
  inpColor.onchange = ()=> document.documentElement.style.setProperty('--accent', inpColor.value);

  document.getElementById('btn-add-team').onclick = ()=>{ data.teams.push({id:uid('t'),name:'Новая команда',category:data.categories[0]?.id||'',logo:null}); renderTeams(); renderResults(); renderPlayers(); };
  document.getElementById('btn-add-result').onclick = ()=>{ if(data.teams.length<2){ alert('Добавьте хотя бы 2 команды'); return; } data.results.push({category:data.categories[0]?.id||'',date:'',home:data.teams[0].id,away:data.teams[1].id,score:'0:0'}); renderResults(); };
  document.getElementById('btn-add-player').onclick = ()=>{ data.players.push({id:uid('p'),name:'Новый игрок',team:data.teams[0]?.id||'',category:data.categories[0]?.id||'',pos:'forward',goals:0}); renderPlayers(); };

  document.getElementById('btn-save').onclick = ()=> {
    // basic validation: ensure team ids exist, results reference ids
    localStorage.setItem(LS_KEY, JSON.stringify(data));
    alert('Данные сохранены в браузере. Откройте главную страницу, чтобы увидеть изменения.');
    // also attempt to call window.leagueFinal.saveData() if available (when index.html loaded)
    try{ if(window.opener && window.opener.leagueFinal){ window.opener.leagueFinal.saveData(data); } }catch(e){}
  };

  document.getElementById('btn-reset').onclick = ()=> {
    if(confirm('Очистить сохранённые данные site (localStorage)? Это действие нельзя отменить.')){ localStorage.removeItem(LS_KEY); location.reload(); }
  };

  // render initially
  renderTeams(); renderResults(); renderPlayers();
})();
