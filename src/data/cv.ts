// Fonte: CV fornito da Leonardo (docx, dicembre 2026). Il numero di telefono è omesso di proposito dalla versione pubblica.
export const cv = {
  summary: {
    en: 'Mechanical Engineer working at the intersection of manufacturing technologies and industrial execution within the automotive industry. Current responsibilities include transforming production needs into practical engineering solutions, enabling new equipment/technologies, manufacturing processes and investment projects to move from concept to factory floor. My professional growth has been shaped by direct exposure to manufacturing, daily collaboration with multidisciplinary teams and continuous involvement in technically demanding industrial and luxury environments.',
    it: 'Ingegnere meccanico al confine tra tecnologie di produzione ed esecuzione industriale nel settore automotive. Oggi mi occupo di trasformare le esigenze della produzione in soluzioni ingegneristiche concrete, portando nuovi impianti e tecnologie, processi produttivi e progetti di investimento dall’idea fino alla linea. La mia crescita professionale nasce dal contatto diretto con la produzione, dalla collaborazione quotidiana con team multidisciplinari e dal lavoro continuo in ambienti industriali e del lusso tecnicamente esigenti.',
  },
  experience: [
    {
      company: 'Automobili Lamborghini S.p.A.',
      role: { en: 'CFK Technology Planner – Composites Centre', it: 'CFK Technology Planner – Centro Compositi' },
      period: { en: 'Jan 2024 – Present', it: 'Gen 2024 – oggi' },
      bullets: {
        en: [
          'Developed business cases for production-technology investments and process decisions on a €3M+ CAPEX portfolio, translating production requirements into equipment specifications',
          'Reference planner for a vehicle restyling program (~€20M), coordinating planning activities and supporting budget tracking across multiple functions',
          'Coordinated maintenance operations across multiple production plants, improving issue resolution efficiency and ensuring production continuity',
          'KPIs analysis and monitoring (OEE, availability >98%, energy consumption), identifying improvement opportunities and supporting data-driven decision making',
          'Supported introduction of new technologies including feasibility analysis, supplier evaluation, testing and start-up',
        ],
        it: [
          'Sviluppo di business case per investimenti in tecnologie di produzione e decisioni di processo su un portafoglio CAPEX (spese in conto capitale) di oltre 3 M€, traducendo i requisiti della produzione in specifiche di impianto',
          'Planner di riferimento per un programma di restyling di vettura (~20 M€), coordinando le attività di pianificazione e il monitoraggio del budget tra più funzioni',
          'Coordinamento delle attività di manutenzione su più stabilimenti produttivi, migliorando la risoluzione dei problemi e garantendo la continuità produttiva',
          'Analisi e monitoraggio dei KPI (indicatori chiave di prestazione): OEE (efficienza complessiva degli impianti), disponibilità >98%, consumi energetici, individuando opportunità di miglioramento e supportando decisioni basate sui dati',
          'Supporto all’introduzione di nuove tecnologie: analisi di fattibilità, valutazione fornitori, test e avviamento',
        ],
      },
    },
    {
      company: 'C.P.C. S.r.l.',
      role: { en: 'Manufacturing Engineer (Internship)', it: 'Manufacturing Engineer (tirocinio)' },
      period: { en: '2022 – 2023', it: '2022 – 2023' },
      bullets: {
        en: [
          'Contributed to industrialization of a CFRP automotive chassis (~10,000 units/year), supporting the transition from prototype to series production',
          'Developed semi-automated assembly line (robot-assisted) with the aim of improving production efficiency and repeatability',
          'Applied Lean methodologies to create new processes and optimize the existing ones and reduce inefficiencies',
          'Supported product and process validation (APQP, PFMEA, DVP&R), ensuring quality and production readiness',
        ],
        it: [
          'Contributo all’industrializzazione di un telaio automotive in CFRP (polimero rinforzato con fibra di carbonio, ~10.000 unità/anno), supportando il passaggio dal prototipo alla serie',
          'Sviluppo di una linea di assemblaggio semi-automatica assistita da robot, per migliorare efficienza e ripetibilità produttiva',
          'Applicazione di metodologie Lean per creare nuovi processi, ottimizzare quelli esistenti e ridurre le inefficienze',
          'Supporto alla validazione di prodotto e processo (APQP, PFMEA, DVP&R), garantendo qualità e prontezza alla produzione',
        ],
      },
    },
  ],
  education: [
    { degree: { en: 'MSc Automotive Engineering', it: 'Laurea Magistrale in Ingegneria del Veicolo' }, grade: '109/110', school: { en: 'University of Modena and Reggio Emilia', it: 'Università di Modena e Reggio Emilia' } },
    { degree: { en: 'BSc Automotive Engineering', it: 'Laurea Triennale in Ingegneria del Veicolo' }, grade: '102/110', school: { en: 'University of Modena and Reggio Emilia', it: 'Università di Modena e Reggio Emilia' } },
  ],
  skills: {
    technical: ['Manufacturing Engineering', 'Industrialization', 'Technology Planning', 'CAPEX', 'Tender Management', 'Supplier Management', 'Continuous Improvement', 'Process Optimization', 'Root Cause Analysis', 'Composite Manufacturing', 'APQP', 'PFMEA', 'DFM', 'Production KPIs (OEE)', 'Business Case & Investment Appraisal'],
    software: ['SAP (incl. MES)', 'PLM', 'Excel', 'Power BI', 'CATIA V5', 'Confluence', 'C-Place', 'AutoCAD'],
    basic: ['Python', 'Matlab', 'SQL', 'Polyworks', 'PiWeb'],
  },
  languages: [
    { en: 'Italian', it: 'Italiano', level: { en: 'Native', it: 'Madrelingua' } },
    { en: 'English', it: 'Inglese', level: { en: 'C1', it: 'C1' } },
    { en: 'French', it: 'Francese', level: { en: 'A1', it: 'A1' } },
  ],
};

export const cvLabels = {
  it: { summary: 'Profilo', experience: 'Esperienza', education: 'Formazione', skills: 'Competenze', technical: 'Tecniche', software: 'Software', basic: 'Base', languages: 'Lingue' },
  en: { summary: 'Profile', experience: 'Experience', education: 'Education', skills: 'Skills', technical: 'Technical', software: 'Software', basic: 'Basic', languages: 'Languages' },
};
