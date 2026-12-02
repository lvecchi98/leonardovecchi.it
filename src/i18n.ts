export type Lang = 'it' | 'en';

export const categories = ['letture', 'pensieri', 'ascolti', 'visioni', 'progetti'] as const;
export type Category = (typeof categories)[number];

export const t = {
  it: {
    home: 'Home',
    cv: 'Esperienze',
    journal: 'Diario',
    journalIntro: 'Quello che leggo, penso, ascolto e guardo.',
    all: 'Tutto',
    latest: 'Dal diario',
    seeAll: 'Tutto il diario',
    by: 'di',
    rating: 'Voto',
    back: '← Torna al diario',
    otherLang: 'English',
    contacts: 'Contatti',
    noPosts: 'Ancora nessun post.',
    cat: { letture: 'Letture', pensieri: 'Pensieri', ascolti: 'Ascolti', visioni: 'Visioni', progetti: 'Progetti' },
    dateLocale: 'it-IT',
  },
  en: {
    home: 'Home',
    cv: 'Experience',
    journal: 'Journal',
    journalIntro: 'What I read, think, listen to and watch.',
    all: 'All',
    latest: 'From the journal',
    seeAll: 'Whole journal',
    by: 'by',
    rating: 'Rating',
    back: '← Back to the journal',
    otherLang: 'Italiano',
    contacts: 'Contacts',
    noPosts: 'No posts yet.',
    cat: { letture: 'Reading', pensieri: 'Thoughts', ascolti: 'Listening', visioni: 'Watching', progetti: 'Projects' },
    dateLocale: 'en-GB',
  },
} as const;

export const paths = {
  en: { home: '/', cv: '/experience/', journal: '/journal/' },
  it: { home: '/it/', cv: '/it/esperienze/', journal: '/it/diario/' },
} as const;

export const formatDate = (d: Date, lang: Lang) =>
  d.toLocaleDateString(t[lang].dateLocale, { day: 'numeric', month: 'long', year: 'numeric' });
