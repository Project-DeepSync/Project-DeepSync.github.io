const catalog = document.querySelector('#catalog');
const filters = document.querySelector('.categories');
function add(parent, tag, text) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  parent.append(el);
  return el;
}
function render(entries) {
  const labels = {icons:'Icons', motion:'Animation', ui:'Interface'};
  for (const {name, color, description, plugin} of entries) {
    const card = add(catalog,'article');
    card.dataset.category = labels[plugin.type || 'ui'];
    const art = add(card,'div');
    art.className = 'art ' + (plugin.type || 'ui');
    art.setAttribute('aria-hidden','true');
    card.style.setProperty('--tone',color);
    if (plugin.type === 'icons') {
      for (const glyph of Object.values(plugin.glyphs)) {
        const canvas = add(art,'canvas');
        canvas.width = canvas.height = glyph.length;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = color;
        glyph.forEach((row,y) => [...row].forEach((v,x) => {if(v==='#') ctx.fillRect(x,y,1,1)}));
      }
    } else {
      if(plugin.header==='SEARCH') add(art,'span','⌕    Search');
      for (let i=0;i<4;i++) add(art,'i');
      if (!plugin.type) {
        art.style.setProperty('--curve',plugin.radius+'px');
        const dock = add(art,'b',plugin.navigation ? '♥   ◉   ◷   ◇' : '●   ♡   ◇   ◷');
        if (plugin.grounded) dock.className = 'solid';
      } else {
        const play = add(card,'button','Replay');
        play.onclick = () => {
          if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
          [...art.children].forEach((tile,i)=>tile.animate([
            {opacity:plugin.alpha,transform:'rotate('+plugin.rotation+'deg) scale('+plugin.scale+')'},
            {opacity:1,transform:'none'}
          ],{duration:plugin.durationMs,delay:i*65,fill:'backwards'}));
        };
      }
    }
    add(card,'small',card.dataset.category);
    add(card,'h2',name);
    add(card,'p',description);
    const link = add(card,'a','Download JSON ↓');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(plugin,null,2)],{type:'application/json'}));
    link.download = name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.json';
    link.className = 'btn line';
  }
  for(const label of ['All',...new Set([...catalog.children].map(x=>x.dataset.category))]) {
    const button = add(filters,'button',label);
    button.setAttribute('aria-pressed',label==='All');
    button.onclick = () => {
      for (const b of filters.children) b.setAttribute('aria-pressed',b===button);
      for (const c of catalog.children) c.hidden = label!=='All' && c.dataset.category!==label;
    };
  }
}
fetch('android-plugins/catalog.json').then(r=>r.json()).then(render).catch(()=>{
  catalog.replaceChildren();
  add(catalog,'a','Browse files on GitHub').href='https://github.com/Project-DeepSync/Project-DeepSync.github.io/tree/main/android-plugins';
});
