'use strict';
/* Winatra front-end: routing hash, Bootstrap 5.3, mode demo otomatis bila API kosong */
const API=window.WINATRA_API,DEMO_ON=!API||API.startsWith('GANTI'),app=document.getElementById('app'),$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=u=>/^https?:\/\//i.test(u||'')?esc(u):'';
const fid=u=>{const m=String(u||'').match(/\/d\/([\w-]+)|[?&]id=([\w-]+)/);return m&&(m[1]||m[2])};
const thumb=u=>fid(u)?`https://drive.google.com/thumbnail?id=${fid(u)}&sz=w800`:url(u);
const fmt=d=>{const x=new Date(d);return isNaN(x)?esc(d):x.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})};
const wa=n=>{let d=String(n||'').replace(/\D/g,'');if(d.startsWith('0'))d='62'+d.slice(1);return d?'https://wa.me/'+d:''};
const para=s=>esc(s).split('\n').filter(Boolean).map(x=>`<p>${x}</p>`).join('');
const ses=()=>{try{return JSON.parse(sessionStorage.getItem('w'))}catch(e){return null}};
const J=s=>{try{return JSON.parse(s||'[]')}catch(e){return[]}};
const PAGE=document.body.dataset.page||'';
if(DEMO_ON)$('#demo').hidden=false;
const DASH=r=>r==='admin'?'admin.html':r==='kemahasiswaan'?'kemahasiswaan.html':'ormawa.html';
const DEMO_USERS={kemahasiswaan:['kem123','kemahasiswaan','Kemahasiswaan Demo',''],admin:['admin123','admin','Admin Demo',''],ormawa:['ormawa123','ormawa','Ormawa Demo','UKM Demo']};

/* ---- UI: toast + modal ---- */
function toast(msg,ok=true){const el=document.createElement('div');el.className='toast '+(ok?'ok':'er');el.setAttribute('role','status');
  el.innerHTML=`<div class="tb"><i class="bi ${ok?'bi-check-circle-fill':'bi-exclamation-triangle-fill'}"></i><span class="flex-grow-1">${esc(msg)}</span><button class="btn-close" data-bs-dismiss="toast" aria-label="Tutup"></button></div>`;
  $('#tc').append(el);el.addEventListener('hidden.bs.toast',()=>el.remove());new bootstrap.Toast(el,{delay:3600}).show()}
const MD=new bootstrap.Modal('#m');
const modal=(t,b,f='')=>{$('#mt').textContent=t;$('#mb').innerHTML=b;$('#mf').innerHTML=f;MD.show()};

/* ---- API (+ simulasi demo) ---- */
const cache={};let DB=null;
const GENERIC='Terjadi gangguan. Silakan coba lagi nanti.';
const friendly=m=>/Cannot read|undefined|null|getDataRange|getRange|TypeError|ReferenceError|Exception|tidak dikenal|Syntax|Service|Script|Failed to fetch|NetworkError|Load failed|JSON|Unexpected/i.test(String(m))?(console.error('[server]',m),GENERIC):m;
async function get(sheet,f){try{return await get0(sheet,f)}catch(e){throw new Error(friendly(e.message))}}
const isOff=async k=>{try{return (await get('pengaturan')).some(x=>x.id===k&&String(x.tampil).toLowerCase()==='off')}catch(e){return false}};
const deriveStruktur=db=>{const out=[];let u=0;const add=(b,j,n,f,i)=>out.push({id:String(++u),urut:u*10,bagian:b,jabatan:j,nama:n||'',foto:f||'',ikon:i||''});(db.pejabat||[]).filter(x=>x.jabatan&&!/pertimbangan|khusus/i.test(x.jabatan)).sort((a,b)=>a.urut-b.urut).forEach(x=>add('Pimpinan',x.jabatan,x.nama,x.foto,/sekretaris/i.test(x.jabatan)?'sekretaris-kabinet':''));[...(db.kementerian||[])].sort((a,b)=>a.urut-b.urut).filter(x=>x.logo!=='presiden-wapres').forEach(m=>{add(m.nama,'Menteri',m.menteri,m.foto,'');J(m.departemen).forEach(d=>add(m.nama,d.n,d.p,d.f,d.i))});return out};
const demoMask=(sheet,d,f,db)=>{const key=sheet==='tim'?'tim':sheet==='pejabat'?'struktur':sheet==='struktur'?(f==='kementerian'?'kementerian':'struktur'):(f==='struktur'?'struktur':'kementerian');if(!['kementerian','pejabat','tim','struktur'].includes(sheet)||!(db.pengaturan||[]).some(x=>x.id===key&&x.tampil==='off'))return d;return d.map(r=>{if(sheet==='kementerian'){r.menteri='Nama Lengkap';r.foto='';r.departemen=JSON.stringify(J(r.departemen).map(x=>({...x,p:'Nama Lengkap',f:''})))}else{r.nama='Nama Lengkap';r.foto=''}return r})};
async function post(b){try{return await post0(b)}catch(e){throw new Error(friendly(e.message))}}
async function get0(sheet,f){
  if(DEMO_ON){const db=JSON.parse(sessionStorage.getItem('wdb')||'null')||DEMO,d=structuredClone(sheet==='struktur'?(db.struktur||deriveStruktur(db)):(db[sheet]||[]));return sheet==='event'?d.filter(x=>x.status==='Tayang'&&x.arsip!=='ya'):demoMask(sheet,d,f,db)}
  const ck=sheet+(f||'');if(cache[ck])return cache[ck];
  const r=await (await fetch(`${API}?sheet=${sheet}${f?'&for='+f:''}`)).json();if(!r.ok)throw new Error(r.error);return cache[ck]=sheet==='event'?r.data.filter(x=>x.arsip!=='ya'):r.data}
async function post0(b){
  if(DEMO_ON){DB=DB||JSON.parse(sessionStorage.getItem('wdb')||'null')||structuredClone(DEMO);const sv=()=>sessionStorage.setItem('wdb',JSON.stringify(DB));await new Promise(r=>setTimeout(r,250));const k=b.sheet==='users'?'username':'id';
    if(b.action==='login'){const u=DEMO_USERS[b.username];if(!u||u[0]!==b.password)throw new Error('Username atau kata sandi salah');return{ok:true,token:'demo',user:{username:b.username,role:u[1],nama:u[2],ormawa:u[3]}}}
    if(b.sheet==='struktur'&&!DB.struktur)DB.struktur=deriveStruktur(DB);
    const t=DB[b.sheet]=DB[b.sheet]||[];
    if(b.action==='list'){const u=ses()?.user;let d=t;if(u&&u.role==='kemahasiswaan')d=t.map(({kritik_saran,...r})=>r);else if(u&&u.role!=='admin'&&['event','proker','lpj'].includes(b.sheet))d=t.filter(x=>x.pemilik===u.username);return{ok:true,data:d}}
    if(b.action==='save'){const old=t.find(x=>b.row[k]&&String(x[k])===String(b.row[k])),row={...old,...b.row},u=ses()?.user;if(u&&u.role!=='admin'&&b.sheet==='event'){row.pemilik=u.username;row.penyelenggara=u.ormawa;row.status='Menunggu'}if(['proker','lpj'].includes(b.sheet)){const A=u&&u.role==='admin';if(u&&!A){row.pemilik=u.username;row.ormawa=u.ormawa;row.status='Ditinjau';row.catatan='';row.status_kem='';row.catatan_kem='';row.nominal_acc=''}else if(A&&(!old||old.pemilik==='admin')){row.pemilik='admin';row.ormawa='BEM';row.status='Diterima';row.status_kem='Menunggu';row.catatan='';row.catatan_kem='';row.nominal_acc=''}if(row.jenis==='Non Dana')row.anggaran='';if(b.sheet==='lpj'){const pr=(DB.proker||[]).find(x=>String(x.id)===String(row.proker_id)&&x.pemilik===row.pemilik&&x.status_kem==='Disetujui');row.nominal_acc=pr?(pr.nominal_acc||''):''}if(!old)row.dibuat=new Date().toISOString().slice(0,10)}if(!row[k])row[k]=Date.now();const i=t.findIndex(x=>String(x[k])===String(row[k]));i<0?t.push(row):t[i]=row;sv();return{ok:true,id:row[k]}}
    if(b.action==='arsip'){const r=t.find(x=>String(x.id)===String(b.id));if(r)r.arsip=b.val?'ya':'';sv();return{ok:true}}
    if(b.action==='tinjau'){const r=t.find(x=>String(x.id)===String(b.id));if(r){r.status=b.status;r.catatan=b.catatan;r.status_kem=b.status==='Diterima'?(r.status_kem||'Menunggu'):'';if(b.status!=='Diterima')r.catatan_kem='';if(b.status==='Diterima'&&b.nominal_acc)r.nominal_acc=b.nominal_acc}sv();return{ok:true}}
    if(b.action==='decide_kem'){const r=t.find(x=>String(x.id)===String(b.id));if(r){r.status_kem=b.status;r.catatan_kem=b.catatan;if(b.sheet==='proker')r.nominal_acc=b.status==='Disetujui'&&r.jenis==='Dana'?(b.nominal_acc||''):''}sv();return{ok:true}}
    if(b.action==='remove'){DB[b.sheet]=t.filter(x=>String(x[k])!==String(b.id));sv();return{ok:true}}}
  const s=ses();if(s)b.token=s.token;
  const r=await (await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(b)})).json();
  if(!r.ok){if(/Sesi/.test(r.error)){sessionStorage.removeItem('w');navLogin()}throw new Error(r.error)}return r}

