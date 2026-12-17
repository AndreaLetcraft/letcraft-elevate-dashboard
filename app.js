/* Letcraft Elevate FY27 - lectura directa del libro de SharePoint */
(() => {
  'use strict';
  const cfg = window.ELEVATE_CONFIG;
  const $ = id => document.getElementById(id);
  const regions = ['Andalucía','Aragón','Asturias','Baleares','Cantabria','Castilla y León','Valencia'];
  const driveId = 'b!BIXCL1MDU0i0jAgA0c5tXl5pED_izBNCkfvQNpGZYqKJUZ-yAuxDSYmBgzWRdThd';
  const itemId = '013FIJZABZ2IPIFS7XPFAZQBB2N2C4X6C6';
  const scopes = ['User.Read', 'Files.Read.All', 'Files.ReadWrite'];
  let records = [], history = [];
  const msalApp = new msal.PublicClientApplication({
    auth: { clientId: cfg.clientId, authority: `https://login.microsoftonline.com/${cfg.tenantId}`, redirectUri: cfg.redirectUri },
    cache: { cacheLocation: 'sessionStorage' }
  });
  const status = message => { $('status').textContent = message; };
  const norm = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const get = (rows, keys) => { for(const key of keys){const row=rows.find(r=>norm(r[0])===norm(key));if(row && row[1]!==null && row[1]!==undefined && row[1]!=='')return row[1];}return null; };
  const number = value => typeof value === 'number' && Number.isFinite(value) ? value : typeof value === 'string' && /^\d+$/.test(value.trim()) ? Number(value) : null;
  function regionData(name, rows){return {name,status:get(rows,['Estado']),platform:get(rows,['Plataforma']),format:get(rows,['Formato']),start:get(rows,['Inicio']),end:get(rows,['Fin']),enrolled:number(get(rows,['Matriculados en el campus','Inscritos'])),explorer:number(get(rows,['Insignia Explorer']))};}
  async function accessToken(){
    const account=msalApp.getAllAccounts()[0];
    if(!account)throw Error('Debes iniciar sesión');
    try{return (await msalApp.acquireTokenSilent({scopes,account})).accessToken;}
    catch(error){if(error instanceof msal.InteractionRequiredAuthError)return (await msalApp.acquireTokenPopup({scopes,account})).accessToken;throw error;}
  }
  async function graph(path,token){
    const response=await fetch('https://graph.microsoft.com/v1.0'+path,{headers:{Authorization:'Bearer '+token}});
    if(!response.ok){let detail='';try{const body=await response.json();detail=body.error?.message||body.error?.code||'';}catch{}throw Error(`Microsoft Graph ${response.status}${detail?': '+detail:''} (${path.split('/workbook')[0]})`);}
    return response.json();
  }
  function parseHistory(rows){
    if(!rows.length)return [];
    const headings=rows[0].map(norm);
    const field=(row,aliases)=>{const index=headings.findIndex(h=>aliases.some(a=>h===norm(a)));return index>=0?row[index]??'':'';};
    return rows.slice(1).map(row=>({date:field(row,['Fecha','Fecha actualización']),region:field(row,['Comunidad','CCAA']),status:field(row,['Estado']),enrolled:field(row,['Inscritos','Docentes inscritos']),explorer:field(row,['Explorer','Insignia Explorer']),notes:field(row,['Seguimiento','Próxima acción','Observaciones'])})).filter(row=>row.region);
  }
  function render(){
    const selected=$('region').value;
    const visible=records.filter(r=>!selected||r.name===selected);
    const total=key=>records.reduce((sum,row)=>sum+(row[key]??0),0);
    const explorer=total('explorer'), enrolled=total('enrolled');
    $('explorer').textContent=explorer.toLocaleString('es-ES');
    $('enrolled').textContent=enrolled.toLocaleString('es-ES');
    $('progress').textContent=(explorer/400).toLocaleString('es-ES',{maximumFractionDigits:2})+' %';
    $('fill').style.width=Math.min(100,explorer/400)+'%';
    $('cards').innerHTML=visible.map(r=>`<article class="region-card"><h3>${escapeHtml(r.name)}</h3><span class="badge">${escapeHtml(r.status||'Sin estado')}</span><p><b>Inscritos:</b> ${r.enrolled===null?'Sin dato':r.enrolled.toLocaleString('es-ES')} · <b>Explorer:</b> ${r.explorer===null?'Sin dato':r.explorer.toLocaleString('es-ES')}</p><p><b>Plataforma:</b> ${escapeHtml(r.platform||'Pendiente')}</p><p><b>Formato:</b> ${escapeHtml(r.format||'Pendiente')}</p><p><b>Inicio:</b> ${escapeHtml(r.start||'Pendiente')} · <b>Fin:</b> ${escapeHtml(r.end||'Pendiente')}</p></article>`).join('');
    const filtered=history.filter(h=>!selected||norm(h.region)===norm(selected));
    $('history').innerHTML=filtered.length?filtered.map(h=>`<tr><td>${escapeHtml(h.date)}</td><td>${escapeHtml(h.region)}</td><td>${escapeHtml(h.status)}</td><td>${escapeHtml(h.enrolled)}</td><td>${escapeHtml(h.explorer)}</td><td>${escapeHtml(h.notes)}</td></tr>`).join(''):'<tr><td colspan="6">No hay registros semanales estructurados todavía.</td></tr>';
  }
  async function load(){
    status('Consultando Excel en SharePoint…');
    try{
      const token=await accessToken();
      const base=`/drives/${encodeURIComponent(driveId)}/items/${encodeURIComponent(itemId)}/workbook/worksheets`;
      const response=await graph(base,token);
      const names=(response.value||[]).map(sheet=>sheet.name);
      records=await Promise.all(regions.map(async name=>{
        const sheet=names.find(n=>norm(n)===norm(name));
        if(!sheet)return regionData(name,[]);
        const data=await graph(`${base}/${encodeURIComponent(sheet)}/usedRange(valuesOnly=true)`,token);
        return regionData(name,data.values||[]);
      }));
      history=[];
      const historySheet=names.find(n=>norm(n)==='historico semanal');
      if(historySheet){const data=await graph(`${base}/${encodeURIComponent(historySheet)}/usedRange(valuesOnly=true)`,token);history=parseHistory(data.values||[]);}
      $('refresh').disabled=false;
      status('Datos actualizados: '+new Date().toLocaleString('es-ES'));
      render();
    }catch(error){console.error(error);status('No se pudieron leer los datos: '+error.message+'. Comprueba los permisos delegados, el consentimiento y el acceso al libro.');}
  }
  async function login(){try{await msalApp.loginPopup({scopes,prompt:'select_account'});$('logout').hidden=false;await load();}catch(error){console.error(error);status('Error de inicio de sesión: '+error.message);}}
  $('login').addEventListener('click',login);
  $('refresh').addEventListener('click',load);
  $('logout').addEventListener('click',async()=>{await msalApp.logoutPopup({account:msalApp.getAllAccounts()[0],mainWindowRedirectUri:cfg.redirectUri});$('logout').hidden=true;$('refresh').disabled=true;records=[];history=[];status('Sesión cerrada.');});
  $('region').addEventListener('change',render);
  regions.forEach(name=>{const option=document.createElement('option');option.value=name;option.textContent=name;$('region').append(option);});
  if(msalApp.getAllAccounts().length){$('logout').hidden=false;load();}
})();
