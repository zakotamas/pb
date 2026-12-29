/* PARTYBOX — könnyen bővíthető játékadatok és kliensoldali demó */
const GAMES = [
 {id:'never',icon:'🍻',name:'Soha nem csináltam…',desc:'Vallomások, meglepetések és „na ne már!” pillanatok.',time:'2–5 PERC',category:'BEMELEGÍTŐ'},
 {id:'most',icon:'😂',name:'Ki a legvalószínűbb?',desc:'Szavazzatok, ki illik leginkább az állításra.',time:'5–10 PERC',category:'SZAVAZÓS'},
 {id:'know',icon:'🧠',name:'Mennyire ismered?',desc:'Találd ki, mit válaszolna a másik játékos.',time:'5–10 PERC',category:'KVÍZ'},
 {id:'truth',icon:'🎭',name:'Kamu vagy igaz?',desc:'Hihető sztorik, blöffök és lebukások.',time:'5–10 PERC',category:'BLÖFF'},
 {id:'five',icon:'⚡',name:'5 másodperced van!',desc:'Mondj három dolgot, mielőtt lejár az idő!',time:'2–5 PERC',category:'GYORSASÁG'},
];
// A tartalmakat itt lehet egyszerűen bővíteni: új elemet adj az adott tömbhöz.
const CONTENT = {
 never:['Soha nem küldtem üzenetet rossz embernek.','Soha nem aludtam el film közben moziban.','Soha nem nevettem olyan helyzetben, amikor nem lett volna szabad.','Soha nem hazudtam arról, hogy már úton vagyok.','Soha nem ettem meg titokban más maradékát.','Soha nem kerestem rá a saját nevemre az interneten.','Soha nem felejtettem el valakinek a születésnapját.','Soha nem énekeltem hangosan azt gondolva, hogy senki sem hallja.','Soha nem tettem úgy, mintha értenék valamit.','Soha nem küldtem képernyőképet annak, akiről szólt.'],
 most:['Ki késne el leginkább a saját esküvőjéről?','Ki tudna legtovább túlélni egy lakatlan szigeten?','Ki költené el leghamarabb a lottónyereményét?','Ki válna véletlenül híressé?','Ki nevetné el magát egy komoly helyzetben?','Ki indulna el útlevél nélkül a reptérre?','Ki lenne a legjobb titkosügynök?','Ki tudna egy hétig telefon nélkül élni?','Ki rendelne még egy desszertet akkor is, ha tele van?'],
 know:['Mi a kedvenc étele?','Melyik országba utazna el legszívesebben?','Milyen szuperképességet választana?','Mi az a házimunka, amit a legjobban utál?','Melyik filmet tudná újra és újra megnézni?','Milyen állat szeretett volna lenni gyerekként?'],
 truth:['Egyszer rossz buszra szálltam, és csak a végállomáson vettem észre.','Gyerekként volt egy képzeletbeli barátom.','Egyszer úgy tettem, mintha ismernék valakit, pedig fogalmam sem volt, ki ő.','Volt már olyan, hogy egy egész napot pizsamában töltöttem.','Egyszer elrontottam egy receptet, de úgy tettem, mintha direkt lenne.','Titokban szeretem egy olyan előadó zenéjét, akit mások cikinek tartanak.'],
 five:['Mondj 3 dolgot, amit nem vinnél egy lakatlan szigetre!','Nevezz meg 3 dolgot, ami mindig van egy hűtőben!','Mondj 3 híres embert, akivel vacsoráznál!','Nevezz meg 3 kifogást a késésre!','Mondj 3 dolgot, amitől libabőrös leszel!','Sorolj fel 3 országot, ahol még nem jártál!','Mondj 3 dolgot, amit sosem kölcsönöznél!','Nevezz meg 3 filmcímet egyetlen szóval!']
};
const state={players:[],roomCode:'',selected:'',round:0,used:{},timerId:null,timerRemaining:0,votes:{},lastPrompt:'',knowAnswer:'',timerFinished:false,activePlayer:''};
const $=id=>document.getElementById(id);
function show(view){['homeView','lobbyView','gameView'].forEach(id=>$(id).classList.toggle('hidden',id!==view));window.scrollTo({top:0,behavior:'smooth'});}
function toast(msg){const el=$('toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2200)}
function escapeHTML(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function cardHTML(g){return `<button class="game-card" data-game="${g.id}"><div class="card-icon">${g.icon}</div><h3>${g.name}</h3><p>${g.desc}</p><div class="card-meta">${g.time} · ${g.category}</div></button>`} 
function comingSoonHTML(){return `<div class="coming-card"><div class="card-icon">✨</div><h3>Várd a következőt!</h3><p>Új játék készülőben. Hamarosan újabb kihívással bővül a PARTYBOX.</p><span class="coming-badge">FEJLESZTÉS ALATT</span></div>`}
function renderCards(){ $('gamesGrid').innerHTML=GAMES.map(cardHTML).join('')+comingSoonHTML();$('lobbyGamesGrid').innerHTML=GAMES.map(cardHTML).join('')+comingSoonHTML();document.querySelectorAll('[data-game]').forEach(b=>b.addEventListener('click',()=>selectGame(b.dataset.game)));}
function selectGame(id){state.selected=id;document.querySelectorAll('[data-game]').forEach(b=>b.classList.toggle('selected',b.dataset.game===id));$('startGameBtn').disabled=state.players.length<2;$('startHint').textContent=state.players.length<2?'Adj hozzá legalább 2 játékost.':'A kiválasztott játék indításra kész.';}
function makeCode(){return Math.random().toString(36).slice(2,8).toUpperCase();}
function createRoom(){state.roomCode=makeCode();state.players=[];state.selected='';renderPlayers();$('roomCodeLabel').textContent=state.roomCode;$('roomCodeLarge').textContent=state.roomCode;show('lobbyView');makeQR();}
function makeQR(){const box=$('qrCode');box.innerHTML='';const link=location.href.split('#')[0]+'?room='+state.roomCode;if(window.QRCode){new QRCode(box,{text:link,width:125,height:125,colorDark:'#111827',colorLight:'#ffffff'});}else{box.innerHTML='<span style="font-size:12px">QR-kód betöltése…</span>';}}
function renderPlayers(){ $('playerCount').textContent=state.players.length;$('playerList').innerHTML=state.players.map((p,i)=>`<div class="player-chip"><span class="avatar">${escapeHTML(p[0].toUpperCase())}</span>${escapeHTML(p)}<button class="remove-player" data-remove="${i}" aria-label="Játékos törlése">×</button></div>`).join('');document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{state.players.splice(+b.dataset.remove,1);renderPlayers();selectGame(state.selected||'');});if(state.selected)selectGame(state.selected);}
function addPlayer(name){name=name.trim();if(!name)return;if(state.players.some(p=>p.toLowerCase()===name.toLowerCase()))return toast('Ez a név már szerepel!');if(state.players.length>=16)return toast('Maximum 16 játékos lehet.');state.players.push(name);renderPlayers();$('playerNameInput').value='';}
function pick(id){const arr=CONTENT[id];let pool=arr.filter(x=>!state.used[id]?.includes(x));if(!pool.length){state.used[id]=[];pool=arr;}const item=pool[Math.floor(Math.random()*pool.length)];(state.used[id]??=[]).push(item);return item;}
function currentPlayer(){return state.players[state.round%state.players.length];}
function startGame(){if(state.players.length<2||!state.selected)return;state.round=0;state.used={};$('gameModeLabel').textContent=GAMES.find(g=>g.id===state.selected).name.toUpperCase();show('gameView');nextPrompt();}
function nextPrompt(){stopCountdown();state.votes={};state.knowAnswer='';state.timerFinished=false;$('resultPanel').classList.add('hidden');$('resultPanel').innerHTML='';const id=state.selected,g=GAMES.find(x=>x.id===id);$('gameIcon').textContent=g.icon;$('gameCategory').textContent=g.category;$('roundLabel').textContent=`${state.round+1}. KÖR`;$('gameProgress').textContent=`${state.players.length} JÁTÉKOS · ${g.name.toUpperCase()}`;$('gameExtra').innerHTML='';$('revealBtn').classList.remove('hidden');state.activePlayer=currentPlayer();$('turnLabel').textContent='KÖVETKEZIK: '+state.activePlayer.toUpperCase();$('gameSubtitle').textContent='';let prompt=pick(id);state.lastPrompt=prompt;
 if(id==='most'){prompt='Ki a legvalószínűbb, hogy… '+prompt.charAt(0).toLowerCase()+prompt.slice(1);$('gameSubtitle').textContent='Mindenki adjon le egy szavazatot. Többször is koppinthattok, ha több szavazó van egy telefonon.';$('gameExtra').innerHTML='<div class="answer-options">'+state.players.map((p,i)=>`<button data-vote="${i}">${escapeHTML(p)}<span class="vote-count">0 szavazat</span></button>`).join('')+'</div>';wireVotes();}
 else if(id==='know'){$('gameSubtitle').textContent='A soron következő játékos válaszoljon, a többiek pedig találják ki! A válasz a gombbal megtekinthető.';prompt=state.activePlayer+': '+prompt;$('gameExtra').innerHTML='<input class="answer-input" id="knowAnswerInput" maxlength="160" placeholder="A válasz (a játékos írja be)…">';}
 else if(id==='truth'){$('gameSubtitle').textContent='Mindenki szavazzon: szerintetek igaz vagy kamu? Az eredményt a gombbal összesíthetitek.';$('gameExtra').innerHTML='<div class="answer-options"><button data-vote="truth-yes">IGAZ<span class="vote-count">0 szavazat</span></button><button data-vote="truth-no">KAMU<span class="vote-count">0 szavazat</span></button></div>';}
 else if(id==='five'){$('gameSubtitle').textContent='Három dolgot kell mondanod, mielőtt lejár az idő!';startCountdown(5);}
 else if(id==='never'){$('gameSubtitle').textContent='Szavazzatok: ki csinálta már? A végén láthatjátok az összesített eredményt.';$('gameExtra').innerHTML='<div class="answer-options"><button data-vote="never-yes">MÁR CSINÁLTAM<span class="vote-count">0 szavazat</span></button><button data-vote="never-no">MÉG SOHA<span class="vote-count">0 szavazat</span></button></div>';}
 $('gamePrompt').textContent=prompt;state.round++;}
function stopCountdown(){if(state.timerId){clearInterval(state.timerId);state.timerId=null;}}
function startCountdown(seconds){
 stopCountdown();state.timerRemaining=seconds;
 $('gameExtra').innerHTML=`<div class="timer-wrap"><div class="timer-ring" id="timerRing" style="--progress:100%"><div class="timer-value" id="timerValue">${seconds}</div><div class="timer-unit">MÁSODPERC</div></div><div class="timer-caption" id="timerCaption">RAJT!</div></div>`;
 const started=Date.now();
 const update=()=>{
   const elapsed=(Date.now()-started)/1000;
   const remaining=Math.max(0,seconds-elapsed);
   state.timerRemaining=remaining;
   const ring=$('timerRing'),value=$('timerValue'),caption=$('timerCaption');
   if(!ring)return;
   value.textContent=String(Math.ceil(remaining));
   ring.style.setProperty('--progress',`${(remaining/seconds)*100}%`);
   if(remaining<=2 && remaining>0){ring.classList.add('warning');caption.textContent='GYORSAN!';}
   if(remaining<=0){state.timerFinished=true;stopCountdown();value.textContent='0';caption.textContent='IDŐ LEJÁRT';ring.classList.remove('warning');ring.classList.add('finished');$('gameSubtitle').textContent='Lejárt az idő! Jöhet a következő játékos vagy feladat.';toast('⏱️ Lejárt az idő!');}
 };
 update();state.timerId=setInterval(update,50);
}
function wireVotes(){
 document.querySelectorAll('[data-vote]').forEach(button=>button.onclick=()=>{
  const key=button.dataset.vote;state.votes[key]=(state.votes[key]||0)+1;
  button.querySelector('.vote-count').textContent=`${state.votes[key]} szavazat`;
  button.classList.add('active');
 });
}
function showResults(){
 const panel=$('resultPanel'),id=state.selected;
 let title='Kör eredménye',body='';
 const row=(label,count,extra='')=>`<div class="result-row"><span>${label}</span><strong>${count} szavazat${extra}</strong></div>`;
 if(id==='most'){
  const totals=state.players.map((p,i)=>({name:p,count:state.votes[i]||0})).sort((a,b)=>b.count-a.count);
  const max=totals[0]?.count||0;
  body=max?`<p>A legtöbb szavazatot kapta:</p>${totals.filter(x=>x.count===max).map(x=>`<div class="result-row"><span class="result-winner">🏆 ${escapeHTML(x.name)}</span><strong>${x.count} szavazat</strong></div>`).join('')}`:`<p>Még nem érkezett szavazat. Koppintsatok a játékosok nevére, majd nézzétek meg újra az eredményt.</p>`;
  if(max)body+=totals.filter(x=>x.count<max).map(x=>row(escapeHTML(x.name),x.count)).join('');
 }else if(id==='truth'){
  const yes=state.votes['truth-yes']||0,no=state.votes['truth-no']||0,total=yes+no;
  body=total?row('Igaz',yes)+row('Kamu',no)+`<p class="result-winner">${yes===no?'Döntetlen!':yes>no?'A többség szerint: IGAZ.':'A többség szerint: KAMU.'}</p>`:'<p>Még nincs szavazat. Előbb válasszatok az IGAZ vagy KAMU gombok közül.</p>';
 }else if(id==='never'){
  const yes=state.votes['never-yes']||0,no=state.votes['never-no']||0,total=yes+no;
  body=total?row('Már csináltam',yes)+row('Még soha',no):'<p>Még nincs szavazat. Válasszatok a két lehetőség közül.</p>';
 }else if(id==='know'){
  const input=$('knowAnswerInput');state.knowAnswer=input?input.value.trim():state.knowAnswer;
  body=state.knowAnswer?`<p><strong> ${escapeHTML(state.activePlayer)} válasza:</strong></p><div class="result-row"><span>${escapeHTML(state.knowAnswer)}</span><strong>✓</strong></div>`:'<p>A válasz még nincs megadva. Írjátok be a válaszmezőbe, majd nyomjátok meg újra az eredmény gombot.</p>';
 }else if(id==='five'){
  body=state.timerFinished?'<p class="result-winner">⏱️ Lejárt az idő!</p>':'<p>A visszaszámláló még fut. Az eredmény: '+Math.ceil(state.timerRemaining)+' másodperc van hátra.</p>';
 }
 panel.innerHTML=`<h3>🏁 ${title}</h3>${body}`;
 panel.classList.remove('hidden');
}
function joinCode(code){if(!/^[A-Z0-9]{6}$/.test(code))return toast('Adj meg egy 6 jegyű szobakódot!');toast('A szoba megtalálásához közös szerver szükséges. Ez a demó helyben fut.');}
$('createRoomBtn').onclick=createRoom;$('joinToggleBtn').onclick=()=>$('joinInline').classList.toggle('hidden');$('joinCodeBtn').onclick=()=>joinCode($('joinCodeInput').value.trim().toUpperCase());$('joinCodeInput').addEventListener('keydown',e=>{if(e.key==='Enter')joinCode(e.target.value.trim().toUpperCase())});
$('addPlayerForm').onsubmit=e=>{e.preventDefault();addPlayer($('playerNameInput').value)};$('backHomeBtn').onclick=()=>show('homeView');$('startGameBtn').onclick=startGame;$('nextPromptBtn').onclick=nextPrompt;$('revealBtn').onclick=showResults;$('skipBtn').onclick=nextPrompt;$('exitGameBtn').onclick=()=>{stopCountdown();show('lobbyView')};$('copyCodeBtn').onclick=()=>copy(state.roomCode);$('copyLinkBtn').onclick=()=>copy(location.href.split('#')[0]+'?room='+state.roomCode);function copy(t){if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>toast('Vágólapra másolva!')).catch(()=>toast(t));else toast(t)}
renderCards();
const params=new URLSearchParams(location.search);if(params.has('room')){$('joinInline').classList.remove('hidden');$('joinCodeInput').value=params.get('room').toUpperCase();show('homeView');}
