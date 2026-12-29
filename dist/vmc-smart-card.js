(function plugin() {
function splitOptions(hass, cfg, name) {
  const add=(parent,tag,text)=>{
    const node=document.createElement(tag);
    if(text!=null)node.textContent=text;
    parent.append(node);
    return node;
  };
  const host=add(document.body,"div"), root=host.attachShadow({mode:"open"});
  add(root,"style",`
    dialog{width:min(440px,82vw);max-height:80dvh;overflow:auto;background:var(--card-background-color,#162634);color:var(--primary-text-color,#eff7ff);border:1px solid #879aad66;border-radius:20px;padding:20px;font:14px/1.45 system-ui}
    dialog::backdrop{background:#03132199}
    h2{margin:0 0 6px;font-size:19px}small{display:block;opacity:.82;margin:6px 0 12px}
    label{display:block;font-weight:550;margin-top:8px}select,button{box-sizing:border-box;font:inherit;color:inherit;background:#8395a51a;border:1px solid #8395a566;border-radius:10px;padding:9px;min-height:42px}
    select{width:100%;margin-top:4px}option{background:Canvas;color:CanvasText}
    footer,section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(158px,100%),1fr));gap:4px 10px}
    footer{margin-top:16px}button{cursor:pointer}button:last-child{background:#5de1c7;color:#07252d;font-weight:600}
    p{overflow-wrap:anywhere}button:disabled{opacity:.55}
  `);
  const dlg=add(root,"dialog"), vmc=cfg.domain==="vmc_smart";
  dlg.setAttribute("aria-label","Opzioni split");
  dlg.onclose=()=>host.remove();
  add(dlg,"h2","Opzioni split · "+name);
  add(dlg,"small","Solo in caldo o freddo, quando "+(vmc?"VMC Smart":"Clima Smart")+" controlla lo split. Il salvataggio non accende il dispositivo e non attiva il profilo.");
  const pick=add(add(dlg,"label","Profilo"),"select");
  for(const [key,label] of Object.entries(cfg.profiles)){
    const o=add(pick,"option",label+(key===cfg.active?" · attivo":""));o.value=key;o.selected=key===cfg.active;
  }
  const fields=add(dlg,"div"), note=add(dlg,"p",cfg.note);
  note.setAttribute("role","status");
  const actions=add(dlg,"footer"), close=add(actions,"button","Annulla"), save=add(actions,"button","Salva opzioni");
  close.onclick=()=>dlg.close();
  let inherit, inputs, dirty=false;
  function draw(){
    dirty=false;
    fields.replaceChildren();inputs=new Map();inherit=null;
    const profile=pick.value, saved=cfg.values[profile]||{};
    if(vmc && profile!=="*"){
      const line=add(fields,"label");
      inherit=add(line,"input");inherit.type="checkbox";inherit.checked=!(profile in cfg.values);
      line.append(" Usa il predefinito VMC");
    }
    const grid=add(fields,"section");
    const labels={on:"Attivo",off:"Disattivato",auto:"Automatico",low:"Bassa",medium:"Media",high:"Alta"};
    for(const [key,f] of Object.entries(cfg.fields)){
      const select=add(add(grid,"label",f.label),"select");
      select.title=key;
      add(select,"option","Non modificare").value="";
      for(const value of f.choices){
        const o=add(select,"option",Object.hasOwn(labels,value)?labels[value]:value);
        o.value=value;o.selected=value===saved[key];
      }
      inputs.set(key,select);
    }
    const sync=()=>{grid.hidden=!!inherit?.checked;grid.style.display=grid.hidden?"none":"grid"};
    if(inherit)inherit.onchange=sync;
    sync();
    const missing=Object.entries(saved).filter(([k,v])=>!cfg.fields[k]?.choices.includes(v));
    if(missing.length)add(fields,"small","Non disponibili, verranno rimossi al salvataggio · "+missing.map(([k])=>k).join(", "));
    if(!inputs.size)add(fields,"small","Nessuna opzione esposta. Controlla la disponibilità dello split e le entità abilitate.");
    save.disabled=!inputs.size;
    add(fields,"small","Health compare solo se esposto dal dispositivo. Le modifiche vengono inviate una alla volta nei cicli di regolazione.");
  }
  fields.onchange=()=>{dirty=true};
  let prev=pick.value;
  pick.onchange=()=>{
    if(dirty&&!window.confirm("Scartare le modifiche a questo profilo?")){pick.value=prev;return}
    prev=pick.value;draw();
  };
  save.onclick=async()=>{
    const options={};
    if(!inherit?.checked)for(const [k,s] of inputs)if(s.value)options[k]=s.value;
    save.disabled=pick.disabled=true;
    try{
      await hass.callService(cfg.domain,"split_options",{entry_id:cfg.entry_id,split:cfg.split,revision:cfg.revision,
        profile:pick.value,options,inherit:!!inherit?.checked});
      dlg.close();
    }catch(e){note.textContent=e.message||"Salvataggio non riuscito";save.disabled=pick.disabled=false}
  };
  draw();dlg.showModal();
}
  const logo = "data:image/png;base64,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";
  const getIcon = async (name) => name === "fan" ? {
    path: "M12 1V0L16 2.5 12 5V3A9 9 0 0 0 3 12H1A11 11 0 0 1 12 1ZM12 23V24L8 21.5 12 19V21A9 9 0 0 0 21 12H23A11 11 0 0 1 12 23ZM11 10C8 5 15 3 16 6Q17 8 13 10Q12 9.5 11 10ZM14 11C19 8 21 15 18 16Q16 17 14 13Q14.5 12 14 11ZM13 14C16 19 9 21 8 18Q7 16 11 14Q12 14.5 13 14ZM10 13C5 16 3 9 6 8Q8 7 10 11Q9.5 12 10 13ZM10.4 12A1.6 1.6 0 1 0 13.6 12A1.6 1.6 0 1 0 10.4 12Z",
  } : undefined;
  (window.customIconsets ??= {}).vmcsmart = getIcon;
  (window.customIcons ??= {}).vmcsmart = {
    getIcon, getIconList: async () => [{name: "fan"}],
  };
  const ids = {
      status: "sensor.stato",
      climate: "sensor.richiesta_climatica",
      season_now: "sensor.stagione_attiva",
      power: "sensor.dispersione_stimata",
      energy: "sensor.perdita_termica_oggi",
      changes: "sensor.ricambi_stimati",
      calibration: "sensor.livelli_calibrati",
      t0: "sensor.temperatura_interno",
      h0: "sensor.umidita_interno",
      a0: "sensor.umidita_assoluta_interno",
      d0: "sensor.punto_di_rugiada_interno",
      q0: "sensor.portata_stimata_interno",
      hours0: "sensor.ore_oggi_interno",
      t1: "sensor.temperatura_esterno",
      h1: "sensor.umidita_esterno",
      a1: "sensor.umidita_assoluta_esterno",
      d1: "sensor.punto_di_rugiada_esterno",
      q1: "sensor.portata_stimata_esterno",
      hours1: "sensor.ore_oggi_esterno",
      volume: "number.volume",
      flow: "number.portata_nominale",
      ach: "number.obiettivo_ach",
      low: "number.minimo_automatico",
      day: "number.livello_in_fascia",
      high: "number.massimo_automatico",
      manual: "number.livello_manuale",
      trim: "number.correzione_immissione",
      rh: "number.umidita_obiettivo",
      temp: "number.soglia_estiva",
      winterTarget: "number.obiettivo_inverno",
      summerTarget: "number.obiettivo_estate",
      q0_1: "number.estrazione_taratura_1",
      q0_2: "number.estrazione_taratura_2",
      q0_3: "number.estrazione_taratura_3",
      q0_4: "number.estrazione_taratura_4",
      q0_5: "number.estrazione_taratura_5",
      q0_6: "number.estrazione_taratura_6",
      q0_7: "number.estrazione_taratura_7",
      q0_8: "number.estrazione_taratura_8",
      q0_9: "number.estrazione_taratura_9",
      q0_10: "number.estrazione_taratura_10",
      q1_1: "number.immissione_taratura_1",
      q1_2: "number.immissione_taratura_2",
      q1_3: "number.immissione_taratura_3",
      q1_4: "number.immissione_taratura_4",
      q1_5: "number.immissione_taratura_5",
      q1_6: "number.immissione_taratura_6",
      q1_7: "number.immissione_taratura_7",
      q1_8: "number.immissione_taratura_8",
      q1_9: "number.immissione_taratura_9",
      q1_10: "number.immissione_taratura_10",
      boost: "switch.boost_15_min",
      renewal: "switch.ricambio_rapido",
      cool: "switch.free_cooling",
      mode: "select.programma",
      season: "select.stagione",
      start: "time.inizio_fascia",
      end: "time.fine_fascia",
      pair: "fan.vmc",
    },
    css =
      ':host{display:block;container-type:inline-size;--ink:#f2f7ff;--dim:#a1b6ca;--mint:#4fe4cd;--sky:#74c6ff;--amber:#ffb77c;--line:#ffffff1a}\n*{box-sizing:border-box}\nha-card{display:block;background:radial-gradient(ellipse at 12% 9%,#193345,transparent 58%),linear-gradient(145deg,#111e30,#0b1421);color:var(--ink);border:1px solid #33475b;border-radius:22px;overflow:hidden;font:14px/1.35 var(--primary-font-family,system-ui);font-variant-numeric:tabular-nums;box-shadow:0 12px 30px #04132721}\nmain{padding:clamp(12px,4cqw,25px)}\nheader,.line,nav,.between{display:flex;align-items:center;justify-content:space-between;gap:8px}\nheader{margin-bottom:18px}\nh2{font-size:clamp(18px,4cqw,24px);font-weight:600;letter-spacing:-.4px;margin:2px 0}\nsmall,.caps{display:block;color:var(--dim);font-size:12px}\n.caps{font-size:10px;font-weight:650;letter-spacing:1.55px;text-transform:uppercase}\n.badge{color:var(--mint);background:#50e5cb10;padding:7px 10px;border-radius:20px;font-size:12px}\n.badge:before{content:"";display:inline-block;width:7px;height:7px;background:currentColor;border-radius:50%;margin-right:7px;box-shadow:0 0 9px currentColor}\nbutton,input,select{font:inherit;color:inherit;min-width:0;cursor:pointer}\nbutton,select{border:1px solid var(--line);border-radius:11px;background:#ffffff06;padding:10px 12px;min-height:42px}\nbutton:hover,select:hover{background:#ffffff12}\nbutton:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid var(--sky)}\nbutton:disabled,select:disabled,input:disabled{opacity:.45;cursor:default}\nbutton[aria-pressed=true]{color:var(--mint);border-color:#4fe4cd66;background:#4fe4cd13}\nnav{background:#0003;padding:4px;border-radius:13px;gap:3px}\nnav button{flex:1;background:none;border:0;color:var(--dim);font-size:13px;padding:7px;min-height:34px}\nnav button[aria-pressed=true]{background:#304458;color:white}\n.system{position:relative;display:grid;grid-template-columns:30% 40% 30%;text-align:center;align-items:center;padding:20px 0 16px}\n.system svg{display:block;width:100%;overflow:visible}\n.side{color:var(--tone)}\n.side strong{font-size:clamp(17px,4cqw,24px);color:var(--ink)}\n.side .caps{color:inherit;letter-spacing:.8px;font-size:clamp(9px,2.1cqw,11px)}\n.side svg{width:72%;margin:7px auto}\n.center{position:relative}\n.center>div{position:absolute;inset:0;display:grid;align-content:center;justify-items:center}\n.center b{font-size:clamp(24px,8cqw,48px);font-weight:550;line-height:1.2;letter-spacing:-1.5px}\n.center small{font-size:clamp(10px,2.25cqw,13px)}\n.rotor,.stream{animation:spin var(--speed,3s) linear infinite;animation-play-state:paused;transform-origin:50% 50%}\n.stream{animation-name:air;stroke-dasharray:6 6}\n.running .rotor,.running .stream{animation-play-state:running}\n@keyframes spin{to{transform:rotate(360deg)}}@keyframes air{to{stroke-dashoffset:-24}}\n@media(prefers-reduced-motion:reduce){.rotor,.stream{animation:none}}\n.duo{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.box{padding:clamp(9px,3cqw,17px);border:1px solid var(--line);background:#ffffff05;border-radius:15px;min-width:0}\n.box b{font-size:clamp(19px,5.4cqw,29px);font-weight:500;letter-spacing:-.7px}\n.box .line{margin:8px 0}\n.box svg{width:clamp(38px,11cqw,58px);height:auto}\n.box small{font-size:11px}\n.meta{color:var(--dim);font-size:12px;display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;margin:15px 0}\n.ctrl{border-top:1px solid var(--line);padding-top:15px}\nselect{background:#203346;flex:1;font-weight:550;max-width:60%}\ninput{accent-color:var(--mint);width:100%;margin:12px 0;height:22px}\noutput{color:var(--mint);font-size:17px}\n.details{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:10px 0}\n.details button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;overflow-wrap:anywhere}\n.details b{font-weight:550;margin-top:3px;font-size:16px}\nh3{font-size:14px;margin:18px 0 6px}\nfooter{padding:12px 5%;font-size:12px;background:#0002;border-top:1px solid var(--line);color:var(--dim)}\n.warn{color:var(--amber);font-size:12px}\n[hidden]{display:none!important}\n@container(max-width:365px){.box .line{flex-direction:column;align-items:start}.center .caps{font-size:8px}.duo{gap:6px}.duo button{padding:7px;font-size:12px}.system{grid-template-columns:29% 42% 29%}.side small{font-size:10px}.details{grid-template-columns:1fr}nav button{font-size:12px}.badge{font-size:10px}}\nha-card{--track:#ffffff18;--surface:#ffffff06;--focus:#2c455d}\nha-card.light{--ink:#172e43;--dim:#4c6579;--mint:#007d6c;--sky:#096eac;--amber:#ac4917;--line:#153e5e25;--surface:#ffffffac;--track:#1a46621a;--focus:#225373;background:linear-gradient(135deg,#e9f4f9,#f9fbfe);border-color:#cddce8;box-shadow:0 6px 24px #172e4315}\n.light select{background:white}\n.light .box,.light button:not([aria-pressed=true]){background:var(--surface)}\n.light nav,.light footer{background:#21435f0d}\n.light .side svg{color:var(--tone)}\n.light .side:first-child svg{color:#50baff}\n.light .side:last-child svg{color:#ffa065}\n.light nav button:not([aria-pressed=true]){background:transparent}\n.light nav button[aria-pressed=true]{color:white}\n.light .box text{fill:var(--ink)}\nbutton[aria-pressed=true]:not(nav button){background:color-mix(in srgb,var(--mint) 12%,transparent);border-color:var(--mint)}\nnav button[aria-pressed=true]{background:var(--focus)}\nheader{margin-bottom:13px}\n.side svg{width:63%;max-width:165px}\n.side{position:relative}\n.level{font-weight:600;font-size:12px;letter-spacing:.3px;margin:3px 0}\n.side strong{font-size:clamp(17px,3cqw,22px)}\n.center{max-width:265px;margin:auto;width:100%}\n.center b{font-size:clamp(23px,7cqw,49px)}\n.center small{font-size:clamp(10px,2.25cqw,14px)}\n.center #target{color:var(--amber)}\n.center svg{overflow:visible}\n.system{padding:16px 0}\n.dust{opacity:0;filter:drop-shadow(0 0 2px currentColor)}\n.running .dust{animation:drift calc(var(--speed)*.65) linear infinite}\n@keyframes drift{0%{opacity:0;transform:translateX(0)}22%,74%{opacity:1}100%{opacity:0;transform:translateX(48px)}}\n@media(prefers-reduced-motion:reduce){.running .dust{animation:none}}\n.quick,.delta{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}\n.quick{margin:10px 0 16px}\n.quick button{padding:6px;font-size:13px}\n.delta{padding:12px 0;margin-top:12px;background:var(--surface);border:1px solid var(--line);border-radius:12px;text-align:center}\n.delta>div+div{border-left:1px solid var(--line)}\n.delta b{font-size:clamp(13px,3.8cqw,18px);font-weight:550}\n.delta small{font-size:11px}\n.ctrl{min-width:0}\n.ctrl .caps{margin-top:4px}\n#charts{display:grid;gap:12px;margin:14px 0}\n.plot{border:1px solid var(--line);border-radius:14px;padding:14px;background:var(--surface);min-width:0}\n.plot svg{display:block;width:100%;margin:12px 0 4px;overflow:visible}\n.plot .between{font-size:11px;color:var(--dim)}\n.legend{display:flex;gap:14px;font-size:12px;margin-top:6px}\n#tab3{padding-top:10px}\n#tab3 button{min-height:32px;font-size:12px;padding:4px 10px}\n@container(min-width:740px){\n #tab0{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:clamp(14px,2cqw,32px);align-items:center}\n .ctrl{border:0;padding:0}\n .plant{padding-right:clamp(14px,2cqw,32px);border-right:1px solid var(--line)}\n .center b{font-size:clamp(29px,3.6cqw,50px)}\n .center small{font-size:13px}\n .system{padding:18px 0}\n .meta{margin-bottom:0}\n #charts{grid-template-columns:1fr 1fr}\n .details{grid-template-columns:repeat(4,1fr)}\n .box b{font-size:clamp(21px,2.3cqw,30px)}\n .box svg{width:clamp(42px,5cqw,59px)}\n nav{max-width:610px}\n #tab1,#tab2{padding-top:8px}\n}\n@container(max-width:440px){nav button{font-size:11px;padding:5px 2px}.quick button{font-size:12px;padding:4px}.caps{letter-spacing:.8px}.delta small{font-size:10px}.level{font-size:11px}.box b{font-size:18px}.box svg{width:40px}}\n@container(max-width:360px){nav{display:grid;grid-template-columns:1fr 1fr}.side .caps{font-size:8px}.center small{font-size:9px}.quick button{font-size:11px}}\n.ctrl{margin-top:16px}\n#context{display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--dim);margin-bottom:13px}\n#context b{color:var(--ink);font-weight:550}\n@container(min-width:740px){\n .ctrl{margin-top:0}\n #context{margin-bottom:20px;padding:12px 0;border-bottom:1px solid var(--line)}\n .delta{margin-top:20px;padding:20px 0}\n .meta{gap:10px;display:grid;grid-template-columns:1fr 1fr}\n .meta span{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:14px}\n .meta strong{display:block;color:var(--ink);font-size:20px;font-weight:500;margin-top:8px}\n .box .line{margin:18px 0}\n .box small{font-size:12px;line-height:1.6}\n}\n#tab4{padding-top:18px}\n#tab4 .details{grid-template-columns:1fr 1fr}\n.extractTop{display:grid;grid-template-columns:36% 64%;align-items:center;margin-bottom:16px}\n#exSide{text-align:center}\n#exSide svg{width:80%;max-width:185px}\n#exSide strong{font-size:14px}\n#exSide .level{font-size:18px}\n.exRead{display:grid;grid-template-columns:1fr 1fr;gap:6px}\n.exRead .box{padding:10px}\n.exRead b{font-size:clamp(15px,3.8cqw,22px)}\n.extract{display:grid;gap:20px}\n#exStatus{font-size:13px;color:var(--dim)}\nnav{max-width:780px}\nnav button{overflow-wrap:anywhere}\n@container(min-width:740px){.extract{grid-template-columns:1fr 1fr;align-items:center;gap:34px}}\n@container(max-width:540px){nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}nav:has([data-tab="4"][hidden]){grid-template-columns:1fr 1fr}}\n@container(max-width:375px){.extractTop{grid-template-columns:1fr}.exRead{margin-top:12px}#exSide svg{max-width:124px}}\n.fold{margin-top:10px;padding:12px;border:1px solid var(--line);border-radius:12px}\n.fold summary{cursor:pointer;font-weight:550}\n#exCharts{display:grid;gap:12px;margin-top:8px}\n#tab4 .quick{grid-template-columns:repeat(2,minmax(0,1fr))}\n#tab4 .details strong{display:block;font-size:18px;margin-top:4px}\n@container(min-width:740px){#exCharts{grid-template-columns:1fr 1fr}#tab4 .fold .details{grid-template-columns:repeat(4,1fr)}}\n.zonepick{margin-top:16px;justify-content:start}\n.mg{display:grid;gap:12px}\n.mg>div{min-width:0}\n.mg .details{grid-template-columns:repeat(2,minmax(0,1fr))}\n.mg button{overflow-wrap:anywhere}\n.mg strong{font-weight:550;font-size:15px;display:block;margin-top:3px}\n.schedule,.energytable{display:grid;gap:6px;grid-template-columns:1.15fr 1fr 1fr}\n.schedule button{text-align:left;padding:7px 10px}\n.schedule button:first-child{margin:0}\n.energytable{align-items:center;text-align:center;grid-template-columns:.75fr 1fr 1fr}\n.energytable span{text-transform:capitalize}\n#maintenanceNote{margin:10px 0;color:var(--amber)}\n@container(min-width:740px){.mg{grid-template-columns:1fr 1fr;gap:24px}}\n@container(max-width:680px){nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}}\n.acGrid{display:grid;gap:18px}\n.acTop{margin:18px 0}\n.acTop h3{margin:4px 0;overflow-wrap:anywhere}\n#nativeSplit{flex-shrink:0}\n.acGrid .details{grid-template-columns:repeat(2,minmax(0,1fr))}\n.acGrid strong{font-size:15px;font-weight:550;margin-top:3px}\n.acGrid [data-consent]{display:block;width:100%;margin-top:7px;text-align:left;position:relative;padding-right:56px}\n.acGrid [data-consent]:after{content:attr(data-value);position:absolute;top:50%;right:12px;transform:translateY(-50%);font-size:12px;font-weight:bold}\n.acGrid [data-consent] small{margin-top:4px}\n#splitStatus{font-size:16px;margin:12px 0 4px}\n#tab6 .box b{font-size:clamp(20px,4cqw,30px)}\n@container(min-width:740px){.acGrid{grid-template-columns:1fr 1fr}}\n@container(max-width:850px){nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}}\n',
    tag = "vmc-smart-card";
  const svg = (body) =>
    `<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;
  const ring = (id, r = 44, w = 5) =>
    `<circle cx="50" cy="50" r="${r}" stroke="var(--track)" stroke-width="${w}" fill="none"/><circle id="${id}" cx="50" cy="50" r="${r}" pathLength="100" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="0 100" transform="rotate(-90 50 50)"/>`;
  const fan = (j, label, tone) =>
    `<div class="side" id="side${j}" style="--tone:var(--${tone})"><span class="caps">${label}</span>${svg(`
<defs>
<linearGradient id="metal${j}" x2="0.8" y2="1"><stop stop-color="#f6fdff"/><stop offset=".25" stop-color="#819aaa"/><stop offset=".52" stop-color="#293b4e"/><stop offset=".85" stop-color="#a9becb"/><stop offset="1" stop-color="#354451"/></linearGradient>
<linearGradient id="fin${j}" x1=".2" y1=".1" x2=".8" y2=".85"><stop stop-color="#edfaff"/><stop offset=".22" stop-color="currentColor"/><stop offset=".7" stop-color="${j ? "#226ea9" : "#ab552b"}"/><stop offset="1" stop-color="#132338"/></linearGradient>
<radialGradient id="hub${j}" cx=".34" cy=".2" r=".8"><stop stop-color="white"/><stop offset=".45" stop-color="#8ba1b3"/><stop offset="1" stop-color="#253849"/></radialGradient></defs>
<g transform="translate(${j ? 94 : -42},50)">${[-9, 0, 9].map((y, i) => `<g transform="translate(0,${y})"><path d="M0 0h48" stroke="currentColor" opacity=".18"/>${[0, 1, 2].map((a) => `<circle class="dust" r="${i === 1 ? 1.55 : 1.1}" fill="currentColor" style="animation-delay:-${a * 0.52 + i * 0.18}s"/>`).join("")}</g>`).join("")}</g>
<circle cx="50" cy="50" r="44" fill="#08101d"/>
<circle cx="50" cy="50" r="40" fill="none" stroke="url(#metal${j})" stroke-width="3"/>
${ring("arc" + j, 44, 2)}
<g class="rotor" style="animation-direction:${j ? "normal" : "reverse"}">${Array.from({ length: 7 }, (_, i) => `<g transform="rotate(${(360 * i) / 7} 50 50)"><path d="M45 43 Q30 23 48 14 Q58 11 67 18 Q51 22 54 43Z" fill="url(#fin${j})"/><path d="M46 42 Q30 22 49 14 Q58 12 66 18" stroke="#fff" opacity=".46" stroke-width=".65" fill="none"/><path d="M49 40 Q39 21 63 18 Q45 24 52 41" fill="#fff" opacity=".16"/></g>`).join("")}</g>
<circle cx="50" cy="50" r="11" fill="url(#hub${j})" stroke="#122330" stroke-width="2"/><circle cx="50" cy="50" r="5" fill="#192a3a"/><circle cx="50" cy="50" r="2" fill="currentColor"/>`)}<div class="level" id="level${j}"></div><strong id="q${j}"></strong><small>m³/h stimati</small></div>`;
  const climate = (j, title) =>
    `<div class="box"><div class="caps">${title}</div><div class="line"><b id="t${j}"></b>${svg(ring("hum" + j, 43, 9) + `<text x="50" y="58" text-anchor="middle" fill="#f3f8ff" font-size="26" id="h${j}"></text>`)}</div><small id="a${j}"></small><small id="d${j}"></small></div>`;
  const group = (title, list) =>
    `<h3>${title}</h3><div class="details">${list.map(([k, label]) => `<button data-info="${k}"><small>${label}</small><b id="info-${k}"></b></button>`).join("")}</div>`;
  const tabs = [
    "Impianto",
    "Regolazione",
    "Taratura",
    "Storico",
    "Estrazione",
    "Gestione",
    "Clima",
    "Profili",
  ];
  const modeList = [
    "Monitor",
    "Manuale",
    "Automatica",
    "Base",
    "ACH",
    "Spenta",
  ];
  const weekdays = [
    "Lunedì",
    "Martedì",
    "Mercoledì",
    "Giovedì",
    "Venerdì",
    "Sabato",
    "Domenica",
  ];
  const managed = {
    presence: "sensor.presenza",
    ppm: "sensor.co2",
    hvac: "sensor.climatizzazione",
    reason: "sensor.regolazione_aria",
    fault: "sensor.anomalie",
    service: "sensor.manutenzione",
    clean: "sensor.ore_pulizia",
    filter: "sensor.ore_filtro",
    watts: "sensor.potenza_elettrica",
    custom: "switch.orari_distinti",
    reset_clean: "button.pulizia_eseguita",
    reset_filter: "button.filtro_sostituito",
  };
  for (const d of weekdays.map((x) => x.toLowerCase().replace("ì", "i"))) {
    managed[d] = "switch." + d;
    managed["a" + d] = "time.inizio_" + d;
    managed["b" + d] = "time.fine_" + d;
  }
  for (const t of ["oggi", "mese", "anno"]) {
    managed["e" + t] = "sensor.energia_elettrica_" + t;
    managed["l" + t] = "sensor.dispersione_termica_" + t;
  }
  function managementIds(m) {
    if (!m) return {};
    const prefix = m.mode?.slice(7, -10);
    return Object.fromEntries(
      Object.entries(managed).map(([k, id]) => [
        k,
        id.replace(".", "." + prefix + "_"),
      ]),
    );
  }
  const field = (key, title) =>
    `<button data-managed="${key}"><small>${title}</small><strong></strong></button>`;
  const managePanel = `<section id="tab5">
<div class="between zonepick"><button id="manageA"></button><button id="manageB"></button></div>
<div class="mg"><div>
<h3>Qualità dell’aria e controllo</h3>
<div class="details">${field("ppm", "CO₂ · ppm")}${field("presence", "Presenza")}${field("hvac", "Climatizzazione")}${field("reason", "Regolazione")}</div>
<h3>Energia · kWh</h3>
<div class="energytable"><small>Periodo</small><small>Elettrica</small><small>Perdita termica</small>${["oggi", "mese", "anno"].map((x) => `<span>${x}</span>${field("e" + x, "")}${field("l" + x, "")}`).join("")}</div>
<div class="details">${field("watts", "Potenza elettrica · W")}${field("fault", "Anomalie")}</div>
<small>Valori cumulati dai campioni disponibili. Un trattino indica un dato assente.</small>
<h3>Manutenzione</h3>
<div class="details">${field("clean", "Ore dalla pulizia")}${field("filter", "Ore del filtro")}</div>
<div id="maintenanceNote"></div>
<div class="duo"><button data-reset="reset_clean">Pulizia eseguita</button><button data-reset="reset_filter">Filtro sostituito</button></div></div>
<div><h3>Programmazione settimanale</h3>
<div class="details">${field("custom", "Orari distinti")}${field("mode", "Programma")}</div>
<div class="schedule">${weekdays
    .map((x) => {
      const d = x.toLowerCase().replace("ì", "i");
      return field(d, x) + field("a" + d, "Inizio") + field("b" + d, "Fine");
    })
    .join("")}</div>
<p><small>Il giorno disattivato usa il livello base. Le richieste automatiche possono aumentarlo. Orari uguali coprono la giornata.</small></p>
<small>Configura sensori, soglie e smartphone dalle opzioni di VMC Smart in Dispositivi e servizi.</small>
</div></div><div class="warn" id="manageError"></div></section>`;
  const splitPanel = `<section id="tab6">
<div class="between acTop"><div><small>Zona a doppio flusso</small><h3 id="splitTitle"></h3></div><button id="nativeSplit">Apri split ↗</button></div>
<div class="acGrid">
<div>
<div class="duo"><div class="box"><small>Interna combinata</small><b id="vmcTemp"></b></div><div class="box"><small>Sonda split</small><b id="splitTemp"></b></div></div>
<div class="details">${[
    ["mode", "Modalità split"],
    ["set", "Temperatura impostata"],
    ["fan", "Ventola interna"],
    ["usage", "Energia oggi"],
    ["swing", "Alette verticali"],
    ["direction", "Alette orizzontali"],
  ]
    .map(
      ([k, label]) =>
        `<button data-native="${k}"><small>${label}</small><strong></strong></button>`,
    )
    .join("")}</div>
<div class="duo"><button id="ecoSplit">ECO</button><button id="splitPower">Alimentazione</button></div>
<button id="splitOpts" style="width:100%;margin-top:8px" hidden>Opzioni split per profilo</button><small id="optsNote"></small><h3>Sonde e flussi</h3><button data-consent="ductFallback" id="ductFallback">Aspirazione con scarto estremo<small>Dopo la conferma usa solo la sonda di aspirazione con flusso stabile. Prima della conferma o con opzione spenta, il termostato può arrestare lo split se entrambe le sonde lo indicano.</small></button><div class="details"><button data-acfield="duct" style="white-space:normal;overflow-wrap:anywhere"><small>Aspirazione</small><strong></strong></button><button data-acfield="supply" style="white-space:normal;overflow-wrap:anywhere"><small>Immissione</small><strong></strong></button><button data-acfield="gap" style="white-space:normal;overflow-wrap:anywhere"><small>Scostamento</small><strong></strong></button><button data-acfield="weight" style="white-space:normal;overflow-wrap:anywhere"><small>Peso aspirazione</small><strong></strong></button><button data-acfield="inside" style="white-space:normal;overflow-wrap:anywhere"><small>Sonde interne</small><strong></strong></button><button data-acfield="outside" style="white-space:normal;overflow-wrap:anywhere"><small>Sonda esterna</small><strong></strong></button></div><p class="warn" id="probeWarn"></p><h3>Obiettivi automatici</h3><div class="details">${[
    ["heat", "Inverno"],
    ["cool", "Estate"],
    ["hold", "Pausa manuale"],
    ["season", "Stagione"],
    ["profile", "Profilo split"],
    ["lead", "Anticipo"],
    ["lowTemp", "Inverno fuori fascia"],
    ["highTemp", "Estate fuori fascia"],
    ["period", "Fascia prevista"],
    ["goal", "Obiettivo attivo"],
  ]
    .map(
      ([k, l]) =>
        `<button style="white-space:normal;overflow-wrap:anywhere" data-acfield="${k}"><small>${l}</small><strong></strong></button>`,
    )
    .join("")}</div>
<small>Anticipo prima dell’apertura in modalità Sincronizzata o Ridotta. Le temperature fuori fascia valgono solo in Ridotta. Continua 24h usa sempre gli obiettivi ordinari.</small></div>
<div><div class="box"><div class="caps">Autorizzazione VMC</div><button data-consent="enabled">Controllo automatico</button><p id="splitStatus"></p><div id="pauseBox" hidden><small id="pauseReason"></small><button id="resumeSplit" style="width:100%;margin:8px 0">Riprendi automazione</button></div><small>Solo in Automatica o ACH. Disattivare il controllo lascia invariato lo split.</small></div>
<h3>Termostato virtuale</h3>
<div id="thermoPanel">
<button data-consent="thermostat">Termostato virtuale split<small>Regola accensione e arresto in base alla temperatura interna VMC.</small></button>
<button data-acfield="band" style="width:100%;margin:8px 0;white-space:normal"><small>Isteresi split · per lato ↗</small><strong></strong></button>
<small id="thermoHint"></small>
<button data-consent="comfort">Auto caldo/freddo<small id="comfortHint"></small></button>
<button data-consent="forceStop">Forza spegnimento fuori fascia<small id="forceHint"></small></button>
</div>
<small id="thermoMissing">Richiede VMC Smart 3.11.0 o successiva. Verifica le entità del dispositivo.</small>
<h3>Permessi e condizioni</h3><div class="acPermissions">
${[
  ["start", "Avvio automatico", "Richiede anche il permesso temperatura"],
  ["stop", "Arresto automatico", "Consente gli arresti programmati e quelli del termostato virtuale"],
  ["set", "Regola temperatura", "Usa gli obiettivi inverno ed estate"],
  ["presence", "Estendi con presenza", "Anche fuori dall’orario programmato"],
  ["free", "Risparmio estivo", "Alza di 1 °C con free cooling favorevole"],
]
  .map(
    ([k, l, d]) =>
      `<button data-consent="${k}">${l}<small>${d}</small></button>`,
  )
  .join("")}
</div><h3>Peso della sonda di aspirazione</h3><small>La quota restante proviene dallo split. Umidità e rugiada usano le sonde nei condotti.</small><div class="details"><button data-acfield="idle" style="white-space:normal;overflow-wrap:anywhere"><small>Estrazione ferma</small><strong></strong></button><button data-acfield="warm" style="white-space:normal;overflow-wrap:anywhere"><small>In avvio</small><strong></strong></button><button data-acfield="run" style="white-space:normal;overflow-wrap:anywhere"><small>A regime</small><strong></strong></button><button data-acfield="settle" style="white-space:normal;overflow-wrap:anywhere"><small>Stabilizzazione</small><strong></strong></button><button data-acfield="limit" style="white-space:normal;overflow-wrap:anywhere"><small>Soglia di allarme</small><strong></strong></button></div></div></div><p class="warn" id="splitError"></p>
</section>`;
  function acIds(map, states) {
    const prefix = map.mode.slice(7, -10);
    const out = { season: map.season };
    for (const [k, s] of Object.entries({
      status: "sensor.stato_split",
      resume: "button.riprendi_automazione",
      profile: "select.profilo_split",
      lead: "number.anticipo_split",
      lowTemp: "number.inverno_fuori_fascia",
      highTemp: "number.estate_fuori_fascia",
      period: "sensor.fascia_split",
      goal: "sensor.obiettivo_split",
      duct: "sensor.temperatura_aspirazione",
      supply: "sensor.temperatura_esterno",
      gap: "sensor.scostamento_sonde",
      weight: "sensor.peso_aspirazione_attivo",
      inside: "sensor.stato_sonde_interne",
      outside: "sensor.stato_sonda_esterna",
      idle: "number.peso_aspirazione_ferma",
      warm: "number.peso_aspirazione_avvio",
      run: "number.peso_aspirazione_stabile",
      settle: "number.stabilizzazione_sonde",
      limit: "number.soglia_scostamento",
      probe: "sensor.temperatura_split",
      comfort: "switch.auto_caldo_freddo",
      ductFallback: "switch.aspirazione_con_scarto_estremo",
      forceStop: "switch.forza_spegnimento_fuori_fascia",
      thermostat: "switch.termostato_virtuale_split",
      band: "number.isteresi_split",
      enabled: "switch.controllo_split",
      start: "switch.avvio_split",
      stop: "switch.arresto_split",
      set: "switch.setpoint_split",
      presence: "switch.presenza_split",
      free: "switch.risparmio_split",
      heat: "number.obiettivo_inverno",
      cool: "number.obiettivo_estate",
      hold: "number.pausa_manuale",
    }))
      out[k] = s.replace(".", "." + prefix + "_");
    out.heat = map.winterTarget;
    out.cool = map.summerTarget;
    const id = states[out.status]?.attributes?.split_entity;
    if (/^climate\.[a-z0-9_]+$/.test(id)) {
      out.split = id;
      if (id.endsWith("_climate")) {
        const base = id.slice(8, -8);
        out.eco = "switch." + base + "_eco_switch";
        out.usage = "sensor." + base + "_today_energy_consumption";
      }
    }
    return out;
  }
  class SmartCard extends HTMLElement {
    static getConfigElement() {
      return document.createElement(tag + "-editor");
    }
    static getStubConfig(hass) {
      const list = Object.keys(hass?.states || {})
        .filter((x) => x.startsWith("select.") && x.endsWith("_programma"))
        .map((x) => x.slice(7, -10))
        .filter((x) => hass.states[`sensor.${x}_ricambi_stimati`]);
      return { prefix: list.length === 1 ? list[0] : "vmc" };
    }
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this.tab = 0;
    }
    getCardSize() {
      return this.tab ? 13 : 11;
    }
    getGridOptions() {
      return { columns: 12, rows: "auto", min_columns: 6 };
    }
    nextProfile(cfg, active, data, now=new Date()) {
      const zone=this.h.config?.time_zone;
      const next=cfg.items.find(x=>x.id===active?.next);
      const suffix=next?" → "+next.name:" → rivalutazione regole";
      const format=d=>d.toLocaleString("it-IT",{timeZone:zone,weekday:"short",hour:"2-digit",minute:"2-digit"});
      if(active?.mode==="Ricambio" && this.state("renewal")==="on"){
        const estimate=data.to99==null?"":" · circa "+Math.ceil(data.to99/60)+" min";
        return "Al 99% stimato"+estimate+(next?" → "+next.name:" → ripresa");
      }
      const deadline=cfg.until ? "Scadenza "+format(new Date(cfg.until*1000))+suffix : "";
      if(cfg.manual) return deadline||"Fino a un cambio manuale";
      const parts=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{
        timeZone:zone,year:"numeric",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hourCycle:"h23"
      }).formatToParts(now).map(x=>[x.type,x.value]));
      const day=(new Date(Date.UTC(+parts.year,+parts.month-1,+parts.day)).getUTCDay()+6)%7;
      const minute=+parts.hour*60 + +parts.minute;
      const mins=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
      const spans=[], times=new Set();
      for(const x of cfg.items) for(const slot of x.slots){
        const full=slot.start===slot.end;
        const start=full?0:mins(slot.start);
        let end=full?1440:mins(slot.end);
        if(end<=start)end+=1440;
        for(let d=-1;d<=8;d++)if(slot.days.includes((day+d+7)%7)){
          const a=d*1440+start,b=d*1440+end;
          spans.push({x,a,b});times.add(a);times.add(b);
        }
      }
      const scheduled=t=>{
        const present=new Set(spans.filter(s=>s.a<=t&&t<s.b).map(s=>s.x));
        return cfg.items.filter(x=>present.has(x)&&!x.entity).sort((a,b)=>b.priority-a.priority)[0];
      };
      if(active?.entity) return [deadline,"Cambio legato al sensore"+(next?" → "+next.name:"")].filter(Boolean).join(" · ");
      if(scheduled(minute)?.id!==active?.id)
        return deadline||"In attesa della prossima regola";
      for(const t of [...times].sort((a,b)=>a-b)){
        if(t<=minute||t>minute+10080)continue;
        const upcoming=scheduled(t);
        if(upcoming?.id===active?.id)continue;
        const when=(Math.floor(t/1440)===0?"oggi":weekdays[(day+Math.floor(t/1440))%7])+
          " "+String(Math.floor(t/60)%24).padStart(2,"0")+":"+String(t%60).padStart(2,"0");
        const ends=active&&!spans.some(s=>s.x===active&&s.a<=t&&t<s.b);
        const label=((ends&&next)||upcoming)?.name||"programma di base";
        return deadline||"Da orario · "+when+" → "+label;
      }
      return deadline||(cfg.items.some(x=>x.entity)?"In attesa dei sensori":"Nessun cambio programmato");
    }
    refreshProfileHome() {
      const $=this.$, data=this.profileData(), cfg=data?.profiles;
      const enabled=cfg?.enabled===true && this.good("renewal");
      $("pfHome").hidden=!enabled;
      const advanced=$("pfAdvanced");
      if(this.homeEnabled!==enabled){
        this.homeEnabled=enabled;
        advanced.hidden=enabled;
        $("pfSummary").setAttribute("aria-expanded", "false");
        $("pfSummary").hidden=!enabled;
        $("pfWarning").hidden=!enabled;
        $("pfHomeError").textContent="";
      }
      if(!enabled)return;
      const x=cfg.items.find(t=>t.id===cfg.active);
      const direct=!!cfg.manual;
      $("pfHome").style.borderLeftColor=x?.color||"var(--mint)";
      $("pfHomeName").textContent=x?x.icon+" "+x.name:"Programma di base";
      $("pfHomeType").textContent=direct?"PROFILO SELEZIONATO":"AUTO PROFILI";
      const reason=direct?"Selezione diretta o sequenza":!x?"Nessuna regola applicabile":
        [x.slots.length?"Fascia oraria":"",x.entity?x.entity+" "+x.op+" "+x.value:"","Priorità "+x.priority].filter(Boolean).join(" · ");
      $("pfHomeReason").textContent=reason+(cfg.missing?.length?" · Sensore non disponibile":"");
      const override=this.state("renewal")==="on"?"Ricambio rapido":this.state("boost")==="on"?"Boost":"";
      const program=x?.mode==="Intermittente"?"Intermittente":this.state("mode");
      $("pfHomeMode").textContent=[override,"Programma "+program,
        program==="ACH"&&this.good("ach")?this.fmt(this.num("ach"))+" ricambi/h":"",
        x?"Split · "+x.climate:""].filter(Boolean).join(" · ");
      this.pfMinute=Math.floor(Date.now()/60000);
      $("pfHomeNext").textContent=this.nextProfile(cfg,x,data);
      const admin=!!this.h.user?.is_admin;
      $("pfHomeControls").hidden=!admin;
      $("pfAuto").setAttribute("aria-pressed",String(!direct));
      $("pfAuto").disabled=!direct||!!this.profileBusy;
      const picker=$("pfPicker"), key=JSON.stringify(cfg.items.map(t=>[t.id,t.name,t.icon]));
      if(this.pickerKey!==key){
        this.pickerKey=key;
        picker.replaceChildren();
        for(const [id,label] of [["","Scegli un profilo…"],...cfg.items.map(t=>[t.id,t.icon+" "+t.name])]){
          const opt=document.createElement("option");opt.value=id;opt.textContent=label;picker.append(opt);
        }
      }
      picker.disabled=!!this.profileBusy;
    }
    ductLoss(q,mm,length,k,filter){
      const d=mm/1000, area=Math.PI*d*d/4;
      const speed=q/(3600*area), re=speed*d/1.5e-5;

      // Darcy friction factor, smooth pipe, constant air properties.
      let f=64/re;
      if(re>2300){
        let y=7;
        for(let i=0;i<10;i++) y=-2*Math.log10(2.51*y/re);
        f+=(1/(y*y)-f)*Math.min(1,(re-2300)/1700);
      }
      const dynamic=0.6*speed*speed, pipe=f*length/d*dynamic;
      return {speed,pipe,total:pipe+(k??0)*dynamic+(filter??0)};
    }
    // Solve fan static pressure = system pressure separately at each speed.
    solveFlow(flow,level,branch,m){
      const s=level/10;
      let lo=0, hi=flow*s;
      for(let n=0;n<40;n++){
        const q=(lo+hi)/2;
        const pressure=m.pressure*(s*s-(q/flow)**2);
        const loss=this.ductLoss(q,branch.d,branch.l,branch.k+branch.elbows*m.bend,
          branch.filter?m.filterPa*(q/m.filterQ)**2:0);
        if(pressure>loss.total)lo=q;else hi=q;
      }
      return Math.round((lo+hi)*5)/10;
    }
    setupCalibrations(){
      const $=this.$;
      this.caSaved=null;
      this.calVersion=null;
      this.calKeys=["flow","volume"];
      this.calDuct=["d0","d1","l0","l1","k0","k1","elbows0","elbows1"].map(k=>"duct"+k);
      this.modelKeys=["pressure","bend","filterPa","filterQ"];
      for(let i=1;i<=10;i++){
        const row=document.createElement("div");
        row.className="curveRow";
        row.innerHTML=`<b>${i}</b>`+[1,0].map(j=>{
          const k="q"+j+"_"+i;
          this.calKeys.push(k);
          return `<div><input id="ca_${k}" aria-label="${j?"Immissione":"Estrazione"} livello ${i} in m³/h" type="number" min="0" max="5000" step="0.1" required><small id="src_${k}"></small></div>`;
        }).join("")+`<b id="rate${i}"></b>`;
        $("caPoints").append(row);
      }
      $("caSelect").onchange=()=>{
        if(this.caDirty&&!window.confirm("Scartare la bozza e caricare il profilo scelto?")){
          $("caSelect").value=this.caId;return;
        }
        this.calLoad($("caSelect").value);
      };
      for(const action of ["save","apply","delete"])$("ca_"+action).onclick=()=>this.calCommand(action);
      $("ductPanel").oninput=e=>{
        const id=e.target.id;
        if(["caName","caSelect","meterUnit","ductLevel","meter0","meter1"].includes(id))return;
        if(id.startsWith("ca_q")){
          this.sources[id.slice(3)]="manual";
        }else if(id!=="ca_volume"){
          this.stale=Object.values(this.sources).includes("sim");
        }
        this.caDirty=true;
        this.calRead();
      };
      $("ductPreset").onclick=()=>{
        for(const j of [0,1]){
          $("ductd"+j).value=118.6;$("ductl"+j).value=4.5;
          $("ductelbows"+j).value=2;$("ductk"+j).value=1;
        }
        $("ca_flow").value=689;$("ductHEPA").checked=true;
        $("pressure").value=300;$("bend").value=0.25;
        $("filterPa").value=50;$("filterQ").value=100;
        this.caDirty=true;this.stale=true;this.calRead();
        $("caMsg").textContent="Esempio ipotetico caricato. Controlla i parametri e calcola le portate.";
      };
      $("calcFlow").onclick=()=>this.calcFlow();
      $("clearFlow").onclick=()=>{
        if(!window.confirm("Azzerare solo la bozza delle 20 portate?"))return;
        for(const k of this.calKeys.slice(2))$("ca_"+k).value=0;
        this.sources={};this.caDirty=true;this.stale=false;this.calRead();
      };
      $("meterAdd").onclick=()=>this.addMeter();
      const reset=()=>{$("meter0").value="";$("meter1").value="";$("meterPreview").textContent="";};
      $("meterUnit").onchange=reset;$("ductLevel").onchange=reset;
      for(const j of [0,1])$("meter"+j).oninput=()=>this.addMeter(true);
      for(const method of ["sim","measure"])$(method+"Btn").onclick=()=>{
        for(const k of ["sim","measure"]){
          $(k+"Box").hidden=k!==method;
          $(k+"Btn").setAttribute("aria-pressed",String(k===method));
        }
      };
    }
    calLoad(id){
      const $=this.$, cfg=this.profileData().calibrations;
      const item=cfg.items.find(x=>x.id===id);
      const source=item||cfg.items.find(x=>x.id===cfg.active);
      this.caId=$("caSelect").value=item?.id||"";
      this.sources={...source?.sources};
      for(const k of this.calKeys)$("ca_"+k).value=(item?item.values[k]:this.num(k))??"";
      let geom=source?.duct||{};
      if(!id&&!Object.keys(geom).length){
        try{geom=JSON.parse(localStorage.getItem("vmc.duct.v1."+this.map.ach)||"{}");}catch{}
      }
      for(const k of this.calDuct)$(k).value=geom?.[k]??"";
      $("ductHEPA").checked=!!geom?.ductHEPA;
      for(const k of this.modelKeys)$(k).value=source?.model?.[k]??"";
      for(const k of ["caName","meter0","meter1"])$(k).value="";
      $("caMsg").textContent=$("meterPreview").textContent="";
      this.caDirty=false;this.stale=false;this.calRead();
    }
    calRead(){
      const $=this.$,cfg=this.profileData()?.calibrations;
      if(!cfg)return;
      const item=cfg.items.find(x=>x.id===$("caSelect").value);
      const values=Object.fromEntries(this.calKeys.map(k=>[k,$("ca_"+k).valueAsNumber]));
      const bad=this.calKeys.some(k=>!$("ca_"+k).validity.valid);
      const info=bad?{error:"Controlla volume e portate"}:this.achInfo(values);
      let simulated=0,measured=0;
      for(let i=1;i<=10;i++){
        const flows=[1,0].map(j=>{
          const k="q"+j+"_"+i,v=values[k];
          if(!v)delete this.sources[k];
          const origin=this.sources[k];
          if(origin==="sim")simulated++;
          if(origin==="meter")measured++;
          $("src_"+k).textContent=!v?"Lineare":origin==="sim"?"Stimata":origin==="meter"?"Misurata":"Inserita";
          $("src_"+k).style.color=origin==="meter"?"var(--mint)":origin==="sim"?"var(--amber)":"var(--dim)";
          return v||values.flow*i/10;
        });
        $("rate"+i).textContent=bad?"—":this.fmt(Math.min(...flows)/values.volume,2);
      }
      const stale=simulated&&this.stale;
      $("caEstimate").textContent=(stale?"Ricalcola dopo le modifiche":info.error||"Massimo "+this.fmt(info.capacity,2)+" ACH")+" · "+simulated+" stime · "+measured+" misure";
      $("ca_apply").disabled=!!this.calBusy||!item||!!info.error||this.caDirty||item.id===cfg.active;
      $("ca_delete").disabled=!!this.calBusy||!item||[cfg.active,"original","fa150"].includes(item.id);
      $("ca_save").disabled=!!this.calBusy||!!info.error||!!stale;
      $("filterFields").hidden=!$("ductHEPA").checked;
      return values;
    }
    readFields(keys){
      const out={};
      for(const k of keys){
        const el=this.$(k);
        if(!el.validity.valid){el.reportValidity();throw Error("Controlla "+el.parentElement.textContent.trim());}
        if(el.value!=="")out[k]=el.valueAsNumber;
      }
      return out;
    }
    calcFlow(){
      const $=this.$;
      try{
        const geom=this.readFields(this.calDuct), m=this.readFields(this.modelKeys);
        if(!$("ca_flow").reportValidity())return;
        const filter=$("ductHEPA").checked;
        if(!filter){m.filterPa=0;m.filterQ=100;}
        if(Object.keys(geom).length!==8||Object.keys(m).length!==4)
          throw Error("Completa geometria, coefficienti, pressione e dati filtro oppure carica l’esempio.");
        const calculated={};
        for(const j of [1,0]){
          const branch={filter:filter&&j===1};
          for(const k of ["d","l","elbows","k"])branch[k]=geom["duct"+k+j];
          for(let i=1;i<=10;i++){
            const k="q"+j+"_"+i;
            if(+$("ca_"+k).value>0&&this.sources[k]!=="sim")continue;
            const q=this.solveFlow(+$("ca_flow").value,i,branch,m);
            if(!(q>0))throw Error("Portata troppo bassa per la risoluzione di 0,1 m³/h");
            calculated[k]=q;
          }
        }
        if(!filter){$("filterPa").value=0;$("filterQ").value=100;}
        for(const [k,q] of Object.entries(calculated)){
          $("ca_"+k).value=q;this.sources[k]="sim";
        }
        this.caDirty=true;this.stale=false;this.calRead();
        $("caMsg").textContent=Object.keys(calculated).length+" portate calcolate. Misure e valori manuali conservati.";
      }catch(e){$("caMsg").textContent=e.message;}
    }
    addMeter(preview=false){
      const $=this.$,level=$("ductLevel").value, entries=[];
      for(const j of [1,0]){
        const field=$("meter"+j);
        if(!field.value&&!field.validity.badInput)continue;
        let q=field.valueAsNumber;
        if($("meterUnit").value==="ms"){
          const d=$("ductd"+j);
          if(!d.value||!d.validity.valid){$("meterPreview").textContent="Controlla il diametro interno del ramo";return;}
          q*=3600*Math.PI*(d.valueAsNumber/2000)**2;
        }
        q=Math.round(q*10)/10;
        if(!(q>0&&q<=5000)){$("meterPreview").textContent="La portata deve essere tra 0,1 e 5000 m³/h";return;}
        entries.push([j,q]);
      }
      $("meterPreview").textContent=entries.map(([j,q])=>(j?"Imm. ":"Estr. ")+this.fmt(q)+" m³/h").join(" · ")||"Inserisci almeno una lettura";
      if(preview||!entries.length)return;
      for(const [j,q] of entries){
        const k="q"+j+"_"+level;
        $("ca_"+k).value=q;this.sources[k]="meter";$("meter"+j).value="";
      }
      this.caDirty=true;this.calRead();
      $("meterPreview").textContent="Livello "+level+" registrato nella bozza";
      if(entries.length===2&&+level<10)$("ductLevel").value=+level+1;
    }
    refreshCalibrations(){
      const $=this.$, cfg=this.profileData()?.calibrations;
      $("caPanel").hidden=!cfg?.flow_editor;
      $("caLegacy").hidden=!!cfg?.flow_editor;
      if(!cfg?.flow_editor){this.calVersion=null;return;}
      $("caActions").hidden=!this.h.user?.is_admin;
      const version=this.profileData().profile_entry+":"+cfg.rev;
      if(this.calVersion===version)return;
      this.calVersion=version;
      const current=cfg.items.find(x=>x.id===cfg.active);
      $("caActive").textContent="In uso · "+(current?.name||"Valori personalizzati");
      const sel=$("caSelect");
      sel.replaceChildren();
      for(const x of [{id:"",name:"Valori in uso"},...cfg.items]){
        const opt=document.createElement("option");opt.value=x.id;opt.textContent=x.name;sel.append(opt);
      }
      this.calLoad(this.caSaved?cfg.items.find(x=>x.name===this.caSaved)?.id:"");
      this.caSaved=null;
    }
    async calCommand(action){
      const $=this.$, data=this.profileData(), cfg=data?.calibrations;
      if(!cfg||this.calBusy||!this.h.user?.is_admin)return;
      const values=this.calRead();
      if($("ca_"+action).disabled)return;
      const args={entry_id:data.profile_entry,revision:cfg.rev,action};
      if(action==="save"){
        const name=$("caName").value.trim();
        if(!name){$("caMsg").textContent="Inserisci un nome per la copia";return;}
        const duct={ductHEPA:$("ductHEPA").checked};
        for(const k of this.calDuct){
          if($(k).value==="")continue;
          if(!$(k).reportValidity())return;
          duct[k]=$(k).valueAsNumber;
        }
        let model;
        try{model=this.readFields(this.modelKeys);}catch(e){$("caMsg").textContent=e.message;return;}
        args.item={name,values,duct,model,sources:{...this.sources}};
        this.caSaved=name;
      }else{
        args.profile=$("caSelect").value;
        const name=cfg.items.find(x=>x.id===args.profile).name;
        const simulation=Object.values(this.sources).includes("sim")?"Questo profilo contiene portate simulate. ":"";
        if(!window.confirm(action==="apply"?simulation+"Applicare "+name+" con "+values.flow+" m³/h e "+values.volume+" m³? Cambiano curve, stime e possibili velocità. Le modifiche non salvate alla geometria saranno scartate.":"Eliminare "+name+"?"))return;
      }
      this.calBusy=true;
      this.calRead();
      try{
        await this.h.callService("vmc_smart","calibration",args);
        $("caMsg").textContent=action==="save"?"Copia salvata in Home Assistant":action==="apply"?"Taratura applicata":"Taratura eliminata";
      }catch(e){this.caSaved=null;$("caMsg").textContent=e.message||"Operazione non riuscita";}
      finally{this.calBusy=false;this.calRead();}
    }
    achInfo(values=null) {
      const volume=values?.volume??this.num("volume"), flow=values?.flow??this.num("flow");
      const attrs=values?{}:this.h.states[this.map.ach]?.attributes||{};
      if(attrs.ach_error)return {error:attrs.ach_error};
      if(!(volume>0 && flow>0))return {error:"Verifica volume e portata nominale"};
      let calibrated=0;
      const curves=[[],[]];
      for(const j of [0,1])for(let i=1;i<=10;i++){
        const raw=values?values["q"+j+"_"+i]:this.num("q"+j+"_"+i);
        if(raw===null || raw<0)return {error:"Taratura non disponibile · verifica le entità"};
        const q=raw||flow*i/10;
        if(raw)calibrated++;
        if(q<curves[j].at(-1))return {error:"Curva non crescente · "+(j?"immissione":"estrazione")+" livello "+i};
        curves[j].push(q);
      }
      const capacity=Math.min(curves[0][9],curves[1][9])/volume;
      const max=Math.min(50,attrs.max??50,attrs.ach_limit??50,Math.floor(capacity*10+1e-9)/10);
      if(max<0.1)return {error:"Portata insufficiente per 0,1 ACH"};
      return {capacity,max,curves,volume,calibrated};
    }
    previewAch(goal,info=this.achInfo()){
      const msg=this.$("achPreview");
      if(info.error){msg.textContent=info.error;return;}
      const {capacity,max,curves,volume,calibrated}=info;
      const cfg=this.profileData()?.calibrations;
      const sim=Object.values(cfg?.items?.find(x=>x.id===cfg.active)?.sources||{}).includes("sim");
      const note=sim?"Portate simulate":calibrated===0?"Stima nominale":calibrated===20?"Da tarature inserite":"Taratura parziale";
      const cap=note+" · capacità "+this.fmt(capacity,2)+" ACH · limite "+this.fmt(max);
      if(goal==null || goal>max || goal<0.1){
        msg.textContent=cap+" · "+(goal==null?"Obiettivo assente":"Obiettivo fuori scala");
        return;
      }
      const [e,i]=curves.map(c=>c.findIndex(q=>q+1e-8>=goal*volume));
      const rate=Math.min(curves[0][e],curves[1][i])/volume;
      msg.textContent=cap+"\n"+(i===e?"Livello "+(i+1):"Immissione "+(i+1)+" · estrazione "+(e+1))+
        " → "+this.fmt(rate,2)+" ACH stimati";
    }
    showAchTable(info){
      const wrap=this.$("achTable"), key=JSON.stringify(info);
      if(this.achKey===key)return;
      this.achKey=key;
      wrap.replaceChildren();
      if(info.error){wrap.textContent=info.error;return;}
      const {curves,volume,calibrated}=info;
      const note=document.createElement("p");
      note.textContent=calibrated+"/20 portate inserite · * stima lineare. ACH calcolati sulla portata minore a parità di livello.";
      wrap.append(note);
      const table=document.createElement("table");
      table.style.cssText="width:100%;text-align:right;font-size:13px;font-variant-numeric:tabular-nums";
      const row=(values,header=false)=>{
        const tr=table.insertRow();
        for(const v of values){
          const cell=document.createElement(header?"th":"td");
          cell.textContent=v;
          cell.style.cssText="padding:5px 2px;border-bottom:1px solid var(--line)";
          tr.append(cell);
        }
      };
      row(["Liv.","Imm. m³/h","Estr. m³/h","ACH"],true);
      for(let k=0;k<10;k++){
        const q=j=>this.fmt(curves[j][k],1)+(this.num("q"+j+"_"+(k+1))?"":"*");
        row([k+1,q(1),q(0),this.fmt(Math.min(curves[1][k],curves[0][k])/volume,2)]);
      }
      wrap.append(table);
    }
    profileData() {
      return this.h.states[this.map.renewal]?.attributes;
    }
    async profileCommand(action, extra={}) {
      const data=this.profileData(), cfg=data?.profiles;
      if (!cfg || this.profileBusy || !this.h.user?.is_admin) return;
      if (this.draft && (this.draft.rev!==cfg.rev || this.draft.entry!==data.profile_entry)) {
        this.$("pfHomeError").textContent=this.$("pfError").textContent="Sono presenti modifiche più recenti. Annulla e riapri.";
        return;
      }
      const message={
        save:"Salvare le modifiche? Il gestore tornerà disattivato e riprenderà il programma di base.",
        select:"Attivare il profilo selezionato? Può cambiare ventilazione e obiettivi dello split già autorizzato.",
        auto:"Abilitare gli orari e i sensori dei profili? Le regole attive saranno applicate subito.",
        disable:"Disattivare i profili e ripristinare il programma di base?"
      };
      if (!window.confirm(message[action])) return;
      this.$("pfHomeError").textContent="";
      this.profileBusy=true;
      this.$("pfError").textContent="";
      try {
        await this.h.callService("vmc_smart","profiles",{entry_id:data.profile_entry,revision:cfg.rev,action,...extra});
        this.draft=null;
        this.pfSignature=null;
      } catch(e) {
        this.$("pfError").textContent=e.message||"Operazione non riuscita";
      } finally {
        this.$("pfHomeError").textContent=this.$("pfError").textContent;
        this.profileBusy=false;
        this.refreshProfileHome();
        this.refreshProfiles();
      }
    }
    refreshProfiles() {
      if (this.tab!==7) return;
      const data=this.profileData(), cfg=data?.profiles, $=this.$;
      const admin=!!this.h.user?.is_admin;
      const current=cfg?.items.find(x=>x.id===cfg.active);
      $("pfState").textContent=!cfg?"Richiede VMC Smart 4.0 e Ricambio rapido":
        !cfg.enabled?"Gestore disattivato · programma di base":
        (cfg.manual?"Selezione diretta":"Regole automatiche")+" · "+(current?.name||"Programma di base")+
        (cfg.until?" · fino alle "+new Date(cfg.until*1000).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"}):"")+
        (cfg.missing?.length?" · sensori non disponibili per "+cfg.items.filter(x=>cfg.missing.includes(x.id)).map(x=>x.name).join(", "):"");
      const signature=JSON.stringify([cfg?.rev,cfg?.active,admin,data?.profile_entry]);
      if(this.draft && cfg && admin) return;
      if(signature===this.pfSignature) return;
      this.pfSignature=signature;
      const list=$("pfList");
      list.replaceChildren();
      if(!cfg) return;
      const el=(parent,tag,text,cls)=>{
        const node=document.createElement(tag);
        if(cls) node.className=cls;
        if(text!=null) node.textContent=text;
        parent.append(node);
        return node;
      };
      const btn=(p,label,fn)=>{
        const b=el(p,"button",label);
        b.onclick=fn;
        return b;
      };
      const edit=(src,copy)=>{
        const x=structuredClone(src||{id:"",name:"Nuovo profilo",icon:"🌬️",color:"#36bbaa",mode:"ACH",climate:"Eredita",low:1,high:10,day:3,ach:2.7,rh:55,heat:21,cool:26,duration:0,run:10,pause:20,priority:10,slots:[],entity:"",op:"=",value:"on",next:""});
        if(copy || !src) x.id="p"+Date.now().toString(36);
        if(copy) {
          x.name+=" · copia";
          x.slots=[]; x.entity="";
        }
        this.draft={entry:data.profile_entry,rev:cfg.rev};
        const draw=()=>{
          list.replaceChildren();
          el(list,"strong",src&&!copy?"Modifica profilo":"Nuovo profilo");
          const grid=el(list,"div",null,"pfGrid");
          const field=(k,label,type="text",obj=x,parent=grid)=>{
            const box=el(parent,"label",label);
            const select=Array.isArray(type);
            const input=el(box,select?"select":"input");
            if(select) for(const option of type){
              const [val,title]=Array.isArray(option)?option:[option,option];
              el(input,"option",title).value=val;
            } else input.type=type;
            input.value=obj[k];
            input.oninput=()=>{obj[k]=type==="number"?input.valueAsNumber:input.value;};
            input.onchange=()=>{input.oninput();if(["mode","climate","op"].includes(k))draw();};
            return input;
          };
          field("name","Nome");field("icon","Icona o emoji");field("color","Colore","color");
          field("priority","Priorità · 1–99","number");
          field("mode","Ventilazione",["Automatica","ACH","Base","Manuale","Intermittente","Ricambio"]);
          field("climate","Split",["Eredita","Comfort","Ridotta","Pausa"]);
          const num=(key,label)=>field(key,label,"number");
          if(x.mode==="ACH"){
            const info=this.achInfo();
            const field=num("ach",info.error||"ACH · max "+this.fmt(info.max));
            field.step="0.1";field.min="0.1";field.max=info.max??0.1;
          }
          if(["Base","Automatica"].includes(x.mode)) num("low","Minimo");
          if(["Manuale","Intermittente","Automatica"].includes(x.mode)) num("day","Livello");
          if(x.mode==="Automatica"){num("high","Massimo");num("rh","Umidità %");}
          if(x.mode==="Intermittente"){num("run","Marcia · min");num("pause","Pausa · min");}
          if(["Comfort","Ridotta"].includes(x.climate)){num("heat","Inverno °C");num("cool","Estate °C");}
          if(x.mode!=="Ricambio")num("duration","Durata min · 0 libera");
          field("next","Alla fine",[["","Riprendi regole"],...cfg.items.filter(t=>t.id!==x.id).map(t=>[t.id,t.name])]);
          el(list,"small","Lo split richiede il controllo VMC già abilitato. Pausa sospende i comandi e non spegne lo split. Il ricambio termina al 99% stimato.");
          el(list,"strong","Orari e condizione");
          x.slots.forEach((s,i)=>{
            const row=el(list,"div",null,"pfRow");
            const days=el(row,"div",null,"pfDays");
            weekdays.forEach((name,j)=>{
              const b=btn(days,name.slice(0,2),()=>{
                s.days=s.days.includes(j)?s.days.filter(n=>n!==j):[...s.days,j];
                draw();
              });
              b.setAttribute("aria-pressed",String(s.days.includes(j)));
              b.title=name;
            });
            const times=el(row,"div",null,"pfGrid");
            field("start","Dalle","time",s,times);field("end","Alle","time",s,times);
            btn(row,"Rimuovi fascia",()=>{x.slots.splice(i,1);draw();});
          });
          btn(list,"+ Fascia oraria",()=>{x.slots.push({days:[0,1,2,3,4],start:"08:00",end:"18:00"});draw();});
          const cond=el(list,"div",null,"pfGrid");
          const input=field("entity","Entità facoltativa","text",x,cond);
          input.placeholder="binary_sensor.presenza";
          input.setAttribute("list","pfSensors");
          const choices=el(cond,"datalist");choices.id="pfSensors";
          for(const id of Object.keys(this.h.states).filter(k=>/^(sensor|binary_sensor|input_boolean|switch|calendar)\./.test(k))) el(choices,"option").value=id;
          field("op","Confronto",["=",">","<"],x,cond);
          field("value","Stato o soglia", "text",x,cond);
          el(list,"small","Senza orari o sensore il profilo è manuale. Se configurati entrambi devono coincidere. Orari uguali coprono la giornata. Il numero di priorità più alto prevale.");
          const actions=el(list,"div",null,"pfGrid");
          btn(actions,"Salva",()=>{
            if(x.mode==="ACH"){
              const info=this.achInfo();
              if(info.error||!Number.isFinite(x.ach)||x.ach<0.1||x.ach>info.max){
                $("pfError").textContent=info.error||"Obiettivo ACH fuori scala · massimo "+this.fmt(info.max);
                return;
              }
            }
            const items=cfg.items.filter(t=>t.id!==x.id);
            if(!src||copy) items.push(x);
            else items.splice(cfg.items.findIndex(t=>t.id===x.id),0,x);
            this.profileCommand("save",{items});
          });
          btn(actions,"Annulla",()=>{this.draft=null;this.pfSignature=null;$("pfError").textContent="";this.refreshProfiles();});
          if(src&&!copy)btn(list,"Elimina profilo",()=>{
            if(window.confirm("Eliminare "+src.name+"?"))this.profileCommand("save",{items:cfg.items.filter(t=>t.id!==x.id)});
          });
        };
        draw();
      };
      if(admin){
        const actions=el(list,"div",null,"pfGrid");
        btn(actions,"Usa regole",()=>this.profileCommand("auto"));
        btn(actions,"Disattiva",()=>this.profileCommand("disable")).disabled=!cfg.enabled;
        btn(list,"+ Nuovo profilo",()=>edit());
      }else el(list,"small","Gestione riservata agli amministratori");
      for(const x of cfg.items){
        const row=el(list,"div",null,"pfRow");
        row.classList.add("profileItem");
        row.style.borderLeft="4px solid "+x.color;
        el(row,"strong",x.icon+" "+x.name+(cfg.active===x.id?" · attivo":""));
        el(row,"small",x.mode+(x.mode==="ACH"?" "+x.ach:"")+" · Split "+x.climate+
          (["Comfort","Ridotta"].includes(x.climate)?" "+x.heat+"–"+x.cool+" °C":"")+
          (x.duration&&x.mode!=="Ricambio"?" · "+x.duration+" min":""));
        if(x.entity)el(row,"small",x.entity+" "+x.op+" "+x.value);
        for(const s of x.slots)el(row,"small",s.days.map(d=>weekdays[d].slice(0,2)).join(" ")+" · "+s.start+"–"+s.end);
        if(x.next)el(row,"small","Poi → "+cfg.items.find(t=>t.id===x.next)?.name);
        if(admin){
          const actions=el(row,"div",null,"pfActions");
          btn(actions,"Attiva",()=>this.profileCommand("select",{profile:x.id}));
          btn(actions,"Modifica",()=>edit(x));
          btn(actions,"Duplica",()=>edit(x,true));
        }
      }
    }
    setupSplit() {
      const $ = this.$;
      const info = (k) => {
        const entityId = this.ac?.[k];
        if (entityId)
          this.dispatchEvent(
            new CustomEvent("hass-more-info", {
              detail: { entityId },
              bubbles: true,
              composed: true,
            }),
          );
      };
      $("resumeSplit").onclick = async () => {
        const id = this.ac.resume;
        if (this.acBusy || !this.h.states[id] ||
            !this.h.states[this.ac.status]?.state?.startsWith("Pausa manuale")) return;
        this.acBusy = true;
        $("splitError").textContent = "";
        this.refreshSplit();
        try {
          await this.h.callService("button", "press", {entity_id: id});
        } catch (e) {
          $("splitError").textContent = e.message || "Ripresa non riuscita";
        } finally {
          this.acBusy = false;
          this.refreshSplit();
        }
      };
      $("nativeSplit").onclick = () => info("split");
      $("splitPower").onclick = () => info("split");
      $("ecoSplit").onclick = () => info("eco");
      this.shadowRoot
        .querySelectorAll("[data-native]")
        .forEach(
          (b) =>
            (b.onclick = () =>
              info(b.dataset.native === "usage" ? "usage" : "split")),
        );
      this.shadowRoot
        .querySelectorAll("[data-acfield]")
        .forEach((b) => (b.onclick = () => info(b.dataset.acfield)));
      this.shadowRoot.querySelectorAll("[data-consent]").forEach(
        (b) =>
          (b.onclick = async () => {
            const k = b.dataset.consent,
              id = this.ac[k],
              value = this.h.states[id]?.state;
            if (!["on", "off"].includes(value) || this.acBusy) return;
            if (
              value === "off" &&
              !window.confirm(
                k === "comfort" ? `Attivare Auto caldo/freddo per ${this.ac.split}? Con termostato attivo la VMC potrà riscaldare o raffrescare in qualsiasi stagione.` :
                k === "ductFallback" ? "Con scarto estremo confermato, consentire anche l’avvio dello split in base alla sola sonda di aspirazione stabile? Verifica che misuri la temperatura ambiente." :
                k === "forceStop" ? `Forzare lo spegnimento fuori fascia per ${this.ac.split}? Con profilo Sincronizzata e termostato attivo può spegnersi subito, anche se acceso manualmente. La pausa manuale resta valida.` :
                k === "thermostat" ? `Attivare il termostato virtuale per ${this.ac.split}? In fascia può spegnere anche uno split già acceso dopo la pausa manuale.` : `Abilitare «${b.firstChild.textContent}» per ${this.ac.split}? Con il controllo attivo la VMC può inviare comandi allo split.`,
              )
            )
              return;
            this.acBusy = true;
            $("splitError").textContent = "";
            this.refreshSplit();
            try {
              await this.h.callService(
                "switch",
                value === "on" ? "turn_off" : "turn_on",
                { entity_id: id },
              );
            } catch (e) {
              $("splitError").textContent = e.message || "Comando non riuscito";
            } finally {
              this.acBusy = false;
              this.refreshSplit();
            }
          }),
      );
    }
    refreshSplit() {
      this.ac = acIds(this.map, this.h.states);
      if (this.tab !== 6) return;
      const $ = this.$,
        obj = (k) => this.h.states[this.ac[k]],
        state = (k) => obj(k)?.state,
        a = obj("split")?.attributes || {},
        temp = (v) => (v == null ? "—" : this.fmt(+v) + " °C"),
        online =
          !!obj("split") &&
          !["unknown", "unavailable"].includes(state("split"));
      $("splitTitle").textContent =
        a.friendly_name || "Configura lo split nelle opzioni di VMC Smart";
      const prefs=obj("status")?.attributes?.split_options;
      $("splitOpts").hidden=!prefs?.split||!this.h.user?.is_admin;
      $("splitOpts").onclick=()=>splitOptions(this.h,prefs,$("splitTitle").textContent);
      $("optsNote").textContent=prefs?.note||"";
      $("nativeSplit").disabled = !online;
      $("splitPower").disabled = !online;
      $("ecoSplit").disabled = !obj("eco");
      $("ecoSplit").textContent = "ECO · " + (state("eco") || "—");
      $("splitPower").textContent = "Accensione / arresto ↗";
      $("vmcTemp").textContent = temp(this.num("t0"));
      $("splitTemp").textContent = obj("probe") ? temp(Number.isFinite(+state("probe")) ? +state("probe") : null) : temp(online ? a.current_temperature : null);
      $("ductFallback").hidden = !obj("ductFallback");
      $("probeWarn").textContent = state("inside")?.startsWith("Scarto estremo")
        ? state("inside")
        : state("inside") === "Scostamento elevato"
        ? "Sonde discordanti • avvio e regolazione dello split sospesi"
        : !obj("inside") ? "Sonde combinate disponibili con VMC Smart 3.6.0" : "";
      $("splitStatus").textContent =
        state("status") || "Richiede VMC Smart 3.4.0";
      const paused = !!state("status")?.startsWith("Pausa manuale");
      $("pauseBox").hidden = !paused;
      $("resumeSplit").disabled = !paused || !online || !!this.acBusy ||
        !obj("resume") || state("resume") === "unavailable";
      $("pauseReason").textContent = !obj("resume") ? "Richiede VMC Smart 3.13.0." :
        [obj("status")?.attributes?.pause_reason, "Riprendendo, lo split può accendersi o spegnersi secondo il programma."].filter(Boolean).join(" · ");
      const available = !!obj("thermostat") && !!obj("band");
      $("thermoPanel").hidden = !available;
      $("thermoMissing").hidden = available;
      const band = Number(state("band"));
      const reduced = state("period") === "Ridotta";
      const low = reduced ? Math.min(+state("heat"), +state("lowTemp")) : +state("heat");
      const high = reduced ? Math.max(+state("cool"), +state("highTemp")) : +state("cool");
      $("comfortHint").textContent = !obj("comfort") ? "Richiede VMC Smart 3.14.0." :
        state("comfort") !== "on" ? "Usa gli obiettivi inverno ed estate come limiti, indipendentemente dal calendario." :
        state("thermostat") !== "on" ? "Attiva il termostato virtuale." :
        !Number.isFinite(low+high+band) ? "Obiettivi non disponibili" :
        low >= high ? "Imposta inverno sotto estate." :
        `Comfort ${low}–${high} °C · avvio a ${this.fmt(low-band)} / ${this.fmt(high+band)} °C. Arresto al rientro. Inversione dopo almeno 10 min.`;
      $("forceHint").textContent =
        !obj("forceStop") ? "Richiede VMC Smart 3.12.0 o successiva." :
        !["on","off"].includes(state("forceStop")) ? "Opzione non disponibile." :
        state("profile") !== "Sincronizzata" ? "Si applica solo al profilo Sincronizzata." :
        ["thermostat","enabled","stop"].some(k => state(k) !== "on") ?
          "Richiede termostato virtuale, controllo automatico e arresto attivi." :
        state("forceStop") === "on" ? "Include gli split accesi manualmente dopo la pausa. Restano valide le protezioni." :
          "Fuori fascia la VMC spegne solo lo split avviato da lei.";
      const missing = ["enabled", "start", "stop", "set"]
        .filter(k => state(k) !== "on")
        .map(k => ({enabled:"controllo automatico", start:"avvio", stop:"arresto", set:"regolazione temperatura"})[k]);
      $("thermoHint").textContent =
        !["on","off"].includes(state("thermostat")) || !(band > 0) ? "Controlli non disponibili" :
        state("thermostat") === "off" ? "Disattivato. Lo split regola il mantenimento della temperatura." :
        missing.length ? "Per il ciclo completo abilita " + missing.join(", ") + "." :
        state("comfort") === "on" ? "Selezione automatica caldo/freddo nelle fasce attive." :
        "In inverno avvia sotto l’obiettivo e spegne sopra, con margine di " + this.fmt(band) + " °C per lato. In estate le soglie si invertono. Restano validi gli orari.";
      const labels = {
        mode: {
          heat: "Riscaldamento",
          cool: "Raffrescamento",
          dry: "Deumidificazione",
          off: "Spento",
          auto: "Auto",
          fan_only: "Ventilazione",
        }[state("split")],
        set: temp(a.temperature),
        fan: a.fan_mode,
        usage: obj("usage")
          ? state("usage") +
            " " +
            (obj("usage").attributes.unit_of_measurement || "")
          : "—",
        swing: a.swing_mode,
        direction: a.swing_horizontal_mode,
      };
      this.shadowRoot.querySelectorAll("[data-native]").forEach((b) => {
        b.disabled = b.dataset.native === "usage" ? !obj("usage") : !online;
        b.querySelector("strong").textContent = labels[b.dataset.native] || "—";
      });
      this.shadowRoot.querySelectorAll("[data-acfield]").forEach((b) => {
        const k = b.dataset.acfield;
        b.disabled = !obj(k) || ["unknown", "unavailable"].includes(state(k));
        b.querySelector("strong").textContent = obj(k) && !["unknown", "unavailable"].includes(state(k))
          ? state(k) + " " + (obj(k).attributes.unit_of_measurement || "")
          : "—";
      });
      this.shadowRoot.querySelectorAll("[data-consent]").forEach((b) => {
        const k = b.dataset.consent,
          on = state(k) === "on";
        b.disabled =
          !!this.acBusy ||
          !["on", "off"].includes(state(k)) ||
          (!on && !online);
        b.setAttribute("aria-pressed", String(on));
        b.dataset.value = on ? "ON" : state(k) === "off" ? "OFF" : "—";
      });
    }
    setupManagement() {
      const $ = this.$;
      this.manageEx = false;
      $("manageA").onclick = () => {
        this.manageEx = false;
        this.refresh();
      };
      $("manageB").onclick = () => {
        this.manageEx = true;
        this.refresh();
      };
      this.shadowRoot.querySelectorAll("[data-managed]").forEach(
        (b) =>
          (b.onclick = () => {
            const id = b.dataset.id;
            if (id)
              this.dispatchEvent(
                new CustomEvent("hass-more-info", {
                  detail: { entityId: id },
                  bubbles: true,
                  composed: true,
                }),
              );
          }),
      );
      this.shadowRoot.querySelectorAll("[data-reset]").forEach(
        (b) =>
          (b.onclick = async () => {
            const id = b.dataset.id;
            if (
              !id ||
              !window.confirm(
                this.zoneName +
                  " · " +
                  b.textContent +
                  "? Il contatore verrà azzerato.",
              )
            )
              return;
            $("manageError").textContent = "";
            try {
              await this.h.callService("button", "press", { entity_id: id });
            } catch (e) {
              $("manageError").textContent = e.message || "Errore";
            }
          }),
      );
    }
    management() {
      if (this.tab !== 5) return;
      const $ = this.$;
      if (!this.ex) this.manageEx = false;
      const map = this.manageEx ? this.ex : this.map;
      const labels = { ...map, ...managementIds(map) },
        st = (k) => this.h.states[labels[k]]?.state;
      $("manageA").textContent = this.cfg.title || "Doppio flusso";
      $("manageB").hidden = !this.ex;
      $("manageB").textContent = $("exName").textContent;
      this.zoneName = $(this.manageEx ? "manageB" : "manageA").textContent;
      $("manageA").setAttribute("aria-pressed", String(!this.manageEx));
      $("manageB").setAttribute("aria-pressed", String(this.manageEx));
      $("maintenanceNote").textContent =
        st("service") || "Aggiorna VMC Smart alla versione 3.3.0";
      const common = st("custom") !== "on";
      this.shadowRoot
        .querySelectorAll("[data-managed],[data-reset]")
        .forEach((b) => {
          let k = b.dataset.managed || b.dataset.reset;
          if (
            common &&
            b.closest(".schedule") &&
            labels[k]?.startsWith("time.")
          )
            k = k.startsWith("a") ? "start" : "end";
          const id = labels[k],
            v = st(k);
          b.dataset.id = id || "";
          b.disabled = !this.h.states[id] || v === "unavailable";
          if (b.dataset.reset) return;
          const label =
            v === "on"
              ? "Attivo"
              : v === "off"
                ? k === "custom"
                  ? "Fascia comune"
                  : "Base"
                : !v || v === "unknown" || v === "unavailable"
                  ? "—"
                  : Number.isFinite(+v)
                    ? this.fmt(+v, 3)
                    : v.replace(/^(\d\d:\d\d):00$/, "$1");
          b.querySelector("strong").textContent = label;
          if (id?.startsWith("switch."))
            b.setAttribute("aria-pressed", String(v === "on"));
          b.title =
            common && id?.startsWith("time.")
              ? "Fascia comune a tutti i giorni"
              : id;
        });
    }
    connectedCallback() {
      this.clock();
      clearInterval(this.clockId);
      this.clockId = setInterval(() => this.clock(), 1000);
      if (this.tab === 3) this.loadHistory();
    }
    disconnectedCallback() {
      clearInterval(this.clockId);
      this.req = null;
    }

    findExtract() {
      const cfg = this.cfg,
        states = this.h.states;
      let p = cfg.extract_prefix;
      const valid = (x) => x?.attributes?.vmc_zone === "extract";
      if (!p) {
        const candidates = Object.keys(states).filter(
          (k) =>
            k.startsWith("select.") &&
            k.endsWith("_programma") &&
            valid(states[k]),
        );
        if (candidates.length === 1) p = candidates[0].slice(7, -10);
      }
      if (!p || !valid(states[`select.${p}_programma`])) return null;
      const map = {};
      for (let k of [
        "mode",
        "boost",
        "t0",
        "h0",
        "a0",
        "d0",
        "hours0",
        "manual",
        "low",
        "day",
        "start",
        "end",
        "status",
        "level0",
        "volume",
        "flow",
        "ach",
        "q0",
        "changes",
        "climate",
        "high",
        "temp",
        "rh",
        ...Array.from({ length: 10 }, (_, i) => "q0_" + (i + 1)),
      ]) {
        const [d, n] = (
          k === "level0" ? "sensor.livello_estrazione" : ids[k]
        ).split(".");
        map[k] = `${d}.${p}_${n}`;
      }
      map.run = "number." + p + "_minuti_accesa";
      map.pause = "number." + p + "_minuti_pausa";
      [
        "lunedi",
        "martedi",
        "mercoledi",
        "giovedi",
        "venerdi",
        "sabato",
        "domenica",
      ].forEach((d, i) => (map["day" + i] = "switch." + p + "_" + d));
      return map;
    }
    exClock() {
      if (!this.ex) return;
      const b = this.h.states[this.ex.boost],
        sec = Math.max(
          0,
          Math.ceil(Number(b?.attributes?.boost_end_epoch) - Date.now() / 1000),
        );
      this.$("exBoost").textContent =
        b?.state === "on"
          ? "Boost · " +
            (Number.isFinite(sec)
              ? Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0")
              : "attivo")
          : "Boost · 15 min";
    }
    async exSend(key, val) {
      if (!this.ex || this.exBusy) return;
      const zone = this.ex,
        st = this.h.states[zone.mode];
      if (
        st?.attributes?.vmc_zone !== "extract" ||
        !st.attributes.options?.includes(st.state)
      )
        return;
      const label = this.$("exName").textContent;
      if (
        key === "mode" &&
        (st.state === val ||
          !st.attributes.options.includes(val) ||
          !window.confirm(
            `${label} · ${val}? ${val === "Monitor" ? "Il motore mantiene lo stato attuale." : "Il comando riguarda solo l'estrattore."}`,
          ))
      )
        return;
      if (
        key === "boost" &&
        val &&
        !window.confirm(`${label} · Boost al livello 10 per 15 minuti?`)
      )
        return;
      if (key === "manual" && (!Number.isInteger(val) || val < 1 || val > 10))
        return;
      const [service, data] =
        key === "mode"
          ? ["select_option", { option: val }]
          : key === "boost"
            ? [val ? "turn_on" : "turn_off", {}]
            : ["set_value", { value: val }];
      this.exBusy = true;
      this.$("exError").textContent = "";
      this.refresh();
      try {
        await this.h.callService(zone[key].split(".")[0], service, {
          ...data,
          entity_id: zone[key],
        });
      } catch (e) {
        this.$("exError").textContent = e.message || "Errore comando";
      } finally {
        this.exBusy = false;
        this.refresh();
      }
    }
    refreshExtract() {
      const $ = this.$,
        btn = this.shadowRoot.querySelector('[data-tab="4"]');
      btn.hidden = !this.ex;
      if (!this.ex) {
        if (this.tab === 4) this.tab = 0;
        return;
      }
      const obj = (k) => this.h.states[this.ex[k]],
        s = (k) => obj(k)?.state,
        num = (k) => (Number.isFinite(+s(k)) ? +s(k) : null);
      const mode = s("mode"),
        lv = num("level0"),
        name =
          this.cfg.extract_title ||
          obj("mode")?.attributes?.friendly_name?.replace(/ programma$/i, "") ||
          "Estrazione";
      btn.textContent = name;
      $("exName").textContent = name;
      $("exStatus").textContent = s("status") || "Stato assente";
      $("exMode").textContent = mode || "—";
      $("exLevel").textContent = lv == null ? "—" : lv + " / 10";
      $("exFlow").textContent = this.fmt(num("q0")) + " m³/h";
      $("exAch").textContent = this.fmt(num("changes"), 2) + " ACH";
      $("exDemand").textContent = s("climate") || "—";
      $("exHint").textContent =
        num("volume") > 0 && num("flow") > 0
          ? "Stima totale di estrazione. La quota di aria esterna è sconosciuta."
          : "Imposta volume e portata in Monitor per abilitare ACH.";
      $("exHours").textContent = this.fmt(num("hours0"), 2) + " h oggi";
      $("exSide").classList.toggle(
        "running",
        lv > 0 && this.cfg.animate !== false,
      );
      $("exSide").style.setProperty("--speed", `${3.2 - 0.245 * (lv || 0)}s`);
      $("exArc").setAttribute("stroke-dasharray", `${10 * (lv || 0)} 100`);
      for (const [k, u] of Object.entries({
        t0: " °C",
        h0: " %",
        a0: " g/m³",
        d0: " °C",
      }))
        $("ex" + k).textContent = this.fmt(num(k)) + u;
      const ready =
        !this.exBusy && obj("mode")?.attributes?.options?.includes(mode);
      this.shadowRoot.querySelectorAll("[data-exmode]").forEach((b) => {
        b.hidden = !obj("mode")?.attributes?.options?.includes(
          b.dataset.exmode,
        );
        b.disabled =
          !ready ||
          (b.dataset.exmode === "ACH" &&
            !(num("volume") > 0 && num("flow") > 0));
        b.setAttribute("aria-pressed", String(mode === b.dataset.exmode));
      });
      $("exBoost").disabled =
        !ready ||
        ["Spenta", "Monitor"].includes(mode) ||
        !["on", "off"].includes(s("boost"));
      $("exBoost").setAttribute("aria-pressed", String(s("boost") === "on"));
      this.exClock();
      const sl = $("exManual");
      sl.disabled = !ready || num("manual") == null;
      if (!this.exDrag) {
        sl.value = num("manual") || 1;
        $("exVal").textContent = this.fmt(num("manual"));
      }
      this.shadowRoot.querySelectorAll("[data-exinfo]").forEach((b) => {
        const k = b.dataset.exinfo;
        b.disabled =
          !obj(k) ||
          (mode !== "Monitor" &&
            (["volume", "flow"].includes(k) || k.startsWith("q0_")));
        b.querySelector("b").textContent = (
          s(k) === "on" ? "Attivo" : s(k) === "off" ? "Base" : s(k) || "—"
        ).replace(/^(\d\d:\d\d):00$/, "$1");
      });
    }

    airClock() {
      const $ = this.$, item = this.h.states[this.map.renewal];
      $("airPanel").hidden = !item;
      if (!item) return;
      const a = item.attributes || {}, running = item.state === "on";
      const elapsed = running ? Math.max(0, Math.floor((Date.now()-Date.parse(item.last_updated))/1000)||0) : 0;
      const duration = (sec, offset=0) => {
        if (sec == null || elapsed > 60) return "—";
        const t = Math.max(0,sec-offset);
        return Math.floor(t/60)+":"+String(t%60).padStart(2,"0");
      };
      $("airTime").textContent = "1 volume · "+duration(a.one)+" min:s";
      $("airBar").value = a.percent || 0;
      $("airState").textContent = (elapsed>60?"In attesa di dati":a.status||"Non disponibile")+" · "+this.fmt(a.percent||0)+"%";
      $("airEta").textContent = (running?"Residuo":"Nuovo ciclo alla portata attuale")+" · 95% "+duration(a.to95,elapsed)+" · 99% "+duration(a.to99,elapsed);
      $("renewal").textContent = running?"Annulla ricambio":"Ricambio rapido · 99%";
      $("renewal").disabled = !!this.busy || !this.good("renewal") || !this.good("mode") ||
        (!running && (["Monitor","Spenta"].includes(this.state("mode")) || this.state("boost")==="on" || a.rate==null));
    }

    clock() {
      if (!this.h || !this.$) return;
      this.airClock();
      if(this.homeEnabled && this.tab===0 && this.pfMinute!==Math.floor(Date.now()/60000)) this.refreshProfileHome();
      this.exClock();
      const active = this.state("boost") === "on",
        end = Number(
          this.h.states[this.map.boost]?.attributes?.boost_end_epoch,
        );
      let sec = Math.max(0, Math.ceil(end - Date.now() / 1000));
      const label = active
        ? end
          ? "Boost · " +
            Math.floor(sec / 60) +
            ":" +
            String(sec % 60).padStart(2, "0")
          : "Boost attivo"
        : "Boost · 15 min";
      if (this.$("boost").textContent !== label)
        this.$("boost").textContent = label;
      if (this.tab === 4 && this.$("exHistory").open && !document.hidden)
        this.exLoad();
      if (
        this.tab === 3 &&
        Date.now() - (this.loaded || 0) > 300000 &&
        !document.hidden
      )
        this.loadHistory();
    }
    async exLoad(force = false) {
      if (
        !this.ex ||
        !this.h ||
        !this.$ ||
        this.exReq ||
        (!force && Date.now() - (this.exLoaded || 0) < 300000)
      )
        return;
      const token = (this.exReq = {}),
        end = Date.now(),
        start = end - 86400000;
      const sets = [
        ["Temperatura · °C", "t0", "Interno"],
        ["Umidità · %", "h0", "Interno"],
        ["Livello", "level0", "Estrattore"],
        ["Portata · m³/h", "q0", "Stima totale"],
        ["ACH equivalenti", "changes", "Stima", "ach", "Obiettivo"],
        ["Umidità assoluta · g/m³", "a0", "Interno"],
      ];
      const keys = sets
        .flatMap((s) => [s[1], s[3]])
        .filter((k) => k && this.h.states[this.ex[k]]);
      const note = this.$("exPeriod");
      note.textContent = "Caricamento…";
      try {
        if (!keys.length) throw Error();
        const query = new URLSearchParams({
          filter_entity_id: keys.map((k) => this.ex[k]).join(","),
          end_time: new Date(end).toISOString(),
          minimal_response: "1",
          no_attributes: "1",
          significant_changes_only: "0",
        });
        const rows = await this.h.callApi(
          "GET",
          "history/period/" + new Date(start).toISOString() + "?" + query,
        );
        if (this.exReq !== token) return;
        const time = (x) =>
          new Date(x).toLocaleTimeString("it-IT", {
            hour: "2-digit",
            minute: "2-digit",
          });
        const data = {};
        for (const series of rows) {
          if (!series.length) continue;
          data[series[0].entity_id] = series
            .map((s) => [
              Math.max(
                0,
                Math.min(
                  1,
                  (Date.parse(s.last_changed || s.last_updated) - start) /
                    86400000,
                ),
              ),
              Number(s.state),
            ])
            .filter((d) => Number.isFinite(d[0]));
        }
        this.$("exCharts").innerHTML = sets
          .map(([title, a, la, b, lb]) => {
            const lines = [data[this.ex[a]] || [], data[this.ex[b]] || []];
            let lo = Infinity,
              hi = -Infinity;
            for (const line of lines)
              for (const [, v] of line)
                if (Number.isFinite(v)) {
                  lo = Math.min(lo, v);
                  hi = Math.max(hi, v);
                }
            if (lo === Infinity)
              return `<div class="plot">${title}<p>Nessun dato registrato</p></div>`;
            const pad = hi === lo ? 1 : (hi - lo) * 0.1;
            hi += pad;
            lo -= pad;
            const chart = lines
              .map((l, i) => {
                let path = "",
                  last = null;
                for (const [x, v] of l) {
                  const px = (x * 342 + 44).toFixed(2);
                  if (last !== null) path += "H" + px;
                  if (!Number.isFinite(v)) {
                    last = null;
                    continue;
                  }
                  const y = (8 + (92 * (hi - v)) / (hi - lo)).toFixed(2);
                  path += (last === null ? "M" + px + " " : "V") + y;
                  last = y;
                }
                if (last !== null) path += "H386";
                return `<path d="${path}" fill="none" stroke="var(--${i ? "amber" : "sky"})" stroke-width="2" ${i ? 'stroke-dasharray="5 3"' : ""}/>`;
              })
              .join("");
            return `<div class="plot"><b>${title}</b><div class="legend"><span style="color:var(--sky)">━ ${la}</span>${lb ? '<span style="color:var(--amber)">┅ ' + lb + "</span>" : ""}</div><svg viewBox="0 0 390 120" role="img" aria-label="${title}">${[0, 0.5, 1].map((t) => `<path d="M44 ${8 + 92 * t}H386" stroke="var(--line)"/><text x="39" text-anchor="end" y="${12 + 92 * t}" font-size="11" fill="var(--dim)">${this.fmt(hi - t * (hi - lo))}</text>`).join("")}${chart}${[0, 0.25, 0.5, 0.75, 1].map((t) => `<text x="${44 + 342 * t}" y="118" text-anchor="${t === 0 ? "start" : t === 1 ? "end" : "middle"}" font-size="11" fill="var(--dim)">${time(start + t * 86400000)}</text>`).join("")}</svg></div>`;
          })
          .join("");
        note.textContent = "Ultime 24 ore · " + time(start) + " – " + time(end);
      } catch {
        if (this.exReq === token) {
          note.textContent =
            "Storico non disponibile. Verifica Recorder e permessi.";
          this.$("exCharts").replaceChildren();
        }
      } finally {
        if (this.exReq === token) {
          this.exReq = null;
          this.exLoaded = Date.now();
        }
      }
    }
    async loadHistory(force = false) {
      if (
        !this.h ||
        !this.$ ||
        this.req ||
        (!force && Date.now() - (this.loaded || 0) < 300000)
      )
        return;
      const token = (this.req = {}),
        end = Date.now(),
        start = end - 86400000;
      const sets = [
        ["Ricambi · ACH", "changes", "Stimati", "ach", "Obiettivo"],
        ["Portate · m³/h", "q1", "Immissione", "q0", "Estrazione"],
        ["Temperatura · °C", "t1", "Esterno", "t0", "Interno"],
        ["Umidità relativa · %", "h1", "Esterno", "h0", "Interno"],
        ["Umidità assoluta · g/m³", "a1", "Esterno", "a0", "Interno"],
        ["Dispersione · W", "power", "Stimata"],
      ];
      const keys = sets
        .flatMap((s) => [s[1], s[3]])
        .filter((k) => k && this.h.states[this.map[k]]);
      const note = this.$("period");
      note.textContent = "Caricamento…";
      try {
        if (!keys.length) throw Error();
        const query = new URLSearchParams({
          filter_entity_id: keys.map((k) => this.map[k]).join(","),
          end_time: new Date(end).toISOString(),
          minimal_response: "1",
          no_attributes: "1",
          significant_changes_only: "0",
        });
        const rows = await this.h.callApi(
          "GET",
          "history/period/" + new Date(start).toISOString() + "?" + query,
        );
        if (this.req !== token) return;
        const time = (x) =>
          new Date(x).toLocaleTimeString("it-IT", {
            hour: "2-digit",
            minute: "2-digit",
          });
        const data = {};
        for (const series of rows) {
          if (!series.length) continue;
          data[series[0].entity_id] = series
            .map((s) => [
              Math.max(
                0,
                Math.min(
                  1,
                  (Date.parse(s.last_changed || s.last_updated) - start) /
                    86400000,
                ),
              ),
              Number(s.state),
            ])
            .filter((d) => Number.isFinite(d[0]));
        }
        this.$("charts").innerHTML = sets
          .map(([title, a, la, b, lb]) => {
            const lines = [data[this.map[a]] || [], data[this.map[b]] || []];
            let lo = Infinity,
              hi = -Infinity;
            for (const line of lines)
              for (const [, v] of line)
                if (Number.isFinite(v)) {
                  lo = Math.min(lo, v);
                  hi = Math.max(hi, v);
                }
            if (lo === Infinity)
              return `<div class="plot">${title}<p>Nessun dato registrato</p></div>`;
            const pad = hi === lo ? 1 : (hi - lo) * 0.1;
            hi += pad;
            lo -= pad;
            const chart = lines
              .map((l, i) => {
                let path = "",
                  last = null;
                for (const [x, v] of l) {
                  const px = (x * 342 + 44).toFixed(2);
                  if (last !== null) path += "H" + px;
                  if (!Number.isFinite(v)) {
                    last = null;
                    continue;
                  }
                  const y = (8 + (92 * (hi - v)) / (hi - lo)).toFixed(2);
                  path += (last === null ? "M" + px + " " : "V") + y;
                  last = y;
                }
                if (last !== null) path += "H386";
                return `<path d="${path}" fill="none" stroke="var(--${i ? "amber" : "sky"})" stroke-width="2" ${i ? 'stroke-dasharray="5 3"' : ""}/>`;
              })
              .join("");
            return `<div class="plot"><b>${title}</b><div class="legend"><span style="color:var(--sky)">━ ${la}</span>${lb ? '<span style="color:var(--amber)">┅ ' + lb + "</span>" : ""}</div><svg viewBox="0 0 390 120" role="img" aria-label="${title}">${[0, 0.5, 1].map((t) => `<path d="M44 ${8 + 92 * t}H386" stroke="var(--line)"/><text x="39" text-anchor="end" y="${12 + 92 * t}" font-size="11" fill="var(--dim)">${this.fmt(hi - t * (hi - lo))}</text>`).join("")}${chart}${[0, 0.25, 0.5, 0.75, 1].map((t) => `<text x="${44 + 342 * t}" y="118" text-anchor="${t === 0 ? "start" : t === 1 ? "end" : "middle"}" font-size="11" fill="var(--dim)">${time(start + t * 86400000)}</text>`).join("")}</svg></div>`;
          })
          .join("");
        note.textContent = "Ultime 24 ore · " + time(start) + " – " + time(end);
      } catch {
        if (this.req === token) {
          note.textContent =
            "Storico non disponibile. Verifica Recorder e permessi.";
          this.$("charts").replaceChildren();
        }
      } finally {
        if (this.req === token) {
          this.req = null;
          this.loaded = Date.now();
        }
      }
    }
    setConfig(c) {
      this.req = null;
      this.loaded = 0;
      if (!/^[a-z0-9_]+$/.test(c.prefix || "vmc"))
        throw Error("Usa il prefisso degli ID in minuscolo");
      this.achKey=null; this.homeEnabled=null; this.pickerKey=null;
      this.draft=null; this.pfSignature=null;
      this.cfg = c;
      this.exReq = null;
      this.exLoaded = 0;
      this.ex = null;
      this.map = {};
      this.sig = null;
      this.tab = 0;
      for (const [k, s] of Object.entries(ids)) {
        let [domain, name] = s.split(".");
        let id = c.entities?.[k] || `${domain}.${c.prefix || "vmc"}_${name}`;
        if (!new RegExp(`^${domain}\\.[a-z0-9_]+$`).test(id))
          throw Error("Entità non valida: " + k);
        this.map[k] = id;
      }
      const root = this.shadowRoot;
      root.innerHTML = `<style>${css}</style><ha-card><main><header><div style="display:flex;align-items:center;gap:8px;min-width:0"><img width="36" height="36" alt="" src="${logo}"><div style="min-width:0"><div class="caps">VMC SMART &nbsp; / &nbsp; CLIMA</div><h2 id="title"></h2></div></div><div class="badge" id="badge"></div></header>
<nav>${tabs.map((t, i) => `<button data-tab="${i}">${t}</button>`).join("")}</nav>
<div class="warn" role="alert" id="err"></div>
<section id="tab0"><div class="plant"><div class="system">${fan(1, "Immissione", "sky")}<div class="center">${svg(ring("achArc", 44, 4) + '<g id="marker"><path d="M50 40m0 -39v10" stroke="var(--amber)" stroke-width="2.6" stroke-linecap="round"/><circle cx="50" cy="6" r="2" fill="var(--amber)"/></g>')}<div><span class="caps">ACH stimati</span><b id="changes"></b><small id="target"></small></div></div>${fan(0, "Estrazione", "amber")}</div>
<div class="commands">
<div id="pfHome" hidden>
<div class="caps" id="pfHomeType"></div>
<strong id="pfHomeName"></strong>
<small id="pfHomeReason"></small>
<div id="pfHomeMode"></div>
<div id="pfHomeNext"></div>
<div id="pfHomeControls">
<select id="pfPicker" aria-label="Attiva profilo"></select>
<div class="pfGrid"><button id="pfAuto">Auto profili</button><button id="pfOff">Disattiva profili</button></div>
</div>
<button id="pfManage">Gestisci profili</button>
<div role="alert" id="pfHomeError"></div>
</div>
<button id="pfSummary" aria-controls="pfAdvanced" aria-expanded="false" hidden>Regolazione avanzata</button><div id="pfAdvanced">
<small id="pfWarning" hidden>Cambiare programma o obiettivo disattiva i profili.</small>
<label class="line">Programma<select id="mode">${modeList.map((m) => `<option>${m}</option>`).join("")}</select></label>
<div class="quick">${modeList.map((m) => `<button data-mode="${m}">${m}</button>`).join("")}</div><div id="setpoint"><label class="between" style="margin-top:12px" for="slider"><span id="label"></span><output id="out"></output></label><input id="slider" type="range"></div></div><small style="white-space:pre-line" id="achPreview" aria-live="polite"></small>
<div class="duo" style="margin-top:10px"><button id="boost">Boost · 15 min</button><button id="cool">Free cooling</button></div>
<div id="airPanel" hidden style="margin-top:14px;border-top:1px solid currentColor;padding-top:10px">
<div class="caps">RICAMBIO ARIA · STIMA</div>
<div id="airTime" style="margin:6px 0"></div>
<progress id="airBar" max="100" value="0" aria-label="Aria rinnovata stimata" style="width:100%;accent-color:#16bfa4"></progress>
<div id="airState"></div>
<div id="airEta" style="font-variant-numeric:tabular-nums;margin:6px 0"></div>
<button id="renewal" style="width:100%">Ricambio rapido</button>
<small>Miscelazione ideale · portate stimate · nessuna garanzia sanitaria</small></div></div>
</div><div class="ctrl"><div id="context"><span>Stagione · <b id="seasonText"></b></span><span>Richiesta · <b id="requestText"></b></span></div><div class="duo">${climate(1, "Esterno")}${climate(0, "Interno")}</div>
<div class="delta">${["Δ T · °C", "Δ UR · punti", "Δ Ass. · g/m³"].map((x, i) => `<div><small>${x}</small><b id="delta${i}"></b></div>`).join("")}</div><small style="margin-top:5px;text-align:center">Interno meno esterno</small>
<div class="meta"><span>Dispersione · <strong id="power"></strong></span><span>Oggi · <strong id="energy"></strong></span></div>
</div></section>
<section id="tab1"><div>${group("Programmazione", [
        ["start", "Inizio"],
        ["end", "Fine"],
        ["low", "Minimo"],
        ["day", "Livello in fascia"],
        ["high", "Massimo"],
        ["manual", "Livello manuale"],
      ])}${group("Climatizzatore · obiettivi", [
        ["winterTarget", "Inverno · riscaldamento"],
        ["summerTarget", "Estate · raffrescamento"],
      ])}<small>Usati dal controllo automatico dello split secondo i permessi in Clima.</small></div><div>${group("Ventilazione", [
        ["rh", "Umidità obiettivo"],
        ["temp", "Free cooling · estate"],
        ["season", "Stagione"],
        ["season_now", "Stagione attiva"],
        ["climate", "Richiesta"],
        ["ach", "Obiettivo ACH"],
      ])}${group("Oggi", [
        ["hours1", "Ore immissione"],
        ["hours0", "Ore estrazione"],
      ])}</div></section>
<section id="tab2"><style>
#ductPanel .curveRow{display:grid;grid-template-columns:30px 1fr 1fr 54px;gap:6px;align-items:center;padding:5px 0;border-bottom:1px solid var(--line);font-size:13px;font-variant-numeric:tabular-nums}
#ductPanel .curveRow>div{min-width:0}
#ductPanel button{width:100%;margin:5px 0}
#ductPanel small{display:block;line-height:1.45}
#ductPanel .caps{padding-top:10px}
#calcFlow,#meterAdd{background:var(--mint);color:#092a30;font-weight:700}
#caMsg,#meterPreview{color:var(--amber);overflow-wrap:anywhere}
#ductPanel{border:1px solid var(--line);border-radius:16px;padding:12px;overflow-wrap:anywhere}
#ductPanel label{display:grid;gap:4px;font-size:12px;margin:6px 0;min-width:0}
#ductPanel input:not([type=checkbox]),#ductPanel select{width:100%;min-width:0;box-sizing:border-box;padding:8px;color:var(--ink);background:#8881;border:1px solid var(--line);border-radius:10px}
#ductPanel option{background:Canvas;color:CanvasText}
#ductPanel button{min-width:0;padding:9px 3px;white-space:normal}
#ductPanel .estimate{white-space:pre-line;background:#8881;border-radius:12px;padding:10px;margin:8px 0;font-size:13px;line-height:1.55}
#ductPanel .caps{margin:8px 0;color:var(--mint)}
</style>
<div id="ductPanel"><div id="caPanel" hidden><div>
<div class="caps">1 · PROFILO DI PARTENZA</div>
<strong id="caActive"></strong>
<label>Carica nella bozza<select id="caSelect"></select></label>
<div class="pfGrid"><label>Portata libera · m³/h<input id="ca_flow" type="number" min="1" max="5000" step="1" required></label><label>Volume · m³<input id="ca_volume" type="number" min="1" max="5000" step="0.1" required></label></div>
<div class="caps">2 · GENERA LE PORTATE</div>
<div class="pfGrid"><button id="simBtn" aria-pressed="true">Simulazione</button><button id="measureBtn" aria-pressed="false">Anemometro</button></div>
<div class="pfGrid">${[1,0].map(j=>`<label>Ø interno ${j?"imm.":"estr."} · mm<input id="ductd${j}" type="number" min="10" max="2000" step="any"></label>`).join("")}</div>
<div id="simBox">
<button id="ductPreset">Carica esempio FA150 · 689 m³/h</button>
<small>Scenario di prova. Pressione, resistenza del filtro, coefficienti e velocità dei livelli sono ipotesi, non dati certificati Brogachy.</small>
<div class="pfGrid">${[1,0].map(j=>`<div><strong>${j?"Immissione":"Estrazione"}</strong>
<label>Tubo · m<input id="ductl${j}" type="number" min="0" max="500" step="any"></label>
<label>Curve a 45°<input id="ductelbows${j}" type="number" min="0" max="100"></label>
<label>ΣK altri raccordi<input id="ductk${j}" type="number" min="0" max="1000" step="any"></label></div>`).join("")}</div>
<div class="pfGrid"><label>Pressione a portata zero · Pa<input type="number" id="pressure" min="1" max="5000" step="any"></label><label>K di ogni curva<input type="number" id="bend" min="0" max="20" step="any"></label></div>
<label style="display:block"><input id="ductHEPA" type="checkbox"> Filtro in immissione</label>
<div class="pfGrid" id="filterFields"><label>Perdita filtro · Pa<input type="number" id="filterPa" min="0" max="5000" step="any"></label><label>Alla portata · m³/h<input type="number" id="filterQ" min="1" max="5000" step="any"></label></div>
<small>Modello parabolico, velocità 10–100%, filtro quadratico. Verifica le ipotesi prima dell’uso.</small>
<button id="calcFlow">Calcola e compila le portate</button>
</div>
<div id="measureBox" hidden>
<div class="pfGrid"><label>Livello misurato<select id="ductLevel">${Array.from({length:10},(_,i)=>`<option>${i+1}</option>`).join("")}</select></label>
<label>Unità<select id="meterUnit"><option value="ms">m/s</option><option value="flow">m³/h</option></select></label></div>
<small>Usa la velocità media sulla sezione libera del tubo. Seleziona il livello realmente in funzione. La scheda non muove le ventole.</small>
<div class="pfGrid">${[1,0].map(j=>`<label>${j?"Immissione":"Estrazione"}<input type="number" id="meter${j}" min="0" step="any"></label>`).join("")}</div>
<div id="meterPreview" role="status"></div><button id="meterAdd">Inserisci nella tabella</button>
</div>
<div role="status" id="caMsg"></div>
</div><div><div class="caps">3 · PORTATE DELLA BOZZA · m³/h</div>
<div class="estimate" id="caEstimate" role="status"></div>
<small>Le misure e i valori manuali prevalgono. Inserisci 0 per liberare un punto e usare la stima lineare.</small>
<div class="curveRow"><b>Liv.</b><b>Imm.</b><b>Estr.</b><b>ACH</b></div>
<div id="caPoints"></div>
<button id="clearFlow">Azzera portate della bozza</button>
<div id="caActions">
<div class="caps">4 · SALVA E APPLICA</div>
<label>Nome della copia<input id="caName" maxlength="60" placeholder="Es. FA150 con filtro nuovo"></label>
<div class="pfGrid"><button id="ca_save">Salva copia in HA</button><button id="ca_apply">Applica profilo</button></div>
<button id="ca_delete">Elimina copia</button></div>
<small>Solo Applica profilo cambia la regolazione. Le stime non attestano i ricambi effettivi dell’ambulatorio.</small>
</div></div><small id="caLegacy" hidden>Aggiorna VMC Smart alla 4.2 per generare e salvare le portate.</small></div>
<details><summary>Taratura attiva e comandi avanzati</summary>
<div id="achTable"></div><p class="warn">Seleziona Monitor prima di tarare. Zero usa la stima lineare. Inserisci le portate misurate in ordine crescente.</p>${group(
        "Impianto",
        [
          ["volume", "Volume"],
          ["flow", "Portata nominale"],
          ["trim", "Correzione immissione"],
          ["calibration", "Livelli inseriti / 20"],
        ],
      )}${group(
        "Portate per livello",
        Array.from({ length: 10 }, (_, i) => [
          [`q1_${i + 1}`, `Immissione ${i + 1}`],
          [`q0_${i + 1}`, `Estrazione ${i + 1}`],
        ]).flat(),
      )}</details></section>
<section id="tab3"><div class="between"><small id="period"></small><button id="reload">Aggiorna</button></div><div id="charts"></div></section><section id="tab4"><header><div><div class="caps">Solo estrazione</div><h2 id="exName"></h2></div><div class="badge" id="exMode"></div></header>
<div class="extract"><div>
<div class="extractTop">
${fan(0, "Estrattore", "amber").replace('id="side0"', 'id="exSide"').replace('id="arc0"', 'id="exArc"').replace('id="q0"', 'id="exHours"').replace('id="level0"', 'id="exLevel"').replaceAll("metal0", "metalEx").replaceAll("fin0", "finEx").replaceAll("hub0", "hubEx").replace("<small>m³/h stimati</small>", "")}
<div class="exRead">${[
        ["t0", "Temperatura"],
        ["h0", "Umidità"],
        ["a0", "Assoluta"],
        ["d0", "Rugiada"],
      ]
        .map(
          ([k, label]) =>
            `<div class="box"><small>${label}</small><b id="ex${k}"></b></div>`,
        )
        .join("")}</div></div>
<div class="details"><div class="box"><small>Estrazione stimata</small><strong id="exFlow"></strong></div><div class="box"><small>Ricambi equivalenti</small><strong id="exAch"></strong></div></div>
<small id="exHint"></small><p>Richiesta · <b id="exDemand"></b></p>
<div class="line"><span id="exStatus"></span><button id="exBoost"></button></div>
</div><div><div class="caps">Programma indipendente</div>
<div class="quick">${["Monitor", "Manuale", "Orario", "Base", "Automatica", "Umidità", "Temperatura", "ACH", "Intermittente", "Spenta"].map((m) => `<button data-exmode="${m}">${m}</button>`).join("")}</div>
<div class="line"><label for="exManual">Livello manuale</label><output id="exVal"></output></div><input id="exManual" type="range" min="1" max="10" step="1">
<div class="details">${[
        ["start", "Inizio"],
        ["end", "Fine"],
        ["day", "Livello in fascia"],
        ["low", "Livello base"],
      ]
        .map(
          ([k, t]) =>
            `<button data-exinfo="${k}"><small>${t}</small><b></b></button>`,
        )
        .join("")}</div>
<small>Orario usa il livello base fuori fascia. Monitor lascia invariato il motore. Spenta richiede l’arresto.</small><div class="warn" id="exError" role="alert"></div></div></div>
<p class="warn">Le soglie usano la sonda locale. La temperatura e l’umidità dell’aria di reintegro non sono misurate.</p><div class="extractFolds">
${[
  [
    "Regolazione e cicli",
    [
      ["volume", "Volume totale · m³"],
      ["flow", "Portata nominale · m³/h"],
      ["ach", "Obiettivo ACH"],
      ["high", "Massimo automatico"],
      ["temp", "Temperatura · °C"],
      ["rh", "Umidità · %"],
      ["run", "Accesa · min"],
      ["pause", "Pausa · min"],
    ],
  ],
  [
    "Settimana · fascia attiva o base",
    [
      "Lunedì",
      "Martedì",
      "Mercoledì",
      "Giovedì",
      "Venerdì",
      "Sabato",
      "Domenica",
    ].map((n, i) => ["day" + i, n]),
  ],
  [
    "Taratura · m³/h",
    Array.from({ length: 10 }, (_, i) => [
      "q0_" + (i + 1),
      "Livello " + (i + 1),
    ]),
  ],
]
  .map(
    ([title, list]) =>
      `<details class="fold"><summary>${title}</summary><div class="details">${list.map(([k, t]) => `<button data-exinfo="${k}"><small>${t}</small><b></b></button>`).join("")}</div></details>`,
  )
  .join("")}
<details class="fold" id="exHistory"><summary>Storico · ultime 24 ore</summary><small id="exPeriod"></small><div id="exCharts"></div></details></div></section>
${managePanel}${splitPanel}
<style>
@container(min-width:740px){
  main{padding:14px 18px 12px}
  main>header{margin-bottom:6px}
  main>nav{max-width:none}
  #tab0{grid-template-columns:minmax(0,1.04fr) minmax(0,1fr);grid-template-rows:min-content 1fr;align-items:start;gap:0 18px;margin-top:12px}
  #tab0 .plant{display:contents}
  #tab0 .system{grid-area:1/1;padding:0 0 6px}
  #tab0 .center{max-width:198px}
  #tab0 .center b{font-size:clamp(28px,3.2cqw,39px)}
  #tab0 .side svg{width:62%;max-width:110px;margin:4px auto}
  #tab0 .ctrl{grid-area:2/1;margin:0}
  #tab0 .commands{grid-area:1/2/3/3;border-left:1px solid var(--line);padding-left:18px;min-width:0;align-self:stretch}
  #tab0 #context{margin:0 0 8px;padding:7px 0;gap:8px;flex-wrap:wrap}
  #tab0 .box{padding:9px 12px}
  #tab0 .box .line{margin:5px 0}
  #tab0 .box svg{width:clamp(36px,4cqw,46px)}
  #tab0 .box small{line-height:1.35}
  #tab0 .delta{margin-top:8px;padding:7px 0}
  #tab0 .meta{margin:8px 0 0}
  #tab0 .meta span{padding:9px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:3px}
  #tab0 .meta strong{margin:0;font-size:16px}
  #tab0 #pfHome{padding:11px 13px;gap:5px}
  #tab0 #pfHomeControls{gap:6px}
  #tab0 #pfHomeError:empty{display:none}
  #tab0 #pfSummary{margin-top:7px;padding:7px 0}
  #tab0 .commands :is(button,select){min-height:37px;padding:7px 8px}
  #tab0 #achPreview{display:block;margin-top:6px}
  #tab0 #airPanel{margin-top:10px!important;padding-top:9px!important;border-color:var(--line)!important;display:grid;grid-template-columns:1fr auto;gap:4px 8px;align-items:center}
  #tab0 #airTime{margin:0!important;font-size:12px}
  #tab0 #airBar,#tab0 #airState,#tab0 #airEta,#tab0 #renewal,#tab0 #airPanel small{grid-column:1/-1}
  #tab0 #airEta{margin:0 0 3px!important;font-size:13px}
  #tab0 #airPanel small{font-size:11px}
  #tab0 .quick{margin:8px 0}
  #tab0 #slider{margin:6px 0}
  ha-card #status{padding:8px 18px}
}
@container(min-width:1000px){
  #tab0 #pfHome{grid-template-columns:minmax(0,1fr) auto;align-items:center}
  #tab0 #pfManage{grid-area:1/2/3/3}
  #tab0 :is(#pfHomeReason,#pfHomeMode,#pfHomeNext,#pfHomeControls,#pfHomeError){grid-column:1/-1}
  #tab0 #pfHomeControls{grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);margin-top:4px}
  #tab0 #pfHomeControls button{font-size:13px}
  #tab0 #airState{grid-column:1}
  #tab0 #airEta{grid-column:1/-1}
  #tab0 #renewal{grid-area:3/2/4/3}
}
@container(min-width:1160px){
  main{display:grid;grid-template-columns:minmax(345px,1fr) minmax(0,2fr);gap:0 16px;align-items:center}
  main>header{margin:0}
  main>:not(header,nav){grid-column:1/-1}
}
#pfHome{display:grid;gap:8px;min-width:0;padding:14px;border:1px solid var(--line);border-left:4px solid var(--mint);border-radius:16px;background:#8881;overflow-wrap:anywhere}
#pfHomeName{font-size:1.2em}
#pfHomeNext{color:var(--mint);font-size:.92em}
#pfHomeControls{display:grid;gap:8px}
#pfHome button,#pfPicker{min-width:0;width:100%;white-space:normal}
#pfSummary{cursor:pointer;padding:12px 0}
#pfWarning,#pfHomeError{color:var(--amber)}
#pfAdvanced:not([hidden]){display:contents}
#pfSummary{width:100%;margin-top:10px}
#pfSummary::before{content:"+ "}
#pfSummary[aria-expanded="true"]::before{content:"− "}
#tab7,#pfList,.pfRow{display:grid;gap:10px;min-width:0;overflow-wrap:anywhere}
#tab7[hidden]{display:none}
.pfRow{border:1px solid var(--line);border-radius:16px;padding:12px}
.pfGrid,.pfActions,.pfDays{display:grid;gap:7px;grid-template-columns:repeat(2,minmax(0,1fr))}
.pfActions{grid-template-columns:repeat(3,minmax(0,1fr))}
.pfDays{grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}
#tab7 button{padding:9px 3px;white-space:normal;min-width:0}
#tab7 label{font-size:12px;color:var(--dim);display:grid;gap:4px;min-width:0}
#tab7 input,#tab7 select{width:100%;min-width:0;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:8px;color:var(--ink);background:#8881;min-height:40px}
#tab7 option{color:CanvasText;background:Canvas}
#pfError{color:var(--amber)}
#ductPanel input:not([type=checkbox]),#tab7 input:not([type=checkbox]){
  height:auto;min-height:36px;margin:0
}
#charts .legend{flex-wrap:wrap;gap:4px 12px}
#tab7{margin-top:12px}
@container(min-width:740px){
  main>section:not(#tab0){min-width:0}
  #tab1,#caPanel,.extract,.mg,.acGrid{
    display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;align-items:start
  }
  #tab1>div,#caPanel>div,.extract>div,.mg>div,.acGrid>div{min-width:0;overflow-wrap:anywhere}
  #tab1 .details{grid-template-columns:repeat(2,minmax(0,1fr))}
  #tab1 h3,#tab5 h3,#tab6 h3{margin:10px 0 5px}
  #tab1 .details,#tab4 .details,#tab5 .details,#tab6 .details{margin:6px 0;gap:6px}
  :is(#tab1,#tab4,#tab5,#tab6) :is(.details button,.box){padding:8px 10px}
  #ductPanel .caps{padding:0;margin:6px 0}
  #ductPanel .curveRow{padding:3px 0}
  #ductPanel label{margin:4px 0}
  #ductPanel button{margin:3px 0;min-height:38px}
  #ductPanel .estimate{padding:7px;line-height:1.35}
  #tab2>details{margin-top:10px}
  #charts{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:8px 0}
  #charts .plot{padding:10px 12px}
  #charts .plot svg{margin:6px 0 2px}
  #tab4{padding-top:10px}
  #tab4 header,.extractTop{margin-bottom:8px}
  #tab4 .fold{padding:10px;margin-top:7px}
  #tab4 .quick{margin:8px 0}
  #exManual{margin:5px 0}
  .zonepick,.acTop{margin:10px 0}
  .acGrid [data-consent]{margin-top:5px;padding-block:7px}
  #pfList:has(>.profileItem){grid-template-columns:repeat(auto-fit,minmax(300px,1fr))}
  #pfList>:not(.profileItem){grid-column:1/-1}
  .profileItem{display:flex;flex-direction:column;gap:7px}
  .profileItem .pfActions{margin-top:auto}
}
@container(min-width:1000px){
  #tab1 .details:has(>:nth-child(6)),#tab6 .details:has(>:nth-child(6)),
  #tab4 .quick,#charts{grid-template-columns:repeat(3,minmax(0,1fr))}
  #ductPanel .curveRow>div{display:grid;grid-template-columns:minmax(76px,1fr) 1fr;align-items:center;gap:5px}
  #ductPanel .curveRow small{font-size:11px}
  #tab5 .mg .details:has(>:nth-child(4)){grid-template-columns:repeat(4,minmax(0,1fr))}
}
@container(min-width:1000px){
  #tab4 .extract .details{grid-template-columns:repeat(4,minmax(0,1fr))}
  #tab4 .quick button{min-height:36px}
  #tab4>.warn{margin:8px 0}
  #tab4 .fold{margin:0}
  .extractFolds{display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:7px;align-items:start}
  .extractFolds:has([open]){grid-template-columns:1fr}
  .mg :is(.energytable,.schedule) button{padding:5px 8px;min-height:36px}
  .mg .schedule button small{display:inline;margin-right:6px}
  .mg .schedule button strong{display:inline}
  .acPermissions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
  .acPermissions [data-consent]{margin:0;overflow-wrap:anywhere}
  .acPermissions button:last-child{grid-column:1/-1}
}
@container(min-width:1160px){
  #tab4 .quick{grid-template-columns:repeat(5,minmax(0,1fr))}
}
</style>
<section id="tab7" hidden><div class="caps">PROFILI · DOPPIO FLUSSO</div><strong id="pfState"></strong><div id="pfList"></div><div role="alert" id="pfError"></div></section><details id="missing" hidden><summary>Entità mancanti</summary><small id="missingList"></small></details>
</main><footer aria-live="polite" id="status"></footer></ha-card>`;
      this.$ = (k) => root.getElementById(k);
      this.$("pfSummary").onclick=()=>{
        const panel=this.$("pfAdvanced");
        panel.hidden=!panel.hidden;
        this.$("pfSummary").setAttribute("aria-expanded",String(!panel.hidden));
      };
      this.$("pfPicker").onchange=e=>{
        const profile=e.target.value;
        e.target.value="";
        if(profile)this.profileCommand("select",{profile});
      };
      this.$("pfAuto").onclick=()=>this.profileCommand("auto");
      this.$("pfOff").onclick=()=>this.profileCommand("disable");
      this.$("pfManage").onclick=()=>{this.tab=7;this.refresh();};

      this.setupCalibrations();
      this.setupManagement();
      this.setupSplit();
      this.$("title").textContent = c.title || "Ventilazione";
      root.querySelectorAll("[data-tab]").forEach(
        (b) =>
          (b.onclick = () => {
            this.tab = +b.dataset.tab;
            this.refresh();
          }),
      );
      root
        .querySelectorAll("[data-info]")
        .forEach(
          (b) =>
            (b.onclick = () =>
              this.dispatchEvent(
                new CustomEvent("hass-more-info", {
                  detail: { entityId: this.map[b.dataset.info] },
                  bubbles: true,
                  composed: true,
                }),
              )),
        );
      root
        .querySelectorAll("[data-exmode]")
        .forEach(
          (b) => (b.onclick = () => this.exSend("mode", b.dataset.exmode)),
        );
      root
        .querySelectorAll("[data-exinfo]")
        .forEach(
          (b) =>
            (b.onclick = () =>
              this.dispatchEvent(
                new CustomEvent("hass-more-info", {
                  detail: { entityId: this.ex[b.dataset.exinfo] },
                  bubbles: true,
                  composed: true,
                }),
              )),
        );
      this.$("exBoost").onclick = () =>
        this.exSend("boost", this.h.states[this.ex.boost].state !== "on");
      const exSl = this.$("exManual");
      exSl.oninput = () => {
        this.exDrag = true;
        this.$("exVal").textContent = exSl.value;
      };
      exSl.onchange = () => {
        this.exDrag = false;
        this.exSend("manual", +exSl.value);
      };
      exSl.onpointercancel = () => {
        this.exDrag = false;
        this.refresh();
      };
      this.$("exHistory").ontoggle = () => {
        if (this.$("exHistory").open) this.exLoad(true);
      };
      this.$("reload").onclick = () => this.loadHistory(true);
      root.querySelectorAll("[data-mode]").forEach(
        (b) =>
          (b.onclick = () => {
            if (this.state("mode") !== b.dataset.mode)
              this.send("mode", b.dataset.mode);
          }),
      );
      this.$("mode").onchange = (e) => this.send("mode", e.target.value);
      for (let k of ["boost", "cool", "renewal"])
        this.$(k).onclick = () => this.send(k, this.state(k) !== "on");
      const sl = this.$("slider");
      sl.oninput = () => {
        this.drag = sl.dataset.key;
        if(this.drag==="ach")this.previewAch(+sl.value);
        this.$("out").textContent = this.fmt(+sl.value);
      };
      sl.onchange = () => {
        const key = this.drag || sl.dataset.key;
        this.drag = null;
        if (key === sl.dataset.key) this.send(key, +sl.value);
      };
      sl.onpointercancel = () => {
        this.drag = null;
        this.refresh();
      };
      this.refresh();
    }
    set hass(h) {
      this.h = h;
      this.applyTheme();
      if (!this.map) return;
      this.ex = this.findExtract();
      const sig = [
        ...Object.values(this.map),
        ...Object.values(this.ex || {}),
        ...Object.values(managementIds(this.map)),
        ...Object.values(managementIds(this.ex)),
        ...Object.values(acIds(this.map, h.states)),
      ].map((id) => h.states[id]);
      if (this.sig && sig.every((s, i) => s === this.sig[i])) return;
      this.sig = sig;
      this.refresh();
    }
    state(k) {
      return this.h.states[this.map[k]]?.state;
    }
    num(k) {
      let s = this.state(k);
      return s != null && s !== "" && Number.isFinite(+s) ? +s : null;
    }
    fmt(v, d = 1) {
      return v === null
        ? "—"
        : v.toLocaleString("it-IT", { maximumFractionDigits: d });
    }
    good(k) {
      return ![undefined, "unavailable", "unknown"].includes(this.state(k));
    }
    async send(k, val) {
      const mode = this.state("mode");
      this.refresh();
      if (this.busy || !this.good(k) || !this.good("mode")) return;
      if (k==="ach"){
        const info=this.achInfo();
        if(info.error||val>info.max||val<0.1){
          this.$("err").textContent=info.error||"Obiettivo ACH fuori scala";
          return;
        }
      }
      if (["manual","ach","rh"].includes(k) && this.profileData()?.profiles?.enabled &&
          !window.confirm("Modificare il valore e disattivare i profili?")) return;
      if (
        k === "mode" &&
        val !== mode &&
        !window.confirm(
          `Selezionare ${val}? ` + (this.profileData()?.profiles?.enabled?"I profili saranno disattivati. ":"") +
            (val === "Monitor"
              ? "Le ventole mantengono lo stato attuale."
              : "Il programma può comandare entrambe le ventole."),
        )
      )
        return;
      if (
        k === "boost" &&
        val &&
        !window.confirm(
          "Attivare entrambe le ventole al livello 10 per 15 minuti?",
        )
      )
        return;
      if (k === "renewal" && val && this.$("renewal").disabled) return;
      if (k === "renewal" && val && !window.confirm("Avviare entrambe le ventole al livello 10 fino al 99% stimato? Durata massima 60 min, poi riprende il programma.")) return;
      const [domain] = this.map[k].split(".");
      let [action, data] =
        domain === "select"
          ? ["select_option", { option: val }]
          : domain === "number"
            ? ["set_value", { value: val }]
            : [val ? "turn_on" : "turn_off", {}];
      this.busy = true;
      this.$("err").textContent = "";
      this.refresh();
      try {
        await this.h.callService(domain, action, {
          ...data,
          entity_id: this.map[k],
        });
      } catch (e) {
        this.$("err").textContent = e.message || "Comando non riuscito";
      } finally {
        this.busy = false;
        this.refresh();
      }
    }
    applyTheme() {
      if (!this.cfg) return;
      const dark =
        this.cfg.theme === "dark" ||
        (!["light", "dark"].includes(this.cfg.theme) &&
          (this.h?.themes?.darkMode ??
            matchMedia("(prefers-color-scheme: dark)").matches));
      this.shadowRoot
        .querySelector("ha-card")
        ?.classList.toggle("light", !dark);
    }
    refresh() {
      if (!this.h || !this.$) return;
      this.applyTheme();
      if (!this.ex) this.ex = this.findExtract();
      this.refreshExtract();
      this.refreshSplit();
      this.refreshProfiles();
      this.refreshProfileHome();
      this.management();
      this.clock();
      const $ = this.$,
        text = (k, v) => ($(k).textContent = v),
        n = (k) => this.num(k),
        f = (k, d) => this.fmt(n(k), d);
      tabs.forEach((_, i) => {
        $("tab" + i).hidden = this.tab !== i;
        this.shadowRoot
          .querySelector(`[data-tab="${i}"]`)
          .setAttribute("aria-pressed", String(this.tab === i));
      });
      const mode = this.state("mode"),
        ok = this.good("mode") && modeList.includes(mode),
        status = this.state("status") || "Stato non disponibile",
        alarm =
          !ok ||
          ![
            "Monitor",
            "Conferma software",
            "Attesa conferma",
            "Attesa livelli",
          ].includes(status);
      $("status").hidden = this.tab >= 4;
      $("badge").hidden = this.tab >= 4;
      $("title").textContent =
        this.tab >= 4 ? "VMC Smart" : this.cfg.title || "Ventilazione";
      text("badge", ok ? mode : "Offline");
      $("badge").style.color = alarm
        ? "var(--amber)"
        : mode === "Monitor"
          ? "var(--sky)"
          : "var(--mint)";
      $("status").style.color = alarm ? "var(--amber)" : "";
      text(
        "status",
        status +
          (mode === "Monitor"
            ? " · Sola lettura dei flussi. Le ventole possono restare attive."
            : "") +
          (n("calibration") === 20 ? "" : " · Portate con stime nominali"),
      );
      const arc = (k, r, color) => {
        $(k).setAttribute(
          "stroke-dasharray",
          `${Math.min(100, Math.max(0, r * 100))} 100`,
        );
        $(k).style.color = color;
      };
      for (let j of [0, 1]) {
        const level = this.h.states[this.map["q" + j]]?.attributes?.fan_level;
        text("level" + j, Number.isInteger(level) ? level + " / 10" : "— / 10");
        const q = n("q" + j),
          r = q / Math.max(1, n("flow") || q || 1),
          h = n("h" + j),
          side = $("side" + j);
        side.classList.toggle("running", q > 0 && this.cfg.animate !== false);
        side.style.setProperty("--speed", `${3.2 - 2.45 * Math.min(1, r)}s`);
        side.style.opacity = q === null ? ".4" : q === 0 ? ".64" : "1";
        arc("arc" + j, r, "currentColor");
        text("q" + j, f("q" + j, 0));
        text("t" + j, f("t" + j) + "°C");
        text("h" + j, f("h" + j, 0) + "%");
        arc(
          "hum" + j,
          h / 100,
          j === 0 && n("rh") !== null && h > n("rh") + 3
            ? "var(--amber)"
            : "var(--sky)",
        );
        text("a" + j, "Assoluta · " + f("a" + j) + " g/m³");
        text("d" + j, "Rugiada · " + f("d" + j) + " °C");
      }
      const info=this.achInfo();
      if(this.tab===2){this.refreshCalibrations();this.showAchTable(info);}
      $("achPreview").hidden=mode!=="ACH";
      if(mode==="ACH")this.previewAch(this.drag==="ach"?+$("slider").value:n("ach"),info);
      let ratio = n("ach") ? n("changes") / n("ach") : 0;
      const scale =
        Math.max(info.capacity||0, n("changes")||0, 0.1);
      $("marker").style.display = n("ach") === null || info.error || n("ach")>info.max ? "none" : "";
      $("marker").setAttribute(
        "transform",
        "rotate(" + (360 * n("ach")) / scale + " 50 50)",
      );
      this.shadowRoot.querySelectorAll("[data-mode]").forEach((b) => {
        b.disabled = !ok || !!this.busy;
        b.setAttribute("aria-pressed", String(mode === b.dataset.mode));
      });
      ["t", "h", "a"].forEach((k, i) => {
        const a = n(k + 0),
          b = n(k + 1);
        text(
          "delta" + i,
          a === null || b === null
            ? "—"
            : (a > b ? "+" : "") + this.fmt(a - b, i === 2 ? 2 : 1),
        );
      });
      arc(
        "achArc",
        n("changes") / scale,
        mode === "ACH" && ratio < 1 ? "#ff7585" : "var(--mint)",
      );
      text("changes", f("changes", 2));
      text("target", "Obiettivo " + f("ach"));
      text(
        "seasonText",
        this.good("season_now") ? this.state("season_now") : "—",
      );
      text("requestText", this.good("climate") ? this.state("climate") : "—");
      text("power", f("power", 0) + " W");
      text("energy", f("energy", 2) + " kWh");
      $("mode").value = mode;
      $("mode").disabled = !ok || !!this.busy;
      for (let k of ["boost", "cool"]) {
        $(k).setAttribute("aria-pressed", String(this.state(k) === "on"));
        $(k).disabled =
          !ok ||
          !!this.busy ||
          !this.good(k) ||
          (k === "boost" && ["Monitor", "Spenta"].includes(mode));
      }
      const key = mode === "Manuale" ? "manual" : mode === "ACH" ? "ach" : "rh",
        sl = $("slider"),
        attrs = this.h.states[this.map[key]]?.attributes;
      $("setpoint").hidden = !["Automatica", "Manuale", "ACH"].includes(mode);
      text(
        "label",
        {
          manual: "Livello manuale",
          ach: "Ricambi obiettivo · ACH",
          rh: "Umidità obiettivo · %",
        }[key],
      );
      if (this.drag !== key) {
        sl.dataset.key = key;
        sl.min = attrs?.min ?? 1;
        sl.max = key==="ach" ? (info.max??0.1) : attrs?.max ?? { rh: 85, manual: 10 }[key];
        sl.step = attrs?.step ?? (key === "ach" ? 0.1 : 1);
        sl.value = n(key) ?? 0;
        text("out", f(key));
      }
      sl.disabled = !!this.busy || !this.good(key) || (key==="ach" && !!info.error);
      const missing = Object.keys(ids).filter(
        (k) => k !== "renewal" && !this.h.states[this.map[k]],
      );
      $("missing").hidden = !missing.length;
      text("missingList", missing.map((k) => this.map[k]).join(" · "));
      this.shadowRoot.querySelectorAll("[data-info]").forEach((b) => {
        let k = b.dataset.info,
          s = this.h.states[this.map[k]];
        b.disabled =
          !s ||
          (this.tab === 2 &&
            mode !== "Monitor" &&
            ids[k].startsWith("number."));
        text(
          "info-" + k,
          this.good(k)
            ? (n(k) !== null ? f(k, 2) : s.state) +
                " " +
                (s.attributes.unit_of_measurement || "")
            : "—",
        );
      });
    }
  }
  if (!customElements.get(tag)) {
    class Editor extends HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.shadowRoot.innerHTML = `<style>label{display:block;margin:14px 0}input[type=text]{box-sizing:border-box;width:100%;padding:12px;background:var(--secondary-background-color);color:var(--primary-text-color);border:1px solid var(--divider-color);border-radius:8px}</style>
 <label>Titolo<input type="text" id="title" placeholder="Ventilazione"></label><label>Prefisso entità<input type="text" id="prefix" pattern="[a-z0-9_]+" required></label>
 <small>Per select.zona_programma usa zona.</small><label>Prefisso estrattore (vuoto per rilevamento automatico)<input type="text" id="extract_prefix" pattern="[a-z0-9_]+"></label><label>Tema <select id="theme"><option value="auto">Automatico</option><option value="dark">Scuro</option><option value="light">Chiaro</option></select></label><label><input id="animate" type="checkbox"> Anima ventole e flussi</label>`;
        this.shadowRoot.addEventListener("change", (e) => {
          let el = e.target;
          if (!el.reportValidity()) return;
          this.cfg = {
            ...this.cfg,
            [el.id]: el.type === "checkbox" ? el.checked : el.value.trim(),
          };
          this.dispatchEvent(
            new CustomEvent("config-changed", {
              detail: { config: this.cfg },
              bubbles: true,
              composed: true,
            }),
          );
        });
      }
      setConfig(c) {
        this.cfg = c;
        this.shadowRoot.getElementById("extract_prefix").value =
          c.extract_prefix || "";
        this.shadowRoot.getElementById("theme").value = c.theme || "auto";
        this.shadowRoot.getElementById("title").value = c.title || "";
        this.shadowRoot.getElementById("prefix").value = c.prefix || "vmc";
        this.shadowRoot.getElementById("animate").checked = c.animate !== false;
      }
    }
    customElements.define(tag + "-editor", Editor);
    customElements.define(tag, SmartCard);
    (window.customCards = window.customCards || []).push({
      type: tag,
      name: "VMC Smart Card",
      description: "Ventilazione a doppio flusso per VMC Smart",
      preview: true,
    });
  }
})();
