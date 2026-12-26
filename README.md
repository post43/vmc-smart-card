# VMC Smart Card

Scheda Lovelace per [VMC Smart](https://github.com/post43/ha-vmc-smart) 3.0.0. Interfaccia in italiano, senza librerie esterne. I dati sono letti dalle entità di Home Assistant.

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
