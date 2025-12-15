// app.js - reads data.json or localStorage, computes table and renders site
(async function(){
  const LS_KEY = 'league_final_data_v1';
  const raw = localStorage.getItem(LS_KEY);
  const initial = raw ? JSON.parse(raw) : await (await fetch('data.json')).json();

  // Ensure default fields exist
  const data = Object.assign({
    leagueName: 'Юные Чемпионы Лига',
    logo: 'assets/logo.svg',
    categories: [{id:'u10',name:'U10'},{id:'u11',name:'U11'}],
    teams: [],
    players: [],
    results: []
  }, initial);

  // DOM refs
  const categorySelect = document.getElementById('category-select');
  const tableBody = document.querySelector('#league-table tbody');
  const resultsList = document.getElementById('results-list');
  const playersList = document.getElementById('players-list');
  document.getElementById('year').textContent = new Date().getFullYear();
  document.getElementById('league-name').textContent = data.leagueName;
  const leagueLogo = document.getElementById('league-logo');
  if(data.logo && data.logo.startsWith('data:')) leagueLogo.src = data.logo;

  // Populate categories
  data.categories.forEach(c=>{
    const o = document.createElement('option'); o.value = c.id; o.textContent = c.name;
    categorySelect.appendChild(o);
  });
  categorySelect.value = data.categories[0]?.id || '';

  function calcTable(cat){
    // build map of teams in category
    const teams = data.teams.filter(t=>t.category===cat);
    const map = {};
    teams.forEach(t=> map[t.id] = { id:t.id, name:t.name, played:0,w:0,d:0,l:0,gf:0,ga:0,pts:0, logo:t.logo||null });
    // iterate results in this category
    data.results.filter(r=>r.category===cat).forEach(r=>{
      const home = map[r.home];
      const away = map[r.away];
      if(!home || !away) return;
      const parts = String(r.score).split(':').map(Number);
      if(parts.length!==2 || isNaN(parts[0]) || isNaN(parts[1])) return;
      const g1=parts[0], g2=parts[1];
      home.played++; away.played++;
      home.gf += g1; home.ga += g2;
      away.gf += g2; away.ga += g1;
      if(g1>g2){ home.w++; away.l++; home.pts+=3; }
      else if(g1<g2){ away.w++; home.l++; away.pts+=3; }
      else { home.d++; away.d++; home.pts++; away.pts++; }
    });
    // compute gd
    const arr = Object.values(map).map(t=> ({...t, gd: t.gf - t.ga}) );
    arr.sort((a,b)=> b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || a.name.localeCompare(b.name));
    return arr;
  }

  function renderTable(){
    const cat = categorySelect.value;
    const table = calcTable(cat);
    tableBody.innerHTML = table.map((t,i)=>`
      <tr>
        <td>${i+1}</td>
        <td>
          <div style="display:flex;align-items:center;gap:10px">
            <div class="team-thumb">${t.logo?('<img src="'+t.logo+'" style="width:100%;height:100%;object-fit:cover">'):t.name.slice(0,1)}</div>
            <div><strong>${t.name}</strong></div>
          </div>
        </td>
        <td>${t.played}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td>
        <td>${t.gf}</td><td>${t.ga}</td><td>${t.gd}</td><td style="font-weight:700">${t.pts}</td>
      </tr>
    `).join('');
  }

  function renderResults(){
    const cat = categorySelect.value;
    const list = data.results.filter(r=>r.category===cat);
    resultsList.innerHTML = list.map(r=>`<div class="card"><div style="flex:1"><strong>${r.date||''}</strong><div>${r.home} ${r.score} ${r.away}</div></div></div>`).join('');
  }

  function renderPlayers(){
    const cat = categorySelect.value;
    const list = data.players.filter(p=>p.category===cat);
    if(list.length===0){ playersList.innerHTML = '<div class="panel">Статистика игроков не заполнена</div>'; return; }
    playersList.innerHTML = list.map(p=>`<div class="card"><div style="flex:1"><b>${p.name}</b><div>${data.teams.find(t=>t.id===p.team)?.name||''} — ${p.pos||''}</div></div><div style="text-align:right">${p.goals||0} г.</div></div>`).join('');
  }

  // initial render
  renderTable(); renderResults(); renderPlayers();

  // events
  categorySelect.addEventListener('change', ()=>{ renderTable(); renderResults(); renderPlayers(); });

  // Expose a small API for admin to update data in localStorage
  window.leagueFinal = {
    getData: ()=>JSON.parse(JSON.stringify(data)),
    saveData: (newData)=>{ Object.assign(data, newData); localStorage.setItem(LS_KEY, JSON.stringify(data)); renderTable(); renderResults(); renderPlayers(); if(data.logo && data.logo.startsWith('data:')) leagueLogo.src = data.logo; return true; }
  };
})();