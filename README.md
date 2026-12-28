<img width="80" alt="VMC Smart" src="https://raw.githubusercontent.com/post43/ha-vmc-smart/main/custom_components/vmc_smart/brand/icon.png">

# VMC Smart Card

Scheda Lovelace per [VMC Smart](https://github.com/post43/ha-vmc-smart) 3.6.0. Interfaccia in italiano, senza librerie esterne. I dati sono letti dalle entità di Home Assistant.

## Installazione con HACS

[Apri in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=post43&repository=vmc-smart-card&category=plugin)

1. Configura prima l'integrazione VMC Smart.
2. In HACS → ⋮ → Repository personalizzati aggiungi https://github.com/post43/vmc-smart-card come Dashboard (Plancia).
3. Scarica VMC Smart Card e ricarica la pagina. Se necessario verifica nelle risorse della plancia il modulo JavaScript /hacsfiles/vmc-smart-card/vmc-smart-card.js. Evita registrazioni doppie.
4. Modifica la plancia e aggiungi VMC Smart Card. Se c'è una sola zona con identificativi standard la scheda propone il suo prefisso. Controlla il titolo e il prefisso nell'editor grafico prima di salvare.

## Configurazione manuale

Se il programma ha identificativo select.zona_programma usa questa configurazione nella scheda manuale.

```yaml
type: custom:vmc-smart-card
prefix: zona
title: Ventilazione
animate: true
```

Per entità rinominate usa la voce entities. Il prefisso è la parte comune dopo il punto e prima del suffisso, senza trattino basso finale. Espandi Entità mancanti in fondo per diagnosticare un prefisso errato. Verifica che le entità appartengano tutte alla stessa zona.

```yaml
type: custom:vmc-smart-card
prefix: zona
entities:
  mode: select.zona_programma
  changes: sensor.zona_ricambi_stimati
  q0: sensor.zona_portata_stimata_interno
  q1: sensor.zona_portata_stimata_esterno
```

## Uso

- Impianto mostra flusso di immissione azzurro e di estrazione arancio. La velocità grafica dipende dalla portata stimata e si ferma a zero o in assenza del dato. Le animazioni rispettano le preferenze di movimento ridotto. Nessuna conferma fisica di rotazione o misura diretta della pressione.
- La corona centrale mostra ricambi stimati rispetto all'obiettivo. L'obiettivo governa le ventole solo in ACH. L'umidità interna diventa arancio oltre tre punti sopra la soglia configurata. Energia e potenza sono dispersioni termiche stimate.
- Il cursore modifica il livello in Manuale, l'umidità in Automatica e i ricambi in ACH. Il cambio di programma e l'avvio del Boost richiedono conferma. Boost richiede il livello 10 su entrambi i rami per 15 minuti. Free cooling abilita la funzione estiva.
- Regolazione apre le finestre native di Home Assistant per modificare orari, soglie e limiti. Taratura consente di modificare le portate in Monitor. Il valore zero usa la stima lineare.
- Monitor lascia le ventole nello stato attuale. Per arrestarle seleziona Spenta e verifica entrambe le unità. In caso di problemi usa i comandi locali.

Per installazione manuale copia dist/vmc-smart-card.js in /config/www/ e registra /local/vmc-smart-card.js come modulo JavaScript al posto della risorsa HACS.

## Versione 1.1.0

Aggiorna prima VMC Smart a 3.0.2 e riavvia Home Assistant. Con le versioni precedenti i livelli e il tempo residuo non sono disponibili. Non servono nuove associazioni. Aggiorna poi la scheda da HACS e ricarica il browser.

La disposizione orizzontale si attiva da 740 px di larghezza assegnata alla scheda. Per una plancia dedicata usa la vista Pannello con una sola scheda. In una vista Sezioni allarga la sezione e abilita la larghezza completa della scheda. Sotto i 740 px la disposizione è verticale. Scegli il tema nell'editor oppure usa theme con valore auto, dark o light. Automatico segue Home Assistant e, in assenza di indicazioni, il browser.

- Il livello mostrato è quello del regolatore associato. A motore fermo viene indicato 0. Un trattino indica un dato assente. Le pale con sfumature e particelle sono disegnate in SVG.
- La corona rappresenta la stima ACH, la tacca arancione indica il valore richiesto. Scala comune adattiva alla portata nominale, alla stima e al valore richiesto.
- I differenziali sono interno meno esterno. Δ UR è in punti percentuali, Δ Ass. in g/m³.
- I pulsanti rapidi selezionano gli stessi programmi del menu. Il conto alla rovescia di Boost legge la scadenza del controller e usa l'orologio del dispositivo su cui si visualizza la scheda.
- Storico carica su richiesta le ultime 24 ore da Home Assistant, con dati di Recorder. Aggiornamento ogni cinque minuti mentre lo storico è aperto. Orari nel fuso del browser. I grafici possono avere intervalli senza dati. Nessun servizio esterno.

## 1.2.0 · Zona di estrazione

Con VMC Smart 3.1.0 puoi aggiungere un estrattore indipendente dalla pagina Dispositivi e servizi. La scheda del doppio flusso rileva un solo estrattore con identificativi standard e mostra una scheda aggiuntiva con il nome del dispositivo. Per più estrattori scegli il prefisso dall’editor grafico o tramite extract_prefix nel YAML. Per esempio, per select.zona_b_programma usa zona_b. Il nome visualizzato può essere sostituito con extract_title. Orario usa il livello base fuori fascia. Le quattro viste originali restano relative al doppio flusso.

## 1.3.0 · Controlli estrattore

Richiede VMC Smart 3.2.0 per le nuove funzioni. Nella scheda estrattore apri Regolazione e cicli in Monitor. Inserisci il volume complessivo e la portata nominale del singolo estrattore. Imposta i giorni attivi, le soglie, i livelli e i tempi di accensione e pausa. Lo storico dedicato mostra le ultime 24 ore registrate. La portata non è suddivisa fra le bocchette. ACH indica un rapporto di estrazione stimato, indipendente dalla provenienza dell'aria di reintegro.

## 1.4.0 · Gestione

Aggiorna prima VMC Smart alla versione 3.3.0 e riavvia. Scarica la nuova scheda e ricarica il browser. Scegli Gestione e poi la zona. La vista mostra presenza, CO₂, climatizzazione, motivo della regolazione, anomalie, ore di manutenzione e totali elettrici e termici distinti. I pulsanti di manutenzione richiedono conferma. Un trattino indica che il dato non è disponibile.

Se Orari distinti è disattivato, i campi orari modificano la fascia comune. Attivalo per personalizzare ogni giorno separatamente. Configura i collegamenti e gli avvisi tramite le opzioni dell'integrazione. Mantieni i nomi standard delle entità di gestione e il prefisso della zona.

## Clima • 1.5.0

Richiede VMC Smart 3.4.0 per il controllo dello split. Seleziona lo split nelle opzioni della zona a doppio flusso. Nella scheda Clima verifica il nome, configura gli obiettivi e i permessi, poi abilita Controllo automatico. Avvio richiede Regola temperatura, che può intervenire anche su uno split già acceso. L’arresto fuori fascia richiede un avvio da parte della VMC. Usa Automatica o ACH.

Apri split mostra i comandi manuali nativi anche con automazione disattivata. ECO ed energia sono facoltativi e dipendono dalle entità disponibili. La zona di sola estrazione resta indipendente.

## Sonde • 1.6.0

Con VMC Smart 3.6.0 la schermata Clima mostra la temperatura interna combinata, i valori dei condotti e dello split, lo scostamento e lo stato delle sonde. Tocca i pesi di aspirazione, il tempo di stabilizzazione o la soglia per modificarli. Il peso dello split è il complemento a 100%. La scheda Impianto e lo storico usano la temperatura interna combinata dal momento dell’aggiornamento. I dati storici precedenti restano invariati.

## Icona della plancia

Con VMC Smart Card 1.6.1 caricata, scegli `vmcsmart:fan` come icona della plancia in Impostazioni → Plance. Come alternativa sempre disponibile usa `mdi:fan`.

## Regolazione • 1.6.2

In Regolazione e Clima gli obiettivi invernale ed estivo comandano le stesse entità del climatizzatore. Il controllo automatico richiede i relativi permessi. Free cooling · estate regola separatamente la soglia interna per aumentare la ventilazione con aria esterna favorevole.

## Clima • 1.7.0

Con VMC Smart 3.7.0 scegli in Clima → Obiettivi automatici il profilo Sincronizzata, Continua 24h o Ridotta fuori fascia. Tocca Anticipo per impostare da 0 a 180 minuti prima dell’apertura. Imposta i due obiettivi ridotti per inverno ed estate. Fascia prevista segue il programma anche con controllo disattivato. Verifica lo stato del controllo e i permessi prima di attivare la gestione.

## Clima • 1.8.0

Con VMC Smart 3.11.0 o successiva apri Clima → Termostato virtuale. Usa Termostato virtuale split per attivare o disattivare la funzione e tocca Isteresi split per modificare il margine per lato nella finestra di Home Assistant. Con 21 °C e 0,5 °C in inverno avvia a 20,5 °C o meno e arresta a 21,5 °C o più. In estate le soglie si invertono. Verifica gli orari e i permessi di avvio, arresto e regolazione. L’aggiornamento della card non attiva la funzione.

## Forza spegnimento fuori fascia

Con VMC Smart 3.12.0 e VMC Smart Card 1.9.0 apri **Clima → Termostato virtuale → Forza spegnimento fuori fascia**. L’opzione è spenta di default. Con profilo Sincronizzata, controllo automatico, termostato virtuale e arresto attivi, la VMC può spegnere lo split anche se avviato da altri. Se è già fuori fascia, può spegnerlo subito. Restano valide la pausa manuale, la protezione di 5 minuti tra comandi, le modalità protette e la verifica della stagione. La presenza autorizzata e l’anticipo estendono la fascia. Continua 24h e Ridotta mantengono le rispettive regole. Disattivare la forzatura non riaccende lo split.

## Ripresa della regolazione

Con VMC Smart 3.13.0 e VMC Smart Card 1.10.0, durante la pausa manuale apri **Clima → Autorizzazione VMC → Riprendi automazione**. Il pulsante termina la pausa e rivaluta subito la fascia e la temperatura. Lo split può accendersi o spegnersi secondo le regole attive. I permessi, le protezioni e l’intervallo tra comandi restano validi.

Lo stato split mostra negli attributi la scadenza e la variazione rilevata (modalità o temperatura impostata). La variazione non identifica chi ha inviato il comando. Un valore di temperatura temporaneamente assente e la sua prima lettura valida a modalità invariata non avviano una pausa.

## Auto caldo/freddo · VMC Smart 3.14.0 e Card 1.11.0

In **Clima → Termostato virtuale** abilita Auto caldo/freddo per il singolo split. La funzione è disattivata all’installazione. Richiede controllo automatico, termostato virtuale, avvio, arresto e setpoint per un ciclo completo. Se disattivi Auto, torna la scelta stagionale. La funzione usa le modalità heat e cool dello split.

Gli obiettivi Inverno ed Estate definiscono la zona di comfort. Con 21–26 °C e isteresi di 0,5 °C il riscaldamento parte a 20,5 °C o meno e si ferma a 21 °C. Il raffrescamento parte a 26,5 °C o più e si ferma a 26 °C. I comandi rispettano la pausa manuale e l’intervallo di cinque minuti. Per invertire il ciclo occorrono almeno dieci minuti dallo spegnimento rilevato. Con Ridotta si usano i limiti ridotti fuori orario. Sincronizzata conserva le regole di arresto fuori fascia.

La stagione attiva comunica il ciclo richiesto a Clima Smart. Per i dual configura entrambe le unità nello stesso gruppo di Clima Smart e abilita la zona. Se lo split è registrato in Clima Smart, Auto attende un consenso aggiornato per la direzione richiesta e verifica le altre unità del gruppo prima di partire. Senza una zona associata non può riconoscere un dual. Con Free cooling e Risparmio estivo abilitati, in fascia ordinaria e con aria esterna favorevole, la VMC concede un ulteriore grado di margine prima di avviare il compressore in raffrescamento.

## Ricambio rapido · 1.12.0

Con VMC Smart 3.16.0 la schermata principale del doppio flusso mostra il tempo per un volume e i tempi al 95% e 99% in minuti e secondi. Premi **Ricambio rapido** e conferma per richiedere il livello 10 su entrambe le ventole. Durante il ciclo compaiono avanzamento e tempi residui. Puoi annullare in qualsiasi momento. Al 99% stimato o dopo 60 minuti riprende il programma. Il Boost da 15 minuti resta separato.

L'entità attesa è switch.<prefisso>_ricambio_rapido. Per un identificativo personalizzato usa la chiave renewal sotto entities. Senza questa entità il pannello rimane nascosto. Le stime dipendono dalle portate configurate e da una miscelazione ideale. Non indicano la sicurezza sanitaria del locale.

## Profili · 2.0.0

Aggiorna VMC Smart alla 4.0.0 e riavvia Home Assistant. Con un utente amministratore apri **Profili** sulla scheda della VMC a doppio flusso. Il gestore parte disattivato. La scheda usa lo stesso identificativo renewal del ricambio rapido.

1. Scegli un modello, premi **Modifica** oppure **Duplica**. Una copia nasce senza fasce e senza entità per evitare di attivare due regole insieme.
2. Imposta nome, emoji, colore, priorità, ventilazione, gestione dello split e durata. Le temperature sono applicate solo con i permessi già concessi. Pausa sospende i comandi allo split senza spegnerlo.
3. Aggiungi le fasce orarie e scegli i giorni. La condizione opzionale usa lo stato grezzo, ad esempio on per un sensore binario oppure > 900 per una soglia numerica di esempio. Non usare dati identificativi dei pazienti.
4. **Salva** riporta al programma di base con gestore spento. Terminata la configurazione, scegli **Usa regole**. **Attiva** seleziona direttamente un profilo, ignorando i suoi orari. Durata zero mantiene la selezione fino al cambio manuale, salvo Ricambio. Le regole vengono rivalutate ogni 20 secondi circa.
5. Per concatenare una visita e un ricambio, configura una condizione adatta per **Visita in corso**, seleziona **Tra pazienti** alla fine e lascia **Riprendi regole** in quest'ultimo. Per una visita avviata a mano indica una durata, oppure avvia il ricambio a mano. Il 99% è una stima e non certifica la sicurezza del locale.

I profili e le sequenze sono descritti nel [manuale dell'integrazione](https://github.com/post43/ha-vmc-smart#profili--400).

## Impianto · 2.1.0

Con il gestore spento, Impianto mantiene i comandi tradizionali. Se il gestore è attivo, la scheda mostra il profilo corrente, il motivo, il programma di ventilazione, la gestione dello split e le informazioni sul prossimo cambio. Gli amministratori possono scegliere un profilo, tornare ad **Auto profili** o disattivare il gestore. **Gestisci profili** apre l'editor. Boost e Ricambio rapido restano disponibili.

La previsione usa gli orari e il fuso orario di Home Assistant. I sensori possono cambiare la selezione prima dell'orario indicato. Per le regole dipendenti dai sensori la scheda indica la condizione o la scadenza, senza prevedere quando avverrà l'evento. Una selezione diretta senza scadenza rimane attiva fino a un cambio manuale.

I comandi tradizionali sono raccolti in **Regolazione avanzata**. Cambiare programma o obiettivo da questi controlli disattiva la gestione dei profili. Con integrazioni precedenti alla 4.0 o dati dei profili assenti viene mostrata la vista tradizionale.

## Capacità e taratura · 2.1.1

Con VMC Smart 4.0.1 lo slider ACH e l'editor profili rispettano la capacità del ramo limitante. L'anteprima indica i livelli richiesti e i ricambi stimati risultanti. Taratura mostra le dieci coppie di portate a parità di livello e distingue con un asterisco le portate calcolate linearmente. Sono stime finché non vengono inserite misure reali. Con dati mancanti o curva non crescente la card segnala il problema e blocca lo slider ACH. Correggere gli eventuali vecchi obiettivi fuori scala.

## Condotti · 2.2.0

Nella sezione **Taratura** puoi simulare i dieci livelli senza comandare le ventole. Il selettore confronta i rami allo stesso livello. La regolazione ACH può usare livelli differenti. Il modello non modifica la curva usata dall'integrazione.

1. Scegli **Esempio FA150** o indica il diametro interno e la lunghezza rettilinea su ciascun ramo. L'esempio assume PVC 125 × 3,2 mm, interno 118,6 mm, 4,5 m per ramo, due curve a 45° e filtro in immissione. Controlla la marcatura. La portata nominale proviene da Home Assistant.
2. **Teorica** valuta le perdite alla portata della tabella. Usa Darcy–Weisbach, densità 1,2 kg/m³ e viscosità cinematica 0,000015 m²/s. Il coefficiente di Darcy è 64/Re nel regime laminare e si calcola con Colebrook per tubo liscio nel turbolento. Tra 2300 e 4000 il calcolo della perdita viene sospeso. Riferimento tecnico [ASHRAE, Duct Design](https://handbook.ashrae.org/Handbooks/F25/IP/F25_Ch21/F25_Ch21_ip.aspx).
3. Per le perdite locali puoi inserire la somma dei coefficienti K di curve, riduzioni e accessori riferita alla velocità nel tubo. Il numero di curve è descrittivo. Il filtro richiede una perdita in Pa alla portata considerata. Questa lettura si azzera al cambio di livello o geometria. Le perdite sconosciute restano escluse. Mancano le curve pressione-portata necessarie per determinare il punto di lavoro effettivo.
4. **Salva sul dispositivo** conserva la geometria, i coefficienti e la presenza del filtro solo nel browser corrente per la zona. La simulazione non scrive in Home Assistant.
5. **Strumentale** permette di confrontare le misure di un livello per volta, in m³/h oppure in m/s medi sulla sezione libera del tubo. Il cambio di livello o unità cancella le letture temporanee. Per registrare le portate verificate usa separatamente le entità di taratura in Monitor. Il confronto non certifica il ricambio sanitario.

## Profili di taratura · 2.3.0

Con VMC Smart 4.1.0 apri **Taratura**. Seleziona una copia per confrontare volume, portata, 20 punti e geometria nella simulazione. La tabella in fondo e i comandi usano ancora la taratura in servizio. I profili di taratura restano separati dagli orari e dai profili operativi.

- **Valori in uso** recupera i parametri attuali. Per conservare la geometria già salvata sul dispositivo, crea una copia prima di caricare un altro esempio.
- **FA150 · nominale** usa 689 m³/h e azzera i punti di misura nella sola anteprima. Senza misure usa la proporzione lineare. Verifica volume e diametro prima di usarlo.
- **Salva copia in HA** conserva i dati su Home Assistant con un nome nuovo, senza attivare la copia. Per la taratura strumentale trascrivi le portate verificate nella griglia dei dieci livelli. I campi di confronto in m/s, m³/h e Pa restano temporanei.
- **Applica profilo** richiede conferma e può modificare i livelli richiesti dal programma attivo. **Elimina copia** è disponibile soltanto per tarature non protette. Questi comandi sono riservati agli amministratori.

## Taratura unificata · 2.4.0

Richiede VMC Smart 4.2.0. Il flusso seguente sostituisce le precedenti sezioni separate di confronto e trascrizione.

1. In **Taratura** carica un profilo di partenza e controlla il volume servito e la portata nominale. Le modifiche rimangono in una bozza.
2. In **Simulazione** inserisci diametri interni, lunghezze e numero di curve a 45°. Specifica il coefficiente per curva e la somma dei coefficienti degli altri raccordi, senza contare due volte le curve. Servono anche la pressione a portata zero e, in presenza di filtro, una perdita alla relativa portata di riferimento. **Calcola e compila le portate** aggiorna tutti i punti vuoti o simulati. Per ripartire da zero usa **Azzera portate della bozza**.
3. In **Anemometro** seleziona il livello realmente in funzione. Inserisci direttamente m³/h o la velocità media in m/s di uno o entrambi i rami. Il calcolo usa Q = 3600 × v × π × (diametro interno in metri / 2)². Non usare una singola lettura al centro della bocchetta come velocità media. **Inserisci nella tabella** sostituisce i punti corrispondenti e avanza se sono stati compilati entrambi. La card non comanda le ventole per misurare.
4. Controlla le 10 righe e gli ACH per livello. Le letture registrate e i valori manuali prevalgono sulla simulazione. Zero libera il punto e riattiva la stima lineare in assenza di ricalcolo. Una curva decrescente blocca il salvataggio. Se modifichi i parametri della simulazione ricalcola prima di salvare.
5. Dai un nome e premi **Salva copia in HA**. Solo **Applica profilo**, dopo conferma, aggiorna il controllo. Le singole portate sono salvate in m³/h con origine e parametri del modello. Le velocità grezze non vengono archiviate.

**Esempio FA150** imposta 689 m³/h nominali, diametro interno ipotizzato 118,6 mm, due rami da 4,5 m e due curve per ramo. I numeri di prova (300 Pa di pressione a portata zero, K 0,25 per curva, altri raccordi K 1, filtro 50 Pa a 100 m³/h) servono solo a esplorare il modello. Non rappresentano una curva FA150 verificata né la resistenza misurata del filtro. La tabella usa la minore delle due portate per calcolare gli ACH bilanciati. I risultati simulati non dimostrano l'effettivo ricambio di un locale.

## Impianto compatto · 2.4.1

Da 740 px di larghezza della card, ventole e dati ambientali condividono la colonna sinistra. La destra parte in alto con i comandi e il ricambio rapido. Da 1160 px la navigazione affianca il titolo. Sotto 740 px rimane la colonna singola. Aprire la regolazione avanzata, visualizzare avvisi o usare testi lunghi può aumentare l’altezza. Nessun cambiamento ai programmi o alle tarature.

## Altre sezioni · 2.5.0

La disposizione segue la larghezza della card. Da 740 px Regolazione affianca i gruppi di comandi e Taratura mostra la bozza delle portate accanto a simulatore o anemometro. I profili si distribuiscono su più colonne. Da 1000 px Storico mostra sei grafici su due righe, Estrattore affianca i pannelli chiusi, Gestione compatta gli orari e Clima raggruppa i permessi su due colonne. Da 1160 px il titolo affianca la navigazione in tutte le sezioni.

Su telefono i gruppi restano in sequenza. La pagina scorre quando serve, anche con messaggi lunghi o pannelli aperti. Per aggiornare basta la card. Le impostazioni della VMC restano invariate.


## Opzioni split per profilo · 2.6.0

Con VMC Smart 4.3.0 e VMC Smart Card 2.6.0 apri Clima e scegli **Opzioni split per profilo** come amministratore. Usa il predefinito VMC oppure togli la spunta per salvare impostazioni indipendenti per un profilo. La scelta del profilo in questa finestra serve solo per modificarlo.

Ventola, alette verticali e orizzontali, preset e opzioni come Health dipendono dalle entità disponibili in Home Assistant per quel dispositivo. **Non modificare** lascia il valore attuale, anche se proviene dal profilo precedente. Evita preset che cambiano la temperatura se vuoi preservare il setpoint.

Il salvataggio non invia comandi diretti. Durante la regolazione in caldo o freddo, il gestore attivo invia al massimo una modifica per ciclo dopo la stabilizzazione del setpoint. Le impostazioni già inviate non vengono forzate a ogni lettura. VMC Smart mantiene la priorità quando controlla lo split. Nessun aggiornamento del firmware è richiesto.