/* ---- komponen ---- */
const head=(t,p)=>`<section class="ph"><span class="pxb" style="right:6%;top:32px"></span><div class="container"><h1>${t}</h1><p>${p||''}</p></div></section>`;
const sec=(t,sub,body,more)=>`<section class="sec"><div class="container">${t?`<div class="bar"><div><h2>${t}</h2><p class="sub mb-0">${sub||''}</p></div>${more?`<a class="btn-px alt" href="${more}">Lihat semua</a>`:''}</div>`:''}${body}</div></section>`;
const empty=t=>`<div class="note">${t}</div>`;
const rv=(arr,fn)=>arr.map((x,i)=>fn(x).replace('class="card','style="--i:'+(i%6)+'" data-rv class="card').replace('data-rv class="card','class="rv card')).join('');
const im=(src,alt,c='')=>`<div class="im ${c}">${src?`<img loading="lazy" src="${thumb(src)}" alt="${esc(alt)}" onerror="this.remove()">`:''}</div>`;
const beritaCard=b=>`<a class="card" href="#/berita/${esc(b.id)}">${im(b.gambar,'')}<span class="tag">${fmt(b.tanggal)}</span><h3>${esc(b.judul)}</h3><p>${esc(b.ringkasan)}</p></a>`;
const eventCard=e=>`<button class="card bk ev text-start" data-ev="${esc(e.id)}">${im(e.poster,'Poster '+e.judul,'t')}<span class="tag">${esc(e.penyelenggara)}</span><h3>${esc(e.judul)}</h3><p>${fmt(e.tanggal)}${e.lokasi?' &middot; '+esc(e.lokasi):''}</p><div><span class="btn-px sm">Lihat detail</span></div></button>`;

/* ---- halaman publik ---- */
async function home(){
  const [b,e,tt]=await Promise.all([get('berita').catch(()=>[]),get('event').catch(()=>[]),get('tentang').catch(()=>[])]);const tag=((tt.find(r=>r.id==='tagline')||{}).isi||'').trim()||TT0.tagline;
  const bs=[...b].sort((x,y)=>String(y.tanggal).localeCompare(x.tanggal)).slice(0,3),es=[...e].sort((x,y)=>String(x.tanggal).localeCompare(y.tanggal)).slice(0,3);
  const q=[['event','dept-seni-olahraga-kebudayaan','Lihat Event','Agenda BEM dan ormawa'],['template','sekretaris-kabinet','Unduh Template','Surat dan administrasi'],['kementerian','staf-khusus-komunikasi','Call Center','Pengaduan dan aspirasi'],['ebook','dept-pendidikan-literasi','E-book Gratis','Koleksi bacaan']];
  return `<section class="hero"><span class="pxb a"></span><span class="pxb b"></span><div class="container"><div class="row align-items-center g-4"><div class="col-lg-7"><span class="eyebrow hi" style="--i:0">BEM IKIP PGRI BOJONEGORO</span><h1 class="hi" style="--i:1">Kabinet Winatra</h1><h2 class="hi" style="--i:2">${esc(tag)}</h2><p class="hi" style="--i:3">Pusat informasi, layanan, dan kolaborasi Badan Eksekutif Mahasiswa IKIP PGRI Bojonegoro bersama seluruh ormawa.</p><div class="cta hi" style="--i:4"><a class="btn-px" href="#/berita">Lihat berita terbaru</a><a class="btn-px alt" href="#/login">Masuk ormawa</a></div></div><div class="col-lg-5"><div class="stage hi" style="--i:3"><i></i><i></i><i></i><img src="assets/logo/kabinet-winatra-coklat.svg" alt="Logo Kabinet Winatra"></div></div></div></div></section>
  <section class="sec qk"><div class="container"><div class="grid g4">${q.map((x,i)=>`<a class="card quick rv" style="--i:${i}" href="#/${x[0]}"><img src="assets/ikon/${x[1]}.png" alt=""><div><b>${x[2]}</b><br><small>${x[3]}</small></div></a>`).join('')}</div></div></section>
  ${sec('Berita dan Media','Kabar terbaru dari BEM dan ormawa',bs.length?`<div class="grid g3">${rv(bs,beritaCard)}</div>`:empty('Belum ada berita.'),'#/berita')}
  ${sec('Event Mendatang','Kegiatan BEM, UKM, dan HMP',es.length?`<div class="books">${rv(es,eventCard)}</div>`:empty('Belum ada event tayang.'),'#/event')}`}
async function berita(id){
  const b=await get('berita');
  if(id){const x=b.find(i=>String(i.id)===id);if(!x)return empty('Berita tidak ditemukan.');
    return head(esc(x.judul),`${fmt(x.tanggal)}${x.penulis?' &middot; '+esc(x.penulis):''}`)+`<section class="sec"><div class="container"><div class="prose">${x.gambar?`<img src="${thumb(x.gambar)}" alt="" onerror="this.remove()">`:''}${para(x.isi)}<a class="btn-px alt mt-3" href="#/berita"><i class="bi bi-arrow-left"></i> Kembali</a></div></div></section>`}
  const s=[...b].sort((x,y)=>String(y.tanggal).localeCompare(x.tanggal));
  return head('Berita dan Media','Kabar terbaru dari BEM dan ormawa')+sec('','',s.length?`<div class="grid g3">${rv(s,beritaCard)}</div>`:empty('Belum ada berita.'))}
const ini=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const photo=(u,n,w=96)=>`<div class="ph-w" style="--pw:${w}px"><span>${esc(ini(n))}</span>${u?`<img loading="lazy" src="${thumb(u)}" alt="Foto ${esc(n)}" onerror="this.remove()">`:''}</div>`;
const person=(p,cls='',w=104,tag='div',href='')=>`<${tag} class="pc ${cls}"${href?` href="${href}"`:''}>${photo(p.foto,p.nama,w)}<b class="pn">${esc(p.nama||'Belum diisi')}</b><span class="pj">${esc(p.jabatan)}</span>${p.extra||''}</${tag}>`;
const dc=m=>{if(m.logo==='presiden-wapres')return 'Pimpinan BEM';const d=J(m.departemen),n=d.filter(i=>/^Departemen/.test(i.n)).length,st=d.length-n;return `${n} departemen${st?` &middot; ${st} staf`:''}`};
const ICO={'sekretaris':'sekretaris-kabinet','pertimbangan':'dewan-pertimbangan-presiden','khusus':'staf-khusus-komunikasi'};
const icoOf=j=>{const k=Object.keys(ICO).find(x=>String(j).toLowerCase().includes(x));return k?`assets/ikon/${ICO[k]}.png`:''};
const pr=(p,o={})=>{const t=o.tag||'div';return `<${t} class="pr ${o.cls||''}"${o.href?` href="${o.href}"`:''}${o.at?' '+o.at:''}>${photo(p.foto,p.nama,o.w||52)}<span class="pt"><b>${esc(p.nama||'Belum diisi')}</b><small>${esc(p.jabatan)}</small></span>${o.logo?`<img class="pl" src="${o.logo}" alt="">`:''}</${t}>`};
async function struktur(){
  const [k,rows,off]=await Promise.all([get('kementerian','struktur'),get('struktur','struktur'),isOff('struktur')]);k.sort((a,b)=>a.urut-b.urut);S.stRows=rows;
  const by=g=>rows.filter(r=>r.bagian===g).sort((a,b)=>(+a.urut||0)-(+b.urut||0)),isMn=r=>/^menteri\b/i.test(r.jabatan),mem=k.filter(x=>x.logo!=='presiden-wapres'),LG='assets/logo/presiden-wapres.png';
  const ico=(r,fb)=>r.ikon?`assets/ikon/${esc(r.ikon)}.png`:fb;
  const box=(r,o={})=>pr(r,{...o,tag:r.tupoksi?'button':'div',at:r.tupoksi?`type="button" data-st="${esc(r.id)}" title="Lihat tugas pokok dan fungsi"`:''});
  const p=by('Pimpinan'),pres=p.find(x=>/^presiden/i.test(x.jabatan)),wp=p.find(x=>/^wakil/i.test(x.jabatan)),sek=p.find(x=>/sekretaris/i.test(x.jabatan)),sf=[...by('Staf Khusus'),...p.filter(x=>![pres,wp,sek].includes(x))];
  const top=`<div class="top4">
    ${pres?`<div class="t-pres">${box(pres,{cls:'dk big',w:60,logo:LG})}</div>`:''}<div class="t-v1"></div>
    ${wp?`<div class="t-wp">${box(wp,{cls:'wp big',w:60,logo:LG})}</div>`:''}
    ${sek?`<div class="t-sk">${box(sek,{w:52,logo:ico(sek,'assets/ikon/sekretaris-kabinet.png')})}</div>`:''}
    ${sf.length?`<div class="t-sf"><div class="hd2 sfh"><img class="pl" src="${LG}" alt=""><b>Staf Khusus</b></div><div class="sfl">${sf.map(r=>`<div class="sfi">${box(r,{w:44,logo:ico(r,LG)})}</div>`).join('')}</div></div>`:''}
    <div class="t-trunk"></div></div>`;
  const tier=`<div class="mt4" style="--n:${mem.length||1}">${mem.map(m=>{const ppl=by(m.nama),mn=ppl.find(isMn),lg='assets/logo/'+esc(m.logo)+'.png';return `<div class="mc"><a class="hd2 mhd" href="#/kementerian/${esc(m.id)}"><img class="pl" src="${lg}" alt=""><b>${esc(m.nama)}</b></a><div class="sfl">${[mn,...ppl.filter(x=>x!==mn)].filter(Boolean).map(r=>`<div class="sfi">${box(r,{w:44,logo:ico(r,lg)})}</div>`).join('')}</div></div>`}).join('')}</div>`;
  return head('Struktur Organisasi','Susunan Kabinet Winatra')+`<section class="sec"><div class="wide"><div class="org4${off?' is-off':''}">${top}${tier}</div></div></section>`}
