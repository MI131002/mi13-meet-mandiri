const http = require('http');
const WebSocket = require('ws');

const html = `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MI13 Meet Mandiri</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,Arial;background:#0b241b;color:#fff}
header{padding:14px 18px;background:#123c2d;font-weight:800;font-size:22px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
header span{color:#ffd84d}#timer{font-size:15px;font-weight:600;color:#cfe8da}
main{max-width:1200px;margin:auto;padding:16px}
.card{background:#fff;color:#17352a;border-radius:20px;padding:22px;max-width:560px;margin:auto}
label{font-weight:700;font-size:14px}
input,select{width:100%;padding:12px;margin:6px 0 12px;border:2px solid #cfe3da;border-radius:12px;font-size:15px}
button{padding:11px 14px;border:0;border-radius:12px;font-weight:800;cursor:pointer;font-size:14px}
.primary{background:#15965f;color:#fff;width:100%;font-size:16px}
#preview{width:100%;height:230px;object-fit:cover;background:#000;border-radius:14px;margin:8px 0}
.row{display:flex;gap:8px;flex-wrap:wrap}.row button{flex:1}
.tgl{background:#e7f2ec;color:#14553b}.tgl.off{background:#f6d7d7;color:#8b1e1e}
#stage{display:none;gap:12px}
#gridWrap{flex:1;min-width:0}
#grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}
.tile{background:#000;border-radius:16px;overflow:hidden;position:relative;border:3px solid transparent}
.tile.speaking{border-color:#ffd84d}
.tile.pinned{grid-column:1/-1}
.tile video{width:100%;height:230px;object-fit:cover;display:block}
.tile.pinned video{height:52vh}
.label{position:absolute;left:10px;bottom:10px;background:rgba(0,0,0,.65);padding:5px 9px;border-radius:8px;font-size:13px}
.badges{position:absolute;right:10px;top:10px;display:flex;gap:5px}
.badge{background:rgba(0,0,0,.65);padding:4px 8px;border-radius:8px;font-size:12px}
.tileBtns{position:absolute;right:10px;bottom:10px;display:flex;gap:5px}
.tileBtns button{padding:6px 9px;font-size:12px;background:rgba(255,255,255,.9);color:#14553b}
.bar{display:none;gap:8px;flex-wrap:wrap;margin-top:14px;justify-content:center}
.bar button{background:#fff;color:#14553b}
.bar button.off{background:#f6d7d7;color:#8b1e1e}
.bar button.rec{background:#c62828;color:#fff}
#side{display:none;width:320px;background:#fff;color:#17352a;border-radius:16px;padding:14px;max-height:78vh;flex-direction:column}
#side h3{margin:4px 0 10px}
#plist{overflow:auto;margin-bottom:10px}
.pitem{display:flex;justify-content:space-between;align-items:center;padding:7px 4px;border-bottom:1px solid #e3efe8;font-size:14px}
.pitem .acts button{padding:5px 8px;font-size:11px;margin-left:4px;background:#e7f2ec;color:#14553b}
#chatBox{flex:1;overflow:auto;border:1px solid #e3efe8;border-radius:10px;padding:8px;min-height:140px;font-size:14px}
.cmsg{margin-bottom:7px}.cmsg b{color:#14553b}
#chatRow{display:flex;gap:6px;margin-top:8px}#chatRow input{margin:0;flex:1}
#chatRow button{background:#15965f;color:#fff}
.reactBar{display:none;gap:6px;justify-content:center;margin-top:10px}
.reactBar button{font-size:22px;background:transparent;padding:4px}
.float{position:fixed;font-size:40px;animation:up 2.4s ease-out forwards;pointer-events:none;z-index:50}
@keyframes up{from{transform:translateY(0);opacity:1}to{transform:translateY(-260px);opacity:0}}
#msg{font-size:14px}
.panel{display:none;background:#fff;color:#17352a;border-radius:16px;padding:14px;margin-top:12px}
.panel h3{margin:2px 0 10px}
#wbCanvas{width:100%;height:340px;background:#fff;border:2px solid #cfe3da;border-radius:12px;touch-action:none;cursor:crosshair}
.wbTools{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;align-items:center}
.wbTools button{background:#e7f2ec;color:#14553b}
.wbTools input[type=color]{width:52px;height:38px;padding:2px}
.pollOpt{display:block;width:100%;text-align:left;background:#e7f2ec;color:#14553b;margin:6px 0;position:relative}
.pollBar{height:8px;background:#15965f;border-radius:4px;margin-top:4px}
#captionBar{display:none;position:sticky;bottom:8px;background:rgba(0,0,0,.78);color:#fff;padding:10px 14px;border-radius:12px;font-size:17px;text-align:center;margin-top:10px}
#boBar{display:none;background:#fff3cd;color:#664d03;border-radius:12px;padding:10px 14px;margin-top:10px;font-weight:700}
.fileLink{color:#0b6e3f;font-weight:700;text-decoration:underline}
@media(max-width:820px){#stage{flex-direction:column}#side{width:100%;max-height:none}}
</style></head>
<body>
<header><div>MI13 <span>Meet Mandiri</span></div><div id="timer"></div></header>
<main>
<div class="card" id="joinCard">
<h2>Buat atau gabung rapat</h2>
<video id="preview" autoplay playsinline muted></video>
<div class="row"><button class="tgl" id="preMic" onclick="preToggle('audio')">Mikrofon: Nyala</button><button class="tgl" id="preCam" onclick="preToggle('video')">Kamera: Nyala</button></div>
<label>Nama rapat</label><input id="room" value="Sidang Skripsi Muhammad Ihsan">
<label>Nama kamu</label><input id="name" value="Muhammad Ihsan">
<label>Kata sandi ruangan (boleh kosong)</label><input id="pass" type="password" placeholder="Kosongkan bila tanpa kata sandi">
<label>Kamera</label><select id="camSel"></select>
<label>Mikrofon</label><select id="micSel"></select>
<label>Speaker</label><select id="spkSel"></select>
<button class="primary" onclick="start()">Mulai Rapat</button>
<p id="msg">Video berjalan langsung antarperangkat dengan WebRTC buatan MI13. Tanpa batas waktu.</p>
</div>

<div id="stage">
<div id="gridWrap">
<div id="grid"></div>
<div id="captionBar"></div>
<div id="boBar"></div>
<div class="panel" id="wbPanel">
<h3>🧑‍🏫 Papan Tulis Bersama</h3>
<canvas id="wbCanvas" width="900" height="520"></canvas>
<div class="wbTools">
<input type="color" id="wbColor" value="#14553b">
<button onclick="wbSetWidth(3)">Tipis</button><button onclick="wbSetWidth(6)">Sedang</button><button onclick="wbSetWidth(12)">Tebal</button>
<button onclick="wbEraser()">Penghapus</button><button onclick="wbClear()">Bersihkan</button>
</div>
</div>
<div class="panel" id="pollPanel">
<h3>📊 Polling</h3>
<div id="pollHost" style="display:none">
<label>Pertanyaan</label><input id="pollQ" placeholder="Contoh: Setuju jadwal besok?">
<label>Pilihan (pisahkan dengan koma)</label><input id="pollOpts" placeholder="Setuju, Tidak setuju, Ragu-ragu">
<button class="primary" onclick="pollCreate()">Buat Polling</button>
</div>
<div id="pollBody"><p>Belum ada polling.</p></div>
</div>
<div class="panel" id="bgPanel">
<h3>🖼️ Latar Kamera</h3>
<div class="row">
<button class="tgl" onclick="setBg('off')">Tanpa Latar</button>
<button class="tgl" onclick="setBg('blur')">Blur Latar</button>
<button class="tgl" onclick="setBg('hijau')">Latar Hijau</button>
<button class="tgl" onclick="setBg('biru')">Latar Biru</button>
<button class="tgl" onclick="setBg('kantor')">Latar Kantor</button>
</div>
<p style="font-size:13px">Duduk di tengah kamera agar hasilnya rapi.</p>
</div>
<div class="reactBar" id="reactBar">
<button onclick="react('👍')">👍</button><button onclick="react('👏')">👏</button><button onclick="react('❤️')">❤️</button><button onclick="react('😂')">😂</button><button onclick="react('🎉')">🎉</button>
</div>
<div class="bar" id="bar">
<button id="btnMic" onclick="toggleMic()">🎙️ Mikrofon</button>
<button id="btnCam" onclick="toggleCam()">📷 Kamera</button>
<button onclick="shareScreen()">🖥️ Bagikan Layar</button>
<button id="btnHand" onclick="toggleHand()">✋ Angkat Tangan</button>
<button onclick="toggleReact()">😀 Reaksi</button>
<button onclick="toggleSide()">💬 Chat &amp; Peserta</button>
<button id="btnRec" onclick="toggleRecord()">⏺️ Rekam</button>
<button id="btnLock" onclick="toggleLock()" style="display:none">🔓 Kunci Ruangan</button>
<button onclick="togglePanel('wbPanel')">🧑‍🏫 Papan Tulis</button>
<button onclick="togglePanel('pollPanel')">📊 Polling</button>
<button id="btnBo" onclick="breakoutOpen()" style="display:none">👥 Breakout</button>
<button id="btnCap" onclick="toggleCaption()">💬 Teks Langsung</button>
<button onclick="togglePanel('bgPanel')">🖼️ Latar</button>
<button onclick="copyInvite()">🔗 Salin Undangan</button>
<button onclick="leave()" style="background:#c62828;color:#fff">Keluar</button>
</div>
</div>
<aside id="side">
<h3>Peserta (<span id="pcount">0</span>)</h3>
<div id="plist"></div>
<h3>Chat</h3>
<div id="chatBox"></div>
<div id="chatRow"><input id="chatIn" placeholder="Tulis pesan..." onkeydown="if(event.key==='Enter')sendChat()"><button onclick="document.getElementById('fileIn').click()">📎</button><button onclick="sendChat()">Kirim</button></div>
<input type="file" id="fileIn" style="display:none" onchange="sendFile(this)">
</aside>
</div>
</main>
<script>
const peers=new Map(); // id -> {pc,name,mic,cam,hand,host,analyser}
let ws,myId,myName,myRoom,localStream,screenStream,sharing=false;
let micOn=true,camOn=true,handOn=false,amHost=false,locked=false;
let startAt=null,timerInt=null,recorder=null,recChunks=[],recCanvas=null,recCtx=null,recInt=null,audioCtx=null,audioDest=null;
const grid=document.getElementById('grid');
const qs=new URLSearchParams(location.search); if(qs.get('room')) document.getElementById('room').value=qs.get('room');

async function initPreview(){
  try{
    localStream=await navigator.mediaDevices.getUserMedia({video:true,audio:true});
    document.getElementById('preview').srcObject=localStream;
    const devs=await navigator.mediaDevices.enumerateDevices();
    fillSel('camSel',devs.filter(d=>d.kind==='videoinput'),'Kamera');
    fillSel('micSel',devs.filter(d=>d.kind==='audioinput'),'Mikrofon');
    fillSel('spkSel',devs.filter(d=>d.kind==='audiooutput'),'Speaker');
  }catch(e){ document.getElementById('msg').textContent='Kamera/mikrofon tidak bisa diakses: '+e.message; }
}
function fillSel(id,list,label){const s=document.getElementById(id);s.innerHTML='';list.forEach((d,i)=>{const o=document.createElement('option');o.value=d.deviceId;o.textContent=d.label||(label+' '+(i+1));s.appendChild(o)});if(!list.length){const o=document.createElement('option');o.textContent=label+' bawaan';s.appendChild(o)}}
function preToggle(kind){ if(!localStream)return; const tr=kind==='audio'?localStream.getAudioTracks()[0]:localStream.getVideoTracks()[0]; if(tr){tr.enabled=!tr.enabled; if(kind==='audio')micOn=tr.enabled; else camOn=tr.enabled;} syncPreBtns(); }
function syncPreBtns(){ const m=document.getElementById('preMic'),c=document.getElementById('preCam'); m.textContent='Mikrofon: '+(micOn?'Nyala':'Mati'); m.className='tgl'+(micOn?'':' off'); c.textContent='Kamera: '+(camOn?'Nyala':'Mati'); c.className='tgl'+(camOn?'':' off'); }

async function start(){
  myRoom=document.getElementById('room').value.trim().replace(/\s+/g,'')||'MI13Meet';
  myName=document.getElementById('name').value.trim()||'Peserta';
  const pass=document.getElementById('pass').value;
  const camId=document.getElementById('camSel').value, micId=document.getElementById('micSel').value;
  try{
    localStream=await navigator.mediaDevices.getUserMedia({video:camId?{deviceId:{exact:camId}}:true,audio:micId?{deviceId:{exact:micId}}:true});
  }catch(e){ alert('Tidak bisa membuka kamera/mikrofon: '+e.message); return; }
  localStream.getAudioTracks().forEach(t=>t.enabled=micOn);
  localStream.getVideoTracks().forEach(t=>t.enabled=camOn);
  document.getElementById('joinCard').style.display='none';
  document.getElementById('stage').style.display='flex';
  document.getElementById('bar').style.display='flex';
  document.getElementById('side').style.display='flex';
  tile('me',myName+' (Saya)',localStream,true);
  syncBar();
  connectWs(pass);
  startAt=Date.now(); timerInt=setInterval(tickTimer,1000); tickTimer();
}
function tickTimer(){ if(!startAt)return; const s=Math.floor((Date.now()-startAt)/1000); const h=String(Math.floor(s/3600)).padStart(2,'0'),m=String(Math.floor(s%3600/60)).padStart(2,'0'),d=String(s%60).padStart(2,'0'); document.getElementById('timer').textContent='⏱️ '+h+':'+m+':'+d; }

function connectWs(pass){
  ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);
  ws.onopen=()=>ws.send(JSON.stringify({type:'join',room:myRoom,name:myName,pass:pass||'',mic:micOn,cam:camOn}));
  ws.onclose=()=>{ addChat('Sistem','Koneksi terputus, menyambung ulang...'); setTimeout(()=>connectWs(pass),2000); };
  ws.onmessage=async e=>{ const m=JSON.parse(e.data);
    if(m.type==='joined'){ myId=m.id; amHost=!!m.host; locked=!!m.locked; document.getElementById('btnLock').style.display=amHost?'':'none'; document.getElementById('btnBo').style.display=amHost?'':'none'; document.getElementById('pollHost').style.display=amHost?'':'none'; syncLockBtn();
      for(const p of m.peers){ peers.set(p.id,{name:p.name,mic:p.mic,cam:p.cam,hand:p.hand,host:p.host}); await connectPeer(p.id,true); }
      renderPeople(); }
    if(m.type==='join-error'){ alert(m.reason); location.reload(); }
    if(m.type==='peer-joined'){ peers.set(m.id,{name:m.name,mic:m.mic,cam:m.cam,hand:false,host:false}); await connectPeer(m.id,false); renderPeople(); addChat('Sistem',m.name+' bergabung'); }
    if(m.type==='offer'){ const pc=await connectPeer(m.from,false); await pc.setRemoteDescription(m.sdp); const a=await pc.createAnswer(); await pc.setLocalDescription(a); send({type:'answer',to:m.from,sdp:a}); }
    if(m.type==='answer'){ const p=peers.get(m.from); if(p&&p.pc) await p.pc.setRemoteDescription(m.sdp); }
    if(m.type==='ice'){ const p=peers.get(m.from); if(p&&p.pc&&m.candidate) try{await p.pc.addIceCandidate(m.candidate)}catch(_){} }
    if(m.type==='peer-left'){ const p=peers.get(m.id); if(p){ if(p.pc)p.pc.close(); peers.delete(m.id);} document.getElementById('tile-'+m.id)?.remove(); renderPeople(); }
    if(m.type==='status'){ const p=peers.get(m.id); if(p){ p.mic=m.mic; p.cam=m.cam; p.hand=m.hand; p.host=m.host; } renderPeople(); renderBadges(m.id); }
    if(m.type==='chat'){ addChat(m.name,m.text); }
    if(m.type==='reaction'){ floatEmoji(m.emoji); }
    if(m.type==='mute-request'){ micOn=false; localStream.getAudioTracks().forEach(t=>t.enabled=false); syncBar(); broadcastStatus(); addChat('Sistem','Host mematikan mikrofonmu'); }
    if(m.type==='kicked'){ alert('Kamu dikeluarkan dari rapat oleh host.'); location.reload(); }
    if(m.type==='lock'){ locked=m.locked; syncLockBtn(); addChat('Sistem',locked?'Ruangan dikunci host':'Kunci ruangan dibuka'); }
    if(m.type==='host'){ amHost=true; document.getElementById('btnLock').style.display=''; document.getElementById('btnBo').style.display=''; document.getElementById('pollHost').style.display=''; renderPeople(); addChat('Sistem','Kamu sekarang host'); }
    if(m.type==='wb'){ wbDrawStroke(m.stroke); }
    if(m.type==='wb-init'){ (m.strokes||[]).forEach(wbDrawStroke); }
    if(m.type==='wb-clear'){ wbClearLocal(); }
    if(m.type==='poll'){ renderPoll(m.poll); }
    if(m.type==='caption'){ showCaption(m.name,m.text); }
    if(m.type==='file'){ addFileChat(m.name,m.fileName,m.data); }
    if(m.type==='move'){ moveRoom(m.room,m.label); }
    if(m.type==='bo-info'){ showBoInfo(m.text); }
    if(m.type==='broadcast-all'){ addChat('Host (semua ruang)',m.text); }
  };
}
function send(m){ if(ws&&ws.readyState===1) ws.send(JSON.stringify(m)); }
function broadcastStatus(){ send({type:'status',mic:micOn,cam:camOn,hand:handOn}); renderPeople(); renderBadges('me'); }

function currentVideoTrack(){ if(bgMode!=='off'&&bgStream) return bgStream.getVideoTracks()[0]; return localStream.getVideoTracks()[0]; }
function currentStream(){ if(sharing&&screenStream) return screenStream; if(bgMode!=='off'&&bgStream){ const s=new MediaStream([...bgStream.getVideoTracks(),...localStream.getAudioTracks()]); return s; } return localStream; }
async function connectPeer(id,initiator){
  let p=peers.get(id); if(!p){ p={name:'Peserta'}; peers.set(id,p); }
  if(p.pc) return p.pc;
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]}); p.pc=pc;
  const stream=currentStream();
  stream.getTracks().forEach(tr=>pc.addTrack(tr,stream));
  pc.ontrack=e=>{ tile(id,p.name,e.streams[0],false); watchSpeaking(id,e.streams[0]); renderBadges(id); };
  pc.onicecandidate=e=>{ if(e.candidate) send({type:'ice',to:id,candidate:e.candidate}); };
  if(initiator){ const o=await pc.createOffer(); await pc.setLocalDescription(o); send({type:'offer',to:id,sdp:o}); }
  return pc;
}

function tile(id,name,stream,muted){
  let t=document.getElementById('tile-'+id);
  if(!t){ t=document.createElement('div'); t.className='tile'; t.id='tile-'+id;
    t.innerHTML='<video autoplay playsinline></video><div class="badges"></div><div class="label"></div><div class="tileBtns"><button onclick="pinTile(\''+id+'\')">📌</button><button onclick="fullTile(\''+id+'\')">⛶</button></div>';
    grid.appendChild(t); }
  const v=t.querySelector('video'); v.srcObject=stream; v.muted=!!muted;
  const spk=document.getElementById('spkSel').value; if(spk&&v.setSinkId) v.setSinkId(spk).catch(()=>{});
  t.querySelector('.label').textContent=name;
}
function renderBadges(id){
  const t=document.getElementById('tile-'+id); if(!t)return;
  let mic,cam,hand,host;
  if(id==='me'){ mic=micOn;cam=camOn;hand=handOn;host=amHost; }
  else { const p=peers.get(id); if(!p)return; mic=p.mic;cam=p.cam;hand=p.hand;host=p.host; }
  t.querySelector('.badges').innerHTML=(host?'<span class="badge">👑 Host</span>':'')+(hand?'<span class="badge">✋</span>':'')+'<span class="badge">'+(mic?'🎙️':'🔇')+'</span><span class="badge">'+(cam?'📷':'🚫')+'</span>';
}
function pinTile(id){ document.querySelectorAll('.tile').forEach(t=>{ if(t.id==='tile-'+id) t.classList.toggle('pinned'); else t.classList.remove('pinned'); }); }
function fullTile(id){ const t=document.getElementById('tile-'+id); if(t&&t.requestFullscreen) t.requestFullscreen(); }

function watchSpeaking(id,stream){
  try{
    audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
    const src=audioCtx.createMediaStreamSource(stream); const an=audioCtx.createAnalyser(); an.fftSize=512; src.connect(an);
    const data=new Uint8Array(an.frequencyBinCount);
    setInterval(()=>{ an.getByteTimeDomainData(data); let sum=0; for(let i=0;i<data.length;i++){const v=(data[i]-128)/128; sum+=v*v;} const rms=Math.sqrt(sum/data.length);
      const t=document.getElementById('tile-'+id); if(t) t.classList.toggle('speaking',rms>0.06); },200);
  }catch(_){}
}

function renderPeople(){
  const list=document.getElementById('plist'); list.innerHTML='';
  const all=[{id:'me',name:myName+' (Saya)',mic:micOn,cam:camOn,hand:handOn,host:amHost}];
  peers.forEach((p,id)=>all.push({id,name:p.name,mic:p.mic,cam:p.cam,hand:p.hand,host:p.host}));
  document.getElementById('pcount').textContent=all.length;
  all.forEach(p=>{ const d=document.createElement('div'); d.className='pitem';
    d.innerHTML='<span>'+(p.host?'👑 ':'')+escapeHtml(p.name)+(p.hand?' ✋':'')+'</span><span>'+(p.mic?'🎙️':'🔇')+' '+(p.cam?'📷':'🚫')+'</span>';
    if(amHost&&p.id!=='me'){ const a=document.createElement('span'); a.className='acts';
      a.innerHTML='<button onclick="hostMute(\''+p.id+'\')">Mute</button><button onclick="hostKick(\''+p.id+'\')">Keluarkan</button>'; d.appendChild(a); }
    list.appendChild(d); });
}
function escapeHtml(s){ return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function hostMute(id){ send({type:'mute-request',to:id}); }
function hostKick(id){ if(confirm('Keluarkan peserta ini?')) send({type:'kick',to:id}); }
function toggleLock(){ send({type:'lock',locked:!locked}); }
function syncLockBtn(){ document.getElementById('btnLock').textContent=locked?'🔒 Buka Kunci':'🔓 Kunci Ruangan'; }

function linkify(s){ return escapeHtml(s).replace(/(https?:\/\/[^\s<]+)/g,'<a class="fileLink" target="_blank" rel="noopener" href="$1">$1</a>'); }
function addChat(name,text){ const b=document.getElementById('chatBox'); const d=document.createElement('div'); d.className='cmsg'; d.innerHTML='<b>'+escapeHtml(name)+':</b> '+linkify(text); b.appendChild(d); b.scrollTop=b.scrollHeight; }
function sendChat(){ const i=document.getElementById('chatIn'); const t=i.value.trim(); if(!t)return; send({type:'chat',text:t}); addChat(myName,t); i.value=''; }
function toggleSide(){ const s=document.getElementById('side'); s.style.display=s.style.display==='none'?'flex':'none'; }
function toggleReact(){ const r=document.getElementById('reactBar'); r.style.display=r.style.display==='flex'?'none':'flex'; }
function react(e){ send({type:'reaction',emoji:e}); floatEmoji(e); }
function floatEmoji(e){ const d=document.createElement('div'); d.className='float'; d.textContent=e; d.style.left=(10+Math.random()*80)+'vw'; d.style.bottom='90px'; document.body.appendChild(d); setTimeout(()=>d.remove(),2400); }

function syncBar(){ document.getElementById('btnMic').className=micOn?'':'off'; document.getElementById('btnMic').textContent=micOn?'🎙️ Mikrofon':'🔇 Mikrofon Mati';
  document.getElementById('btnCam').className=camOn?'':'off'; document.getElementById('btnCam').textContent=camOn?'📷 Kamera':'🚫 Kamera Mati';
  document.getElementById('btnHand').className=handOn?'off':''; }
function toggleMic(){ micOn=!micOn; localStream.getAudioTracks().forEach(t=>t.enabled=micOn); syncBar(); broadcastStatus(); }
function toggleCam(){ camOn=!camOn; localStream.getVideoTracks().forEach(t=>t.enabled=camOn); syncBar(); broadcastStatus(); }
function toggleHand(){ handOn=!handOn; syncBar(); broadcastStatus(); }

async function shareScreen(){
  if(sharing){ stopShare(); return; }
  try{
    screenStream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});
    const tr=screenStream.getVideoTracks()[0];
    peers.forEach(p=>{ if(p.pc){ const s=p.pc.getSenders().find(s=>s.track&&s.track.kind==='video'); if(s)s.replaceTrack(tr); } });
    tile('me',myName+' (Layar)',screenStream,true); sharing=true;
    tr.onended=stopShare;
  }catch(_){}
}
function stopShare(){ sharing=false; const cam=currentVideoTrack();
  peers.forEach(p=>{ if(p.pc){ const s=p.pc.getSenders().find(s=>s.track&&s.track.kind==='video'); if(s&&cam)s.replaceTrack(cam); } });
  tile('me',myName+' (Saya)',currentStream(),true); if(screenStream) screenStream.getTracks().forEach(t=>t.stop()); }

function toggleRecord(){ recorder?stopRecord():startRecord(); }
function startRecord(){
  try{
    recCanvas=document.createElement('canvas'); recCanvas.width=1280; recCanvas.height=720; recCtx=recCanvas.getContext('2d');
    audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
    audioDest=audioCtx.createMediaStreamDestination();
    const mix=(stream)=>{ try{ audioCtx.createMediaStreamSource(stream).connect(audioDest); }catch(_){} };
    mix(localStream); peers.forEach(p=>{ const v=document.querySelector('#tile-'+CSS.escape([...peers.keys()].find(k=>peers.get(k)===p))+' video'); if(v&&v.srcObject) mix(v.srcObject); });
    const draw=()=>{ const vids=[...grid.querySelectorAll('video')]; const n=Math.max(1,vids.length); const cols=Math.ceil(Math.sqrt(n)); const rows=Math.ceil(n/cols);
      recCtx.fillStyle='#000'; recCtx.fillRect(0,0,1280,720);
      vids.forEach((v,i)=>{ const w=1280/cols,h=720/rows; try{ recCtx.drawImage(v,(i%cols)*w,Math.floor(i/cols)*h,w,h); }catch(_){} }); };
    draw(); recInt=setInterval(draw,100);
    const cs=recCanvas.captureStream(10); const tracks=[...cs.getVideoTracks(),...audioDest.stream.getAudioTracks()];
    recorder=new MediaRecorder(new MediaStream(tracks),{mimeType:'video/webm'}); recChunks=[];
    recorder.ondataavailable=e=>{ if(e.data.size) recChunks.push(e.data); };
    recorder.onstop=()=>{ const blob=new Blob(recChunks,{type:'video/webm'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='rekaman-mi13-meet.webm'; a.click(); };
    recorder.start();
    const b=document.getElementById('btnRec'); b.className='rec'; b.textContent='⏹️ Berhenti Rekam';
    addChat('Sistem','Rekaman dimulai (tersimpan di perangkatmu)');
  }catch(e){ alert('Rekam tidak bisa: '+e.message); }
}
function stopRecord(){ if(recorder) recorder.stop(); recorder=null; clearInterval(recInt);
  const b=document.getElementById('btnRec'); b.className=''; b.textContent='⏺️ Rekam'; }

async function copyInvite(){ const link=location.origin+'/?room='+encodeURIComponent(document.getElementById('room').value.trim());
  try{ await navigator.clipboard.writeText(link); alert('Link undangan tersalin: '+link); }catch(_){ prompt('Salin link undangan:',link); } }
function leave(){ if(recorder) stopRecord(); try{ws.close()}catch(_){} location.reload(); }

function togglePanel(id){ const p=document.getElementById(id); p.style.display=p.style.display==='block'?'none':'block'; if(id==='wbPanel') wbInitCanvas(); }

// ===== Papan tulis bersama =====
let wbCtx=null,wbDrawing=false,wbStroke=null,wbWidth=6,wbErase=false;
function wbInitCanvas(){ const c=document.getElementById('wbCanvas'); if(wbCtx) return; wbCtx=c.getContext('2d'); wbCtx.lineCap='round'; wbCtx.lineJoin='round';
  const pos=e=>{ const r=c.getBoundingClientRect(); const x=(e.touches?e.touches[0].clientX:e.clientX), y=(e.touches?e.touches[0].clientY:e.clientY); return [ (x-r.left)/r.width, (y-r.top)/r.height ]; };
  const down=e=>{ wbDrawing=true; wbStroke={color:wbErase?'#ffffff':document.getElementById('wbColor').value,width:wbErase?24:wbWidth,points:[pos(e)]}; };
  const move=e=>{ if(!wbDrawing)return; wbStroke.points.push(pos(e)); wbDrawStroke(wbStroke,true); };
  const up=()=>{ if(!wbDrawing)return; wbDrawing=false; if(wbStroke&&wbStroke.points.length>1) send({type:'wb',stroke:wbStroke}); wbStroke=null; };
  c.addEventListener('pointerdown',down); c.addEventListener('pointermove',move); c.addEventListener('pointerup',up); c.addEventListener('pointerleave',up);
}
function wbDrawStroke(s,partial){ const c=document.getElementById('wbCanvas'); if(!wbCtx) wbInitCanvas(); const x=wbCtx; x.strokeStyle=s.color; x.lineWidth=s.width; x.beginPath();
  s.points.forEach((p,i)=>{ const px=p[0]*c.width, py=p[1]*c.height; i?x.lineTo(px,py):x.moveTo(px,py); }); x.stroke(); }
function wbSetWidth(w){ wbWidth=w; wbErase=false; }
function wbEraser(){ wbErase=true; }
function wbClearLocal(){ const c=document.getElementById('wbCanvas'); if(wbCtx) wbCtx.clearRect(0,0,c.width,c.height); }
function wbClear(){ wbClearLocal(); send({type:'wb-clear'}); }

// ===== Polling =====
let myVote=-1;
function pollCreate(){ const q=document.getElementById('pollQ').value.trim(); const opts=document.getElementById('pollOpts').value.split(',').map(s=>s.trim()).filter(Boolean);
  if(!q||opts.length<2){ alert('Isi pertanyaan dan minimal 2 pilihan.'); return; } send({type:'poll-create',question:q,options:opts}); }
function renderPoll(poll){ const b=document.getElementById('pollBody'); if(!poll){ b.innerHTML='<p>Belum ada polling.</p>'; return; }
  const total=poll.votes.reduce((a,c)=>a+c,0)||0;
  b.innerHTML='<b>'+escapeHtml(poll.question)+'</b>'+(poll.closed?' <span>(ditutup)</span>':'');
  poll.options.forEach((o,i)=>{ const pct=total?Math.round(poll.votes[i]/total*100):0;
    const btn=document.createElement('button'); btn.className='pollOpt'; btn.disabled=poll.closed;
    btn.innerHTML=escapeHtml(o)+' — '+poll.votes[i]+' suara ('+pct+'%)<div class="pollBar" style="width:'+pct+'%"></div>';
    btn.onclick=()=>{ myVote=i; send({type:'poll-vote',index:i}); }; b.appendChild(btn); });
  if(amHost&&!poll.closed){ const c=document.createElement('button'); c.textContent='Tutup Polling'; c.onclick=()=>send({type:'poll-close'}); b.appendChild(c); }
}

// ===== Teks langsung (caption) =====
let recog=null,capOn=false,capTimer=null;
function toggleCaption(){ capOn=!capOn; document.getElementById('btnCap').className=capOn?'off':'';
  document.getElementById('captionBar').style.display=capOn?'block':'none';
  if(capOn){ const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){ alert('Teks langsung tidak didukung di peramban ini. Coba Chrome.'); capOn=false; document.getElementById('btnCap').className=''; return; }
    recog=new SR(); recog.lang='id-ID'; recog.continuous=true; recog.interimResults=true;
    recog.onresult=e=>{ let txt=''; for(let i=e.resultIndex;i<e.results.length;i++) txt+=e.results[i][0].transcript;
      if(txt.trim()){ showCaption(myName,txt); send({type:'caption',text:txt}); } };
    recog.onend=()=>{ if(capOn) try{recog.start()}catch(_){} };
    try{recog.start()}catch(_){}
  } else if(recog){ try{recog.stop()}catch(_){} recog=null; }
}
function showCaption(name,text){ const b=document.getElementById('captionBar'); b.style.display='block'; b.textContent=name+': '+text;
  clearTimeout(capTimer); capTimer=setTimeout(()=>{ if(!capOn) b.style.display='none'; else b.textContent=''; },5000); }

// ===== Kirim file di chat =====
function sendFile(input){ const f=input.files[0]; input.value=''; if(!f)return;
  if(f.size>2*1024*1024){ alert('File terlalu besar. Maksimal 2 MB.'); return; }
  const r=new FileReader(); r.onload=()=>{ send({type:'file',fileName:f.name,data:r.result}); addFileChat(myName,f.name,r.result); }; r.readAsDataURL(f); }
function addFileChat(name,fileName,data){ const b=document.getElementById('chatBox'); const d=document.createElement('div'); d.className='cmsg';
  d.innerHTML='<b>'+escapeHtml(name)+':</b> 📎 <a class="fileLink" download="'+escapeHtml(fileName)+'" href="'+data+'">'+escapeHtml(fileName)+'</a>';
  b.appendChild(d); b.scrollTop=b.scrollHeight; }

// ===== Breakout room =====
let inBreakout=false,mainRoom=null;
function breakoutOpen(){ const n=parseInt(prompt('Berapa ruang kelompok? (2-4)','2')||'0'); if(n>=2&&n<=4) send({type:'breakout-open',count:n}); }
function breakoutClose(){ send({type:'breakout-close'}); }
function broadcastAll(){ const t=prompt('Pesan untuk semua ruang kelompok:'); if(t) send({type:'broadcast-all',text:t}); }
function showBoInfo(text){ const b=document.getElementById('boBar'); b.style.display='block';
  b.innerHTML=escapeHtml(text)+(amHost&&!inBreakout?' <button onclick="breakoutClose()">Tutup Breakout</button> <button onclick="broadcastAll()">Pesan ke Semua Ruang</button>':''); }
function moveRoom(room,label){ inBreakout=!!label; if(!mainRoom) mainRoom=myRoom;
  peers.forEach(p=>{ if(p.pc)p.pc.close(); }); peers.clear();
  document.querySelectorAll('.tile').forEach(t=>{ if(t.id!=='tile-me') t.remove(); });
  myRoom=room; renderPeople();
  const b=document.getElementById('boBar'); b.style.display='block';
  b.textContent=label?('Kamu di '+label+'. Host akan menutup ruang ini bila selesai.'):'Kamu kembali ke ruang utama.';
  if(!label) setTimeout(()=>b.style.display='none',4000);
  send({type:'join',room:myRoom,name:myName,pass:'',mic:micOn,cam:camOn,breakout:inBreakout});
}

// ===== Latar virtual / blur =====
let bgMode='off',bgStream=null,bgInt=null,bgVideo=null;
function setBg(mode){ bgMode=mode;
  if(mode==='off'){ clearInterval(bgInt); if(bgStream) bgStream.getTracks().forEach(t=>t.stop()); bgStream=null;
    const cam=localStream.getVideoTracks()[0]; peers.forEach(p=>{ if(p.pc){ const s=p.pc.getSenders().find(s=>s.track&&s.track.kind==='video'); if(s&&cam&&!sharing)s.replaceTrack(cam); } });
    tile('me',myName+' (Saya)',currentStream(),true); return; }
  bgVideo=bgVideo||document.createElement('video'); bgVideo.muted=true; bgVideo.playsInline=true; bgVideo.srcObject=localStream; bgVideo.play().catch(()=>{});
  const cv=document.createElement('canvas'); cv.width=640; cv.height=360; const x=cv.getContext('2d');
  const drawBg=()=>{ if(mode==='blur'){ x.filter='blur(14px)'; x.drawImage(bgVideo,-20,-20,680,400); x.filter='none'; }
    else { const g=x.createLinearGradient(0,0,640,360);
      if(mode==='hijau'){ g.addColorStop(0,'#14553b'); g.addColorStop(1,'#2e8b62'); }
      else if(mode==='biru'){ g.addColorStop(0,'#123a6e'); g.addColorStop(1,'#3a7bd5'); }
      else { g.addColorStop(0,'#dfe9e4'); g.addColorStop(1,'#9db8ab'); }
      x.fillStyle=g; x.fillRect(0,0,640,360);
      if(mode==='kantor'){ x.fillStyle='rgba(255,255,255,.55)'; x.fillRect(40,50,150,110); x.fillRect(450,50,150,110); x.fillStyle='rgba(20,85,59,.5)'; x.fillRect(0,300,640,60); } }
    x.save(); x.beginPath(); x.ellipse(320,205,175,195,0,0,Math.PI*2); x.clip(); x.drawImage(bgVideo,0,0,640,360); x.restore(); };
  drawBg(); clearInterval(bgInt); bgInt=setInterval(drawBg,66);
  bgStream=cv.captureStream(15);
  const tr=bgStream.getVideoTracks()[0];
  peers.forEach(p=>{ if(p.pc){ const s=p.pc.getSenders().find(s=>s.track&&s.track.kind==='video'); if(s&&!sharing)s.replaceTrack(tr); } });
  tile('me',myName+' (Saya)',currentStream(),true);
}

initPreview();
</script></body></html>`;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
});
const wss = new WebSocket.Server({ server });
const rooms = new Map(); // room -> {members:Set, pass, hostId, locked}
let seq = 0;

