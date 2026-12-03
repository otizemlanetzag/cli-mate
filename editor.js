(() => {
  const $ = s => document.querySelector(s);
  const canvas=$('#site-canvas'),inspector=$('#inspector-content'),tree=$('#component-tree');
  let items=[],selected=null,nextId=1,projectName='Untitled project',toastTimer;
  const definitions={
    container:{label:'Container',icon:'▤',text:'Container'},columns:{label:'Columns',icon:'▥',text:'Columns'},spacer:{label:'Spacer',icon:'↕',text:'Spacer'},
    heading:{label:'Heading',icon:'T',text:'Welcome to my website'},text:{label:'Text',icon:'¶',text:'Write your text here'},
    button:{label:'Button',icon:'▱',text:'Click me'},link:{label:'Link',icon:'↗',text:'Learn more'},image:{label:'Image',icon:'▧',text:'Your image'},divider:{label:'Divider',icon:'―',text:'Divider'},
    input:{label:'Text input',icon:'▭',text:'Enter text...'},textarea:{label:'Text area',icon:'▤',text:'Enter a message...'},dropdown:{label:'Dropdown list',icon:'⌄',text:'Choose an option'},
    checkbox:{label:'Checkbox',icon:'☑',text:'I agree'},radio:{label:'Radio buttons',icon:'◉',text:'Choose one'},number:{label:'Number input',icon:'#',text:'Enter a number'},
    email:{label:'Email input',icon:'✉',text:'name@example.com'},date:{label:'Date picker',icon:'▦',text:'Choose a date'},range:{label:'Slider',icon:'◉',text:'Choose a value'},
    form:{label:'Form',icon:'▱',text:'Contact form'},submit:{label:'Submit button',icon:'➤',text:'Submit'}
  };
  const defaults={dropdown:['Option 1','Option 2','Option 3'],radio:['Option 1','Option 2','Option 3']};
  const childrenAllowed=new Set(['container','form','columns']);
  function notify(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2300)}
  function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function descendants(parentId){return items.filter(x=>x.parentId===parentId)}
  function add(type,parentId=null){if(!definitions[type])return;const item={id:nextId++,parentId,type,text:definitions[type].text,href:'#',pageId:null,src:'https://placehold.co/640x300/ececff/655bd2?text=Your+image',alt:'Your image',color:'#202a3b',background:'',fontSize:type==='heading'?32:14,align:'left',options:[...(defaults[type]||[])],required:false,min:0,max:100,step:1};items.push(item);selected=item.id;render();notify(definitions[type].label+' added')}
  function control(item){
    const t=esc(item.text),name='field-'+item.id,opts=item.options||[],kids=descendants(item.id).map(renderItem).join('');
    switch(item.type){
      case'heading':return '<h1>'+t+'</h1>';
      case'text':return '<p>'+t+'</p>';
      case'button':return '<button type="button">'+t+'</button>';
      case'link':{const target=pages.find(p=>p.id===Number(item.pageId));return '<a href="'+esc(target?target.file:item.href)+'">'+t+'</a>'}
      case'image':return '<img src="'+esc(item.src)+'" alt="'+esc(item.alt)+'">';
      case'divider':return '<hr>';
      case'input':return '<label class="field-label" for="'+name+'">'+t+'</label><input id="'+name+'" type="text" placeholder="'+t+'" '+(item.required?'required':'')+'>';
      case'textarea':return '<label class="field-label" for="'+name+'">'+t+'</label><textarea id="'+name+'" rows="3" placeholder="'+t+'" '+(item.required?'required':'')+'></textarea>';
      case'dropdown':return '<label class="field-label" for="'+name+'">'+t+'</label><select id="'+name+'" '+(item.required?'required':'')+'>'+opts.map((o,i)=>'<option value="'+esc(o)+'" '+(i===0?'selected':'')+'>'+esc(o)+'</option>').join('')+'</select>';
      case'checkbox':return '<label class="choice-label"><input type="checkbox" '+(item.required?'required':'')+'> '+t+'</label>';
      case'radio':return '<fieldset class="choice-group"><legend>'+t+'</legend>'+opts.map((o,i)=>'<label class="choice-label"><input type="radio" name="'+name+'" value="'+esc(o)+'" '+(i===0?'checked':'')+'> '+esc(o)+'</label>').join('')+'</fieldset>';
      case'number':return '<label class="field-label" for="'+name+'">'+t+'</label><input id="'+name+'" type="number" min="'+item.min+'" max="'+item.max+'" step="'+item.step+'" '+(item.required?'required':'')+'>';
      case'email':return '<label class="field-label" for="'+name+'">'+t+'</label><input id="'+name+'" type="email" placeholder="'+t+'" '+(item.required?'required':'')+'>';
      case'date':return '<label class="field-label" for="'+name+'">'+t+'</label><input id="'+name+'" type="date" '+(item.required?'required':'')+'>';
      case'range':return '<label class="field-label" for="'+name+'">'+t+'</label><input id="'+name+'" type="range" min="'+item.min+'" max="'+item.max+'" step="'+item.step+'" value="50">';
      case'form':return '<form class="user-form" onsubmit="event.preventDefault();alert(\'Form submitted\')"><div class="form-title">'+t+'</div>'+kids+'</form>';
      case'container':return '<div class="container-inner">'+(kids||'<div class="drop-hint">Drop components here or use “Add inside”</div>')+'</div>';
      case'columns':return '<div class="columns-inner">'+(kids||'<div class="column-box">Add components inside these columns</div><div class="column-box">Use the properties panel</div>')+'</div>';
      case'submit':return '<button type="submit">'+t+'</button>';
      case'spacer':return '<div class="spacer-node"></div>';
      default:return '';
    }
  }
  function renderItem(item){return '<div class="canvas-node'+(selected===item.id?' selected':'')+'" data-cm-id="'+item.id+'" data-id="'+item.id+'" style="text-align:'+item.align+';color:'+item.color+';font-size:'+item.fontSize+'px;'+(item.background?'background:'+item.background+';':'')+'">'+control(item)+'</div>'}
  function render(){
    canvas.innerHTML='';
    const roots=descendants(null);
    if(!roots.length){canvas.innerHTML='<div class="canvas-empty"><div class="empty-symbol">✦</div><h2>Your page starts here</h2><p>Drag components from the left panel, or click one to add it.</p><button id="add-first-component" class="primary-small">＋ Add a heading</button></div>';$('#add-first-component').onclick=()=>add('heading')}
    else canvas.innerHTML=roots.map(renderItem).join('');
    canvas.querySelectorAll('.canvas-node').forEach(el=>el.addEventListener('click',e=>{e.stopPropagation();selected=Number(el.dataset.id);render()}));
    $('#element-count').textContent=items.length+' component'+(items.length===1?'':'s');renderTree();renderInspector();fillLogicTargets();
  }
  function renderTree(){tree.innerHTML='';if(!items.length){tree.innerHTML='<div class="tree-empty">Your page is empty.</div>';return}
    function addRows(parent,depth){descendants(parent).forEach(item=>{const row=document.createElement('div');row.className='tree-row'+(selected===item.id?' selected':'');row.style.paddingLeft=(6+depth*15)+'px';row.innerHTML='<span>'+definitions[item.type].icon+'</span><span>'+definitions[item.type].label+'</span>';row.onclick=()=>{selected=item.id;render()};tree.appendChild(row);addRows(item.id,depth+1)})}
    addRows(null,0)
  }
  function field(label,key,value,type='text'){return '<div class="field"><label>'+label+'</label><input data-key="'+key+'" type="'+type+'" value="'+esc(value)+'"></div>'}
  function renderInspector(){
    const item=items.find(x=>x.id===selected);
    if(!item){inspector.innerHTML='<div class="inspector-empty"><div class="empty-select">⌖</div><b>Nothing selected</b><p>Select a component on the page to edit its content and appearance.</p></div>';return}
    let html='<div class="field"><label>Component type</label><input value="'+definitions[item.type].label+'" disabled></div>';
    if(!['divider','spacer','columns','container'].includes(item.type))html+=field('Label / text','text',item.text);
    if(item.type==='link')html+='<div class="field"><label>Link destination</label><select data-key="pageId"><option value="">External URL / custom link</option>'+pages.map(p=>'<option value="'+p.id+'">'+esc(p.name)+'</option>').join('')+'</select></div>'+field('Custom URL','href',item.href);
    if(item.type==='image')html+=field('Image URL','src',item.src)+field('Alternative text','alt',item.alt);
    if(['dropdown','radio'].includes(item.type))html+='<div class="field"><label>Options (one per line)</label><textarea data-key="optionsText" rows="4">'+esc((item.options||[]).join('\n'))+'</textarea><small class="field-help">Each line becomes an option.</small></div>';
    if(['number','range'].includes(item.type))html+='<div class="field-row">'+field('Minimum','min',item.min,'number')+field('Maximum','max',item.max,'number')+'</div>'+field('Step','step',item.step,'number');
    if(['input','textarea','dropdown','checkbox','radio','number','email','date'].includes(item.type))html+='<label class="required-toggle"><input type="checkbox" data-key="required" '+(item.required?'checked':'')+'> Required field</label>';
    html+='<div class="field-row"><div class="field"><label>Text color</label><input type="color" data-key="color" value="'+item.color+'"></div><div class="field"><label>Background</label><input type="color" data-key="background" value="'+(item.background||'#ffffff')+'"></div></div>';
    html+='<div class="field-row">'+field('Font size (px)','fontSize',item.fontSize,'number')+'<div class="field"><label>Alignment</label><select data-key="align"><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></div></div>';
    if(childrenAllowed.has(item.type)){html+='<div class="field"><label>Add a component inside</label><select id="child-type"><option value="">Choose component…</option>'+Object.entries(definitions).filter(([k])=>!['form','container','columns','spacer'].includes(k)).map(([k,v])=>'<option value="'+k+'">'+v.label+'</option>').join('')+'</select></div><button class="small-action" id="add-child">＋ Add inside</button><p class="field-help">'+descendants(item.id).length+' child component(s)</p>'}
    html+='<div class="inspector-actions"><button class="small-action" id="duplicate-item">Duplicate</button><button class="small-action danger" id="delete-item">Delete</button></div>';
    inspector.innerHTML=html;
    const align=inspector.querySelector('[data-key="align"]');if(align)align.value=item.align;const pageLink=inspector.querySelector('[data-key="pageId"]');if(pageLink)pageLink.value=item.pageId||'';
    inspector.querySelectorAll('[data-key]').forEach(el=>{const update=()=>{const k=el.dataset.key;if(k==='optionsText')item.options=el.value.split('\n').map(x=>x.trim()).filter(Boolean);else if(k==='required')item.required=el.checked;else if(['fontSize','min','max','step'].includes(k))item[k]=Number(el.value)||0;else item[k]=el.value;renderCanvasOnly()};el.addEventListener('input',update);el.addEventListener('change',update)});
    const addChild=$('#add-child');if(addChild)addChild.onclick=()=>{const type=$('#child-type').value;if(type)add(type,item.id);else notify('Choose a component first')};
    $('#delete-item').onclick=()=>{const remove=new Set([item.id]);let changed=true;while(changed){changed=false;items.forEach(x=>{if(remove.has(x.parentId)&&!remove.has(x.id)){remove.add(x.id);changed=true}})}items=items.filter(x=>!remove.has(x.id));selected=null;render()};
    $('#duplicate-item').onclick=()=>{const copy={...item,id:nextId++,parentId:item.parentId,options:[...(item.options||[])]};items.push(copy);selected=copy.id;render()}
  }
  function renderCanvasOnly(){render()}
  document.querySelectorAll('.component-item').forEach(btn=>{btn.addEventListener('click',()=>add(btn.dataset.component));btn.addEventListener('dragstart',e=>e.dataTransfer.setData('text/plain',btn.dataset.component))});
  canvas.addEventListener('dragover',e=>e.preventDefault());
  canvas.addEventListener('drop',e=>{e.preventDefault();const type=e.dataTransfer.getData('text/plain');if(!definitions[type])return;const target=e.target.closest('.canvas-node');const targetItem=target&&items.find(x=>x.id===Number(target.dataset.id));if(targetItem&&childrenAllowed.has(targetItem.type))add(type,targetItem.id);else add(type)});
  $('#component-search').addEventListener('input',e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('.component-item').forEach(b=>b.style.display=b.textContent.toLowerCase().includes(q)?'flex':'none')});
  $('#rename-project').onclick=()=>{const name=prompt('Project name:',projectName);if(name&&name.trim()){projectName=name.trim();$('#project-title').textContent=projectName}};
  document.querySelectorAll('.device-button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.device-button').forEach(x=>x.classList.remove('active'));b.classList.add('active');canvas.classList.remove('device-tablet','device-mobile');if(b.dataset.device!=='desktop')canvas.classList.add('device-'+b.dataset.device)});
  function buildHtml(){const nodes=descendants(null).map(renderItem).join('\n');const sharedHeader=sharedLayout.header?'<header class="shared-header">'+esc(sharedLayout.header)+'</header>':'';const sharedFooter=sharedLayout.footer?'<footer class="shared-footer">'+esc(sharedLayout.footer)+'</footer>':'';const nav='<nav class="site-navigation">'+pages.map(p=>'<a href="'+esc(p.file)+'"'+(p.id===currentPageId?' aria-current="page"':'')+'>'+esc(p.name)+'</a>').join('')+'</nav>';return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(projectName)+'</title><style>*{box-sizing:border-box}body{font-family:Arial,sans-serif;max-width:1000px;margin:40px auto;padding:0 22px;line-height:1.5}img{max-width:100%;height:auto}button{background:#635bdb;color:white;border:0;border-radius:7px;padding:10px 16px;cursor:pointer}input,textarea,select{padding:9px;border:1px solid #ccc;border-radius:6px;max-width:100%;font:inherit}input[type=checkbox],input[type=radio],input[type=range]{width:auto;accent-color:#635bdb}.field-label{display:block;margin:0 0 6px;font-size:.9em}.choice-label{display:flex;align-items:center;gap:7px;margin:7px 0}.choice-group{border:1px solid #ddd;border-radius:7px;padding:12px}.columns-inner{display:grid;grid-template-columns:1fr 1fr;gap:12px}.column-box,.form-placeholder,.container-inner{border:1px dashed #ddd;padding:15px;border-radius:7px}.form-title{font-weight:bold;margin-bottom:12px}.drop-hint{color:#999;font-size:12px}.spacer-node{height:40px}.canvas-node{padding:9px;margin-bottom:8px;border:1px solid transparent;border-radius:4px}.canvas-node h1,.canvas-node p{margin:0}.canvas-node input:not([type=checkbox]):not([type=radio]):not([type=range]),.canvas-node textarea,.canvas-node select{display:block;width:100%;max-width:360px}.canvas-node .canvas-node{margin:6px 0}.canvas-node.selected{border-color:transparent}.canvas-node .columns-inner{display:grid;grid-template-columns:1fr 1fr;gap:12px}a{color:#5d56cf}@media(max-width:600px){body{margin:18px auto}.columns-inner{grid-template-columns:1fr}}.site-navigation{display:flex;flex-wrap:wrap;gap:16px;padding:12px 0 20px;margin-bottom:20px;border-bottom:1px solid #e7e7ef}.site-navigation a{text-decoration:none;font-size:14px}.site-navigation a[aria-current=page]{font-weight:bold;color:#302a9c}.shared-header{padding:16px 20px;margin:0 0 20px;background:#f4f3ff;border-radius:10px;font-size:20px;font-weight:700}.shared-footer{padding:18px 0;margin-top:40px;border-top:1px solid #e7e7ef;color:#737b8d;font-size:13px}</style></head><body>'+sharedHeader+nav+nodes+sharedFooter+'</body>'+buildLogicScript()+'</html>'}
  $('#preview-button').onclick=()=>{const w=window.open('','_blank');if(w){w.document.write(buildHtml());w.document.close()}else notify('Allow pop-ups to preview your page')};
  $('#export-button').onclick=async()=>{if(!window.JSZip){notify('ZIP library could not load. Check your internet connection.');return}try{const zip=new JSZip();savePageState();const active=pages.find(p=>p.id===currentPageId);for(const p of pages){items=JSON.parse(JSON.stringify(p.items));logicRules=JSON.parse(JSON.stringify(p.logicRules));currentPageId=p.id;zip.file(p.file,buildHtml())}items=JSON.parse(JSON.stringify(active.items));logicRules=JSON.parse(JSON.stringify(active.logicRules));currentPageId=active.id;renderPageManager();zip.file('README.txt','Website exported with Cli-Mate.\n\nOpen index.html in a browser or upload the files to any static web host.\n');const blob=await zip.generateAsync({type:'blob'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(projectName.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'cli-mate-site')+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);notify('Your website ZIP is ready!')}catch(e){notify('Could not create ZIP: '+e.message)}};
  document.querySelectorAll('.mode-tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.mode-tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');$('#designer-view').classList.toggle('hidden',b.dataset.mode!=='designer');$('#blocks-view').classList.toggle('hidden',b.dataset.mode!=='blocks')});

  // Visual logic program
  let logicRules=[],nextRuleId=1;
  let pages=[{id:1,name:'Home',file:'index.html',items:[],logicRules:[],nextId:1}],currentPageId=1,nextPageId=2;
  let sharedLayout={header:'',footer:''};
  const eventSelect=$('#logic-event'),actionSelect=$('#logic-action');
  function savePageState(){const p=pages.find(x=>x.id===currentPageId);if(p){p.items=JSON.parse(JSON.stringify(items));p.logicRules=JSON.parse(JSON.stringify(logicRules));p.nextId=nextId}}
  function renderPageManager(){const e=$('#page-select');e.innerHTML=pages.map(p=>'<option value="'+p.id+'">'+esc(p.name)+'</option>').join('');e.value=String(currentPageId);$('#delete-page').disabled=pages.length===1}
  function switchPage(id){if(id===currentPageId)return;savePageState();const p=pages.find(x=>x.id===id);if(!p)return;currentPageId=id;items=JSON.parse(JSON.stringify(p.items||[]));logicRules=JSON.parse(JSON.stringify(p.logicRules||[]));nextId=p.nextId||1;selected=null;renderPageManager();fillLogicTargets();renderRules();render()}
  function createPage(){savePageState();const id=nextPageId++;pages.push({id,name:'Page '+id,file:'page-'+id+'.html',items:[],logicRules:[],nextId:1});currentPageId=id;items=[];logicRules=[];nextId=1;selected=null;renderPageManager();fillLogicTargets();renderRules();render();notify('New page created')}
  function renamePage(){const p=pages.find(x=>x.id===currentPageId),n=prompt('Page name:',p.name);if(!n||!n.trim())return;p.name=n.trim();p.file=p.id===1?'index.html':n.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.html';renderPageManager()}
  function deletePage(){if(pages.length<2){notify('Keep at least one page');return}if(!confirm('Delete this page?'))return;pages=pages.filter(p=>p.id!==currentPageId);const p=pages[0];currentPageId=p.id;items=JSON.parse(JSON.stringify(p.items||[]));logicRules=JSON.parse(JSON.stringify(p.logicRules||[]));nextId=p.nextId||1;selected=null;renderPageManager();fillLogicTargets();renderRules();render()}
  function editSharedLayout(){const header=prompt('Shared header text (shown on every page):',sharedLayout.header);if(header===null)return;const footer=prompt('Shared footer text (shown on every page):',sharedLayout.footer);if(footer===null)return;sharedLayout={header,footer};notify('Shared layout updated across the site')}
  $('#shared-layout').addEventListener('click',editSharedLayout);
  $('#page-select').addEventListener('change',e=>switchPage(Number(e.target.value)));$('#add-page').addEventListener('click',createPage);$('#rename-page').addEventListener('click',renamePage);$('#delete-page').addEventListener('click',deletePage);

  function componentOptions(){return items.map(x=>'<option value="'+x.id+'">'+definitions[x.type].label+' #'+x.id+' — '+esc(x.text)+'</option>').join('')}
  function fillLogicTargets(){
    const options=componentOptions();
    ['#logic-event-target','#logic-action-target','#logic-condition-target'].forEach(sel=>{const el=$(sel),old=el.value;el.innerHTML=options||'<option value="">Add components in Designer first</option>';if([...el.options].some(o=>o.value===old))el.value=old});
    $('#event-target-wrap').classList.toggle('hidden',eventSelect.value==='load');
    $('#action-target-wrap').classList.toggle('hidden',['alert','open','variable'].includes(actionSelect.value));
    $('#variable-name-wrap').classList.toggle('hidden',actionSelect.value!=='variable');
    $('#action-value-wrap').classList.toggle('hidden',actionSelect.value==='hide'||actionSelect.value==='show');
  }
  function ruleDescription(rule){
    const ev=rule.event==='load'?'When the page loads':(rule.event==='click'?'When component #'+rule.eventTarget+' is clicked':'When component #'+rule.eventTarget+' changes');
    const acts={
      alert:'Show alert: '+rule.value,
      text:'Set component #'+rule.target+' text to '+rule.value,
      show:'Show component #'+rule.target,
      hide:'Hide component #'+rule.target,
      background:'Set component #'+rule.target+' background to '+rule.value,
      open:'Open '+rule.value,
      variable:'Set variable '+rule.variableName+' to '+rule.value
    };
    return {ev,act:acts[rule.action]||rule.action};
  }
  function renderRules(){
    const host=$('#logic-rules');$('#logic-count').textContent=logicRules.length+' rule'+(logicRules.length===1?'':'s');
    if(!logicRules.length){host.innerHTML='<div class="program-empty">Your program is empty.<br><small>Add your first event and action on the left.</small></div>';return}
    host.innerHTML=logicRules.map(rule=>{const d=ruleDescription(rule);return '<article class="logic-rule"><div class="logic-block-event"><span>⚡ EVENT</span><b>'+esc(d.ev)+'</b></div><div class="logic-block-action"><span>▶ ACTION</span><b>'+esc(d.act)+'</b></div>'+(rule.condition?'<div class="logic-block-condition"><span>IF</span> Component #'+rule.condition.target+' '+esc(rule.condition.op)+' “'+esc(rule.condition.value)+'”</div>':'')+'<button class="logic-delete" data-rule="'+rule.id+'" title="Delete rule">×</button></article>'}).join('');
    host.querySelectorAll('[data-rule]').forEach(btn=>btn.onclick=()=>{logicRules=logicRules.filter(x=>x.id!==Number(btn.dataset.rule));renderRules()});
  }
  eventSelect.addEventListener('change',fillLogicTargets);actionSelect.addEventListener('change',fillLogicTargets);
  $('#logic-condition-enabled').addEventListener('change',e=>$('#logic-condition-fields').classList.toggle('hidden',!e.target.checked));
  $('#add-logic-rule').onclick=()=>{
    if(eventSelect.value!=='load'&&!$('#logic-event-target').value){notify('Add a component in Designer first');return}
    if(!['alert','open','variable'].includes(actionSelect.value)&&!$('#logic-action-target').value){notify('Choose an action target');return}
    const variableName=$('#logic-variable-name').value.trim();if(actionSelect.value==='variable'&&!/^[A-Za-z_\u0590-\u05FF][\w\u0590-\u05FF]*$/.test(variableName)){notify('Enter a valid variable name');$('#logic-variable-name').focus();return}const rule={id:nextRuleId++,event:eventSelect.value,eventTarget:$('#logic-event-target').value,target:$('#logic-action-target').value,action:actionSelect.value,variableName,value:$('#logic-value').value};
    if($('#logic-condition-enabled').checked)rule.condition={target:$('#logic-condition-target').value,op:$('#logic-condition-op').value,value:$('#logic-condition-value').value};
    logicRules.push(rule);renderRules();notify('Block rule added');
  };
  function buildLogicScript(){
    const safe=JSON.stringify(logicRules);
    return `<script>(function(){
      const rules=${safe},vars=Object.create(null);
      function arithmetic(source){
        const tokens=source.match(/\\d+(?:\\.\\d+)?|[()+\\-*/%]/g)||[];
        if(tokens.join('')!==source.replace(/\\s+/g,''))throw new Error('Invalid arithmetic expression');
        let i=0;
        function factor(){const t=tokens[i++];if(t==='+')return factor();if(t==='-')return -factor();if(t==='('){const v=expr();if(tokens[i++]!==')')throw new Error('Missing )');return v}if(t===undefined||!/^\\d+(?:\\.\\d+)?$/.test(t))throw new Error('Expected a number');return Number(t)}
        function term(){let v=factor();while(['*','/','%'].includes(tokens[i])){const op=tokens[i++],n=factor();if((op==='/'||op==='%')&&n===0)throw new Error('Division by zero');v=op==='*'?v*n:op==='/'?v/n:v%n}return v}
        function expr(){let v=term();while(tokens[i]==='+'||tokens[i]==='-'){const op=tokens[i++],n=term();v=op==='+'?v+n:v-n}return v}
        const result=expr();if(i!==tokens.length||!Number.isFinite(result))throw new Error('Invalid arithmetic expression');return result
      }
      function resolve(raw){
        const s=String(raw??'').trim();
        const elementRef=s.match(/^\\{(?:text\\s+from|טקסט\\s+מ)\\s*#?(\\d+)\\}$/i);
        if(elementRef)return valueOf(elementRef[1]);
        if(s.startsWith('$')){
          const name=s.slice(1);
          if(!Object.prototype.hasOwnProperty.call(vars,name))throw new Error('Unknown variable: '+name);
          return vars[name];
        }
        if(s.length>=2&&((s[0]==='"'&&s[s.length-1]==='"')||(s[0]==="'"&&s[s.length-1]==="'")))return s.slice(1,-1);
        if(/^#-?\\d+(?:\\.\\d+)?$/.test(s))return Number(s.slice(1));
        if(s.startsWith('(')&&s.endsWith(')'))return arithmetic(s.slice(1,-1));
        return raw;
      }
      function valueOf(id){const el=document.querySelector('[data-cm-id="'+id+'"]');if(!el)return '';const input=el.querySelector('input,textarea,select')||el;return input.value!==undefined?input.value:el.textContent.trim()}
      function run(r){
        try{
          if(r.condition){const actual=valueOf(r.condition.target),expected=resolve(r.condition.value),ok=r.condition.op==='equals'?actual==expected:r.condition.op==='not-equals'?actual!=expected:String(actual).includes(String(expected));if(!ok)return}
          if(r.action==='variable'){const name=String(r.variableName||'').trim();if(!/^[A-Za-z_\\u0590-\\u05FF][\\w\\u0590-\\u05FF]*$/.test(name))throw new Error('Invalid variable name');vars[name]=resolve(r.value);return}
          const value=resolve(r.value),el=document.querySelector('[data-cm-id="'+r.target+'"]');
          switch(r.action){case'alert':alert(value);break;case'text':if(el)el.textContent=value;break;case'show':if(el)el.style.display='';break;case'hide':if(el)el.style.display='none';break;case'background':if(el)el.style.backgroundColor=value;break;case'open':window.open(String(value),'_blank','noopener');break}
        }catch(error){console.error('Cli-Mate logic error:',error);alert('Cli-Mate: '+error.message)}
      }
      rules.forEach(r=>{if(r.event==='load'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>run(r),{once:true});else run(r);return}const el=document.querySelector('[data-cm-id="'+r.eventTarget+'"]');if(el)el.addEventListener(r.event==='click'?'click':'change',()=>run(r))});
    })();<\\/script>`;
  }
  $('#add-first-component').onclick=()=>add('heading');renderPageManager();fillLogicTargets();renderRules();render();
})();+(rule.variableName||'')+' = '+rule.value};
    return {ev,act:acts[rule.action]||rule.action};
  }
  function renderRules(){
    const host=$('#logic-rules');$('#logic-count').textContent=logicRules.length+' rule'+(logicRules.length===1?'':'s');
    if(!logicRules.length){host.innerHTML='<div class="program-empty">Your program is empty.<br><small>Add your first event and action on the left.</small></div>';return}
    host.innerHTML=logicRules.map(rule=>{const d=ruleDescription(rule);return '<article class="logic-rule"><div class="logic-block-event"><span>⚡ EVENT</span><b>'+esc(d.ev)+'</b></div><div class="logic-block-action"><span>▶ ACTION</span><b>'+esc(d.act)+'</b></div>'+(rule.condition?'<div class="logic-block-condition"><span>IF</span> Component #'+rule.condition.target+' '+esc(rule.condition.op)+' “'+esc(rule.condition.value)+'”</div>':'')+'<button class="logic-delete" data-rule="'+rule.id+'" title="Delete rule">×</button></article>'}).join('');
    host.querySelectorAll('[data-rule]').forEach(btn=>btn.onclick=()=>{logicRules=logicRules.filter(x=>x.id!==Number(btn.dataset.rule));renderRules()});
  }
  eventSelect.addEventListener('change',fillLogicTargets);actionSelect.addEventListener('change',fillLogicTargets);
  $('#logic-condition-enabled').addEventListener('change',e=>$('#logic-condition-fields').classList.toggle('hidden',!e.target.checked));
  $('#add-logic-rule').onclick=()=>{
    if(eventSelect.value!=='load'&&!$('#logic-event-target').value){notify('Add a component in Designer first');return}
    if(!['alert','open','variable'].includes(actionSelect.value)&&!$('#logic-action-target').value){notify('Choose an action target');return}
    const variableName=$('#logic-variable-name').value.trim();if(actionSelect.value==='variable'&&!/^[A-Za-z_\u0590-\u05FF][\w\u0590-\u05FF]*$/.test(variableName)){notify('Enter a valid variable name');$('#logic-variable-name').focus();return}const rule={id:nextRuleId++,event:eventSelect.value,eventTarget:$('#logic-event-target').value,target:$('#logic-action-target').value,action:actionSelect.value,variableName,value:$('#logic-value').value};
    if($('#logic-condition-enabled').checked)rule.condition={target:$('#logic-condition-target').value,op:$('#logic-condition-op').value,value:$('#logic-condition-value').value};
    logicRules.push(rule);renderRules();notify('Block rule added');
  };
  function buildLogicScript(){
    const safe=JSON.stringify(logicRules);
    return `<script>(function(){
      const rules=${safe},vars=Object.create(null);
      function arithmetic(source){
        const tokens=source.match(/\\d+(?:\\.\\d+)?|[()+\\-*/%]/g)||[];
        if(tokens.join('')!==source.replace(/\\s+/g,''))throw new Error('Invalid arithmetic expression');
        let i=0;
        function factor(){const t=tokens[i++];if(t==='+')return factor();if(t==='-')return -factor();if(t==='('){const v=expr();if(tokens[i++]!==')')throw new Error('Missing )');return v}if(t===undefined||!/^\\d+(?:\\.\\d+)?$/.test(t))throw new Error('Expected a number');return Number(t)}
        function term(){let v=factor();while(['*','/','%'].includes(tokens[i])){const op=tokens[i++],n=factor();if((op==='/'||op==='%')&&n===0)throw new Error('Division by zero');v=op==='*'?v*n:op==='/'?v/n:v%n}return v}
        function expr(){let v=term();while(tokens[i]==='+'||tokens[i]==='-'){const op=tokens[i++],n=term();v=op==='+'?v+n:v-n}return v}
        const result=expr();if(i!==tokens.length||!Number.isFinite(result))throw new Error('Invalid arithmetic expression');return result
      }
      function resolve(raw){
        const s=String(raw??'').trim();
        if(s.startsWith('$')){const name=s.slice(1);if(!Object.prototype.hasOwnProperty.call(vars,name))throw new Error('Unknown variable: '+name);return vars[name]}
        if(s.length>=2&&((s[0]==='"'&&s[s.length-1]==='"')||(s[0]==="'"&&s[s.length-1]==="'"))){const body=s.slice(1,-1);return body.replace(/\\\\([\\\\'"nrt])/g,(_,c)=>({'n':'\\n','r':'\\r','t':'\\t'}[c]||c))}
        if(/^#-?\\d+(?:\\.\\d+)?$/.test(s))return Number(s.slice(1));
        if(s.startsWith('(')&&s.endsWith(')'))return arithmetic(s.slice(1,-1));
        return raw
      }
      function valueOf(id){const el=document.querySelector('[data-cm-id="'+id+'"]');if(!el)return '';const input=el.querySelector('input,textarea,select')||el;return input.value!==undefined?input.value:el.textContent.trim()}
      function run(r){
        try{
          if(r.condition){const actual=valueOf(r.condition.target),expected=resolve(r.condition.value),ok=r.condition.op==='equals'?actual==expected:r.condition.op==='not-equals'?actual!=expected:String(actual).includes(String(expected));if(!ok)return}
          if(r.action==='variable'){const m=String(r.value).match(/^\\$?([A-Za-z_\\u0590-\\u05FF][\\w\\u0590-\\u05FF]*)\\s*=\\s*(.+)$/);if(!m)throw new Error('Use $name=expression to assign a variable');vars[m[1]]=resolve(m[2]);return}
          const value=resolve(r.value),el=document.querySelector('[data-cm-id="'+r.target+'"]');
          switch(r.action){case'alert':alert(value);break;case'text':if(el)el.textContent=value;break;case'show':if(el)el.style.display='';break;case'hide':if(el)el.style.display='none';break;case'background':if(el)el.style.backgroundColor=value;break;case'open':window.open(String(value),'_blank','noopener');break}
        }catch(error){console.error('Cli-Mate logic error:',error);alert('Cli-Mate: '+error.message)}
      }
      rules.forEach(r=>{if(r.event==='load'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>run(r),{once:true});else run(r);return}const el=document.querySelector('[data-cm-id="'+r.eventTarget+'"]');if(el)el.addEventListener(r.event==='click'?'click':'change',()=>run(r))});
    })();<\\/script>`;
  }
  $('#add-first-component').onclick=()=>add('heading');renderPageManager();fillLogicTargets();renderRules();render();
})();)){const name=s.slice(1);if(!Object.prototype.hasOwnProperty.call(vars,name))throw new Error('Unknown variable: '+name);return vars[name]}
        if(s.length>=2&&((s[0]==='"'&&s[s.length-1]==='"')||(s[0]==="'"&&s[s.length-1]==="'"))){const body=s.slice(1,-1);return body.replace(/\\\\([\\\\'"nrt])/g,(_,c)=>({'n':'\\n','r':'\\r','t':'\\t'}[c]||c))}
        if(/^#-?\\d+(?:\\.\\d+)?$/.test(s))return Number(s.slice(1));
        if(s.startsWith('(')&&s.endsWith(')'))return arithmetic(s.slice(1,-1));
        return raw
      }
      function valueOf(id){const el=document.querySelector('[data-cm-id="'+id+'"]');if(!el)return '';const input=el.querySelector('input,textarea,select')||el;return input.value!==undefined?input.value:el.textContent.trim()}
      function run(r){
        try{
          if(r.condition){const actual=valueOf(r.condition.target),expected=resolve(r.condition.value),ok=r.condition.op==='equals'?actual==expected:r.condition.op==='not-equals'?actual!=expected:String(actual).includes(String(expected));if(!ok)return}
          if(r.action==='variable'){const name=String(r.variableName||'').trim();if(!/^[A-Za-z_\\u0590-\\u05FF][\\w\\u0590-\\u05FF]*$/.test(name))throw new Error('Invalid variable name');vars[name]=resolve(r.value);return}
          const value=resolve(r.value),el=document.querySelector('[data-cm-id="'+r.target+'"]');
          switch(r.action){case'alert':alert(value);break;case'text':if(el)el.textContent=value;break;case'show':if(el)el.style.display='';break;case'hide':if(el)el.style.display='none';break;case'background':if(el)el.style.backgroundColor=value;break;case'open':window.open(String(value),'_blank','noopener');break}
        }catch(error){console.error('Cli-Mate logic error:',error);alert('Cli-Mate: '+error.message)}
      }
      rules.forEach(r=>{if(r.event==='load'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>run(r),{once:true});else run(r);return}const el=document.querySelector('[data-cm-id="'+r.eventTarget+'"]');if(el)el.addEventListener(r.event==='click'?'click':'change',()=>run(r))});
    })();<\\/script>`;
  }
  $('#add-first-component').onclick=()=>add('heading');renderPageManager();fillLogicTargets();renderRules();render();
})();+(rule.variableName||'')+' = '+rule.value};
    return {ev,act:acts[rule.action]||rule.action};
  }
  function renderRules(){
    const host=$('#logic-rules');$('#logic-count').textContent=logicRules.length+' rule'+(logicRules.length===1?'':'s');
    if(!logicRules.length){host.innerHTML='<div class="program-empty">Your program is empty.<br><small>Add your first event and action on the left.</small></div>';return}
    host.innerHTML=logicRules.map(rule=>{const d=ruleDescription(rule);return '<article class="logic-rule"><div class="logic-block-event"><span>⚡ EVENT</span><b>'+esc(d.ev)+'</b></div><div class="logic-block-action"><span>▶ ACTION</span><b>'+esc(d.act)+'</b></div>'+(rule.condition?'<div class="logic-block-condition"><span>IF</span> Component #'+rule.condition.target+' '+esc(rule.condition.op)+' “'+esc(rule.condition.value)+'”</div>':'')+'<button class="logic-delete" data-rule="'+rule.id+'" title="Delete rule">×</button></article>'}).join('');
    host.querySelectorAll('[data-rule]').forEach(btn=>btn.onclick=()=>{logicRules=logicRules.filter(x=>x.id!==Number(btn.dataset.rule));renderRules()});
  }
  eventSelect.addEventListener('change',fillLogicTargets);actionSelect.addEventListener('change',fillLogicTargets);
  $('#logic-condition-enabled').addEventListener('change',e=>$('#logic-condition-fields').classList.toggle('hidden',!e.target.checked));
  $('#add-logic-rule').onclick=()=>{
    if(eventSelect.value!=='load'&&!$('#logic-event-target').value){notify('Add a component in Designer first');return}
    if(!['alert','open','variable'].includes(actionSelect.value)&&!$('#logic-action-target').value){notify('Choose an action target');return}
    const variableName=$('#logic-variable-name').value.trim();if(actionSelect.value==='variable'&&!/^[A-Za-z_\u0590-\u05FF][\w\u0590-\u05FF]*$/.test(variableName)){notify('Enter a valid variable name');$('#logic-variable-name').focus();return}const rule={id:nextRuleId++,event:eventSelect.value,eventTarget:$('#logic-event-target').value,target:$('#logic-action-target').value,action:actionSelect.value,variableName,value:$('#logic-value').value};
    if($('#logic-condition-enabled').checked)rule.condition={target:$('#logic-condition-target').value,op:$('#logic-condition-op').value,value:$('#logic-condition-value').value};
    logicRules.push(rule);renderRules();notify('Block rule added');
  };
  function buildLogicScript(){
    const safe=JSON.stringify(logicRules);
    return `<script>(function(){
      const rules=${safe},vars=Object.create(null);
      function arithmetic(source){
        const tokens=source.match(/\\d+(?:\\.\\d+)?|[()+\\-*/%]/g)||[];
        if(tokens.join('')!==source.replace(/\\s+/g,''))throw new Error('Invalid arithmetic expression');
        let i=0;
        function factor(){const t=tokens[i++];if(t==='+')return factor();if(t==='-')return -factor();if(t==='('){const v=expr();if(tokens[i++]!==')')throw new Error('Missing )');return v}if(t===undefined||!/^\\d+(?:\\.\\d+)?$/.test(t))throw new Error('Expected a number');return Number(t)}
        function term(){let v=factor();while(['*','/','%'].includes(tokens[i])){const op=tokens[i++],n=factor();if((op==='/'||op==='%')&&n===0)throw new Error('Division by zero');v=op==='*'?v*n:op==='/'?v/n:v%n}return v}
        function expr(){let v=term();while(tokens[i]==='+'||tokens[i]==='-'){const op=tokens[i++],n=term();v=op==='+'?v+n:v-n}return v}
        const result=expr();if(i!==tokens.length||!Number.isFinite(result))throw new Error('Invalid arithmetic expression');return result
      }
      function resolve(raw){
        const s=String(raw??'').trim();
        if(s.startsWith('$')){const name=s.slice(1);if(!Object.prototype.hasOwnProperty.call(vars,name))throw new Error('Unknown variable: '+name);return vars[name]}
        if(s.length>=2&&((s[0]==='"'&&s[s.length-1]==='"')||(s[0]==="'"&&s[s.length-1]==="'"))){const body=s.slice(1,-1);return body.replace(/\\\\([\\\\'"nrt])/g,(_,c)=>({'n':'\\n','r':'\\r','t':'\\t'}[c]||c))}
        if(/^#-?\\d+(?:\\.\\d+)?$/.test(s))return Number(s.slice(1));
        if(s.startsWith('(')&&s.endsWith(')'))return arithmetic(s.slice(1,-1));
        return raw
      }
      function valueOf(id){const el=document.querySelector('[data-cm-id="'+id+'"]');if(!el)return '';const input=el.querySelector('input,textarea,select')||el;return input.value!==undefined?input.value:el.textContent.trim()}
      function run(r){
        try{
          if(r.condition){const actual=valueOf(r.condition.target),expected=resolve(r.condition.value),ok=r.condition.op==='equals'?actual==expected:r.condition.op==='not-equals'?actual!=expected:String(actual).includes(String(expected));if(!ok)return}
          if(r.action==='variable'){const m=String(r.value).match(/^\\$?([A-Za-z_\\u0590-\\u05FF][\\w\\u0590-\\u05FF]*)\\s*=\\s*(.+)$/);if(!m)throw new Error('Use $name=expression to assign a variable');vars[m[1]]=resolve(m[2]);return}
          const value=resolve(r.value),el=document.querySelector('[data-cm-id="'+r.target+'"]');
          switch(r.action){case'alert':alert(value);break;case'text':if(el)el.textContent=value;break;case'show':if(el)el.style.display='';break;case'hide':if(el)el.style.display='none';break;case'background':if(el)el.style.backgroundColor=value;break;case'open':window.open(String(value),'_blank','noopener');break}
        }catch(error){console.error('Cli-Mate logic error:',error);alert('Cli-Mate: '+error.message)}
      }
      rules.forEach(r=>{if(r.event==='load'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>run(r),{once:true});else run(r);return}const el=document.querySelector('[data-cm-id="'+r.eventTarget+'"]');if(el)el.addEventListener(r.event==='click'?'click':'change',()=>run(r))});
    })();<\\/script>`;
  }
  $('#add-first-component').onclick=()=>add('heading');renderPageManager();fillLogicTargets();renderRules();render();
})();