async function kementerian(id){
  const [k0,rows,off]=await Promise.all([get('kementerian','kementerian'),get('struktur','kementerian'),isOff('kementerian')]);const k=k0.sort((a,b)=>a.urut-b.urut);
  const by=g=>rows.filter(r=>r.bagian===g).sort((a,b)=>(+a.urut||0)-(+b.urut||0)),isMn=r=>/^menteri\b/i.test(r.jabatan),mnOf=m=>by(m.nama).find(isMn)||{};
  const cnt=m=>{if(m.logo==='presiden-wapres')return 'Pimpinan BEM';const r=by(m.nama).filter(x=>!isMn(x)),d=r.filter(x=>/^(deputi|departemen)/i.test(x.jabatan)).length;return `${d} deputi${r.length-d?` &middot; ${r.length-d} staf`:''}`};
  if(id){const x=k.find(i=>String(i.id)===id);if(!x)return empty('Tidak ditemukan.');
    const isP=x.logo==='presiden-wapres',all=by(isP?'Pimpinan':x.nama),lead=isP?all.filter(r=>/^(presiden|wakil)/i.test(r.jabatan)):all.filter(isMn),deps=all.filter(r=>!lead.includes(r));
    const li=t=>`<ul class="mt-2">${String(t||'').split('\n').filter(Boolean).map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`,tp=r=>r.tupoksi||(J(x.departemen).find(d=>d.n===r.jabatan)||{}).t||'';
    const dcard=r=>`<div class="dcard">${photo(r.foto,r.nama||r.jabatan,72)}<div class="dbody"><b class="dn">${esc(r.nama||'Belum diisi')}</b><span class="dd">${r.ikon?`<img src="assets/ikon/${esc(r.ikon)}.png" alt="">`:''}${esc(r.jabatan)}</span>${tp(r)?`<details><summary>Lihat tupoksi</summary>${li(tp(r))}</details>`:''}</div></div>`;
    return head(esc(x.nama),cnt(x))+`<section class="sec"><div class="container"><div class="row g-4${off?' is-off':''}"><div class="col-lg-5"><div class="card"><div class="kc-top"><div class="d-grid gap-3">${lead.map(l=>`<div class="ldr">${photo(l.foto,l.nama,84)}<div><span class="tag">${esc(l.jabatan)}</span><div class="mname">${esc(l.nama||'Belum diisi')}</div></div></div>`).join('')}</div><img class="kimg" src="assets/logo/${esc(x.logo)}.png" alt="Logo ${esc(x.nama)}"></div><h3 class="mt-3">Tugas pokok dan fungsi</h3>${li((lead[0]&&lead[0].tupoksi)||x.tupoksi)||'<p>Belum diisi.</p>'}<h3 class="mt-3">Call center</h3><p>${x.callcenter?(wa(x.callcenter)?`<a href="${wa(x.callcenter)}" target="_blank" rel="noopener">${esc(x.callcenter)}</a>`:esc(x.callcenter)):'Belum tersedia.'}</p></div></div><div class="col-lg-7"><div class="grid">${deps.map(dcard).join('')}</div></div></div><a class="btn-px alt mt-4" href="#/kementerian"><i class="bi bi-arrow-left"></i> Kembali</a></div></section>`}
  const ks=k.filter(x=>x.logo!=='presiden-wapres');
  return head('Kementerian dan Departemen','Tugas pokok, fungsi, dan jalur pengaduan')+sec('','',`<div class="grid g3${off?' is-off':''}">${rv(ks,x=>`<a class="card" href="#/kementerian/${esc(x.id)}"><div class="kc-top">${photo(mnOf(x).foto,mnOf(x).nama,84)}<img class="kimg" src="assets/logo/${esc(x.logo)}.png" alt=""></div><div class="mname mt-2">${esc(mnOf(x).nama||'Belum diisi')}</div><h3 class="kname">${esc(x.nama)}</h3><p>${cnt(x)} &middot; Call center: ${esc(x.callcenter||'-')}</p></a>`)}</div>`)}
let evFilter='Semua';
async function event(){
  const e=(await get('event')).sort((a,b)=>String(a.tanggal).localeCompare(b.tanggal)),l=e.filter(x=>evFilter==='Semua'||(evFilter==='BEM'?/^BEM/i.test(x.penyelenggara):!/^BEM/i.test(x.penyelenggara)));
  return head('Event dan Panel Ormawa','Kanal promosi kegiatan BEM, UKM, dan HMP')+`<section class="sec"><div class="container"><div class="chips">${['Semua','BEM','Ormawa'].map(c=>`<button class="chip ${c===evFilter?'on':''}" data-filter="${c}">${c==='Semua'?c:'Event '+c}</button>`).join('')}</div>${l.length?`<div class="books">${rv(l,eventCard)}</div>`:empty('Belum ada event pada kategori ini.')}<p class="note">Ormawa yang ingin mempromosikan kegiatan dapat <a href="#/login">masuk</a> dan menambahkan event dari dasbor.</p></div></section>`}
async function template(){
  const t=await get('template'),st=[['Panitia Pelaksana','Menyusun proposal'],['Ormawa Terkait','Verifikasi dan tanda tangan'],['BEM','Telaah dan rekomendasi'],['Staf Kemahasiswaan','Pemeriksaan berkas'],['Wakil Rektor','Bidang Kemahasiswaan dan Akademik']];
  return head('Template dan Administrasi','Format surat dan alur pengajuan kegiatan')+sec('Template Penyuratan','Unduh dari Google Drive',t.length?`<div class="grid g3">${rv(t,x=>`<div class="card"><span class="tag">${esc(x.kategori||'Template')}</span><h3>${esc(x.nama)}</h3><div><a class="btn-px sm" href="${url(x.tautan)}" target="_blank" rel="noopener"><i class="bi bi-download"></i> Unduh</a></div></div>`)}</div>`:empty('Belum ada template.'))+sec('Alur Administrasi Ormawa','Jalur pengajuan kegiatan sampai persetujuan akhir',`<div class="flow">${st.map((s,i)=>`<div class="st rv" style="--i:${i}"><span class="n">${i+1}</span><br><b>${s[0]}</b><p>${s[1]}</p></div>`).join('')}</div>`)}
