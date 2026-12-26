(function plugin() {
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
      cool: "switch.free_cooling",
      mode: "select.programma",
      season: "select.stagione",
      start: "time.inizio_fascia",
      end: "time.fine_fascia",
      pair: "fan.vmc",
    },
    css =
      ':host{display:block;container-type:inline-size;--ink:#f2f7ff;--dim:#a1b6ca;--mint:#4fe4cd;--sky:#74c6ff;--amber:#ffb77c;--line:#ffffff1a}\n*{box-sizing:border-box}\nha-card{display:block;background:radial-gradient(ellipse at 12% 9%,#193345,transparent 58%),linear-gradient(145deg,#111e30,#0b1421);color:var(--ink);border:1px solid #33475b;border-radius:22px;overflow:hidden;font:14px/1.35 var(--primary-font-family,system-ui);font-variant-numeric:tabular-nums;box-shadow:0 12px 30px #04132721}\nmain{padding:clamp(12px,4cqw,25px)}\nheader,.line,nav,.between{display:flex;align-items:center;justify-content:space-between;gap:8px}\nheader{margin-bottom:18px}\nh2{font-size:clamp(18px,4cqw,24px);font-weight:600;letter-spacing:-.4px;margin:2px 0}\nsmall,.caps{display:block;color:var(--dim);font-size:12px}\n.caps{font-size:10px;font-weight:650;letter-spacing:1.55px;text-transform:uppercase}\n.badge{color:var(--mint);background:#50e5cb10;padding:7px 10px;border-radius:20px;font-size:12px}\n.badge:before{content:"";display:inline-block;width:7px;height:7px;background:currentColor;border-radius:50%;margin-right:7px;box-shadow:0 0 9px currentColor}\nbutton,input,select{font:inherit;color:inherit;min-width:0;cursor:pointer}\nbutton,select{border:1px solid var(--line);border-radius:11px;background:#ffffff06;padding:10px 12px;min-height:42px}\nbutton:hover,select:hover{background:#ffffff12}\nbutton:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid var(--sky)}\nbutton:disabled,select:disabled,input:disabled{opacity:.45;cursor:default}\nbutton[aria-pressed=true]{color:var(--mint);border-color:#4fe4cd66;background:#4fe4cd13}\nnav{background:#0003;padding:4px;border-radius:13px;gap:3px}\nnav button{flex:1;background:none;border:0;color:var(--dim);font-size:13px;padding:7px;min-height:34px}\nnav button[aria-pressed=true]{background:#304458;color:white}\n.system{position:relative;display:grid;grid-template-columns:30% 40% 30%;text-align:center;align-items:center;padding:20px 0 16px}\n.system svg{display:block;width:100%;overflow:visible}\n.side{color:var(--tone)}\n.side strong{font-size:clamp(17px,4cqw,24px);color:var(--ink)}\n.side .caps{color:inherit;letter-spacing:.8px;font-size:clamp(9px,2.1cqw,11px)}\n.side svg{width:72%;margin:7px auto}\n.center{position:relative}\n.center>div{position:absolute;inset:0;display:grid;align-content:center;justify-items:center}\n.center b{font-size:clamp(24px,8cqw,48px);font-weight:550;line-height:1.2;letter-spacing:-1.5px}\n.center small{font-size:clamp(10px,2.25cqw,13px)}\n.rotor,.stream{animation:spin var(--speed,3s) linear infinite;animation-play-state:paused;transform-origin:50% 50%}\n.stream{animation-name:air;stroke-dasharray:6 6}\n.running .rotor,.running .stream{animation-play-state:running}\n@keyframes spin{to{transform:rotate(360deg)}}@keyframes air{to{stroke-dashoffset:-24}}\n@media(prefers-reduced-motion:reduce){.rotor,.stream{animation:none}}\n.duo{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.box{padding:clamp(9px,3cqw,17px);border:1px solid var(--line);background:#ffffff05;border-radius:15px;min-width:0}\n.box b{font-size:clamp(19px,5.4cqw,29px);font-weight:500;letter-spacing:-.7px}\n.box .line{margin:8px 0}\n.box svg{width:clamp(38px,11cqw,58px);height:auto}\n.box small{font-size:11px}\n.meta{color:var(--dim);font-size:12px;display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;margin:15px 0}\n.ctrl{border-top:1px solid var(--line);padding-top:15px}\nselect{background:#203346;flex:1;font-weight:550;max-width:60%}\ninput{accent-color:var(--mint);width:100%;margin:12px 0;height:22px}\noutput{color:var(--mint);font-size:17px}\n.details{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:10px 0}\n.details button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;overflow-wrap:anywhere}\n.details b{font-weight:550;margin-top:3px;font-size:16px}\nh3{font-size:14px;margin:18px 0 6px}\nfooter{padding:12px 5%;font-size:12px;background:#0002;border-top:1px solid var(--line);color:var(--dim)}\n.warn{color:var(--amber);font-size:12px}\n[hidden]{display:none!important}\n@container(max-width:365px){.box .line{flex-direction:column;align-items:start}.center .caps{font-size:8px}.duo{gap:6px}.duo button{padding:7px;font-size:12px}.system{grid-template-columns:29% 42% 29%}.side small{font-size:10px}.details{grid-template-columns:1fr}nav button{font-size:12px}.badge{font-size:10px}}\n',
    tag = "vmc-smart-card";
  const svg = (body) =>
    `<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;
  const ring = (id, r = 44, w = 5) =>
    `<circle cx="50" cy="50" r="${r}" stroke="#ffffff14" stroke-width="${w}" fill="none"/><circle id="${id}" cx="50" cy="50" r="${r}" pathLength="100" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="0 100" transform="rotate(-90 50 50)"/>`;
  const fan = (j, label, tone) =>
    `<div class="side" id="side${j}" style="--tone:var(--${tone})"><span class="caps">${label}</span>${svg(`
<g stroke="currentColor" fill="none" stroke-width="1.8" opacity=".8">${[-6, 0, 6].map((y) => `<path class="stream" d="M${j ? 95 : -30} ${50 + y}h34"/>`).join("")}<path d="M${j ? 123 : -2} 45l6 5-6 5"/></g>
<circle cx="50" cy="50" r="44" fill="#101e2c" stroke="#ffffff20"/>
${ring("arc" + j, 44, 2.4)}
<g class="rotor" style="animation-direction:${j ? "normal" : "reverse"}">${Array.from({ length: 6 }, (_, i) => `<path transform="rotate(${60 * i} 50 50)" fill="currentColor" d="M47 46 Q28 30 47 17 Q59 10 69 21 Q51 22 54 44Z"/>`).join("")}</g>
<circle cx="50" cy="50" r="8" fill="#102130" stroke="currentColor" stroke-width="3"/>`)}<strong id="q${j}"></strong><small>m³/h stimati</small></div>`;
  const climate = (j, title) =>
    `<div class="box"><div class="caps">${title}</div><div class="line"><b id="t${j}"></b>${svg(ring("hum" + j, 43, 9) + `<text x="50" y="58" text-anchor="middle" fill="#f3f8ff" font-size="26" id="h${j}"></text>`)}</div><small id="a${j}"></small><small id="d${j}"></small></div>`;
  const group = (title, list) =>
    `<h3>${title}</h3><div class="details">${list.map(([k, label]) => `<button data-info="${k}"><small>${label}</small><b id="info-${k}"></b></button>`).join("")}</div>`;
  const tabs = ["Impianto", "Regolazione", "Taratura"];
  const modeList = [
    "Monitor",
    "Manuale",
    "Automatica",
    "Base",
    "ACH",
    "Spenta",
  ];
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
    setConfig(c) {
      if (!/^[a-z0-9_]+$/.test(c.prefix || "vmc"))
        throw Error("Usa il prefisso degli ID in minuscolo");
      this.cfg = c;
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
      root.innerHTML = `<style>${css}</style><ha-card><main><header><div><div class="caps">VMC SMART &nbsp; / &nbsp; CLIMA</div><h2 id="title"></h2></div><div class="badge" id="badge"></div></header>
<nav>${tabs.map((t, i) => `<button data-tab="${i}">${t}</button>`).join("")}</nav>
<div class="warn" role="alert" id="err"></div>
<section id="tab0"><div class="system">${fan(1, "Immissione", "sky")}<div class="center">${svg(ring("achArc", 45, 4))}<div><span class="caps">ACH</span><b id="changes"></b><small id="target"></small></div></div>${fan(0, "Estrazione", "amber")}</div>
<div class="duo">${climate(1, "Esterno")}${climate(0, "Interno")}</div>
<div class="meta"><span id="power"></span><span id="energy"></span></div>
<div class="ctrl"><label class="line">Programma<select id="mode">${modeList.map((m) => `<option>${m}</option>`).join("")}</select></label>
<div id="setpoint"><label class="between" style="margin-top:12px" for="slider"><span id="label"></span><output id="out"></output></label><input id="slider" type="range"></div>
<div class="duo" style="margin-top:10px"><button id="boost">Boost · 15 min</button><button id="cool">Free cooling</button></div></div>
</section>
<section id="tab1">${group("Programmazione", [
        ["start", "Inizio"],
        ["end", "Fine"],
        ["low", "Minimo"],
        ["day", "Livello in fascia"],
        ["high", "Massimo"],
        ["manual", "Livello manuale"],
      ])}${group("Clima", [
        ["rh", "Umidità obiettivo"],
        ["temp", "Soglia estiva"],
        ["season", "Stagione"],
        ["season_now", "Stagione attiva"],
        ["climate", "Richiesta"],
        ["ach", "Obiettivo ACH"],
      ])}${group("Oggi", [
        ["hours1", "Ore immissione"],
        ["hours0", "Ore estrazione"],
      ])}</section>
<section id="tab2"><p class="warn">Seleziona Monitor prima di tarare. Zero usa la stima lineare. Inserisci le portate misurate in ordine crescente.</p>${group(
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
      )}</section>
<details id="missing" hidden><summary>Entità mancanti</summary><small id="missingList"></small></details>
</main><footer aria-live="polite" id="status"></footer></ha-card>`;
      this.$ = (k) => root.getElementById(k);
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
      this.$("mode").onchange = (e) => this.send("mode", e.target.value);
      for (let k of ["boost", "cool"])
        this.$(k).onclick = () => this.send(k, this.state(k) !== "on");
      const sl = this.$("slider");
      sl.oninput = () => {
        this.drag = sl.dataset.key;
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
      if (!this.map) return;
      const sig = Object.values(this.map).map((id) => h.states[id]);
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
      if (
        k === "mode" &&
        val !== mode &&
        !window.confirm(
          `Selezionare ${val}? ` +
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
    refresh() {
      if (!this.h || !this.$) return;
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
      let ratio = n("ach") ? n("changes") / n("ach") : 0;
      arc(
        "achArc",
        ratio,
        mode === "ACH" && ratio < 1 ? "var(--amber)" : "var(--mint)",
      );
      text("changes", f("changes", 2));
      text("target", "Obiettivo " + f("ach"));
      text("power", "Dispersione · " + f("power", 0) + " W");
      text("energy", "Oggi · " + f("energy", 2) + " kWh");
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
        sl.max = attrs?.max ?? { rh: 85, manual: 10, ach: 50 }[key];
        sl.step = attrs?.step ?? (key === "ach" ? 0.1 : 1);
        sl.value = n(key) ?? 0;
        text("out", f(key));
      }
      sl.disabled = !!this.busy || !this.good(key);
      const missing = Object.keys(ids).filter(
        (k) => !this.h.states[this.map[k]],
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
 <small>Per select.zona_programma usa zona.</small><label><input id="animate" type="checkbox"> Anima ventole e flussi</label>`;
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
