/* Loadout: default plans, transcribed from "Re-start metabolico Edo." (diet) and "Primo programma Edo" (training).
   These are only the starting values: the app saves its own editable copy on the device. */
window.RS_DEFAULTS = {
  diet: {
    id: 'diet1',
    name: 'Re-start metabolico',
    targets: { on: { c: 290, p: 150, f: 25 }, off: { c: 230, p: 135, f: 35 } },
    water: { min: 3, max: 3.5 },
    rules: [
      'Qualsiasi cosa non esitare a chiedere, anche se ti sembra scontato.',
      'Parti facendo tutti i pasti senza escludere alimenti. Al massimo, se ti senti sazio a metà pasto, ti fermi e poi fai il successivo. Non forzarti, verrà da sé.',
      'Tieni 3–3,5 litri di acqua al giorno. Sale a sensazione, ma mi raccomando: mettilo.',
      'Se riesci, 20 min di cardio LISS, anche solo a 110 bpm (max 120). A digiuno è l’ideale; se non riesci, fallo PRIMA di pranzare.',
      'Cardio post-workout, se riesci coi tempi: 10–20 min (sempre 110–120 bpm).',
      'Priorità a digestione e sonno.',
      'Allenamento: 1/1 on/off e max 10–14 serie per allenamento.',
      'Day off: mezz’oretta di cardio se hai voglia, o una passeggiata, giusto per un briciolo di movimento. Non muoverti da casa apposta per fare cardio.',
      'Sotto ogni pasto trovi i macro netti indicativi, per sapere orientativamente su quanto stai.',
      'Almeno in questa fase iniziale rimani aderente agli alimenti: così il coach capisce prima e meglio.',
      'Proteine idrolizzate: marchio NET (miglior profilo aminoacidico e digestione).'
    ],
    supplements: [
      { id: 'precol', name: 'Pre-colazione', days: 'both', conditional: true,
        when: 'Solo se tra sveglia e colazione passano almeno 15–20 min (es. cardio a digiuno)',
        items: [
          { id: 'limone', name: 'Succo di limone', dose: '1 cucchiaio' },
          { id: 'aceto', name: 'Aceto di mele NON filtrato', dose: '1 cucchiaio' },
          { id: 'glutammina', name: 'Glutammina', dose: '15 g' },
          { id: 'prolife', name: 'Pro Life Forte', dose: '1' }
        ] },
      { id: 'colaz', name: 'Con la colazione', days: 'both',
        items: [
          { id: 'omega3_m', name: 'Omega 3 IFOS', dose: '3' },
          { id: 'multi', name: 'Multivitaminico', dose: '1' },
          { id: 'nac_m', name: 'NAC', dose: '1' },
          { id: 'alcar', name: 'Acetil-L-carnitina', dose: '2' }
        ] },
      { id: 'pranzo', name: 'Prima di pranzo', days: 'both',
        items: [
          { id: 'berberina', name: 'Bioberberina', dose: '1' },
          { id: 'ala', name: 'ALA (acido alfa-lipoico)', dose: '2' }
        ] },
      { id: 'pom', name: 'Pomeriggio (prima del pre-WO)', days: 'both',
        items: [
          { id: 'lcarn', name: 'L-carnitina', dose: '2' },
          { id: 'vitb', name: 'Vitamina B complex', dose: '1' }
        ] },
      { id: 'cena', name: 'Con la cena', days: 'both',
        items: [
          { id: 'omega3_s', name: 'Omega 3 IFOS', dose: '2' },
          { id: 'nac_s', name: 'NAC', dose: '1' }
        ] }
    ],
    meals: [
      { id: 'colazione', name: 'Colazione', days: 'both', macro: { c: 55, p: 20, f: 5 },
        parts: [
          { label: 'Carboidrati', options: ['65–70 g farina di riso', '60 g Rice Krispies Kellogg’s (scatola azzurra)'] },
          { label: 'Proteine', options: ['200 g albume', '170 g albume + 1 uovo', '25 g proteine idrolizzate'] },
          { label: 'Grassi', options: ['Tuorlo (se usi l’uovo sei a posto)', '10 g mandorle / burro di frutta secca'] },
          { label: 'Frutta', options: ['30–70 g mirtilli a sensazione'] }
        ],
        note: 'Grassi indicati dal coach: 5–7,5 g (nei totali contati come 5).' },
      { id: 'spuntino', name: 'Spuntino', days: 'both', macro: { c: 30, p: 15, f: 0 },
        parts: [
          { label: 'Carboidrati', options: ['60 g pane di segale (1 fetta circa, ovale dal pacco)'] },
          { label: 'Proteine', options: ['90–100 g cotto (non togliere il grasso)', '60–70 g bresaola'] }
        ] },
      { id: 'pranzo', name: 'Pranzo', days: 'both', macro: { c: 65, p: 35, f: 10 },
        parts: [
          { label: 'Carboidrati', options: ['80 g riso Carnaroli'] },
          { label: 'Proteine', options: ['150 g carne', '200 g pesce'] },
          { label: 'Grassi', options: ['10 g olio EVO a crudo'] },
          { label: 'Verdure', options: ['100–200 g zucchine / melanzane grigliate'] }
        ] },
      { id: 'prewo', name: 'Pre-WO', days: 'on', macro: { c: 40, p: 25, f: 0 },
        when: '2 h prima di upper · 2,5–3 h prima di gambe',
        parts: [
          { label: 'Carboidrati', options: ['50 g crema di mais e tapioca', '50 g crema di riso (per confronto)'] },
          { label: 'Proteine', options: ['30 g proteine idrolizzate'] }
        ],
        note: 'Prova la crema di mais e tapioca e confronta le sensazioni con la crema di riso.' },
      { id: 'postwo', name: 'Post-WO', days: 'on', macro: { c: 40, p: 20, f: 0 },
        when: 'Nello spogliatoio',
        parts: [
          { label: 'Carboidrati', options: ['50 g Rice Krispies Kellogg’s (scatola azzurra)'] },
          { label: 'Proteine', options: ['25 g proteine idrolizzate'] }
        ] },
      { id: 'spuntino_off', name: 'Spuntino day off', days: 'off', macro: { c: 20, p: 30, f: 10 },
        parts: [
          { label: 'Frutta', options: ['1 banana'] },
          { label: 'Proteine', options: ['35 g proteine (qui vanno bene anche le isolate)'] },
          { label: 'Grassi', options: ['20 g frutta secca', '30 g Grana'] }
        ] },
      { id: 'cena', name: 'Cena', days: 'both', macro: { c: 60, p: 35, f: 10 },
        parts: [
          { label: 'Carboidrati', options: ['100 g pasta di kamut', '80 g pasta integrale'] },
          { label: 'Proteine', options: ['150 g carne', '200 g pesce'] },
          { label: 'Grassi', options: ['10 g olio EVO a crudo'] },
          { label: 'Verdure', options: ['100–200 g asparagi'] }
        ] }
    ]
  },

  program: {
    id: 'p1',
    name: 'Primo programma',
    general: [
      'Cardio: già sai (vedi il piano dieta).',
      'Recuperi sereni, a sensazione, dopo il top set. 2–3 min tra le serie senza cedimento.'
    ],
    priorities: [
      { id: 'legs', area: 'Leg day', text: 'Prima di tutto la gestione del setup. Se non sei certo della sensazione, fermati e rifai.' },
      { id: 'arms', area: 'Braccia', text: 'Tenere fermo l’omero. Ricorda che devi strizzare, non muovere semplicemente l’avambraccio.' },
      { id: 'push', area: 'Spinte', text: 'Smetti di deprimere/addurre così tanto: la tua struttura detta il setup e da lì ti schiacci nella panca. Scendi meno per non far girare in avanti le spalle in ogni spinta.' },
      { id: 'back', area: 'Dorso', text: 'Strizzare le scapole invece di arretrare l’omero portandoti tutto, e ricercare l’allungamento del dorsale, con la scapola che “va in fuori”.' }
    ],
    pattern: ['d1', 'd2', 'rest', 'd3', 'd4', 'rest'],
    sessions: [
      { id: 'd1', code: 'D1', name: 'Petto · Dorso · Braccia', prio: ['push', 'back', 'arms'], prewo: '2 h prima',
        exercises: [
          { id: 'panca45_multi', name: 'Panca 45 multi', scheme: 'RAMP 10', ramp: true,
            technique: 'Ti fermi al numero di rep; chiusa la serie alzi il carico. L’esercizio finisce quando non chiudi più le rep.',
            notes: 'Appoggiati alla panca, spalle lontane dalle orecchie e stop. Non addurre e deprimere eccessivamente. Usa il bilanciere per far elevare il torace mentre scendi; fermati quando arrivi al limite, senza far andare in avanti le spalle. Se ti serve, fermati: respira, controlla tutto e riparti.',
            sets: [{ l: 'Ramp 1', r: '10' }, { l: 'Ramp 2', r: '10' }, { l: 'Ramp 3', r: '10' }, { l: 'Ramp 4', r: '10' }] },
          { id: 'panca_piana_multi', name: 'Panca piana multi', scheme: '2×8/10',
            technique: 'Load set / Top set', notes: 'Uguale a sopra, ma sei su piana.',
            sets: [{ l: 'Load set', r: '8–10' }, { l: 'Top set', r: '8–10' }] },
          { id: 'croci_cavi_alti', name: 'Croci in piedi cavi alti', scheme: '2×12/15',
            technique: 'Load set / Top set',
            notes: 'Inclinati quanto serve. Mentre chiudi la rep, quasi in chiusura, butta AVANTI anche le spalle tenendo il petto in su. Quando torni, le spalle sono le prime a tornare in sede. Le rimandi avanti solo quando vuoi strizzare verso la fine della rep.',
            sets: [{ l: 'Load set', r: '12–15' }, { l: 'Top set', r: '12–15' }] },
          { id: 'pullover_manubrio', name: 'Pullover manubrio', scheme: 'RAMP 12', ramp: true, technique: '',
            notes: 'Ricorda quello che abbiamo visto sulla panca al cavo con la barra della lat. Più che il peso, cerca quella sensazione di scapola che “viene fuori da sotto” e spingi su il gomito per risalire. Se fai fatica, fallo al cavo come lo abbiamo già visto e poi vedremo questo.',
            sets: [{ l: 'Ramp 1', r: '12' }, { l: 'Ramp 2', r: '12' }, { l: 'Ramp 3', r: '12' }] },
          { id: 'lat_machine', name: 'Lat machine classica', scheme: '1×8/10 – 1×12',
            technique: 'Top set / Back-off',
            notes: 'Ricerca di nuovo la sensazione dell’esercizio precedente: lascia andare su il blocco spalla/scapola a fine allungamento e, quando parti a tirare, sono i primi a tornare in sede. Rimanici bello dritto sotto al cavo, senza sdraiarti. Ricorda in chiusura di “andarci sopra” con le spalle, così non chiudi le scapole.',
            sets: [{ l: 'Top set', r: '8–10' }, { l: 'Back-off', r: '12' }] },
          { id: 'dip', name: 'Dip', scheme: '1×MAX',
            technique: 'Zavorra oltre 10 rep ben gestite',
            notes: 'Consiglio la presa in diagonale tra la stretta e la larga della stazione per dip/trazioni. Ricorda: prima sei in tensione e poi scendi. Non devi andare giù e su a “elastico”: devi letteralmente percepire la catena petto/spalla/tricipite che lavora, non semplicemente scendere e raddrizzarti.',
            sets: [{ l: 'Max', r: 'max' }] },
          { id: 'curl_cavo_alto', name: 'Curl cavo alto singolo', scheme: '2×12',
            technique: 'Load set / Top set',
            notes: 'Lo hai provato: fallo fruttare studiando la ricerca del “picco” nella rep. Priorità all’accorciamento; allungare il braccio dritto qui non ci serve.',
            sets: [{ l: 'Load set', r: '12' }, { l: 'Top set', r: '12' }] }
        ] },
      { id: 'd2', code: 'D2', name: 'Gambe', prio: ['legs'], prewo: '2,5–3 h prima',
        exercises: [
          { id: 'leg_extension', name: 'Leg extension', scheme: '3×20-15-10',
            technique: 'Pump – alza il carico e buffer sulle 15 – alza il carico per “cedere” sulle 10. A prescindere da quante ne escono, non fermarti: aggiusti al prossimo giro.',
            notes: 'Falla come l’abbiamo provata, sia come esecuzione dei set che come setup con le gambe sul pad. Con “cedimento” si intende tenendo lo schema. Se la gamba intraruota, o ti fermi, respiri un attimo e riprovi tenendo lo schema, o lascia perdere.',
            sets: [{ l: 'Pump', r: '20' }, { l: 'Buffer', r: '15' }, { l: 'Cedimento', r: '10' }] },
          { id: 'leg_curl_sdraiato', name: 'Leg curl sdraiato', scheme: '2×10/12',
            technique: 'Load set / Top set', notes: '',
            sets: [{ l: 'Load set', r: '10–12' }, { l: 'Top set', r: '10–12' }] },
          { id: 'squat_multi', name: 'Squat multi', scheme: 'RAMP 8', ramp: true, technique: '',
            notes: 'Stance che abbiamo visto. Non avere fretta di partire e/o scendere. Priorità al setup e a tenerlo.',
            sets: [{ l: 'Ramp 1', r: '8' }, { l: 'Ramp 2', r: '8' }, { l: 'Ramp 3', r: '8' }, { l: 'Ramp 4', r: '8' }] },
          { id: 'pressa45_rana', name: 'Pressa 45 “a rana”', scheme: '2×8/12',
            technique: 'Load set / Top set',
            notes: 'Falla come l’abbiamo provata nel finale: schienale e piedi un pelo più su. Quando hai sentito tanto il retto.',
            sets: [{ l: 'Load set', r: '8–12' }, { l: 'Top set', r: '8–12' }] },
          { id: 'leg_curl_seduto', name: 'Leg curl seduto', scheme: '2×8/12',
            technique: 'Load set / Top set', notes: '',
            sets: [{ l: 'Load set', r: '8–12' }, { l: 'Top set', r: '8–12' }] },
          { id: 'calf_step_multi', name: 'Calf su step al multi', scheme: '1×8/12 – 1×20',
            technique: 'Top set / Back-off',
            notes: 'Prima serie: caricone, e cerca allungamento; se serve anche un micro fermo in basso per smollare il tendine. Seconda: scarica e strizza forte in su, scendendo anche meno se serve.',
            sets: [{ l: 'Top set', r: '8–12' }, { l: 'Back-off', r: '20' }] }
        ] },
      { id: 'd3', code: 'D3', name: 'Dorso · Tricipiti', prio: ['back', 'push', 'arms'], prewo: '2 h prima',
        exercises: [
          { id: 'pulldown', name: 'Pulldown', scheme: '4×20-15-10-10',
            technique: 'Pump – alza il carico e buffer sulle 15 – alza il carico e fai il load set con bufferino sulle 10 – stesso carico a cedimento. A prescindere da quante ne escono, non fermarti: aggiusti al prossimo giro.',
            notes: 'Come lo abbiamo visto: “spalle in avanti in chiusura”, così non scapoli. Non salire troppo o perdi il dorsale.',
            sets: [{ l: 'Pump', r: '20' }, { l: 'Buffer', r: '15' }, { l: 'Load set', r: '10' }, { l: 'Cedimento', r: '10' }] },
          { id: 'trazioni_prone', name: 'Trazioni presa prona', scheme: '2×MAX',
            technique: 'Load set / Top set · zavorra oltre 10 rep',
            notes: 'Gioca con la presa tra dentro o fuori i fermi della stazione. Premi su esterno mano, a costo di mandare in pump il tricipite. E resta il più dritto possibile.',
            sets: [{ l: 'Load set', r: 'max' }, { l: 'Top set', r: 'max' }] },
          { id: 'rematore_manubri_panca', name: 'Rematore manubri in appoggio su panca 30/45', scheme: 'RAMP 12', ramp: true, technique: '',
            notes: 'Manubri appoggiati su step per facilitare la presa alla partenza. Buttati sulla panca, prendili e fai quello che abbiamo visto sul discorso scapola. Parti arretrando il blocco spalla/scapola, tirando in fuori il petto, senza piegarti troppo di schiena. Con le braccia arrivi da solo e al massimo dai un colpetto in chiusura.',
            sets: [{ l: 'Ramp 1', r: '12' }, { l: 'Ramp 2', r: '12' }, { l: 'Ramp 3', r: '12' }] },
          { id: 'pulley_trazy', name: 'Pulley con trazy bar', scheme: 'RAMP 10', ramp: true, technique: '',
            notes: 'Gomiti più alti possibile finché stanno giù le spalle. Tira tutto l’asse dritto mano/braccia/spalla per far chiudere e deprimere le scapole e alzare il petto. Quasi “old school”: parti un pelo inclinato in avanti perché quel pulley è declinato, poi nella rep ti raddrizzi; quando sei lì lì per cedere, se anche ondeggi un pelo indietro, sticazzi. Carica, aria, tensione all’addome e tira.',
            sets: [{ l: 'Ramp 1', r: '10' }, { l: 'Ramp 2', r: '10' }, { l: 'Ramp 3', r: '10' }] },
          { id: 'panca_stretta_multi', name: 'Panca stretta multi', scheme: '1×8/12 – 1×20',
            technique: 'Top set / Back-off',
            notes: 'Scarica tanto e lavora con la tensione, non per il caricone. Se serve, anche con dei fermi.',
            sets: [{ l: 'Top set', r: '8–12' }, { l: 'Back-off', r: '20' }] }
        ] },
      { id: 'd4', code: 'D4', name: 'Spalle · Bicipiti', prio: ['push', 'arms'], prewo: '2 h prima',
        exercises: [
          { id: 'delta_piedi_singola', name: 'Delta in piedi singola', scheme: '2×8/12',
            technique: 'Load set / Top set', notes: 'Come l’abbiamo provata insieme.',
            sets: [{ l: 'Load set', r: '8–12' }, { l: 'Top set', r: '8–12' }] },
          { id: 'tirate_mento', name: 'Tirate al mento bilanciere', scheme: 'RAMP 12', ramp: true, technique: '',
            notes: 'Le mani sono ganci: pensa al gomito che va all’esterno e, in chiusura di rep, alza leggermente la mano per ruotare il braccio indietro.',
            sets: [{ l: 'Ramp 1', r: '12' }, { l: 'Ramp 2', r: '12' }, { l: 'Ramp 3', r: '12' }] },
          { id: 'shoulder_press', name: 'Shoulder press', scheme: 'RAMP 8', ramp: true, technique: '',
            notes: 'Come te l’ho fatta provare. Abituati al nuovo movimento e dimmi poi come lo senti tra petto e spalla.',
            sets: [{ l: 'Ramp 1', r: '8' }, { l: 'Ramp 2', r: '8' }, { l: 'Ramp 3', r: '8' }, { l: 'Ramp 4', r: '8' }] },
          { id: 'facepull', name: 'Face pull', scheme: 'RAMP 15', ramp: true, technique: '',
            notes: 'Mano all’interno della corda/vulken. Altezza del cavo: braccio parallelo al suolo. Miri a naso/occhi e in chiusura alzi per ruotare il braccio indietro. Molla e chiudi le scapole negli estremi della rep.',
            sets: [{ l: 'Ramp 1', r: '15' }, { l: 'Ramp 2', r: '15' }, { l: 'Ramp 3', r: '15' }] },
          { id: 'curl_concentrato_cavo', name: 'Curl concentrato al cavo basso su panca', scheme: '2×20',
            technique: 'Load set / Top set',
            notes: 'Panca di fronte al cavo basso, poco sopra per passare oltre il sellino, a 45/60 gradi come preferisci. Scendi ma non del tutto. Finché hai tensione, parti e supina da subito forte, e strizza al massimo pensando alla mano che va verso l’alto in chiusura.',
            sets: [{ l: 'Load set', r: '20' }, { l: 'Top set', r: '20' }] }
        ] }
    ]
  }
};