async function ebook(){
  const e=await get('ebook'),cats=['Semua',...new Set(e.map(x=>x.kategori).filter(Boolean))];
  return head('E-book Gratis','Koleksi bacaan untuk mahasiswa')+`<section class="sec"><div class="container"><div class="chips">${cats.map((c,i)=>`<button class="chip ${i?'':'on'}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>${e.length?`<div class="books" id="books">${e.map((x,i)=>`<div class="card bk rv" style="--i:${i%6}" data-k="${esc(x.kategori)}">${im(x.sampul,'Sampul '+x.judul,'t')}<h3>${esc(x.judul)}</h3><p>${esc(x.penulis)}</p><div><a class="btn-px sm" href="${url(x.tautan)}" target="_blank" rel="noopener">Baca / Unduh</a></div></div>`).join('')}</div>`:empty('Belum ada e-book.')}</div></section>`}
const TT0={"tagline": "Bersama Bertumbuh, Bersama Berdampak", "deskripsi": "Kabinet Winatra adalah kabinet Badan Eksekutif Mahasiswa IKIP PGRI Bojonegoro yang bekerja melalui tiga jalur: pendidikan, penelitian, dan pengabdian masyarakat.", "visi": "Mewujudkan BEM yang progresif, aspiratif, dan kolaboratif melalui pendidikan, penelitian, dan pengabdian masyarakat.", "makna_logo": "Lambang utama Kabinet Winatra berupa obor menyala."},MS0=[{"id": "1", "urut": 1, "judul": "Mewujudkan BEM yang progresif melalui pendidikan.", "isi": "Menghadirkan program kerja yang berkualitas, terarah, terintegrasi, dan berdampak, dengan kegiatan yang edukatif, kreatif, dan partisipatif, mendukung pengembangan minat, bakat, dan prestasi mahasiswa, serta berperan aktif dalam peningkatan kualitas pendidikan anak."}, {"id": "2", "urut": 2, "judul": "Mewujudkan BEM yang aspiratif melalui penelitian.", "isi": "Menjadi wadah aspirasi dan representasi mahasiswa melalui ruang komunikasi yang terbuka dan inklusif, dengan survei aspirasi, kajian isu kampus, serta dukungan dan pendampingan karya tulis ilmiah sebagai dasar kebijakan dan advokasi BEM."}, {"id": "3", "urut": 3, "judul": "Mewujudkan BEM yang kolaboratif melalui pengabdian masyarakat.", "isi": "Membangun sinergi yang harmonis dan produktif antara BEM, organisasi mahasiswa, komunitas, pihak kampus, dan elemen pemerintahan dalam program pengabdian yang tepat sasaran, berkelanjutan, dan bermanfaat, serta mendengarkan aspirasi masyarakat."}];
const paras=t=>String(t||'').split(/\n+/).filter(x=>x.trim()).map(x=>`<p>${esc(x)}</p>`).join('');
async function tentang(){
  const [tt,ms,tm,off]=await Promise.all([get('tentang').catch(()=>[]),get('misi').catch(()=>[]),get('tim').catch(()=>[]),isOff('tim')]);
  const lama=!tt.length,kv=lama?TT0:Object.fromEntries(tt.map(r=>[r.id,String(r.isi||'').trim()])),
    misi=[...(lama&&!ms.length?MS0:ms)].filter(m=>String(m.judul||'').trim()||String(m.isi||'').trim()).sort((a,b)=>(+a.urut||0)-(+b.urut||0));
  const tag=kv.tagline||TT0.tagline,tagH=esc(tag).replace(/,\s*/,',<br>');
  const t=[...tm].filter(x=>String(x.nama||'').trim()).sort((a,b)=>(+a.urut||0)-(+b.urut||0)),g=[];t.forEach(x=>{let e=g.find(y=>y[0]===x.peran);if(!e)g.push(e=[x.peran,[]]);e[1].push(x)});
  const LG='assets/logo/presiden-wapres.png';
  const intro=`<section class="sec abt"><div class="container"><div class="abt-intro"><div><h2 class="h">Tentang Winatra</h2>${paras(kv.deskripsi)||''}</div><div class="tagbox"><small>Tagline</small><b>${tagH}</b></div></div></div></section>`;
  const arti=kv.arti_winatra?`<section class="sec abt"><div class="container"><div class="card abt-arti"><h2 class="h">Arti Winatra</h2>${paras(kv.arti_winatra)}</div></div></section>`:'';
  const visi=kv.visi?`<section class="sec abt"><div class="container"><h2 class="h">Visi</h2><div class="visi"><q>${esc(kv.visi)}</q></div></div></section>`:'';
  const mis=misi.length?`<section class="sec abt"><div class="container"><h2 class="h">Misi</h2><div class="misi-grid">${misi.map((m,i)=>`<div class="misi-c"><span class="no">${i+1}</span><h3>${esc(m.judul)}</h3>${paras(m.isi)}</div>`).join('')}</div></div></section>`:'';
  const pen=kv.pencipta_nama?`<div class="org4 pen"><div class="pen-l">Pencipta logo</div>${pr({foto:kv.pencipta_foto,nama:kv.pencipta_nama,jabatan:kv.pencipta_jabatan||''},{w:60,logo:LG,cls:'big'})}</div>`:'';
  const logo=(kv.makna_logo||pen)?`<section class="sec abt"><div class="container"><h2 class="h">Logo Kabinet</h2><div class="logo-sec"><div class="logo-card"><img src="assets/logo/kabinet-winatra.png" alt="Logo Kabinet Winatra"></div><div>${kv.makna_logo?`<h3 class="h6 mb-2">Makna logo</h3>${paras(kv.makna_logo)}`:''}${pen}</div></div></div></section>`:'';
  const tim=g.length?`<section class="sec abt"><div class="container"><h2 class="h">Tim Pengembang</h2><p class="abt-sub">Deputi Bidang Teknologi Informasi, Kementerian Media dan Informasi</p><div class="org4 htree${off?' is-off':''}">${g.map(([r,l],ci)=>`<div class="hc${ci<g.length-1?' nx':''}">${l.map(p=>`<div class="hb">${pr({...p,jabatan:r},{w:52,cls:ci?'':'dk big',logo:'assets/ikon/dept-informasi-teknologi.png'})}</div>`).join('')}</div>`).join('')}</div></div></section>`:'';
  return head('Tentang',esc(tag))+intro+arti+visi+mis+logo+tim}

/* ---- login + dasbor ---- */
const navLogin=()=>{const s=ses(),a=$('#loginLink');if(!a)return;a.textContent=s?'Dasbor':'Masuk';a.href=s?DASH(s.user.role):'#/login'};
async function login(){
  const s=ses();if(s){location.href=DASH(s.user.role);return''}
  return head('Masuk','Akses khusus pemegang Winatra Card')+`<section class="sec"><div class="container"><div class="lg-wrap"><div class="lg-f"><form class="card" id="loginForm"><label>Username<input class="form-control" name="username" required autocomplete="username" autocapitalize="none"></label><label>Kata sandi<input class="form-control" name="password" type="password" required autocomplete="current-password"></label><button class="btn-px" type="submit">Masuk</button><p class="mb-0 small">${DEMO_ON?'Mode demo:<br>Admin: <b>admin</b> / <b>admin123</b><br>Ormawa: <b>ormawa</b> / <b>ormawa123</b><br>Kemahasiswaan: <b>kemahasiswaan</b> / <b>kem123</b>':'Isi dengan username dan kata sandi yang tertera pada Winatra Card.'}</p></form></div>
  <div class="lg-c"><div class="wcard"><img class="wc-img" src="assets/img/winatra-card-sensor.png" width="1100" height="693" alt="Contoh Winatra Card, data akun disamarkan"><div class="wc-sh" aria-hidden="true"></div><div class="wc-cap"><span class="tag"><i class="bi bi-credit-card-2-front"></i> Winatra Card</span><h2>Masuk hanya dengan Winatra Card</h2><p>Username dan kata sandi hanya tertera pada Winatra Card yang dibagikan BEM kepada setiap ormawa.</p></div></div></div></div></div></section>`}
const TITLE={berita:'Berita',event:'Event',proker:'Proposal Kegiatan',lpj:'LPJ',proker_bem:'Proposal BEM',lpj_bem:'LPJ BEM',tinjau:'Tinjau Proposal',tinjau_lpj:'Tinjau LPJ',tinjau_event:'Tinjau Event',pejabat:'Struktur: Pimpinan',struktur:'Struktur',tim:'Tim Pengembang',tentang:'Tentang',misi:'Misi',ebook:'E-book',template:'Template',kementerian:'Kementerian',users:'Pengguna'};
const FIELDS={
 berita:[['judul','Judul'],['ringkasan','Ringkasan','area'],['isi','Isi berita','area'],['gambar','Tautan gambar (Drive)','url'],['tanggal','Tanggal','date'],['penulis','Penulis']],
 event:[['judul','Judul event'],['penyelenggara','Penyelenggara'],['tanggal','Tanggal','date'],['lokasi','Lokasi'],['poster','Tautan poster (Drive)','url'],['juknis','Tautan juknis (Drive)','url'],['narahubung','Nama narahubung'],['kontak','WhatsApp narahubung','tel'],['status','Status','select:Tayang,Menunggu,Revisi,Ditolak,Draf']],
 proker:[['ormawa','Ormawa'],['program','Nama kegiatan'],['pj','Nama PJ kegiatan'],['kontak','No. WhatsApp PJ kegiatan','tel'],['waktu','Tanggal pelaksanaan kegiatan','date'],['jenis','Jenis proposal','select:Dana,Non Dana'],['anggaran','Nominal ajuan dana (Rp)','number'],['tautan','Tautan proposal (Google Drive)','url'],['deskripsi','Keterangan (opsional)','area'],['status','Status BEM','select:Ditinjau,Diterima,Revisi,Ditolak'],['catatan','Catatan untuk ormawa','area']],
 lpj:[['ormawa','Ormawa'],['proker_id','Kegiatan (dari proposal yang sudah disetujui)','pk'],['program','Nama kegiatan'],['pj','Nama PJ kegiatan'],['kontak','No. WhatsApp PJ kegiatan','tel'],['waktu','Tanggal pelaksanaan kegiatan','date'],['jenis','Jenis LPJ','select:Dana,Non Dana'],['anggaran','Nominal ajuan dana (Rp)','number'],['nominal_acc','Nominal di-ACC Kemahasiswaan','ro'],['tautan','Tautan LPJ (Google Drive)','url'],['kritik_saran','Kritik dan saran','area'],['status','Status BEM','select:Ditinjau,Diterima,Revisi,Ditolak'],['catatan','Catatan untuk ormawa','area']],
 ebook:[['judul','Judul'],['penulis','Penulis'],['kategori','Kategori'],['sampul','Tautan sampul (Drive)','url'],['tautan','Tautan e-book (Drive)','url']],
 template:[['nama','Nama template'],['kategori','Kategori'],['tautan','Tautan file (Drive)','url']],
 tentang:[['label','Bagian','ro'],['isi','Isi','area']],
 misi:[['urut','Urutan','number'],['judul','Judul misi'],['isi','Penjelasan','area']],
 tim:[['peran','Peran (contoh: Pimpinan Produksi)'],['nama','Nama'],['foto','Foto (tautan Google Drive)','url'],['urut','Urutan','number']],
 struktur:[['bagian','Bagian','bg'],['jabatan','Jabatan'],['nama','Nama'],['foto','Foto (tautan Google Drive)','url'],['urut','Urutan','number'],['ikon','Nama file ikon (opsional)'],['tupoksi','Tugas pokok dan fungsi (satu baris satu poin)','area']],
 pejabat:[['jabatan','Jabatan'],['nama','Nama'],['foto','Foto (tautan Google Drive)','url'],['urut','Urutan','number']],
 kementerian:[['nama','Nama kementerian'],['callcenter','Call center (WhatsApp)','tel'],['logo','Nama file logo'],['urut','Urutan','number']],
 users:[['username','Username'],['password','Kata sandi (kosongkan jika tidak diubah)','password'],['nama','Nama'],['role','Peran','select:ormawa,admin,kemahasiswaan'],['ormawa','Nama ormawa']]};
let S={sheet:null,rows:[],edit:null,next:null};
const DESC={};
const SWL={struktur:'Struktur Organisasi',tim:'Tim Pengembang',kementerian:'Kementerian'};
const swOn=k=>!((S.set||[]).some(x=>x.id===k&&String(x.tampil).toLowerCase()==='off'));
const swRow=()=>SWL[S.sheet]?`<div class="swrow"><label class="sw"><input type="checkbox" data-sw="${S.sheet}" ${swOn(S.sheet)?'checked':''} aria-label="Tampilkan data ${SWL[S.sheet]} di web"><span class="trk"><span class="kn"></span></span></label><b>Tampilkan data di web</b><span class="swst ${swOn(S.sheet)?'on':'off'}">${swOn(S.sheet)?'ON':'OFF'}</span></div>`:'';
async function setSw(el){const k=el.dataset.sw,on=el.checked;el.disabled=true;try{await post({action:'save',sheet:'pengaturan',row:{id:k,tampil:on?'on':'off'}});Object.keys(cache).forEach(c=>delete cache[c]);toast(on?'Data ditampilkan di web':'Data disembunyikan di web');route()}catch(err){el.checked=!on;el.disabled=false;toast(err.message)}}
const ARS=['proker','proker_bem','event','tinjau','lpj','lpj_bem','tinjau_lpj'],DOCS=['proker','lpj'];
const SH=()=>['proker_bem','tinjau'].includes(S.sheet)?'proker':['lpj_bem','tinjau_lpj'].includes(S.sheet)?'lpj':S.sheet==='tinjau_event'?'event':S.sheet;
const isBem=x=>x.pemilik==='admin'||x.ormawa==='BEM';
const keyOf=()=>S.sheet==='users'?'username':'id';
const LBL={label:'Bagian',isi:'Isi',judul:'Judul',bagian:'Bagian',urut:'Urut',ikon:'Ikon',program:'Kegiatan',waktu:'Pelaksanaan',jenis:'Jenis',anggaran:'Nominal ajuan',nominal_acc:'Nominal di-ACC',dibuat:'Tgl ajuan',ormawa:'Ormawa',grup:'Bagian',foto:'Foto',jabatan:'Jabatan',nama:'Nama',status:'Status BEM',catatan:'Catatan BEM',status_kem:'Status Kemahasiswaan',catatan_kem:'Catatan Kemahasiswaan'};
const cell=(x,c)=>{if(c==='anggaran'||c==='nominal_acc')return x[c]!==''&&x[c]!=null?'Rp '+Number(x[c]).toLocaleString('id-ID'):'-';if((c==='waktu'||c==='dibuat')&&/^\d{4}-\d\d-\d\d/.test(x[c]))return fmt(x[c]);if(/^status/.test(c)){const v=c==='status_kem'&&x.status==='Diterima'&&!x[c]?'Menunggu':x[c];return v?`<span class="badge ${esc(v)}">${esc(v)}</span>`:'-'}if(c==='foto')return x.foto?'Ada':'-';return esc(String(x[c]??'').slice(0,140))||'-'};
const rp=v=>v!==''&&v!=null?'Rp '+Number(v).toLocaleString('id-ID'):'-',dt=v=>/^\d{4}-\d\d-\d\d/.test(v)?fmt(v):esc(v||'-');
async function kemDash(s){
  S.kind='kemahasiswaan';S.kemSheet=S.kemSheet||'proker';S.kemErr={};
  const [pk,lp]=await Promise.all(['proker','lpj'].map(n=>post({action:'list',sheet:n}).then(r=>r.data.filter(x=>x.status==='Diterima')).catch(e=>{S.kemErr[n]=/Sesi/.test(e.message)?'':(e.message||String(e));return[]})));
  S.kemAll={proker:pk,lpj:lp};S.sheet=S.kemSheet;S.rows=S.kemAll[S.kemSheet];
  const L=S.kemSheet==='lpj',st=x=>x.status_kem||'Menunggu',n=k=>S.rows.filter(x=>st(x)===k).length;
  const lk=(x,d)=>url(x.tautan)&&x.jenis===d?`<a href="${url(x.tautan)}" target="_blank" rel="noopener">Buka</a>`:'-';
  const w=x=>wa(x.kontak)?`<a href="${wa(x.kontak)}" target="_blank" rel="noopener">${esc(x.kontak)}</a>`:esc(x.kontak||'-');
  const cols=x=>L?[['Ormawa',esc(x.ormawa)],['Nama kegiatan',esc(x.program)],['Tgl pelaksanaan',dt(x.waktu)],['Nama PJ',esc(x.pj)||'-'],['WhatsApp PJ',w(x)],['Tgl ajuan',dt(x.dibuat)],['Nominal ajuan',rp(x.anggaran)],['Nominal di-ACC',rp(x.nominal_acc)],['LPJ Dana',lk(x,'Dana')],['LPJ Non Dana',lk(x,'Non Dana')]]
    :[['Ormawa',esc(x.ormawa)],['Nama kegiatan',esc(x.program)],['Nama PJ',esc(x.pj)||'-'],['WhatsApp PJ',w(x)],['Tgl pelaksanaan',dt(x.waktu)],['Tgl ajuan',dt(x.dibuat)],['Nominal ajuan',rp(x.anggaran)],['Nominal di-ACC',rp(x.nominal_acc)],['Proposal Dana',lk(x,'Dana')],['Proposal Non Dana',lk(x,'Non Dana')]];
  const hd=cols(S.rows[0]||{}).map(c=>c[0]).concat(['Putusan','Keterangan']),tit=L?'LPJ':'Proposal Kegiatan';
  return head('Dasbor Kemahasiswaan',`${tit} yang sudah disetujui BEM, siap dicetak dan diajukan`)+`<section class="sec"><div class="container"><div class="chips kt">${[['proker','Proposal Kegiatan'],['lpj','LPJ']].map(([k,l])=>`<button class="chip ${S.kemSheet===k?'on':''}" data-kt="${k}">${l} (${S.kemAll[k].length})</button>`).join('')}</div>
  <div class="stats"><div class="card"><small>Total ${tit} dari BEM</small><b>${S.rows.length}</b></div><div class="card"><small>Menunggu putusan</small><b>${n('Menunggu')}</b></div><div class="card"><small>Disetujui</small><b>${n('Disetujui')}</b></div><div class="card"><small>Revisi / Ditolak</small><b>${n('Revisi')+n('Ditolak')}</b></div></div>
  <div class="bar"><div class="chips">${['Semua','Menunggu','Disetujui','Revisi','Ditolak'].map((k,i)=>`<button class="chip ${i?'':'on'}" data-kf="${k}">${k}</button>`).join('')}</div><span class="acts"><button class="btn-px alt" data-act="print"><i class="bi bi-printer"></i> Cetak daftar</button><button class="btn-px dark" data-act="logout"><i class="bi bi-box-arrow-right"></i> Keluar</button></span></div>
  <h2 class="h5 print-t">Daftar ${tit} yang disetujui BEM</h2>
  ${S.rows.length?`<div class="tablewrap"><table class="tbl tbl-sm"><thead><tr>${hd.map(h=>`<th>${h}</th>`).join('')}<th class="noprint">Aksi</th></tr></thead><tbody>${S.rows.map(x=>`<tr data-s="${esc(st(x))}">${cols(x).map(c=>`<td data-l="${c[0]}">${c[1]}</td>`).join('')}<td data-l="Putusan"><span class="badge ${esc(st(x))}">${esc(st(x))}</span></td><td data-l="Keterangan">${esc(x.catatan_kem)||'-'}</td><td class="noprint"><button class="btn-px sm" data-act="kem" data-id="${esc(x.id)}">Beri putusan</button></td></tr>`).join('')}</tbody></table></div>`:empty(S.kemErr[S.kemSheet]?esc(S.kemErr[S.kemSheet])+'':`Belum ada ${tit} yang disetujui BEM.`)}</div></section>`}
const syncAcc=()=>{const f=document.getElementById('kemForm'),bx=document.getElementById('accBox');if(!f||!bx)return;const ag=Number(S.edit.anggaran||0),on=f.elements.status.value==='Disetujui',m=f.elements.acc_mode.value,i=f.elements.nominal_acc;bx.style.display=on?'':'none';i.disabled=!on;f.elements.acc_mode.disabled=!on;if(m==='Full')i.value=ag;else if(m==='Setengah')i.value=Math.round(ag/2);i.readOnly=m!=='Bebas'};
function kemForm(r){
  const L=S.kemSheet==='lpj',dana=!L&&r.jenis==='Dana',ag=Number(r.anggaran||0),na=r.nominal_acc!==''&&r.nominal_acc!=null?Number(r.nominal_acc):ag,mode=na===ag?'Full':na===Math.round(ag/2)?'Setengah':'Bebas';S.edit=r;
  modal(L?'Putusan LPJ':'Putusan proposal',`<p class="small mb-2"><b>${esc(r.program)}</b><br>${esc(r.ormawa)} | ${esc(r.jenis)||'-'}${r.jenis==='Dana'?' | Ajuan '+rp(r.anggaran):''}${L&&r.nominal_acc!==''&&r.nominal_acc!=null?' | Di-ACC '+rp(r.nominal_acc):''}</p><form id="kemForm"><label>Putusan<select class="form-select" name="status">${['Disetujui','Revisi','Ditolak'].map(o=>`<option ${o===r.status_kem?'selected':''}>${o}</option>`).join('')}</select></label>${dana?`<div id="accBox"><label>Nominal di-ACC<select class="form-select" name="acc_mode">${['Full','Setengah','Bebas'].map(o=>`<option ${o===mode?'selected':''}>${o}</option>`).join('')}</select></label><label>Nominal dana yang di-ACC (Rp)<input class="form-control" type="number" min="0" name="nominal_acc" value="${na}"></label></div>`:''}<label>Keterangan untuk ormawa<textarea class="form-control" name="catatan" rows="4">${esc(r.catatan_kem)}</textarea></label></form>`,`<button class="btn-px alt" data-bs-dismiss="modal">Batal</button><button class="btn-px" type="submit" form="kemForm">Simpan putusan</button>`);
  syncAcc()}
function tevForm(r){
  S.edit=r;const w=wa(r.kontak),jk=url(r.juknis),ps=url(r.poster);
  modal('Tinjau event: '+r.judul,`<dl class="det"><dt>Penyelenggara</dt><dd>${esc(r.penyelenggara)}</dd><dt>Tanggal</dt><dd>${fmt(r.tanggal)}</dd><dt>Lokasi</dt><dd>${esc(r.lokasi)||'-'}</dd><dt>Narahubung</dt><dd>${esc(r.narahubung)||'-'}${w?` | <a href="${w}" target="_blank" rel="noopener">WhatsApp</a>`:''}</dd><dt>Status saat ini</dt><dd>${cell(r,'status')}${r.catatan?' | '+esc(r.catatan):''}</dd></dl>${ps?`<img class="w-100 mb-3 border border-2 border-dark" src="${thumb(r.poster)}" alt="Poster ${esc(r.judul)}" loading="lazy" onerror="this.remove()">`:'<p class="small">Poster belum diisi.</p>'}${jk?`<p><a class="btn-px alt sm" href="${jk}" target="_blank" rel="noopener"><i class="bi bi-file-earmark-text"></i> Buka juknis</a></p>`:''}
  <form id="tevForm"><label>Keputusan BEM<select class="form-select" name="status">${['Disetujui','Revisi','Ditolak'].map(o=>`<option>${o}</option>`).join('')}</select></label><label>Catatan untuk ormawa<textarea class="form-control" name="catatan" rows="3">${esc(r.catatan)}</textarea></label></form>`,`<button class="btn-px alt" data-bs-dismiss="modal">Batal</button><button class="btn-px" type="submit" form="tevForm">Simpan keputusan</button>`)}
const stat=(t,v)=>`<div class="card"><small>${t}</small><b>${v}</b></div>`;
function statCards(f){
  const c=fn=>S.rows.filter(fn).length,sk=x=>x.status_kem||(x.status==='Diterima'?'Menunggu':'');
  let a;
  if(['tinjau','tinjau_lpj'].includes(S.sheet))a=[[S.sheet==='tinjau'?'Proposal ormawa':'LPJ ormawa',S.rows.length],['Perlu ditinjau',c(x=>x.status==='Ditinjau')],['Diterima BEM',c(x=>x.status==='Diterima')],['Revisi / Ditolak',c(x=>['Revisi','Ditolak'].includes(x.status))]];
  else if(S.sheet==='tinjau_event')a=[['Dalam antrean',S.rows.length],['Perlu ditinjau',c(x=>x.status==='Menunggu')],['Menunggu revisi ormawa',c(x=>x.status==='Revisi')],['Ditolak',c(x=>x.status==='Ditolak')]];
  else if(['proker_bem','lpj_bem'].includes(S.sheet))a=[[S.sheet==='proker_bem'?'Proposal BEM':'LPJ BEM',S.rows.length],['Menunggu Kemahasiswaan',c(x=>sk(x)==='Menunggu')],['Disetujui',c(x=>sk(x)==='Disetujui')],['Revisi / Ditolak',c(x=>['Revisi','Ditolak'].includes(sk(x)))]];
  else a=[['Total '+TITLE[S.sheet],S.rows.length]].concat(f.find(x=>x[0]==='status')?[['Menunggu / Ditinjau',c(x=>['Menunggu','Ditinjau'].includes(x.status))],['Tayang / Diterima',c(x=>['Tayang','Diterima'].includes(x.status))]]:[]);
  return `<div class="stats">${a.map(x=>stat(...x)).join('')}</div>`}
function tinjauForm(r){
  S.edit=r;const L=SH()==='lpj',lk=url(r.tautan),w=wa(r.kontak);
  modal((L?'Tinjau LPJ: ':'Tinjau proposal: ')+r.program,`<dl class="det"><dt>Ormawa</dt><dd>${esc(r.ormawa)}</dd><dt>Tgl pelaksanaan</dt><dd>${dt(r.waktu)}</dd><dt>Tgl ajuan</dt><dd>${dt(r.dibuat)}</dd><dt>Nama PJ</dt><dd>${esc(r.pj)||'-'}${w?` | <a href="${w}" target="_blank" rel="noopener">WhatsApp</a>`:''}</dd><dt>Jenis</dt><dd>${esc(r.jenis)||'-'}</dd>${r.jenis==='Dana'?`<dt>Nominal ajuan</dt><dd>${rp(r.anggaran)}</dd>`:''}${L&&r.nominal_acc!==''&&r.nominal_acc!=null?`<dt>Nominal di-ACC</dt><dd>${rp(r.nominal_acc)}</dd>`:''}${!L&&r.deskripsi?`<dt>Keterangan</dt><dd>${esc(r.deskripsi)}</dd>`:''}<dt>Status saat ini</dt><dd>${cell(r,'status')}${r.catatan?' | '+esc(r.catatan):''}</dd>${r.nominal_acc!==''&&r.nominal_acc!=null?`<dt>Nominal di-ACC</dt><dd>${rp(r.nominal_acc)}</dd>`:''}${r.status==='Diterima'?`<dt>Putusan Kemahasiswaan</dt><dd>${cell(r,'status_kem')}${r.catatan_kem?' | '+esc(r.catatan_kem):''}</dd>`:''}</dl>${L?`<div class="note mb-3"><b>Kritik dan saran ormawa</b><br>${esc(r.kritik_saran)||'<i>Tidak ada.</i>'}</div>`:''}${lk?`<p><a class="btn-px alt sm" href="${lk}" target="_blank" rel="noopener"><i class="bi bi-file-earmark-text"></i> Buka dokumen ${L?'LPJ':'proposal'}</a></p>`:'<p class="small">Tautan dokumen belum diisi.</p>'}
  <form id="tinjauForm"><label>Keputusan BEM<select class="form-select" name="status">${['Diterima','Revisi','Ditolak'].map(o=>`<option ${o===r.status?'selected':''}>${o}</option>`).join('')}</select></label>${L&&r.jenis==='Dana'?`<label>Nominal di-ACC (Rp)<input class="form-control" type="number" min="0" name="nominal_acc" value="${esc(r.nominal_acc||r.anggaran||'')}"></label>`:''}<label>Catatan untuk ormawa<textarea class="form-control" name="catatan" rows="3">${esc(r.catatan)}</textarea></label></form>`,`<button class="btn-px alt" data-bs-dismiss="modal">Batal</button><button class="btn-px" type="submit" form="tinjauForm">Simpan keputusan</button>`)}
const acts=x=>{const id=esc(x[keyOf()]),own=ses().user.role!=='admin',a=x.arsip==='ya';
  return (S.sheet==='tinjau_event'?`<button class="btn-px sm" data-act="tinjau_ev" data-id="${id}">Tinjau</button>`:['tinjau','tinjau_lpj'].includes(S.sheet)?`<button class="btn-px sm" data-act="tinjau" data-id="${id}">Tinjau</button>`:`<button class="btn-px sm" data-act="edit" data-id="${id}">Ubah</button>`)
  +(ARS.includes(S.sheet)?`<button class="btn-px sm alt" data-act="arsip" data-id="${id}" data-v="${a?0:1}"><i class="bi bi-${a?'arrow-counterclockwise':'archive'}"></i> ${a?'Aktifkan':'Arsipkan'}</button>`:'')
  +(['proker','proker_bem','tinjau','tinjau_event','lpj','lpj_bem','tinjau_lpj','tentang'].includes(S.sheet)||(S.sheet==='event'&&own)?'':`<button class="btn-px sm del" data-act="del" data-id="${id}">Hapus</button>`)};
const viewChips=()=>ARS.includes(S.sheet)?`<div class="chips">${[['aktif','Aktif'],['arsip','Arsip (selesai)']].map(([v,l])=>`<button class="chip ${S.view===v?'on':''}" data-view="${v}">${l} (${S.all.filter(x=>(x.arsip==='ya')===(v==='arsip')).length})</button>`).join('')}</div>`:'';
const deItem=(d={})=>`<fieldset class="de"><label>Nama departemen / jabatan<input class="form-control" data-k="n" value="${esc(d.n)}"></label><label>Nama file ikon (opsional)<input class="form-control" data-k="i" value="${esc(d.i)}"></label><label>Tupoksi (satu baris satu poin)<textarea class="form-control" data-k="t" rows="3">${esc(d.t)}</textarea></label><button type="button" class="btn-px sm del" data-act="depdel">Hapus bagian ini</button></fieldset>`;
const depEditor=r=>`<div id="depEd"><b class="d-block mb-2">Departemen dan staf</b><div class="dl">${J(r?.departemen).map(deItem).join('')}</div><button type="button" class="btn-px sm alt mb-3" data-act="depadd"><i class="bi bi-plus-lg"></i> Tambah departemen / staf</button></div>`;
const collectDep=()=>[...document.querySelectorAll('#depEd .de')].map(f=>Object.fromEntries([...f.querySelectorAll('[data-k]')].map(x=>[x.dataset.k,x.value.trim()]))).filter(d=>d.n);
async function dash(kind){
  const s=ses();
  if(!s){location.href='index.html#/login';return''}
  if(s.user.role!==kind){location.href=DASH(s.user.role);return''}
  if(kind==='kemahasiswaan')return kemDash(s);
  const tabs=kind==='admin'?['tinjau','tinjau_lpj','tinjau_event','proker_bem','lpj_bem','berita','event','ebook','template','struktur','tentang','misi','tim','kementerian','users']:['proker','lpj','event'];if(!tabs.includes(S.sheet))S.sheet=tabs[0];S.kind=kind;
  if(SWL[S.sheet]){try{S.set=(await post({action:'list',sheet:'pengaturan'})).data}catch(e){S.set=[]}}
  let derr='';try{S.rows=(await post({action:'list',sheet:SH()})).data;if(['struktur','tentang','misi'].includes(S.sheet))S.rows.sort((a,b)=>(+a.urut||0)-(+b.urut||0))}catch(e){S.rows=[];derr=/Sesi/.test(e.message)?'':(e.message||String(e))}S.view=S.view||'aktif';if(['proker_bem','lpj_bem'].includes(S.sheet))S.rows=S.rows.filter(isBem);if(['tinjau','tinjau_lpj'].includes(S.sheet))S.rows=S.rows.filter(x=>!isBem(x));if(S.sheet==='tinjau_event')S.rows=S.rows.filter(x=>x.pemilik!=='admin'&&x.status!=='Tayang');if(S.sheet==='event'&&kind==='admin')S.rows=S.rows.filter(x=>x.pemilik==='admin'||x.status==='Tayang');S.all=S.rows;if(ARS.includes(S.sheet))S.rows=S.rows.filter(x=>(x.arsip==='ya')===(S.view==='arsip'));const f=FIELDS[SH()],own=s.user.role!=='admin',cols=S.sheet==='tentang'?['label','isi']:S.sheet==='misi'?['urut','judul','isi']:S.sheet==='struktur'?['urut','bagian','jabatan','nama','foto']:S.sheet==='tinjau_event'?['judul','penyelenggara','tanggal','status','catatan']:['tinjau','tinjau_lpj'].includes(S.sheet)?['ormawa','program','waktu','jenis','anggaran','nominal_acc','status','catatan','status_kem','catatan_kem']:['proker_bem','lpj_bem'].includes(S.sheet)?['program','waktu','jenis','anggaran','nominal_acc','status_kem','catatan_kem']:DOCS.includes(SH())?['program','waktu','jenis','anggaran','nominal_acc','status','catatan','status_kem','catatan_kem']:f.slice(0,3).map(x=>x[0]).concat(f.find(x=>x[0]==='status')?['status']:[]).concat(SH()==='event'&&own?['catatan']:[]);
  const cnt=st=>S.rows.filter(x=>x.status===st).length;
  return head(kind==='admin'?'Dasbor Super Admin':'Dasbor Ormawa',`Masuk sebagai ${esc(s.user.nama)}${s.user.ormawa?' ('+esc(s.user.ormawa)+')':''}`)+`<section class="sec"><div class="container"><div class="dash"><nav class="side" aria-label="Data">${tabs.map(t=>`<button class="chip ${t===S.sheet?'on':''}" data-tab="${t}">${TITLE[t]}</button>`).join('')}<button class="chip" data-act="logout"><i class="bi bi-box-arrow-right"></i> Keluar</button></nav>
  <div>${statCards(f)}
  <div class="bar"><input class="form-control" id="q" type="search" placeholder="Cari data..." aria-label="Cari" style="max-width:320px">${['tinjau','tinjau_lpj','tinjau_event','tentang'].includes(S.sheet)?'':'<button class="btn-px" data-act="new"><i class="bi bi-plus-lg"></i> Tambah</button>'}</div>
  ${(()=>{const t=S.sheet==='event'?(own?DESC.event_o:DESC.event_a):DESC[S.sheet];return t?`<p class="hint">${t}</p>`:''})()}${swRow()}${viewChips()}
  ${S.rows.length?`<div class="tablewrap"><table class="tbl${DOCS.includes(SH())?' tbl-sm':''}"><thead><tr>${cols.map(c=>`<th>${LBL[c]||c}</th>`).join('')}<th>Aksi</th></tr></thead><tbody>${S.rows.map(x=>`<tr>${cols.map(c=>`<td data-l="${LBL[c]||c}">${cell(x,c)}</td>`).join('')}<td><div class="acts">${acts(x)}</div></td></tr>`).join('')}</tbody></table></div>`:empty(derr?esc(derr)+'':'Belum ada data.')}</div></div></div></section>`}
const syncJenis=()=>{const f=document.getElementById('crudForm');if(!f)return;const j=f.elements.jenis,a=f.elements.anggaran;if(j&&a){const nd=j.value==='Non Dana';a.disabled=nd;if(nd)a.value='';a.closest('label').style.opacity=nd?.45:1}};
async function form(row){
  S.edit=row;const sh=SH(),own=ses().user.role!=='admin',bem=['proker_bem','lpj_bem'].includes(S.sheet),doc=DOCS.includes(sh);
  const hide=[...(own||bem?['status','penyelenggara','catatan','ormawa']:[]),...(bem?['kritik_saran']:[])];
  const f=FIELDS[sh].filter(x=>!hide.includes(x[0])),req=['judul','program','username','nama','jabatan','peran','bagian',...(doc?['pj','kontak','waktu','tautan']:[])];
  S.pk=[];if(sh==='lpj'){try{S.pk=(await post({action:'list',sheet:'proker'})).data.filter(x=>x.status_kem==='Disetujui'&&(bem?isBem(x):!isBem(x)))}catch(e){}}
  S.bag=['Pimpinan','Staf Khusus'];if(sh==='struktur'){try{S.bag=['Pimpinan','Staf Khusus',...(await post({action:'list',sheet:'kementerian'})).data.filter(x=>x.logo!=='presiden-wapres').sort((a,b)=>a.urut-b.urut).map(x=>x.nama)]}catch(e){}}
  const inp=([k,l,t])=>{
    if(t==='bg'){const v=row?.[k]??'',o=[...new Set([...S.bag,v].filter(Boolean))];return`<label>${l}<select class="form-select" name="${k}" required>${o.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`}const v=row?.[k]??'',b=`class="form-control" name="${k}"`;
    if(t==='dep')return depEditor(row);
    if(t==='ro')return`<label>${l}<input class="form-control" name="${k}" value="${esc(v)}" readonly tabindex="-1" placeholder="-"></label>`;
    if(t==='pk')return`<label>${l}<select class="form-select" name="${k}"><option value="">Kegiatan lain (isi manual)</option>${S.pk.map(p=>`<option value="${esc(p.id)}" ${String(p.id)===String(v)?'selected':''}>${esc(p.program)}</option>`).join('')}</select></label>`;
    if(t==='area')return`<label>${l}<textarea ${b} rows="3">${esc(v)}</textarea></label>`;
    if(t?.startsWith('select'))return`<label>${l}<select class="form-select" name="${k}">${doc&&k==='jenis'?'<option value="">Pilih jenis</option>':''}${t.slice(7).split(',').map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select></label>`;
    return`<label>${l}<input ${b} type="${t||'text'}" ${t==='tel'?'inputmode="tel"':''} ${t==='number'?'min="0"':''} value="${k==='password'?'':esc(v)}" ${req.includes(k)||(doc&&k==='jenis')?'required':''}></label>`};
  const note='';
  modal((row?'Ubah ':'Tambah ')+TITLE[S.sheet],`<form id="crudForm">${note}${f.map(inp).join('')}</form>`,`<button class="btn-px alt" data-bs-dismiss="modal">Batal</button><button class="btn-px" type="submit" form="crudForm">Simpan</button>`);
  if(doc){const j=document.querySelector('#crudForm [name=jenis]');if(j&&!j.value)j.value='';j&&j.setAttribute('required','');syncJenis()}}
document.addEventListener('change',e=>{
  if(e.target.dataset&&e.target.dataset.sw)return setSw(e.target);if(e.target.name==='jenis')syncJenis();if(e.target.closest&&e.target.closest('#kemForm'))syncAcc();
  if(e.target.name==='proker_id'){const p=(S.pk||[]).find(x=>String(x.id)===e.target.value),f=document.getElementById('crudForm');if(!p||!f)return;['program','pj','kontak','waktu','jenis','anggaran','nominal_acc'].forEach(k=>{if(f.elements[k]&&p[k]!==undefined&&p[k]!==null)f.elements[k].value=p[k]});syncJenis()}});

/* ---- router ---- */
const R={'':home,berita,struktur,kementerian,event,template,ebook,tentang,tim:tentang,login};
const reveal=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');reveal.unobserve(e.target)}}),{threshold:.12});
async function route(){
  if(PAGE.startsWith('dash-')){try{app.innerHTML=await dash(PAGE.slice(5))}catch(e){app.innerHTML=`<section class="sec"><div class="container">${empty(esc(e.message||e)+'')}<p><button class="btn-px" onclick="location.reload()">Muat ulang</button> <button class="btn-px alt" data-act="logout">Keluar</button></p></div></section>`}return}
  const [p,id]=location.hash.slice(2).split('/');
  app.innerHTML=`<section class="sec"><div class="container"><div class="grid g3">${'<div class="sk"></div>'.repeat(3)}</div></div></section>`;
  try{app.innerHTML=await (R[p||'']||home)(id)}catch(e){app.innerHTML=`<section class="sec"><div class="container">${empty(esc(e.message||e))}</div></section>`}
  app.querySelectorAll('.rv').forEach(el=>reveal.observe(el));
  document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#/'+(p||'')));
  navLogin()}
addEventListener('hashchange',()=>{if(PAGE)return;bootstrap.Offcanvas.getInstance('#oc')?.hide();scrollTo(0,0);route()});
addEventListener('scroll',()=>{$('#top').classList.toggle('sm',scrollY>24);$('#up').classList.toggle('on',scrollY>400)},{passive:true});
$('#up').onclick=()=>scrollTo({top:0});
document.addEventListener('input',e=>{if(e.target.id==='q'){const v=e.target.value.toLowerCase();document.querySelectorAll('.tbl tbody tr').forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(v))}});
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-filter],[data-cat],[data-tab],[data-act],[data-ev],[data-kf],[data-view],[data-kt],[data-st]');if(!b)return;const d=b.dataset;
  if(d.ev){const x=(await get('event')).find(i=>String(i.id)===d.ev);if(x)modal(x.judul,`${x.poster?`<img class="w-100 mb-3 border border-2 border-dark" src="${thumb(x.poster)}" alt="Poster ${esc(x.judul)}" onerror="this.remove()">`:''}<p class="tag mb-1">${esc(x.penyelenggara)}</p><p><i class="bi bi-calendar-event"></i> ${fmt(x.tanggal)}${x.lokasi?'<br><i class="bi bi-geo-alt"></i> '+esc(x.lokasi):''}</p><p class="mb-0">Narahubung: <b>${esc(x.narahubung||'-')}</b></p>`,`${x.juknis?`<a class="btn-px alt" href="${url(x.juknis)}" target="_blank" rel="noopener">Juknis</a>`:''}${wa(x.kontak)?`<a class="btn-px" href="${wa(x.kontak)}" target="_blank" rel="noopener"><i class="bi bi-whatsapp"></i> Hubungi</a>`:''}`);return}
  if(d.kf){document.querySelectorAll('[data-kf]').forEach(c=>c.classList.toggle('on',c===b));document.querySelectorAll('.tbl tbody tr').forEach(r=>r.hidden=!(d.kf==='Semua'||r.dataset.s===d.kf));return}
  if(d.st){const r=(S.stRows||[]).find(x=>String(x.id)===d.st);if(r)modal(r.jabatan,`<div class="ldr mb-3">${photo(r.foto,r.nama,72)}<div><span class="tag">${esc(r.bagian)}</span><div class="mname">${esc(r.nama||'Belum diisi')}</div></div></div><h3 class="h6">Tugas pokok dan fungsi</h3><ul class="mt-2">${String(r.tupoksi||'').split('\n').filter(Boolean).map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`,'<button class="btn-px alt" data-bs-dismiss="modal">Tutup</button>');return}
  if(d.kt){S.kemSheet=d.kt;return route()}
  if(d.act==='print')return print();
  if(d.view){S.view=d.view;return route()}
  if(d.act==='depadd'){document.querySelector('#depEd .dl').insertAdjacentHTML('beforeend',deItem());return}
  if(d.act==='depdel'){b.closest('.de').remove();return}
  if(d.act==='arsip'){try{await post({action:'arsip',sheet:SH(),id:d.id,val:d.v==='1'});delete cache[SH()];toast(d.v==='1'?'Diarsipkan: program selesai':'Diaktifkan kembali');route()}catch(err){toast(err.message,false)}return}
  if(d.filter){evFilter=d.filter;return route()}
  if(d.cat){document.querySelectorAll('[data-cat]').forEach(c=>c.classList.toggle('on',c===b));document.querySelectorAll('#books .card').forEach(c=>c.hidden=!(d.cat==='Semua'||c.dataset.k===d.cat));return}
  if(d.tab){S.sheet=d.tab;S.view='aktif';return route()}
  if(d.act==='logout'){sessionStorage.removeItem('w');location.href='index.html#/login';return}
  if(d.act==='new')return form(null);
  const row=S.rows.find(x=>String(x[keyOf()])===d.id);
  if(d.act==='kem')return kemForm(row);
  if(d.act==='tinjau')return tinjauForm(row);
  if(d.act==='tinjau_ev')return tevForm(row);
  if(d.act==='edit')return form(row);
  if(d.act==='del')modal('Hapus data?',`<p class="mb-0">Data <b>${esc(row?.judul||row?.program||row?.nama||row?.username||d.id)}</b> akan dihapus permanen.</p>`,`<button class="btn-px alt" data-bs-dismiss="modal">Batal</button><button class="btn-px del" data-act="confirm" data-id="${esc(d.id)}">Hapus</button>`);
  if(d.act==='confirm'){try{await post({action:'remove',sheet:SH(),id:d.id});MD.hide();delete cache[SH()];toast('Data dihapus');route()}catch(err){toast(err.message,false)}}
});
document.addEventListener('submit',async e=>{
  e.preventDefault();const o=Object.fromEntries(new FormData(e.target)),btn=e.target.querySelector('[type=submit]')||document.querySelector('[form=crudForm]');
  try{
    if(e.target.id==='loginForm'){const r=await post({action:'login',...o});sessionStorage.setItem('w',JSON.stringify(r));location.href=DASH(r.user.role)}
    if(e.target.id==='tinjauForm'){if(o.status!=='Diterima'&&!o.catatan.trim())throw new Error('Isi catatan alasan untuk ormawa');await post({action:'tinjau',sheet:SH(),id:S.edit.id,status:o.status,catatan:o.catatan,nominal_acc:o.nominal_acc||''});MD.hide();toast('Keputusan tersimpan');route()}
    if(e.target.id==='tevForm'){const ok=o.status==='Disetujui';if(!ok&&!o.catatan.trim())throw new Error('Isi catatan alasan untuk ormawa');if(!ok&&!('catatan' in S.edit))throw new Error('Data belum dapat disimpan. Silakan coba lagi nanti.');
      await post({action:'save',sheet:'event',row:{...S.edit,status:ok?'Tayang':o.status,catatan:ok?'':o.catatan.trim()}});MD.hide();delete cache.event;toast(ok?'Event disetujui dan langsung tayang di web':'Keputusan tersimpan, catatan terkirim ke ormawa');route()}
    if(e.target.id==='kemForm'){if(o.status!=='Disetujui'&&!o.catatan.trim())throw new Error('Isi keterangan untuk ormawa');if(S.kemSheet!=='lpj'&&o.status==='Disetujui'&&S.edit.jenis==='Dana'&&(o.nominal_acc===undefined||o.nominal_acc===''))throw new Error('Isi nominal dana yang di-ACC');await post({action:'decide_kem',sheet:S.kemSheet||'proker',id:S.edit.id,status:o.status,catatan:o.catatan,nominal_acc:o.nominal_acc||''});MD.hide();toast('Putusan tersimpan');route()}
    if(e.target.id==='crudForm'){const k=keyOf();if(S.edit)o[k]=S.edit[k];if(SH()==='event'&&ses().user.role!=='admin'&&S.edit&&'catatan' in S.edit)o.catatan='';await post({action:'save',sheet:SH(),row:o});MD.hide();delete cache[SH()];toast('Tersimpan');route()}
  }catch(err){toast(err.message||'Gagal',false)}
});
route();