function roomOf(name) {
  if (!rooms.has(name)) rooms.set(name, { members: new Set(), pass: null, hostId: null, locked: false, wb: [], poll: null, pollVotes: new Map(), breakouts: null });
  return rooms.get(name);
}
function pollState(room) {
  if (!room.poll) return null;
  const votes = room.poll.options.map(() => 0);
  room.pollVotes.forEach(i => { if (votes[i] !== undefined) votes[i]++; });
  return { question: room.poll.question, options: room.poll.options, votes, closed: room.poll.closed };
}
function broadcast(room, msg, except) {
  room.members.forEach(p => { if (p !== except && p.readyState === 1) p.send(JSON.stringify(msg)); });
}
function memberInfo(ws) { return { id: ws.id, name: ws.name, mic: ws.mic, cam: ws.cam, hand: ws.hand, host: ws.isHost }; }

wss.on('connection', ws => {
  ws.id = 'p' + (++seq); ws.name = 'Peserta'; ws.mic = true; ws.cam = true; ws.hand = false; ws.isHost = false;
  let roomName = null, room = null;

  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (m.type === 'join') {
      if (room && room.members.has(ws)) { room.members.delete(ws); broadcast(room, { type: 'peer-left', id: ws.id }); if (room.members.size === 0) rooms.delete(roomName); ws.isHost = false; }
      roomName = m.room || 'MI13Meet'; room = roomOf(roomName);
      if (room.locked && room.members.size > 0) { ws.send(JSON.stringify({ type: 'join-error', reason: 'Ruangan dikunci host.' })); return; }
      if (room.pass !== null && room.pass !== '' && (m.pass || '') !== room.pass) { ws.send(JSON.stringify({ type: 'join-error', reason: 'Kata sandi ruangan salah.' })); return; }
      if (room.members.size === 0) { room.pass = m.pass || ''; ws.isHost = true; room.hostId = ws.id; }
      ws.name = m.name || 'Peserta'; ws.mic = m.mic !== false; ws.cam = m.cam !== false;
      const peers = [...room.members].map(memberInfo);
      room.members.add(ws);
      ws.send(JSON.stringify({ type: 'joined', id: ws.id, host: ws.isHost, locked: room.locked, peers }));
      ws.send(JSON.stringify({ type: 'wb-init', strokes: room.wb }));
      if (room.poll) ws.send(JSON.stringify({ type: 'poll', poll: pollState(room) }));
      broadcast(room, { type: 'peer-joined', ...memberInfo(ws) }, ws);
      return;
    }
    if (!room) return;
    if (m.type === 'status') {
      ws.mic = !!m.mic; ws.cam = !!m.cam; ws.hand = !!m.hand;
      broadcast(room, { type: 'status', ...memberInfo(ws) }, ws);
    } else if (m.type === 'chat') {
      broadcast(room, { type: 'chat', name: ws.name, text: String(m.text || '').slice(0, 1000) }, ws);
    } else if (m.type === 'reaction') {
      broadcast(room, { type: 'reaction', emoji: String(m.emoji || '👍').slice(0, 8) }, ws);
    } else if (m.type === 'lock' && ws.isHost) {
      room.locked = !!m.locked;
      broadcast(room, { type: 'lock', locked: room.locked });
    } else if ((m.type === 'kick' || m.type === 'mute-request') && ws.isHost && m.to) {
      const t = [...room.members].find(p => p.id === m.to);
      if (t) t.send(JSON.stringify({ type: m.type === 'kick' ? 'kicked' : 'mute-request' }));
    } else if (m.type === 'wb' && m.stroke) {
      room.wb.push(m.stroke); if (room.wb.length > 500) room.wb.shift();
      broadcast(room, { type: 'wb', stroke: m.stroke }, ws);
    } else if (m.type === 'wb-clear') {
      room.wb = []; broadcast(room, { type: 'wb-clear' }, ws);
    } else if (m.type === 'poll-create' && ws.isHost) {
      room.poll = { question: String(m.question || '').slice(0, 200), options: (m.options || []).slice(0, 8).map(o => String(o).slice(0, 80)), closed: false };
      room.pollVotes = new Map();
      broadcast(room, { type: 'poll', poll: pollState(room) });
    } else if (m.type === 'poll-vote' && room.poll && !room.poll.closed) {
      room.pollVotes.set(ws.id, m.index);
      broadcast(room, { type: 'poll', poll: pollState(room) });
    } else if (m.type === 'poll-close' && ws.isHost && room.poll) {
      room.poll.closed = true;
      broadcast(room, { type: 'poll', poll: pollState(room) });
    } else if (m.type === 'caption') {
      broadcast(room, { type: 'caption', name: ws.name, text: String(m.text || '').slice(0, 300) }, ws);
    } else if (m.type === 'file' && m.data && String(m.data).length <= 3000000) {
      broadcast(room, { type: 'file', name: ws.name, fileName: String(m.fileName || 'file').slice(0, 120), data: m.data }, ws);
    } else if (m.type === 'breakout-open' && ws.isHost && !roomName.includes('::')) {
      const count = Math.max(2, Math.min(4, m.count || 2));
      const subs = []; for (let i = 1; i <= count; i++) subs.push(roomName + '::B' + i);
      room.breakouts = subs;
      const guests = [...room.members].filter(p => p !== ws);
      guests.forEach((p, i) => { const sub = subs[i % count]; p.send(JSON.stringify({ type: 'move', room: sub, label: 'Ruang Kelompok ' + ((i % count) + 1) })); });
      ws.send(JSON.stringify({ type: 'bo-info', text: 'Breakout aktif: ' + guests.length + ' peserta dibagi ke ' + count + ' ruang kelompok.' }));
    } else if (m.type === 'breakout-close' && ws.isHost && room.breakouts) {
      room.breakouts.forEach(sub => { const r = rooms.get(sub); if (r) r.members.forEach(p => p.send(JSON.stringify({ type: 'move', room: roomName, label: null }))); });
      room.breakouts = null;
      ws.send(JSON.stringify({ type: 'bo-info', text: 'Breakout ditutup, semua peserta kembali ke ruang utama.' }));
    } else if (m.type === 'broadcast-all' && ws.isHost && room.breakouts) {
      room.breakouts.forEach(sub => { const r = rooms.get(sub); if (r) r.members.forEach(p => p.send(JSON.stringify({ type: 'broadcast-all', text: String(m.text || '').slice(0, 300) }))); });
    } else if (m.to) {
      const t = [...room.members].find(p => p.id === m.to);
      if (t) t.send(JSON.stringify({ ...m, from: ws.id, name: ws.name }));
    }
  });

  ws.on('close', () => {
    if (room && room.members.has(ws)) {
      room.members.delete(ws);
      broadcast(room, { type: 'peer-left', id: ws.id });
      if (ws.isHost && room.members.size > 0) {
        const next = [...room.members][0]; next.isHost = true; room.hostId = next.id;
        next.send(JSON.stringify({ type: 'host' }));
        broadcast(room, { type: 'status', ...memberInfo(next) });
      }
      if (room.members.size === 0) rooms.delete(roomName);
    }
  });
});

const port = process.env.PORT || 3000;
server.listen(port, () => console.log('MI13 Meet Mandiri v3 jalan di port ' + port));
