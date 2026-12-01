(() => {
  const $ = s => document.querySelector(s);
  const canvas = $('#site-canvas'), inspector = $('#inspector-content'), tree = $('#component-tree');
  let items = [], selected = null, nextId = 1, projectName = 'Untitled project', toastTimer;
  const definitions = {
    container:{label:'Container',icon:'▤',html:'<div class="container-inner" style="min-height:55px;padding:12px;border:1px dashed #d8dce6;border-radius:5px;color:#9aa2b1;font-size:12px">Container — add content here</div>',text:'Container'},
    columns:{label:'Columns',icon:'▥',html:'<div class="columns-inner"><div class="column-box">Column 1</div><div class="column-box">Column 2</div></div>',text:'Two columns'},
    spacer:{label:'Spacer',icon:'↕',html:'<div class="spacer-node"></div>',text:'Spacer'},
    heading:{label:'Heading',icon:'T',html:'<h1>Welcome to my website</h1>',text:'Welcome to my website'},
    text:{label:'Text',icon:'¶',html:'<p>This is a paragraph. Click to edit this text and make it your own.</p>',text:'This is a paragraph. Click to edit this text and make it your own.'},
    button:{label:'Button',icon:'▱',html:'<button type="button">Click me</button>',text:'Click me'},
    link:{label:'Link',icon:'↗',html:'<a href="#">Learn more</a>',text:'Learn more'},
    image:{label:'Image',icon:'▧',html:'<img src="https://placehold.co/640x300/ececff/655bd2?text=Your+image" alt="Your image">',text:'Your image'},
    divider:{label:'Divider',icon:'―',html:'<hr>',text:'Divider'},
    input:{label:'Text input',icon:'▭',html:'<input type="text" placeholder="Enter text...">',text:'Text input'},
    textarea:{label:'Text area',icon:'▤',html:'<textarea placeholder="Enter a message..." rows="3"></textarea>',text:'Text area'}
  };
  function notify(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2300)}
  function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function add(type){const def=definitions[type];if(!def)return;const item={id:nextId++,type,text:def.text,href:'#',src:'https://placehold.co/640x300/ececff/655bd2?text=Your+image',alt:'Your image',color:'#202a3b',background:'',fontSize:type==='heading'?32:14,align:'left',width:'100%'};items.push(item);selected=item.id;render();notify(def.label+' added')}
  function content(item){const t=escapeHtml(item.text);switch(item.type){
    case 'heading':return '<h1>'+t+'</h1>';
    case 'text':return '<p>'+t+'</p>';
    case 'button':return '<button type="button">'+t+'</button>';
    case 'link':return '<a href="'+escapeHtml(item.href)+'">'+t+'</a>';
    case 'image':return '<img src="'+escapeHtml(item.src)+'" alt="'+escapeHtml(item.alt)+'">';
    case 'divider':return '<hr>';
    case 'input':return '<input type="text" placeholder="'+t+'">';
    case 'textarea':return '<textarea rows="3" placeholder="'+t+'"></textarea>';
    case 'spacer':return '<div class="spacer-node"></div>';
    case 'columns':return '<div class="columns-inner"><div class="column-box">Column 1</div><div class="column-box">Column 2</div></div>';
    default:return '<div class="container-inner" style="min-height:55px;padding:12px;border:1px dashed #d8dce6;border-radius:5px;color:#9aa2b1;font-size:12px">Container — add content here</div>';
  }}
  function render(){canvas.innerHTML='';if(!items.length){canvas.innerHTML='<div class="canvas-empty"><div class="empty-symbol">✦</div><h2>Your page starts here</h2><p>Drag components from the left panel, or click one to add it.</p><button id="add-first-component" class="primary-small">＋ Add a heading</button></div>';$('#add-first-component').onclick=()=>add('heading')}else items.forEach(item=>{const el=document.createElement('div');el.className='canvas-node'+(selected===item.id?' selected':'');el.dataset.id=item.id;el.style.textAlign=item.align;el.style.color=item.color;if(item.background)el.style.background=item.background;el.style.fontSize=item.fontSize+'px';el.innerHTML=content(item);el.addEventListener('click',e=>{e.stopPropagation();selected=item.id;render()});canvas.appendChild(el)});
    $('#element-count').textContent=items.length+' component'+(items.length===1?'':'s');renderTree();renderInspector();
  }
  function renderTree(){tree.innerHTML=items.length?'':'<div class="tree-empty">Your page is empty.</div>';items.forEach(item=>{const row=document.createElement('div');row.className='tree-row'+(selected===item.id?' selected':'');row.innerHTML='<span>'+definitions[item.type].icon+'</span><span>'+definitions[item.type].label+'</span>';row.onclick=()=>{selected=item.id;render()};tree.appendChild(row)})}
  function field(label,key,value,type='text'){return '<div class="field"><label>'+label+'</label><'+(type==='textarea'?'textarea':'input')+' data-key="'+key+'" '+(type==='textarea'?'':'type="'+type+'"')+'>'+ (type==='textarea'?escapeHtml(value):'')+'</'+(type==='textarea'?'textarea':'input')+'>'}
  function renderInspector(){const item=items.find(x=>x.id===selected);if(!item){inspector.innerHTML='<div class="inspector-empty"><div class="empty-select">⌖</div><b>Nothing selected</b><p>Select a component on the page to edit its content and appearance.</p></div>';return}
    let html='<div class="field"><label>Component type</label><input value="'+definitions[item.type].label+'" disabled></div>';
    if(['heading','text','button','link','input','textarea'].includes(item.type))html+=field('Text / label','text',item.text,'textarea');
    if(item.type==='link')html+=field('Link URL','href',item.href);
    if(item.type==='image'){html+=field('Image URL','src',item.src)+field('Alternative text','alt',item.alt)}
    html+='<div class="field-row"><div class="field"><label>Text color</label><input type="color" data-key="color" value="'+item.color+'"></div><div class="field"><label>Background</label><input type="color" data-key="background" value="'+(item.background||'#ffffff')+'"></div></div>';
    html+='<div class="field-row"><div class="field"><label>Font size (px)</label><input type="number" min="8" max="96" data-key="fontSize" value="'+item.fontSize+'"></div><div class="field"><label>Alignment</label><select data-key="align"><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></div></div>';
    html+='<div class="inspector-actions"><button class="small-action" id="duplicate-item">Duplicate</button><button class="small-action danger" id="delete-item">Delete</button></div>';
    inspector.innerHTML=html;const align=inspector.querySelector('[data-key="align"]');if(align)align.value=item.align;
    inspector.querySelectorAll('[data-key]').forEach(el=>{el.addEventListener('input',()=>{const k=el.dataset.key;item[k]=k==='fontSize'?Math.max(8,Math.min(96,Number(el.value)||14)):el.value;renderCanvasOnly()})});
    $('#delete-item').onclick=()=>{items=items.filter(x=>x.id!==item.id);selected=null;render()};$('#duplicate-item').onclick=()=>{const copy={...item,id:nextId++};items.splice(items.indexOf(item)+1,0,copy);selected=copy.id;render()};
  }
  function renderCanvasOnly(){const item=items.find(x=>x.id===selected);const el=canvas.querySelector('[data-id="'+selected+'"]');if(!item||!el)return;el.style.textAlign=item.align;el.style.color=item.color;el.style.background=item.background||'';el.style.fontSize=item.fontSize+'px';el.innerHTML=content(item)}
  document.querySelectorAll('.component-item').forEach(btn=>{btn.addEventListener('click',()=>add(btn.dataset.component));btn.addEventListener('dragstart',e=>e.dataTransfer.setData('text/plain',btn.dataset.component))});
  canvas.addEventListener('dragover',e=>e.preventDefault());canvas.addEventListener('drop',e=>{e.preventDefault();const type=e.dataTransfer.getData('text/plain');if(definitions[type])add(type)});
  $('#component-search').addEventListener('input',e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('.component-item').forEach(b=>b.style.display=b.textContent.toLowerCase().includes(q)?'flex':'none')});
  $('#rename-project').onclick=()=>{const name=prompt('Project name:',projectName);if(name&&name.trim()){projectName=name.trim();$('#project-title').textContent=projectName}};
  document.querySelectorAll('.device-button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.device-button').forEach(x=>x.classList.remove('active'));b.classList.add('active');canvas.classList.remove('device-tablet','device-mobile');if(b.dataset.device!=='desktop')canvas.classList.add('device-'+b.dataset.device)});
  $('#preview-button').onclick=()=>{const w=window.open('','_blank');if(w){w.document.write(buildHtml());w.document.close()}else notify('Allow pop-ups to preview your page')};
  function buildHtml(){const nodes=items.map(i=>{let style='text-align:'+i.align+';color:'+i.color+';font-size:'+i.fontSize+'px;'+(i.background?'background:'+i.background+';':'');return '<section style="'+style+'padding:9px;margin-bottom:8px">'+content(i)+'</section>'}).join('\n');return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escapeHtml(projectName)+'</title><style>*{box-sizing:border-box}body{font-family:Arial,sans-serif;max-width:1000px;margin:40px auto;padding:0 22px;line-height:1.5}img{max-width:100%;height:auto}button{background:#635bdb;color:white;border:0;border-radius:7px;padding:10px 16px;cursor:pointer}input,textarea{padding:9px;border:1px solid #ccc;border-radius:6px;max-width:100%}.columns-inner{display:grid;grid-template-columns:1fr 1fr;gap:12px}.column-box{border:1px dashed #ddd;padding:15px}.spacer-node{height:40px}a{color:#5d56cf}@media(max-width:600px){body{margin:18px auto}.columns-inner{grid-template-columns:1fr}}</style></head><body>'+nodes+'</body></html>'}
  $('#export-button').onclick=async()=>{if(!window.JSZip){notify('ZIP library could not load. Check your internet connection.');return}try{const zip=new JSZip();zip.file('index.html',buildHtml());zip.file('README.txt','Website exported with Cli-Mate.\n\nOpen index.html in a browser or upload the files to any static web host.\n');const blob=await zip.generateAsync({type:'blob'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=(projectName.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'cli-mate-site')+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);notify('Your website ZIP is ready!')}catch(e){console.error(e);notify('Could not create ZIP: '+e.message)}};
  document.querySelectorAll('.mode-tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.mode-tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');$('#designer-view').classList.toggle('hidden',b.dataset.mode!=='designer');$('#blocks-view').classList.toggle('hidden',b.dataset.mode!=='blocks')});
  $('#add-first-component').onclick=()=>add('heading');
  render();
})();