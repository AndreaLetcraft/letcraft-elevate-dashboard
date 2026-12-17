/* Letcraft Elevate FY27: colores y banderas por CCAA. */
(() => {
  'use strict';
  const base = 'https://commons.wikimedia.org/wiki/Special:FilePath/';
  const themes = {
    'Andalucía': {color:'#16834C', pale:'#E9F6EE', flag:'Flag of Andalucía.svg'},
    'Aragón': {color:'#B64732', pale:'#FFF1E9', flag:'Flag of Aragon.svg'},
    'Asturias': {color:'#1764A0', pale:'#EAF3FC', flag:'Flag of Asturias.svg'},
    'Baleares': {color:'#A84670', pale:'#FFF0F5', flag:'Flag of the Balearic Islands.svg'},
    'Cantabria': {color:'#C13B45', pale:'#FFF0F0', flag:'Flag of Cantabria.svg'},
    'Castilla y León': {color:'#7945A3', pale:'#F4ECFB', flag:'Flag of Castile and León.svg'},
    'Valencia': {color:'#C38A14', pale:'#FFF7DE', flag:'Bandera de la Comunidad Valenciana (2x3).svg'}
  };
  const style=document.createElement('style');
  style.textContent=`
    #cards .region-card {border-left:6px solid var(--ccaa-color,#4ecee5);background:linear-gradient(120deg,var(--ccaa-pale,#fff),#fff 58%);transition:transform .15s,box-shadow .15s;}
    #cards .region-card:hover {transform:translateY(-2px);box-shadow:0 8px 22px #1234 0;}
    #cards .region-card .ccaa-title {display:flex;align-items:center;gap:12px;margin-bottom:10px;}
    #cards .region-card .ccaa-title h3 {margin:0;color:var(--ccaa-color,#243142);}
    #cards .region-card .ccaa-flag {width:49px;height:33px;object-fit:cover;border:1px solid #cbd5e1;border-radius:4px;background:#fff;box-shadow:0 2px 5px #0002;flex:none;}
    #cards .region-card .badge {background:var(--ccaa-pale,#e4f4fb);color:var(--ccaa-color,#0873b9);}
    @media(max-width:440px){#cards .region-card .ccaa-flag{width:42px;height:28px}}
  `.replace('box-shadow:0 8px 22px #1234 0','box-shadow:0 8px 22px #00000014');
  document.head.append(style);
  function apply(){
    document.querySelectorAll('#cards .region-card').forEach(card=>{
      const title=card.querySelector('h3');
      if(!title || card.querySelector('.ccaa-flag'))return;
      const region=title.textContent.trim(),theme=themes[region];
      if(!theme)return;
      card.style.setProperty('--ccaa-color',theme.color);
      card.style.setProperty('--ccaa-pale',theme.pale);
      const row=document.createElement('div');row.className='ccaa-title';
      const flag=document.createElement('img');flag.className='ccaa-flag';
      flag.src=base+encodeURIComponent(theme.flag)+'?width=140';
      flag.alt='Bandera de '+region;flag.loading='lazy';flag.referrerPolicy='no-referrer';
      flag.onerror=()=>{flag.style.display='none';};
      title.before(row);row.append(flag,title);
    });
  }
  const root=document.getElementById('cards');
  if(root){new MutationObserver(apply).observe(root,{childList:true});apply();}
})();
