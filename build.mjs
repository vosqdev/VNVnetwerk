import { mkdirSync, copyFileSync, readdirSync, statSync, writeFileSync, readFileSync, existsSync, renameSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST = join(__dirname, 'dist');
const PUBLIC = join(__dirname, 'public');

const origin = 'https://www.vnvnetwerk.nl';
const siteUrl = (process.env.SITE_URL || origin).replace(/\/+$/, '');
const ogImageUrl = `${siteUrl}/og-preview.jpg`;
const ogImageAlt = 'Vastgoed Netwerk Veluwe — De vastgoedclub van de Noordwest-Veluwe';
const joinUrl = 'https://form.jotform.com/242741981378366';
const calUrl =
  'https://calendar.google.com/calendar/embed?height=600&wkst=1&ctz=Europe%2FAmsterdam&showPrint=0&src=dmFzdGdvZWRuZXR3ZXJrdmVsdXdlQGdtYWlsLmNvbQ&src=bmwuZHV0Y2gjaG9saWRheUBncm91cC52LmNhbGVuZGFyLmdvb2dsZS5jb20&color=%23039BE5&color=%230B8043';

const navByLang = {
  nl: [
    ['/', 'Home'],
    ['/over-vnv.html', 'Over VNV'],
    ['/activiteiten.html', 'Activiteiten'],
    ['/deelnemers.html', 'Deelnemers'],
    ['/contact.html', 'Contact'],
  ],
  en: [
    ['/en/', 'Home'],
    ['/en/over-vnv.html', 'About VNV'],
    ['/en/activiteiten.html', 'Activities'],
    ['/en/deelnemers.html', 'Members'],
    ['/en/contact.html', 'Contact'],
  ],
};

const globeSvg = `<svg class="lang-icon" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a13 13 0 0 1 0 18a13 13 0 0 1 0-18"/></svg>`;

const logo =
  '<img src="/assets/aistudio/logo-vnv-3_84144dd7.png" width="50" height="53" alt=""><span>Vastgoed Netwerk<strong>Veluwe</strong></span>';

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function btn(text, url, kind = 'primary') {
  const isExternal = /^https?:\/\//.test(url);
  const extAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
  return `<a class="button ${kind}" href="${escapeHtml(url)}"${extAttrs}>${escapeHtml(text)}</a>`;
}

function img(name, alt, attrs = 'loading="lazy"') {
  const src = name.startsWith('/') ? name : `/media/${name}`;
  return `<img src="${src}" alt="${escapeHtml(alt)}" ${attrs}>`;
}

const municipalities = [
  'Ermelo',
  'Harderwijk',
  'Putten',
  'Nijkerk',
  'Nunspeet',
  'Elburg',
  'Oldebroek',
  'Hattem',
  'Heerde',
];

const faqNl = [
  [
    'Wat is Vastgoed Netwerk Veluwe (VNV)?',
    'Vereniging Vastgoed Netwerk Veluwe (VNV) is de vastgoedclub voor de Noordwest-Veluwe. Het initiatief startte in 2023 en de vereniging werd in 2024 officieel opgericht om vastgoedprofessionals uit verschillende disciplines persoonlijk met elkaar te verbinden.',
  ],
  [
    'In welke gemeenten is Vastgoed Netwerk Veluwe actief?',
    'De leden van VNV zijn actief in negen Veluwse gemeenten: Ermelo, Harderwijk, Putten, Nijkerk, Nunspeet, Elburg, Oldebroek, Hattem en Heerde.',
  ],
  [
    'Welke vakgebieden en bedrijven zijn aangesloten bij VNV?',
    'Binnen VNV zijn 51 bedrijven vertegenwoordigd uit de hele vastgoedketen: ontwikkelaars, aannemers, architecten, adviseurs, makelaars, taxateurs, beleggers, financiers, woningcorporaties, gemeenten, vastgoedbeheerders en vastgoedjuristen.',
  ],
  [
    'Hoe vaak organiseert VNV bijeenkomsten?',
    'VNV organiseert minimaal vier bijeenkomsten per jaar op locatie bij bedrijven en projecten op de Noordwest-Veluwe, aangevuld met informele netwerkborrels en diners.',
  ],
  [
    'Wat zijn de criteria om lid te worden van Vastgoed Netwerk Veluwe?',
    'Leden zijn actief in de vastgoedsector op de Noordwest-Veluwe, vertegenwoordigen hun organisatie op directie-, beleids- of organisatieniveau (in basis één lid per organisatie) en wonen minstens 60% van de bijeenkomsten bij. Een ballotagecommissie adviseert het bestuur over toelating.',
  ],
  [
    'Kan ik eerst vrijblijvend kennismaken of als introducé mee?',
    'Ja. Werk je in vastgoed op de Noordwest-Veluwe, dan kun je via de contactpagina een aanvraag doen om een keer als introducé aan te sluiten bij een bijeenkomst of een vraag te stellen aan het bestuur.',
  ],
];

const faqEn = [
  [
    'What is Vastgoed Netwerk Veluwe (VNV)?',
    'Association Vastgoed Netwerk Veluwe (VNV) is the real estate network for the Northwest Veluwe in the Netherlands. Initiated in 2023 and formally founded in 2024, VNV connects real estate leaders across disciplines through on-site meetings and peer exchange.',
  ],
  [
    'Which municipalities does Vastgoed Netwerk Veluwe cover?',
    'VNV members operate across nine Veluwe municipalities in Gelderland: Ermelo, Harderwijk, Putten, Nijkerk, Nunspeet, Elburg, Oldebroek, Hattem, and Heerde.',
  ],
  [
    'Which real estate disciplines and companies are members of VNV?',
    'VNV represents 51 organizations spanning the full real estate value chain: developers, contractors, architects, consultants, brokers, investors, financiers, housing associations, municipalities, property managers, and legal advisors.',
  ],
  [
    'How often does VNV organize gatherings?',
    'VNV hosts at least four on-site meetings per year at member companies and development projects across the Northwest Veluwe, alongside informal networking drinks.',
  ],
  [
    'What are the criteria to join Vastgoed Netwerk Veluwe?',
    'Members are active in Northwest Veluwe real estate, represent their company at executive, policy, or management level (generally one representative per organization), and attend at least 60% of meetings. An admissions committee advises the board.',
  ],
  [
    'Can I attend an event as a guest before applying for membership?',
    'Yes. Real estate professionals active in the Northwest Veluwe can use the contact page to request a guest invitation to an upcoming event or ask the board a question.',
  ],
];

function renderFaqSection(items, lang = 'nl') {
  const isEn = lang === 'en';
  const eyebrow = isEn ? 'FREQUENTLY ASKED QUESTIONS' : 'VEELGESTELDE VRAGEN';
  const heading = isEn ? 'About Vastgoed Netwerk Veluwe' : 'Veelgestelde vragen over VNV';
  const lead = isEn
    ? 'Direct answers about our region, member organizations, events, and admission criteria.'
    : 'Heldere antwoorden over ons werkgebied, aangesloten vakgebieden, bijeenkomsten en het lidmaatschap.';
  const list = items
    .map(
      ([q, a], i) =>
        `<details class="faq-item glass"${i === 0 ? ' open' : ''}><summary>${escapeHtml(q)}</summary><div class="faq-answer"><p>${escapeHtml(a)}</p></div></details>`
    )
    .join('');
  return `<section class="section faq-section" id="veelgestelde-vragen"><div class="shell"><div class="section-head"><div><p class="eyebrow">${eyebrow}</p><h2>${heading}</h2></div><p>${lead}</p></div><div class="faq-list">${list}</div></div></section>`;
}

function buildFaqSchema(items, canonicalUrl) {
  return {
    '@type': 'FAQPage',
    '@id': `${canonicalUrl}#faq`,
    mainEntity: items.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: a,
      },
    })),
  };
}

function page(file, title, desc, main, lang = 'nl', opts = {}) {
  const isEn = lang === 'en';
  const fullTitle =
    file === 'index.html'
      ? `Vastgoed Netwerk Veluwe — ${title}`
      : `${title} — Vastgoed Netwerk Veluwe`;
  const nlPath = file === 'index.html' ? '/' : `/${file}`;
  const enPath = file === 'index.html' ? '/en/' : `/en/${file}`;
  const pagePath = isEn ? enPath : nlPath;
  const canonicalUrl = `${siteUrl}${pagePath}`;
  const altNlUrl = `${siteUrl}${nlPath}`;
  const altEnUrl = `${siteUrl}${enPath}`;
  const switchHref = isEn ? nlPath : enPath;
  const otherLang = isEn ? 'nl' : 'en';
  const otherLangLabel = isEn ? 'NL' : 'EN';
  const switchTitle = isEn ? 'Nederlandse versie' : 'English version';
  const switchAria = isEn ? 'Schakel naar Nederlands' : 'Switch to English';
  const homeHref = isEn ? '/en/' : '/';
  const joinCtaHref = isEn ? '/en/contact.html#lid-worden' : '/contact.html#lid-worden';
  const joinCtaLabel = isEn ? 'Join VNV' : 'Lid worden';
  const locale = isEn ? 'en_US' : 'nl_NL';
  const altLocale = isEn ? 'nl_NL' : 'en_US';
  const langTag = isEn ? 'en-US' : 'nl-NL';
  const altOgText = isEn
    ? 'Vastgoed Netwerk Veluwe — The real estate network of the Northwest Veluwe'
    : ogImageAlt;
  const pageType = opts.pageType || 'WebPage';
  const orgDescription = isEn
    ? 'Association Vastgoed Netwerk Veluwe (VNV) connects real estate professionals from 51 companies across 9 municipalities in the Northwest Veluwe through company visits, project tours, and networking events.'
    : 'Vereniging Vastgoed Netwerk Veluwe (VNV) verbindt vastgoedprofessionals van 51 bedrijven in 9 gemeenten op de Noordwest-Veluwe via bedrijfsbezoeken, projectbezoeken en netwerkbijeenkomsten.';

  const graph = [
    {
      '@type': ['Organization', 'NGO'],
      '@id': `${siteUrl}/#organization`,
      name: 'Vereniging Vastgoed Netwerk Veluwe',
      alternateName: ['VNV', 'Vastgoed Netwerk Veluwe', 'Vastgoedclub Noordwest-Veluwe'],
      description: orgDescription,
      url: `${siteUrl}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/assets/aistudio/logo-vnv-3_84144dd7.png`,
        width: 258,
        height: 275,
      },
      image: ogImageUrl,
      email: 'vastgoednetwerkveluwe@gmail.com',
      foundingDate: '2024',
      sameAs: [
        'https://www.linkedin.com/company/vastgoed-netwerk-veluwe/',
        'https://www.vnvnetwerk.nl/',
      ],
      knowsAbout: isEn
        ? [
            'Real estate development',
            'Commercial and residential construction',
            'Architecture and urban planning',
            'Real estate brokerage and financing',
            'Property management and investment',
            'Housing associations and municipal spatial policy',
            'Grid congestion and climate adaptation in real estate',
          ]
        : [
            'Vastgoedontwikkeling',
            'Bouw en aannemerij',
            'Architectuur en stedenbouw',
            'Makelaardij en vastgoedfinanciering',
            'Vastgoedbeheer en beleggen',
            'Woningcorporaties en gemeenten',
            'Netcongestie, betaalbaarheid en klimaatadaptatie in vastgoed',
          ],
      areaServed: [
        ...municipalities.map((city) => ({
          '@type': 'AdministrativeArea',
          name: city,
          containedInPlace: {
            '@type': 'AdministrativeArea',
            name: 'Gelderland, Netherlands',
          },
        })),
        {
          '@type': 'Place',
          name: 'Noordwest-Veluwe',
        },
      ],
      member: [
        { '@type': 'Person', name: 'Patrick Vos', jobTitle: isEn ? 'Chair' : 'Voorzitter' },
        { '@type': 'Person', name: 'Bert Vinke', jobTitle: isEn ? 'Secretary' : 'Secretaris' },
        { '@type': 'Person', name: 'Corstiaan Schuld', jobTitle: isEn ? 'Treasurer' : 'Penningmeester' },
        { '@type': 'Person', name: 'Niels Orij', jobTitle: isEn ? 'Committee Member' : 'Commissielid' },
        { '@type': 'Person', name: 'Harry Frens', jobTitle: isEn ? 'Committee Member' : 'Commissielid' },
      ],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: isEn ? 'membership and inquiries' : 'lidmaatschap en kennismaking',
        email: 'vastgoednetwerkveluwe@gmail.com',
        url: `${siteUrl}${isEn ? '/en/contact.html' : '/contact.html'}`,
        availableLanguage: ['nl', 'en'],
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: `${siteUrl}/`,
      name: 'Vastgoed Netwerk Veluwe',
      alternateName: 'VNV',
      description: orgDescription,
      inLanguage: ['nl-NL', 'en-US'],
      publisher: { '@id': `${siteUrl}/#organization` },
    },
    {
      '@type': pageType,
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: fullTitle,
      description: desc,
      inLanguage: langTag,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: ogImageUrl,
        width: 1200,
        height: 630,
      },
    },
  ];

  if (file !== 'index.html') {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${siteUrl}${homeHref}`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: title,
          item: canonicalUrl,
        },
      ],
    });
  }

  if (Array.isArray(opts.extraGraph)) {
    for (const node of opts.extraGraph) {
      graph.push(typeof node === 'function' ? node(canonicalUrl) : node);
    }
  }

  const structuredData = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  }).replaceAll('<', '\\u003c');

  const navItems = navByLang[lang] || navByLang.nl;
  const links = navItems
    .map(([href, label]) => {
      const isCurrent = href === pagePath;
      return `<a href="${href}"${isCurrent ? ' aria-current="page"' : ''}>${label}</a>`;
    })
    .join('');

  const ui = isEn
    ? {
        skip: 'Skip to content',
        homeAria: 'Vastgoed Netwerk Veluwe, homepage',
        navAria: 'Main navigation',
        footTagline: 'The network for real estate professionals in the Northwest Veluwe.',
        footExplore: 'Explore the network',
        footAbout: 'About VNV',
        footActivities: 'Activities',
        footMembers: 'Members',
        footStay: 'Get in touch',
        footContact: 'Contact & membership',
        footNews: 'News',
        footPrivacy: 'Privacy & disclaimer',
        modalCloseAria: 'Close pop-up',
        modalCloseBtn: 'Close',
        modalBody: `
        <p>To access certain parts of this website, users may be asked to provide personal and/or company details, such as name and contact information. Such data will be treated confidentially by VNV at all times and processed solely in connection with the relationship with VNV. VNV will not share user data with third parties unless necessary to provide services or products requested by the user, in which case those third parties are not permitted to use the data for any other purpose.</p>
        <p>When visiting websites on the internet, technical information such as IP address, operating system, and browser type is automatically exchanged between computers and servers. This information is available to website administrators and may be used solely to improve the quality and accessibility of the website, after which it is removed.</p>
        <p>Cookies are small text files placed on a visitor’s device by a webpage to remember preferences or improve site performance. Insofar as VNV uses such cookies, they serve solely to make our website function efficiently and not to track individual browsing behavior.</p>
        <p>The VNV website contains links to external websites outside the VNV domain for informational purposes only. Neither VNV nor the administrator of this website is responsible or liable for the content or privacy practices of external websites.</p>
        <h3>Disclaimer</h3>
        <p>Although VNV and the administrator of this website take the utmost care to ensure the reliability and accuracy of the published information, inaccuracies may occur. Neither VNV nor the administrator of this website is responsible or liable for any consequences arising from the use of the information provided, nor for any damage resulting from inaccuracies, omissions, technical failures, or issues inherent to distributing information over the internet. No rights can be derived from the information presented on this website.</p>`,
      }
    : {
        skip: 'Naar inhoud',
        homeAria: 'Vastgoed Netwerk Veluwe, homepage',
        navAria: 'Hoofdnavigatie',
        footTagline: 'Het netwerk voor vastgoedprofessionals op de Noordwest-Veluwe.',
        footExplore: 'Ontdek het netwerk',
        footAbout: 'Over VNV',
        footActivities: 'Activiteiten',
        footMembers: 'Deelnemers',
        footStay: 'Blijf in contact',
        footContact: 'Contact en lidmaatschap',
        footNews: 'Nieuws',
        footPrivacy: 'Privacy en disclaimer',
        modalCloseAria: 'Sluit pop-up',
        modalCloseBtn: 'Sluiten',
        modalBody: `
        <p>Om toegang te krijgen tot bepaalde onderdelen van deze website, kan de gebruiker worden gevraagd om persoonlijke en/of bedrijfsgegevens op te geven, zoals naam en adres. Dergelijke gegevens zullen door VNV te allen tijde vertrouwelijk worden behandeld en alleen ten behoeve van de relatie met VNV worden verwerkt. VNV zal de gegevens van de gebruikers niet aan derden verstrekken, tenzij dit noodzakelijk is voor het leveren van de door de gebruikers bestelde diensten en/of producten. In dergelijk gevallen zijn deze derden niet gerechtigd de gegevens voor enig ander doel te gebruiken dan in verband met het leveren van de door de gebruikers bestelde diensten en/of producten.</p>
        <p>Hoewel niet iedere gebruiker zich er wellicht van bewust is, wordt door uw aanwezigheid op het Internet tussen uw computer en andere computersystemen continu informatie uitgewisseld, zoals IP-nummer, type besturingssysteem, type internetbrowser, etc. Bij beheerders van de computersystemen en websites is deze informatie beschikbaar en kan die informatie worden gebruikt om kwaliteit en toegankelijkheid van de betreffende website te verbeteren. Voorzover onze beheerder dergelijke gegevens gebruikt, worden deze gegevens louter en alleen ten behoeve van het verbeteren van onze website gebruikt en zal de informatie na gebruik worden verwijderd.</p>
        <p>Cookies zijn kleine tekstbestanden die automatisch door een bezochte internetpagina op de computer van een bezoeker worden geplaatst. In deze cookies kunnen bijvoorbeeld de voorkeuren van de bezoeker worden vastgelegd, zodat de internetpagina bij een volgend bezoek automatisch aan deze voorkeuren kan worden aangepast. Ook kunnen (tijdelijke) cookies worden gebruikt om de werking van een internetpagina te verbeteren. Voor zover VNV dergelijke cookies gebruikt, zijn deze bedoeld om onze website efficiënter te laten werken en niet om gegevens over het individuele internetgebruik te verzamelen.</p>
        <p>De website van VNV bevat links naar andere websites die buiten het VNV domein liggen. Deze links zijn slechts opgenomen ter informatie aan de gebruikers van onze site. Noch VNV, noch de beheerder van deze website is verantwoordelijk en/of aansprakelijk voor de inhoud van de andere websites, noch voor de privacybescherming op die sites.</p>
        <h3>Disclaimer</h3>
        <p>Ondanks het feit dat VNV en de beheerder van deze website de uiterste zorg besteden aan de betrouwbaarheid en de actualiteit van de gegevens, kunnen hierin onjuistheden voorkomen. Noch VNV, noch de beheerder van deze website is verantwoordelijk of aansprakelijk voor de gevolgen van het overnemen of gebruiken van de verstrekte informatie. VNV en de beheerder zijn evenmin verantwoordelijk of aansprakelijk voor schade als gevolg van onjuistheden, onvolledigheden, problemen veroorzaakt door of inherent aan het verspreiden van informatie via Internet alsmede als gevolg van technische storingen. Aan de gepresenteerde informatie kunnen géén rechten worden ontleend.</p>`,
      };

  const prefix = isEn ? '/en' : '';
  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
  <meta name="googlebot" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
  <meta name="author" content="Vereniging Vastgoed Netwerk Veluwe">
  <meta name="geo.region" content="NL-GE">
  <meta name="geo.placename" content="Noordwest-Veluwe">
  <meta name="theme-color" content="#142b22">
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(desc)}">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <link rel="alternate" hreflang="nl" href="${escapeHtml(altNlUrl)}">
  <link rel="alternate" hreflang="en" href="${escapeHtml(altEnUrl)}">
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(altNlUrl)}">
  <link rel="sitemap" type="application/xml" title="Sitemap" href="${escapeHtml(`${siteUrl}/sitemap.xml`)}">
  <link rel="alternate" type="text/plain" title="LLMs.txt" href="${escapeHtml(`${siteUrl}/llms.txt`)}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="${locale}">
  <meta property="og:locale:alternate" content="${altLocale}">
  <meta property="og:site_name" content="Vastgoed Netwerk Veluwe">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:title" content="${escapeHtml(fullTitle)}">
  <meta property="og:description" content="${escapeHtml(desc)}">
  <meta property="og:image" content="${escapeHtml(ogImageUrl)}">
  <meta property="og:image:secure_url" content="${escapeHtml(ogImageUrl)}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeHtml(altOgText)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(fullTitle)}">
  <meta name="twitter:description" content="${escapeHtml(desc)}">
  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">
  <meta name="twitter:image:alt" content="${escapeHtml(altOgText)}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/assets/aistudio/logo-vnv-3_84144dd7.png" type="image/png" sizes="258x275">
  <link rel="apple-touch-icon" href="/assets/aistudio/logo-vnv-3_84144dd7.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css">
  <script type="application/ld+json">${structuredData}</script>
  <script defer src="/menu.js"></script>
</head>
<body>
  <a class="skip" href="#inhoud">${ui.skip}</a>
  <header class="mast">
    <div class="shell bar glass">
      <a class="brand" href="${homeHref}" aria-label="${ui.homeAria}">${logo}</a>
      <button type="button" class="menu" aria-expanded="false" aria-controls="navigatie"><span class="menu-bars" aria-hidden="true"><span></span><span></span><span></span></span><span class="menu-label">Menu</span></button>
      <nav id="navigatie" aria-label="${ui.navAria}">${links}<div class="nav-cta-row"><a class="button primary nav-cta" href="${joinCtaHref}">${joinCtaLabel}</a><a class="lang-switch" href="${switchHref}" hreflang="${otherLang}" lang="${otherLang}" aria-label="${switchAria}" title="${switchTitle}">${globeSvg}<span>${otherLangLabel}</span></a></div></nav>
    </div>
  </header>
  <main id="inhoud">${main}</main>
  <footer>
    <div class="shell foot">
      <div>
        <a class="brand" href="${homeHref}">${logo}</a>
        <p>${ui.footTagline}</p>
      </div>
      <div>
        <h2>${ui.footExplore}</h2>
        <a href="${prefix}/over-vnv.html">${ui.footAbout}</a>
        <a href="${prefix}/activiteiten.html">${ui.footActivities}</a>
        <a href="${prefix}/deelnemers.html">${ui.footMembers}</a>
      </div>
      <div>
        <h2>${ui.footStay}</h2>
        <a href="${prefix}/contact.html">${ui.footContact}</a>
        <a href="https://www.linkedin.com/company/vastgoed-netwerk-veluwe/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href="${prefix}/activiteiten.html">${ui.footNews}</a>
      </div>
    </div>
    <div class="shell footnotes">
      <small>&copy; 2026 Vastgoed Netwerk Veluwe | Design VOVON</small>
      <button type="button" class="footnote-trigger" data-modal-open="disclaimer-modal">${ui.footPrivacy}</button>
    </div>
  </footer>
  <dialog id="disclaimer-modal" class="modal" aria-labelledby="disclaimer-titel">
    <div class="modal-card">
      <div class="modal-head">
        <div>
          <p class="eyebrow">VASTGOED NETWERK VELUWE</p>
          <h2 id="disclaimer-titel">Privacy &amp; Disclaimer</h2>
        </div>
        <button type="button" class="modal-close" data-modal-close aria-label="${ui.modalCloseAria}">&times;</button>
      </div>
      <div class="modal-body">${ui.modalBody}
      </div>
      <div class="modal-foot">
        <button type="button" class="button primary" data-modal-close>${ui.modalCloseBtn}</button>
      </div>
    </div>
  </dialog>
</body>
</html>
`;

  const outPath = isEn ? join(DIST, 'en', file) : join(DIST, file);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, html, 'utf-8');
}

function intro(label, h, body, media = 'veluwe.jpg', pos = 'center') {
  const src = media.startsWith('/') ? media : `/media/${media}`;
  return `<section class="subhero" style="--scene:url(${src});--scene-pos:${pos}"><div class="shell"><div class="subcopy glass-dark"><p class="eyebrow">${label}</p><h1>${h}</h1><p>${body}</p></div></div></section>`;
}

const events = [
  [
    '/assets/aistudio/photo-2023-12-07-22-39-45_orig_7a6b1bb8.jpg',
    'VNV-deelnemers bij een bedrijfsbezoek',
    'Bedrijfsbezoeken',
    'Een kijkje op locatie bij bedrijven uit het netwerk. Je ziet hoe vakgenoten werken en hebt meteen iets om over door te praten.',
  ],
  [
    '/assets/aistudio/photo-2024-02-16-12-26-55_orig_d516153f.jpg',
    'VNV-leden komen informeel samen',
    'Netwerkbijeenkomsten',
    'Tijdens borrels en diners is er ruimte voor nieuwe contacten en gesprekken over wat er speelt in de vastgoedsector.',
  ],
  [
    '/assets/aistudio/photo-2024-05-29-21-58-48-2_orig_ab2fd762.jpg',
    'VNV-deelnemers op een projectlocatie',
    'Projectbezoeken',
    'Samen een project in de regio bekijken en met betrokkenen bespreken welke keuzes het verschil maakten.',
  ],
];

const cards = events
  .map(
    ([m, a, t, p]) =>
      `<article class="card glass">${img(m, a)}<div class="card-copy"><h3>${t}</h3><p>${p}</p></div></article>`
  )
  .join('');

function split(label, title, body, media, alt, links = '', extra = '') {
  return `<section class="section ${extra}"><div class="shell split"><div><p class="eyebrow">${label}</p><h2>${title}</h2><p>${body}</p>${links}</div><div class="photo">${img(media, alt)}</div></div></section>`;
}

function copyDir(src, dest) {
  if (!existsSync(src)) return;
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src)) {
    const srcPath = join(src, entry);
    const destPath = join(dest, entry);
    if (statSync(srcPath).isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}

function buildFavicon() {
  const logoPath = join(PUBLIC, 'assets', 'aistudio', 'logo-vnv-3_84144dd7.png');
  if (!existsSync(logoPath)) return;
  const b64 = readFileSync(logoPath).toString('base64');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="2" y="2" width="60" height="60" rx="14" fill="#F7F5F0" stroke="#D1A666" stroke-width="2.5"/>
  <image href="data:image/png;base64,${b64}" x="7" y="5" width="50" height="54" preserveAspectRatio="xMidYMid meet"/>
</svg>
`;
  writeFileSync(join(DIST, 'favicon.svg'), svg, 'utf-8');
}

function optimizeDistImages() {
  const targets = [
    ['logo_VOVON_development_zwart_groot_ccfb5153.png', ['-resize', '480x240>', '-strip']],
    ['brandt-bedrijfsmakelaars-logo-1_1_orig_ae666641.png', ['-resize', '480x240>', '-strip']],
    ['Ventus-Advies_aa6bc5b1.jpg', ['-resize', '480x240>', '-strip', '-quality', '86']],
    ['Gemini_Generated_Image_02e006a7_4e79a76d.png', ['-resize', '720x720>', '-strip']],
    ['Scherm_afbeelding_2026-12-23_om_12.16.00_9313997f.png', ['-resize', '1440x1080>', '-strip', 'PNG8:']],
  ];

  for (const [file, args] of targets) {
    const filePath = join(DIST, 'assets', 'aistudio', file);
    if (!existsSync(filePath)) continue;
    const ext = file.endsWith('.jpg') ? '.jpg' : '.png';
    const tmpPath = `${filePath}.tmp${ext}`;
    const formatPrefix = args[args.length - 1]?.endsWith(':') ? args.pop() : '';
    try {
      execFileSync('convert', [filePath, ...args, `${formatPrefix}${tmpPath}`], { stdio: 'ignore' });
      if (existsSync(tmpPath)) {
        renameSync(tmpPath, filePath);
      }
    } catch {
      if (existsSync(tmpPath)) unlinkSync(tmpPath);
    }
  }
}

mkdirSync(DIST, { recursive: true });
copyDir(PUBLIC, DIST);
optimizeDistImages();
buildFavicon();

page(
  'index.html',
  'Vastgoedclub Noordwest-Veluwe',
  'Vastgoed Netwerk Veluwe is dé vastgoedclub van de Noordwest-Veluwe. Ontmoet vakgenoten uit 9 gemeenten en 51 bedrijven tijdens bijeenkomsten en projectbezoeken.',
  `
  <section class="hero">
    <div class="shell hero-grid">
      <div class="hero-copy">
        <p class="eyebrow">VASTGOED NETWERK VELUWE</p>
        <h1>De vastgoedclub<br>van de Veluwe<span>.</span></h1>
        <p>Ontmoet vakgenoten uit de regio. Wissel ervaringen uit over ontwikkelen, bouwen, beheren en beleggen.</p>
        <div class="actions">${btn('Bekijk de activiteiten', 'activiteiten.html', 'light')}${btn('Lid worden', 'contact.html#lid-worden', 'ghost')}</div>
      </div>
      <aside class="hero-aside glass-dark">
        <p class="eyebrow">NOORDWEST-VELUWE</p>
        <h2>Waar ondernemers elkaar ontmoeten</h2>
        <p>Van een kijk achter de schermen tot een goed gesprek aan tafel.</p>
        <a class="inline" href="over-vnv.html">Maak kennis met VNV</a>
      </aside>
    </div>
  </section>
  <section class="section gatherings">
    <div class="shell">
      <div class="section-head">
        <div>
          <p class="eyebrow">OP LOCATIE EN AAN TAFEL</p>
          <h2>Onze bijeenkomsten</h2>
        </div>
        <p>We komen samen bij bedrijven en projecten op de Veluwe. Zo leer je niet alleen mensen kennen, maar ook wat er in de regio in de praktijk gebeurt.</p>
      </div>
      <div class="cards">${cards}</div>
    </div>
  </section>
  ${split(
    'OVER HET NETWERK',
    'Samenwerken aan de Veluwe',
    'Netcongestie, betaalbaarheid en klimaatadaptatie spelen bij veel vastgoedprojecten tegelijk. Binnen VNV delen opdrachtgevers en opdrachtnemers hun aanpak, ook buiten de eigen discipline.',
    '/assets/aistudio/photo-2024-05-29-21-58-06_orig_ff7bdd40.jpg',
    'Vastgoedprofessionals op een locatie op de Veluwe',
    btn('Meer over VNV', 'over-vnv.html')
  )}
  ${renderFaqSection(faqNl, 'nl')}
  <section class="join">
    <div class="shell join-inner glass-dark">
      <div>
        <p class="eyebrow">VASTGOED NETWERK VELUWE</p>
        <h2>Sluit aan bij het netwerk</h2>
        <p>Werk je in vastgoed op de Noordwest-Veluwe? Vraag een lidmaatschap aan of kom eerst een keer kennismaken.</p>
      </div>
      <div class="actions">${btn('Lid worden', 'contact.html#lid-worden', 'light')}${btn('Kom eerst kennismaken', 'contact.html#kennismaken', 'ghost')}</div>
    </div>
  </section>`,
  'nl',
  {
    extraGraph: [(canonicalUrl) => buildFaqSchema(faqNl, canonicalUrl)],
  }
);

const board = [
  ['Patrick Vos', 'Voorzitter', '/assets/aistudio/patrick_orig_241c3605.jpeg'],
  ['Bert Vinke', 'Secretaris', '/assets/aistudio/bert_orig_1cc6a1d1.jpeg'],
  ['Corstiaan Schuld', 'Penningmeester', '/assets/aistudio/corstiaan_orig_d8b8f661.jpeg'],
  ['Niels Orij', 'Commissielid', '/assets/aistudio/niels_orig_bcef2100.jpeg'],
  ['Harry Frens', 'Commissielid', '/assets/aistudio/harry_orig_02a83824.jpg'],
];

const members = board
  .map(
    ([name, role, photo]) =>
      `<article class="person glass">${img(photo, 'Portret van ' + name)}<h3>${name}</h3><p>${role}</p></article>`
  )
  .join('');

page(
  'over-vnv.html',
  'Over VNV',
  'Maak kennis met Vereniging Vastgoed Netwerk Veluwe, het werkgebied in 9 Veluwse gemeenten, het bestuur en de criteria voor lidmaatschap.',
  intro(
    'OVER VNV',
    'Een netwerk dat je ook buiten de vergadertafel ontmoet.',
    'VNV brengt vastgoedprofessionals samen die actief zijn op de Noordwest-Veluwe.',
    'samen.jpg'
  ) +
    split(
      'DE VERENIGING',
      'Kennis uit de regio, gedeeld in de regio',
      'Het initiatief begon in 2023 en de vereniging is in 2024 opgericht. We organiseren minstens vier bijeenkomsten per jaar. Onze leden delen kennis en contacten, met ruimte voor verschillende disciplines en perspectieven.',
      'regio.svg',
      'Kaart van het Netwerk VNV',
      btn('Bekijk het lidmaatschap', 'deelnemers.html'),
      'map-section'
    ) +
    `<section class="section gatherings"><div class="shell"><div class="section-head"><div><p class="eyebrow">ORGANISATIE</p><h2>Het bestuur</h2></div></div><div class="people">${members}</div><div class="board-mission glass"><p><strong>Ons doel?</strong> Het versterken en uitbreiden van netwerk verbindingen op de Veluwe! Bij ons komen opdrachtgevers en opdrachtnemers samen in een levendig netwerk waar nieuwe leden altijd welkom zijn. We organiseren minimaal vier bijeenkomsten per jaar, vaak samen met onze leden, en daarnaast zijn er ook netwerkborrels die je niet wilt missen. Sluit je aan en laat je inspireren en motiveren door gelijkgestemden!</p></div></div></section>` +
    `<section class="section membership-section" id="lidmaatschap-vnv">
      <div class="shell membership-card glass-dark">
        <div class="membership-copy">
          <p class="eyebrow">CRITERIA &amp; TOELATING</p>
          <h2>Lidmaatschap VNV</h2>
          <p>Wij verwelkomen zowel ervaren professionals als nieuwe talenten om een evenwichtig netwerk te creëren. Voor lidmaatschap hanteren we <strong>minimaal</strong> de volgende criteria; we verwachten dat leden:</p>
          <ul class="criteria-list">
            <li>Actief zijn in de vastgoedsector en noord-west Veluwe;</li>
            <li>Een bedrijf vertegenwoordigen op directie-, beleids- of organisatieniveau;</li>
            <li>Aantoonbare ervaring en een goede reputatie in de vastgoedsector bezitten;</li>
            <li>Per organisatie, afhankelijk van de omvang en structuur, in basis één vertegenwoordiger als lid;</li>
            <li>Het criterium voor lidmaatschap is dat men een werkzaam leven heeft;</li>
            <li>Er wordt naar gestreefd om leden te werven in de volgende bedrijfscategorieën: aannemers, adviseurs, ontwerp (architect, stedenbouw, constructeur), beleggers, corporaties (ook zorg), financiers, gemeenten, juristen (advocaten / notarissen / fiscalisten), makelaars, ontwikkelaars, vastgoedbeheerders;</li>
            <li>VNV streeft naar een gezonde mix tussen de leden van de verschillende disciplines;</li>
            <li>Om het netwerk levendig te houden, wordt van elk lid een actieve bijdrage verwacht, door minstens 60% van de bijeenkomsten bij te wonen.</li>
          </ul>
          <p>Het bestuur van de vereniging wordt ondersteund door een ballotagecommissie bij het toelaten van nieuwe leden. Deze commissie beoordeelt de aanvragen en adviseert het bestuur op basis van vastgestelde criteria, om zo de samenhang, cultuur en kwaliteit binnen onze vereniging te waarborgen.</p>
          <div class="actions">${btn('Lid worden', 'contact.html#lid-worden', 'light')}${btn('Kom eerst kennismaken', 'contact.html#kennismaken', 'ghost')}</div>
        </div>
        <div class="membership-media">
          <div class="photo membership-photo">${img('/assets/aistudio/Gemini_Generated_Image_02e006a7_4e79a76d.png', 'Embleem van Vastgoed Netwerk Veluwe')}</div>
          <figure class="photo membership-moment">${img('/assets/aistudio/bestuur_7b67f41c.jpg', 'Ondertekening oprichting Vereniging Vastgoed Netwerk Veluwe door het bestuur')}</figure>
        </div>
      </div>
    </section>`,
  'nl',
  { pageType: 'AboutPage' }
);

page(
  'activiteiten.html',
  'Activiteiten',
  'Bekijk de actuele VNV-agenda met bedrijfsbezoeken, projectbezoeken en netwerkbijeenkomsten voor vastgoedprofessionals op de Noordwest-Veluwe.',
  intro(
    'ACTIVITEITEN',
    'Ontmoet elkaar op locatie.',
    'Van bedrijfs- en projectbezoeken tot een gesprek aan tafel met vakgenoten.',
    '/assets/aistudio/photo-2024-05-29-21-58-48-2_orig_ab2fd762.jpg'
  ) +
    `<section class="section gatherings">
      <div class="shell">
        <div class="section-head">
          <div>
            <p class="eyebrow">BINNENKORT</p>
            <h2>De VNV-agenda</h2>
          </div>
          <p>De actuele planning komt uit de bestaande openbare agenda. Deze preview beheert geen inschrijvingen.</p>
        </div>
        <section class="calendar glass">
          <div class="actions">
            <button id="agenda-knop" class="button primary" type="button" hidden aria-expanded="false" aria-controls="agenda-inhoud">Toon agenda op deze pagina</button>
          </div>
          <div id="agenda-inhoud" data-url="${escapeHtml(calUrl)}"></div>
        </section>
        <div class="cards">${cards}</div>
      </div>
    </section>`,
  'nl',
  {
    extraGraph: [
      {
        '@type': 'EventSeries',
        name: 'Bijeenkomsten Vastgoed Netwerk Veluwe',
        description:
          'Minimaal vier jaarlijkse bedrijfsbezoeken, projectbezoeken en netwerkbijeenkomsten voor vastgoedprofessionals op de Noordwest-Veluwe.',
        organizer: { '@id': `${siteUrl}/#organization` },
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: {
          '@type': 'Place',
          name: 'Noordwest-Veluwe',
          address: { '@type': 'PostalAddress', addressRegion: 'Gelderland', addressCountry: 'NL' },
        },
      },
    ],
  }
);

const huisregelsUrl = '/assets/aistudio/huisregels_vnv_2024v1_3_5d74afc9.pdf';
const disciplines = [
  'Ontwerp en advies',
  'Bouw en ontwikkeling',
  'Beheer en belegging',
  'Makelaardij en financiering',
  'Corporaties en gemeenten',
  'Juridische dienstverlening',
];

const memberLogos = [
  ['/assets/aistudio/ambas-kostendeskundige_1_orig_8ce1dd5a.jpeg', 'Ambas Kostendeskundige'],
  ['/assets/aistudio/base-value_1_orig_08e1544f.png', 'BaseValue'],
  ['/assets/aistudio/bemog_1_orig_8edb0ff2.png', 'Bemog Projekt Ontwikkeling'],
  ['/assets/aistudio/brandt-bedrijfsmakelaars-logo-1_1_orig_ae666641.png', 'Brandt Bedrijfsmakelaars'],
  ['/assets/aistudio/craeft-logo_1_orig_f9cfce2f.png', 'Craeft'],
  ['/assets/aistudio/de-boer-makelaardij_1_orig_3ff7578f.jpeg', 'De Boer Makelaardij'],
  ['/assets/aistudio/logo-de-bunte_1_orig_58e0e0fe.png', 'De Bunte Vastgoed'],
  ['/assets/aistudio/delta-wonen_1_orig_97598b37.png', 'deltaWonen'],
  ['/assets/aistudio/duravermeer-logo_a66a1010.png', 'Dura Vermeer'],
  ['/assets/aistudio/logo_fier_architecten_a55ba7ee.jpeg', 'Fier Architecten', '', 'logo-tile-black'],
  ['/assets/aistudio/hage_makelaars_99365f7f.png', 'Hage Makelaars'],
  ['/assets/aistudio/heideborgh-ontwikkeling_1_orig_58afdf22.png', 'Heideborgh Vastgoed & Ontwikkeling'],
  ['/assets/aistudio/heijligers-ontwikkeling_1_orig_88f05ef0.jpg', 'Heilijgers'],
  ['/assets/aistudio/huls_architecten_9376f8d4.png', 'Huls Architecten'],
  ['/assets/aistudio/ijssellandontwikkeling_1_orig_2dd69bd5.png', 'IJsselland Ontwikkeling'],
  ['/assets/aistudio/immer-ontwikkeling_1_orig_f763e734.jpeg', 'Immer Ontwikkeling'],
  ['/assets/aistudio/kok-heijkamp_1_orig_af42da6b.jpeg', 'Kok & Heijkamp Makelaars'],
  ['/assets/aistudio/koraalvastgoed_logo_5d22a82c.jpeg', 'Koraal Vastgoed', 'logo-zoom-sm'],
  ['/assets/aistudio/loostad_4fa3f2b0.jpeg', 'Loostad Vastgoedontwikkeling'],
  ['/assets/aistudio/makelaarschap-orij_1_orig_58fd9c2a.png', 'Makelaarschap Orij'],
  ['/assets/aistudio/mateboer-ontwikkeling_1_orig_ee4ce1d3.png', 'Mateboer Projectontwikkeling'],
  ['/assets/aistudio/mnm-makelaars_1_orig_ade7d5eb.png', 'Midden Nederland Makelaars'],
  ['/assets/aistudio/nom-nunspeet_1_orig_59fe3833.png', 'N.O.M. BV Nunspeet'],
  ['/assets/aistudio/omnia-wonen_1_orig_538d3b2d.png', 'Omnia Wonen'],
  ['/assets/aistudio/phb_deventer_8fa45327.png', 'PHB Deventer'],
  ['/assets/aistudio/pleiter-makelaars_1_orig_db27ed2f.jpeg', 'Pleiter Makelaars & Taxateurs'],
  ['/assets/aistudio/randmeer-makelaars_1_orig_8f83f981.jpg', 'Randmeer Makelaars'],
  ['/assets/aistudio/salverda-bouw_1_orig_08aaab8c.png', 'Salverda Bouw'],
  ['/assets/aistudio/Schutte-logo-wit_43f6cdb0.png', 'Schutte Bouw & Ontwikkeling', '', 'logo-tile-dark'],
  ['/assets/aistudio/uwoon_1_orig_7f50cde3.png', 'Uwoon'],
  ['/assets/aistudio/vanbokhorst-logo-zwart-uitsparing_orig_9e55a549.png', 'Van Bokhorst Architecten + Ingenieurs'],
  ['/assets/aistudio/logo-vandekolk-10-344x143_1_orig_faf2c573.png', 'Van de Kolk'],
  ['/assets/aistudio/van-wijnen_1_orig_d6242a62.png', 'Van Wijnen', 'logo-zoom'],
  ['/assets/aistudio/Ventus-Advies_aa6bc5b1.jpg', 'Ventus Advies'],
  ['/assets/aistudio/logo-vestaalvastgoed-web_1_orig_65b9a380.jpg', 'Vestaal Vastgoed'],
  ['/assets/aistudio/vinke-architecten_1_orig_64aad21f.jpg', 'Vinke Architecten'],
  ['/assets/aistudio/logo_VOVON_development_zwart_groot_ccfb5153.png', 'VOVON Development'],
];

function renderLogoGroup(hidden = false) {
  const items = memberLogos
    .map(([src, name, imgClass, tileClass]) => {
      const cls = imgClass ? ` class="${escapeHtml(imgClass)}"` : '';
      const tileCls = tileClass ? `logo-tile ${escapeHtml(tileClass)}` : 'logo-tile';
      return `<div class="${tileCls}" title="${escapeHtml(name)}"><img src="${escapeHtml(src)}" alt="${hidden ? '' : escapeHtml(name)}"${cls} loading="eager" decoding="async" /></div>`;
    })
    .join('');
  return `<div class="logo-group"${hidden ? ' aria-hidden="true"' : ''}>${items}</div>`;
}

page(
  'deelnemers.html',
  'Deelnemers',
  'Ontdek de 51 bedrijven en vakgebieden binnen Vastgoed Netwerk Veluwe, bekijk aangesloten organisaties en lees de huisregels en lidmaatschapsvoorwaarden.',
  intro(
    'DEELNEMERS',
    'Verschillende vakgebieden. Eén regio.',
    'Het netwerk brengt mensen met verschillende rollen in de vastgoedketen bij elkaar.',
    '/assets/aistudio/Scherm_afbeelding_2026-12-23_om_12.16.00_9313997f.png',
    'center 62%'
  ) +
    `<section class="section gatherings">
      <div class="shell split">
        <div>
          <p class="eyebrow">ONTMOET VAKGENOTEN</p>
          <h2>Een breed vastgoednetwerk</h2>
          <p>VNV zoekt een gezonde mix tussen disciplines, van ontwerp tot beheer.</p>
          <ul class="tags">${disciplines.map((x) => `<li>${x}</li>`).join('')}</ul>
          ${btn('Lid worden', 'contact.html#lid-worden')}
        </div>
        <div class="photo art">${img('/assets/aistudio/photo-2024-05-29-21-58-06_orig_ff7bdd40.jpg', 'Groepsfoto van deelnemers van Vastgoed Netwerk Veluwe op locatie')}</div>
      </div>
    </section>
    <section class="section stats-section" aria-label="Kerncijfers Vastgoed Netwerk Veluwe">
      <div class="shell stats-card glass-dark">
        <div class="stats-head">
          <p class="eyebrow">VASTGOED NETWERK VELUWE</p>
          <h2>Het netwerk in cijfers</h2>
        </div>
        <div class="stats-grid">
          <div class="stat-item">
            <p class="stat-kicker">Onze leden zijn actief in</p>
            <strong class="stat-value" data-count-from="0" data-count-to="9" data-count-duration="1100">9</strong>
            <p class="stat-label">Veluwse gemeenten</p>
          </div>
          <div class="stat-item">
            <p class="stat-kicker">Onze leden zijn actief bij</p>
            <strong class="stat-value" data-count-from="0" data-count-to="51" data-count-duration="1400">51</strong>
            <p class="stat-label">Bedrijven</p>
          </div>
          <div class="stat-item">
            <p class="stat-kicker">Ons netwerk is sinds</p>
            <strong class="stat-value" data-count-from="2000" data-count-to="2024" data-count-duration="1250">2024</strong>
            <p class="stat-label">Actief op de Veluwe</p>
          </div>
        </div>
      </div>
    </section>
    <section class="section logos-section" aria-label="Bedrijfspresentatie aangesloten bedrijven">
      <div class="shell">
        <div class="logos-head">
          <p class="eyebrow">BEDRIJFSPRESENTATIE</p>
          <h2>Aangesloten bedrijven</h2>
          <p>Een selectie van de organisaties en vastgoedprofessionals die actief zijn binnen Vastgoed Netwerk Veluwe.</p>
        </div>
      </div>
      <div class="logo-marquee" role="region" aria-label="Logo's van aangesloten bedrijven">
        <div class="logo-track">
          ${renderLogoGroup(false)}
          ${renderLogoGroup(true)}
        </div>
      </div>
    </section>
    <section class="section">
      <div class="shell policy glass">
        <p class="eyebrow">LIDMAATSCHAP</p>
        <h2>Voor wie is VNV?</h2>
        <p>Voor vastgoedprofessionals die actief zijn op de Noordwest-Veluwe en hun organisatie op directie-, beleids- of organisatieniveau vertegenwoordigen. Van leden wordt verwacht dat ze minstens 60% van de bijeenkomsten bijwonen. De ballotagecommissie ondersteunt het bestuur bij de toelating.</p>
        <div class="actions">${btn('Meer over aanmelden', 'contact.html#lid-worden')}<button type="button" class="button outline" data-modal-open="huisregels-modal">Lees de huisregels</button></div>
      </div>
    </section>
    <dialog id="huisregels-modal" class="modal modal-pdf" aria-labelledby="huisregels-titel">
      <div class="modal-card">
        <div class="modal-head">
          <div>
            <p class="eyebrow">VERENIGING VASTGOED NETWERK VELUWE</p>
            <h2 id="huisregels-titel">Huisregels VNV</h2>
          </div>
          <button type="button" class="modal-close" data-modal-close aria-label="Sluit huisregels">&times;</button>
        </div>
        <div class="modal-body modal-body-pdf">
          <div class="pdf-frame-wrap" data-pdf-src="${escapeHtml(huisregelsUrl)}#view=FitH"></div>
        </div>
        <div class="modal-foot modal-foot-split">
          <div class="modal-foot-group">
            <a class="button outline" href="${escapeHtml(huisregelsUrl)}" target="_blank" rel="noopener noreferrer">Open PDF</a>
            <a class="button outline" href="${escapeHtml(huisregelsUrl)}" download="Huisregels-VNV-2024.pdf">Download PDF</a>
          </div>
          <button type="button" class="button primary" data-modal-close>Sluiten</button>
        </div>
      </div>
    </dialog>`,
  'nl',
  {
    pageType: 'CollectionPage',
    extraGraph: [
      {
        '@type': 'ItemList',
        name: 'Aangesloten bedrijven Vastgoed Netwerk Veluwe',
        numberOfItems: memberLogos.length,
        itemListElement: memberLogos.map(([, name], idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: { '@type': 'Organization', name },
        })),
      },
    ],
  }
);

const introDisciplineOptions = [...disciplines, 'Anders']
  .map((item) => `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`)
  .join('');

page(
  'contact.html',
  'Contact',
  'Wil je kennismaken, als introducé een bijeenkomst bijwonen, een vraag stellen aan het bestuur of lid worden van Vastgoed Netwerk Veluwe? Neem contact op.',
  intro(
    'CONTACT',
    'Laten we kennismaken.',
    'Wil je een keer als introducé meekomen, vrijblijvend kennismaken of lid worden?',
    'bezoek.jpg'
  ) +
    `<section class="section gatherings">
      <div class="shell contact-layout">
        <article class="policy glass" id="kennismaken">
          <p class="eyebrow">KENNISMAKINGSFORMULIER</p>
          <h2>Kom eerst kennismaken</h2>
          <p>Werk je in vastgoed op de Noordwest-Veluwe en wil je de sfeer proeven tijdens een bijeenkomst of een vraag aan het bestuur? Laat je gegevens achter.</p>
          <form id="kennismaking-form" class="intro-form" name="kennismaking" method="POST" data-netlify="true" netlify-honeypot="website" novalidate>
            <input type="hidden" name="form-name" value="kennismaking">
            <div class="field-row">
              <div class="field">
                <label for="km-naam">Naam <span aria-hidden="true">*</span></label>
                <input id="km-naam" name="naam" type="text" autocomplete="name" required maxlength="100" placeholder="Voor- en achternaam">
              </div>
              <div class="field">
                <label for="km-organisatie">Organisatie <span aria-hidden="true">*</span></label>
                <input id="km-organisatie" name="organisatie" type="text" autocomplete="organization" required maxlength="120" placeholder="Naam van je bedrijf of organisatie">
              </div>
            </div>
            <div class="field-row">
              <div class="field">
                <label for="km-functie">Functie <span aria-hidden="true">*</span></label>
                <input id="km-functie" name="functie" type="text" autocomplete="organization-title" required maxlength="100" placeholder="Bijv. Directeur, Ontwikkelingsmanager">
              </div>
              <div class="field">
                <label for="km-discipline">Vakgebied <span aria-hidden="true">*</span></label>
                <select id="km-discipline" name="discipline" required>
                  <option value="">Kies een vakgebied</option>
                  ${introDisciplineOptions}
                </select>
              </div>
            </div>
            <div class="field-row">
              <div class="field">
                <label for="km-email">E-mailadres <span aria-hidden="true">*</span></label>
                <input id="km-email" name="email" type="email" autocomplete="email" required maxlength="150" placeholder="naam@organisatie.nl">
              </div>
              <div class="field">
                <label for="km-telefoon">Telefoonnummer</label>
                <input id="km-telefoon" name="telefoon" type="tel" autocomplete="tel" maxlength="30" placeholder="06 12345678 (optioneel)">
              </div>
            </div>
            <fieldset class="choice-group">
              <legend>Hoe wil je kennismaken? <span aria-hidden="true">*</span></legend>
              <label class="choice-item">
                <input type="radio" name="type" value="Introducé bij een bijeenkomst" checked>
                <span>Een keer als introducé aansluiten bij een bijeenkomst</span>
              </label>
              <label class="choice-item">
                <input type="radio" name="type" value="Een vraag aan het bestuur over / voor de VNV">
                <span>Een vraag aan het bestuur over / voor de VNV</span>
              </label>
              <label class="choice-item">
                <input type="radio" name="type" value="Vraag over het lidmaatschap">
                <span>Meer informatie ontvangen over het lidmaatschap</span>
              </label>
            </fieldset>
            <div class="field">
              <label for="km-bericht">Korte introductie of vraag <span aria-hidden="true">*</span></label>
              <textarea id="km-bericht" name="bericht" rows="4" required maxlength="1500" placeholder="Vertel kort wie je bent, wat je doet op de Veluwe en waar je nieuwsgierig naar bent."></textarea>
            </div>
            <div class="hp-field" aria-hidden="true">
              <label for="km-website">Website</label>
              <input id="km-website" name="website" type="text" tabindex="-1" autocomplete="off">
            </div>
            <p id="kennismaking-status" class="form-status" role="alert" hidden></p>
            <div class="form-actions">
              <button type="submit" id="kennismaking-submit" class="button primary">Verstuur kennismaking</button>
              <p class="form-note">Je gegevens worden uitsluitend gebruikt om contact op te nemen over je kennismaking met VNV. Lees onze <button type="button" class="inline-trigger" data-modal-open="disclaimer-modal">privacy en disclaimer</button>.</p>
            </div>
          </form>
          <div id="kennismaking-bevestiging" class="form-confirmation" hidden aria-live="polite">
            <p class="eyebrow">AANVRAAG ONTVANGEN</p>
            <h3>Bedankt voor je bericht</h3>
            <p id="bevestiging-tekst"></p>
            <dl class="confirm-summary">
              <div><dt>Naam</dt><dd id="bevestiging-naam"></dd></div>
              <div><dt>Organisatie</dt><dd id="bevestiging-organisatie"></dd></div>
              <div><dt>Voorkeur</dt><dd id="bevestiging-type"></dd></div>
            </dl>
            <button type="button" id="kennismaking-opnieuw" class="button outline">Nog een bericht versturen</button>
          </div>
        </article>
        <div class="contact-side">
          <article class="policy glass" id="lid-worden">
            <p class="eyebrow">LID WORDEN</p>
            <h2>Direct aanmelden bij VNV</h2>
            <p>Actief in vastgoed op de Veluwe en direct klaar om lid te worden? Meld je aan via het officiële VNV-aanmeldformulier.</p>
            ${btn('Naar het aanmeldformulier', joinUrl)}
          </article>
          <article class="policy glass">
            <p class="eyebrow">WAT KUN JE VERWACHTEN?</p>
            <h2>Zo werkt kennismaken</h2>
            <ul class="expect-list">
              <li>Minstens vier bijeenkomsten per jaar bij bedrijven en projecten op de Noordwest-Veluwe.</li>
              <li>Geschikt voor vastgoedprofessionals op directie-, beleids- of organisatieniveau.</li>
              <li>Het bestuur of de ballotagecommissie neemt persoonlijk contact met je op.</li>
            </ul>
            ${btn('Bekijk de agenda', 'activiteiten.html', 'outline')}
          </article>
        </div>
      </div>
    </section>`,
  'nl',
  { pageType: 'ContactPage' }
);

/* English version (/en/) */
const eventsEn = [
  [
    '/assets/aistudio/photo-2023-12-07-22-39-45_orig_7a6b1bb8.jpg',
    'VNV members during a company visit',
    'Company visits',
    'Go behind the scenes at member companies. See how peers work in practice and spark meaningful conversations.',
  ],
  [
    '/assets/aistudio/photo-2024-02-16-12-26-55_orig_d516153f.jpg',
    'VNV members gathering informally',
    'Networking events',
    'Connect over drinks and focused plenary sessions where knowledge sharing and personal relationships come together.',
  ],
  [
    '/assets/aistudio/photo-2024-05-29-21-58-48-2_orig_ab2fd762.jpg',
    'VNV members visiting a regional project',
    'Project visits',
    'Explore active development and construction sites across the Northwest Veluwe and learn directly from the teams behind them.',
  ],
];

const cardsEn = eventsEn
  .map(
    ([src, alt, title, text]) =>
      `<article class="card glass">${img(src, alt)}<div class="card-copy"><h3>${title}</h3><p>${text}</p></div></article>`
  )
  .join('');

page(
  'index.html',
  'Real Estate Network Northwest Veluwe',
  'Vastgoed Netwerk Veluwe is the real estate network of the Northwest Veluwe. Connect with peers across 9 municipalities and 51 companies at events and project visits.',
  `
  <section class="hero">
    <div class="shell hero-grid">
      <div class="hero-copy">
        <p class="eyebrow">VASTGOED NETWERK VELUWE</p>
        <h1>The real estate club<br>of the Veluwe<span>.</span></h1>
        <p>Connect with regional real estate peers. Exchange experience across development, construction, asset management, and investment.</p>
        <div class="actions">${btn('Explore activities', '/en/activiteiten.html', 'light')}${btn('Join VNV', '/en/contact.html#lid-worden', 'ghost')}</div>
      </div>
      <aside class="hero-aside glass-dark">
        <p class="eyebrow">NORTHWEST VELUWE</p>
        <h2>Where real estate leaders meet</h2>
        <p>From behind-the-scenes site visits to engaging conversations around the table.</p>
        <a class="inline" href="/en/over-vnv.html">Get to know VNV</a>
      </aside>
    </div>
  </section>
  <section class="section gatherings">
    <div class="shell">
      <div class="section-head">
        <div>
          <p class="eyebrow">ON LOCATION &amp; AROUND THE TABLE</p>
          <h2>Our gatherings</h2>
        </div>
        <p>We meet at companies and development sites across the Veluwe — building lasting connections while seeing regional real estate up close.</p>
      </div>
      <div class="cards">${cardsEn}</div>
    </div>
  </section>
  ${split(
    'ABOUT THE NETWORK',
    'Shaping the Veluwe together',
    'Grid congestion, housing affordability, and climate adaptation affect many real estate projects simultaneously. Within VNV, principals and partners share their approaches across disciplines.',
    '/assets/aistudio/photo-2024-05-29-21-58-06_orig_ff7bdd40.jpg',
    'Real estate professionals gathering on location in the Veluwe',
    btn('More about VNV', '/en/over-vnv.html')
  )}
  ${renderFaqSection(faqEn, 'en')}
  <section class="join">
    <div class="shell join-inner glass-dark">
      <div>
        <p class="eyebrow">VASTGOED NETWERK VELUWE</p>
        <h2>Join the network</h2>
        <p>Active in real estate in the Northwest Veluwe? Apply for membership or get in touch for an informal introduction.</p>
      </div>
      <div class="actions">${btn('Join VNV', '/en/contact.html#lid-worden', 'light')}${btn('Get introduced first', '/en/contact.html#kennismaken', 'ghost')}</div>
    </div>
  </section>`,
  'en',
  {
    extraGraph: [(canonicalUrl) => buildFaqSchema(faqEn, canonicalUrl)],
  }
);

const boardEn = [
  ['Patrick Vos', 'Chair', '/assets/aistudio/patrick_orig_241c3605.jpeg'],
  ['Bert Vinke', 'Secretary', '/assets/aistudio/bert_orig_1cc6a1d1.jpeg'],
  ['Corstiaan Schuld', 'Treasurer', '/assets/aistudio/corstiaan_orig_d8b8f661.jpeg'],
  ['Niels Orij', 'Committee Member', '/assets/aistudio/niels_orig_bcef2100.jpeg'],
  ['Harry Frens', 'Committee Member', '/assets/aistudio/harry_orig_02a83824.jpg'],
];

const membersEn = boardEn
  .map(
    ([name, role, photo]) =>
      `<article class="person glass">${img(photo, 'Portrait of ' + name)}<h3>${name}</h3><p>${role}</p></article>`
  )
  .join('');

page(
  'over-vnv.html',
  'About VNV',
  'Learn about Association Vastgoed Netwerk Veluwe, our 9 Veluwe municipalities, the board, and our membership criteria.',
  intro(
    'ABOUT VNV',
    'A network you also meet beyond the boardroom table.',
    'VNV brings together real estate professionals active across the Northwest Veluwe.',
    'samen.jpg'
  ) +
    split(
      'THE ASSOCIATION',
      'Regional knowledge, shared regionally',
      'The initiative started in 2023 and the association was formally founded in 2024. We organize at least four gatherings each year where members exchange insights and connections across disciplines.',
      'regio.svg',
      'Map of the VNV Network region',
      btn('View membership', '/en/deelnemers.html'),
      'map-section'
    ) +
    `<section class="section gatherings"><div class="shell"><div class="section-head"><div><p class="eyebrow">ORGANIZATION</p><h2>The board</h2></div></div><div class="people">${membersEn}</div><div class="board-mission glass"><p><strong>Our goal?</strong> Strengthening and expanding real estate network connections across the Veluwe! Clients and contractors come together in a vibrant network where new members are always welcome. We organize at least four meetings per year, often hosted together with our members, alongside networking drinks you won’t want to miss. Join us and be inspired and motivated by like-minded professionals!</p></div></div></section>` +
    `<section class="section membership-section" id="lidmaatschap-vnv">
      <div class="shell membership-card glass-dark">
        <div class="membership-copy">
          <p class="eyebrow">CRITERIA &amp; ADMISSION</p>
          <h2>VNV Membership</h2>
          <p>We welcome both seasoned professionals and emerging talent to foster a balanced network. For membership, we apply the following <strong>minimum</strong> criteria; members are expected to:</p>
          <ul class="criteria-list">
            <li>Be active in the real estate sector in the Northwest Veluwe region;</li>
            <li>Represent an organization at executive, policy, or management level;</li>
            <li>Have demonstrable experience and a strong reputation in the real estate sector;</li>
            <li>In principle represent one member per organization, depending on company size and structure;</li>
            <li>Be actively employed or engaged in working life;</li>
            <li>Belong to one of our target sectors: contractors, consultants, design (architects, urban planners, structural engineers), investors, housing associations (including healthcare), financiers, municipalities, legal advisors (lawyers / notaries / tax advisors), brokers, developers, and property managers;</li>
            <li>Contribute to a healthy balance across the various real estate disciplines;</li>
            <li>Participate actively to keep the network vibrant by attending at least 60% of meetings.</li>
          </ul>
          <p>The association’s board is supported by an admissions committee when admitting new members. This committee evaluates applications and advises the board based on established criteria to safeguard the cohesion, culture, and quality of our association.</p>
          <div class="actions">${btn('Join VNV', '/en/contact.html#lid-worden', 'light')}${btn('Get introduced first', '/en/contact.html#kennismaken', 'ghost')}</div>
        </div>
        <div class="membership-media">
          <div class="photo membership-photo">${img('/assets/aistudio/Gemini_Generated_Image_02e006a7_4e79a76d.png', 'Vastgoed Netwerk Veluwe emblem')}</div>
          <figure class="photo membership-moment">${img('/assets/aistudio/bestuur_7b67f41c.jpg', 'Founding deed signing of Association Vastgoed Netwerk Veluwe by the board')}</figure>
        </div>
      </div>
    </section>`,
  'en',
  { pageType: 'AboutPage' }
);

page(
  'activiteiten.html',
  'Activities',
  'View the VNV calendar featuring company visits, project tours, and networking gatherings for real estate professionals in the Northwest Veluwe.',
  intro(
    'ACTIVITIES',
    'Meet each other on location.',
    'From company and project visits to candid conversations around the table with peers.',
    '/assets/aistudio/photo-2024-05-29-21-58-48-2_orig_ab2fd762.jpg'
  ) +
    `<section class="section gatherings">
      <div class="shell">
        <div class="section-head">
          <div>
            <p class="eyebrow">UPCOMING</p>
            <h2>The VNV calendar</h2>
          </div>
          <p>The live schedule is pulled directly from our public VNV calendar so you can stay up to date on upcoming gatherings.</p>
        </div>
        <section class="calendar glass">
          <div class="actions">
            <button id="agenda-knop" class="button primary" type="button" hidden aria-expanded="false" aria-controls="agenda-inhoud">Show calendar on this page</button>
          </div>
          <div id="agenda-inhoud" data-url="${escapeHtml(calUrl)}"></div>
        </section>
        <div class="cards">${cardsEn}</div>
      </div>
    </section>`,
  'en',
  {
    extraGraph: [
      {
        '@type': 'EventSeries',
        name: 'Vastgoed Netwerk Veluwe Gatherings',
        description:
          'At least four annual company visits, development project tours, and networking gatherings for real estate professionals in the Northwest Veluwe.',
        organizer: { '@id': `${siteUrl}/#organization` },
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: {
          '@type': 'Place',
          name: 'Northwest Veluwe',
          address: { '@type': 'PostalAddress', addressRegion: 'Gelderland', addressCountry: 'NL' },
        },
      },
    ],
  }
);

const disciplinesEn = [
  'Design & consultancy',
  'Construction & development',
  'Management & investment',
  'Brokerage & financing',
  'Housing associations & municipalities',
  'Legal services',
];

page(
  'deelnemers.html',
  'Members',
  'Discover the 51 companies and real estate disciplines represented in Vastgoed Netwerk Veluwe, explore member logos, and read our house rules.',
  intro(
    'MEMBERS',
    'Diverse disciplines. One region.',
    'Our network brings together professionals spanning every link in the real estate value chain.',
    '/assets/aistudio/Scherm_afbeelding_2026-12-23_om_12.16.00_9313997f.png',
    'center 62%'
  ) +
    `<section class="section gatherings">
      <div class="shell split">
        <div>
          <p class="eyebrow">MEET YOUR PEERS</p>
          <h2>A broad real estate network</h2>
          <p>VNV strives for a healthy mix across disciplines, from architecture and development to asset management.</p>
          <ul class="tags">${disciplinesEn.map((x) => `<li>${x}</li>`).join('')}</ul>
          ${btn('Join VNV', '/en/contact.html#lid-worden')}
        </div>
        <div class="photo art">${img('/assets/aistudio/photo-2024-05-29-21-58-06_orig_ff7bdd40.jpg', 'Group photo of Vastgoed Netwerk Veluwe members on location')}</div>
      </div>
    </section>
    <section class="section stats-section" aria-label="Key figures Vastgoed Netwerk Veluwe">
      <div class="shell stats-card glass-dark">
        <div class="stats-head">
          <p class="eyebrow">VASTGOED NETWERK VELUWE</p>
          <h2>The network in numbers</h2>
        </div>
        <div class="stats-grid">
          <div class="stat-item">
            <p class="stat-kicker">Our members are active in</p>
            <strong class="stat-value" data-count-from="0" data-count-to="9" data-count-duration="1100">9</strong>
            <p class="stat-label">Veluwe municipalities</p>
          </div>
          <div class="stat-item">
            <p class="stat-kicker">Our members represent</p>
            <strong class="stat-value" data-count-from="0" data-count-to="51" data-count-duration="1400">51</strong>
            <p class="stat-label">Companies</p>
          </div>
          <div class="stat-item">
            <p class="stat-kicker">Our network has been active since</p>
            <strong class="stat-value" data-count-from="2000" data-count-to="2024" data-count-duration="1250">2024</strong>
            <p class="stat-label">Across the Veluwe</p>
          </div>
        </div>
      </div>
    </section>
    <section class="section logos-section" aria-label="Participating member companies">
      <div class="shell">
        <div class="logos-head">
          <p class="eyebrow">MEMBER SHOWCASE</p>
          <h2>Participating companies</h2>
          <p>A selection of the organizations and real estate professionals active within Vastgoed Netwerk Veluwe.</p>
        </div>
      </div>
      <div class="logo-marquee" role="region" aria-label="Logos of participating companies">
        <div class="logo-track">
          ${renderLogoGroup(false)}
          ${renderLogoGroup(true)}
        </div>
      </div>
    </section>
    <section class="section">
      <div class="shell policy glass">
        <p class="eyebrow">MEMBERSHIP</p>
        <h2>Who is VNV for?</h2>
        <p>For real estate professionals active in the Northwest Veluwe who represent their organization at executive, policy, or organizational level. Members are expected to attend at least 60% of meetings. The admissions committee supports the board in reviewing new applications.</p>
        <div class="actions">${btn('More about applying', '/en/contact.html#lid-worden')}<button type="button" class="button outline" data-modal-open="huisregels-modal">Read house rules (NL PDF)</button></div>
      </div>
    </section>
    <dialog id="huisregels-modal" class="modal modal-pdf" aria-labelledby="huisregels-titel">
      <div class="modal-card">
        <div class="modal-head">
          <div>
            <p class="eyebrow">ASSOCIATION VASTGOED NETWERK VELUWE</p>
            <h2 id="huisregels-titel">House Rules VNV</h2>
          </div>
          <button type="button" class="modal-close" data-modal-close aria-label="Close house rules">&times;</button>
        </div>
        <div class="modal-body modal-body-pdf">
          <div class="pdf-frame-wrap" data-pdf-src="${escapeHtml(huisregelsUrl)}#view=FitH"></div>
        </div>
        <div class="modal-foot modal-foot-split">
          <div class="modal-foot-group">
            <a class="button outline" href="${escapeHtml(huisregelsUrl)}" target="_blank" rel="noopener noreferrer">Open PDF</a>
            <a class="button outline" href="${escapeHtml(huisregelsUrl)}" download="Huisregels-VNV-2024.pdf">Download PDF</a>
          </div>
          <button type="button" class="button primary" data-modal-close>Close</button>
        </div>
      </div>
    </dialog>`,
  'en',
  {
    pageType: 'CollectionPage',
    extraGraph: [
      {
        '@type': 'ItemList',
        name: 'Member organizations of Vastgoed Netwerk Veluwe',
        numberOfItems: memberLogos.length,
        itemListElement: memberLogos.map(([, name], idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: { '@type': 'Organization', name },
        })),
      },
    ],
  }
);

const introDisciplineOptionsEn = [...disciplinesEn, 'Other']
  .map((item) => `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`)
  .join('');

page(
  'contact.html',
  'Contact',
  'Want to get introduced, attend an event as a guest, ask the board a question, or apply for membership at Vastgoed Netwerk Veluwe? Get in touch.',
  intro(
    'CONTACT',
    'Let’s get acquainted.',
    'Would you like to join an event as a guest, ask the board a question, or become a member?',
    'bezoek.jpg'
  ) +
    `<section class="section gatherings">
      <div class="shell contact-layout">
        <article class="policy glass" id="kennismaken">
          <p class="eyebrow">INTRODUCTION FORM</p>
          <h2>Get introduced first</h2>
          <p>Working in real estate in the Northwest Veluwe and interested in experiencing an event or asking the board a question? Leave your details below.</p>
          <form id="kennismaking-form" class="intro-form" name="kennismaking" method="POST" data-netlify="true" netlify-honeypot="website" novalidate>
            <input type="hidden" name="form-name" value="kennismaking">
            <div class="field-row">
              <div class="field">
                <label for="km-naam">Name <span aria-hidden="true">*</span></label>
                <input id="km-naam" name="naam" type="text" autocomplete="name" required maxlength="100" placeholder="Full name">
              </div>
              <div class="field">
                <label for="km-organisatie">Organization <span aria-hidden="true">*</span></label>
                <input id="km-organisatie" name="organisatie" type="text" autocomplete="organization" required maxlength="120" placeholder="Company or organization name">
              </div>
            </div>
            <div class="field-row">
              <div class="field">
                <label for="km-functie">Role / Title <span aria-hidden="true">*</span></label>
                <input id="km-functie" name="functie" type="text" autocomplete="organization-title" required maxlength="100" placeholder="e.g. Managing Director, Development Manager">
              </div>
              <div class="field">
                <label for="km-discipline">Discipline <span aria-hidden="true">*</span></label>
                <select id="km-discipline" name="discipline" required>
                  <option value="">Select a discipline</option>
                  ${introDisciplineOptionsEn}
                </select>
              </div>
            </div>
            <div class="field-row">
              <div class="field">
                <label for="km-email">Email address <span aria-hidden="true">*</span></label>
                <input id="km-email" name="email" type="email" autocomplete="email" required maxlength="150" placeholder="name@organization.com">
              </div>
              <div class="field">
                <label for="km-telefoon">Phone number</label>
                <input id="km-telefoon" name="telefoon" type="tel" autocomplete="tel" maxlength="30" placeholder="+31 6 12345678 (optional)">
              </div>
            </div>
            <fieldset class="choice-group">
              <legend>How would you like to connect? <span aria-hidden="true">*</span></legend>
              <label class="choice-item">
                <input type="radio" name="type" value="Join an event as a guest" checked>
                <span>Attend a gathering once as a guest</span>
              </label>
              <label class="choice-item">
                <input type="radio" name="type" value="A question for the board about / for VNV">
                <span>A question for the board about / for VNV</span>
              </label>
              <label class="choice-item">
                <input type="radio" name="type" value="Question about membership">
                <span>Receive more information about membership</span>
              </label>
            </fieldset>
            <div class="field">
              <label for="km-bericht">Short introduction or question <span aria-hidden="true">*</span></label>
              <textarea id="km-bericht" name="bericht" rows="4" required maxlength="1500" placeholder="Tell us briefly who you are, what you do in the Veluwe, and how we can help."></textarea>
            </div>
            <div class="hp-field" aria-hidden="true">
              <label for="km-website">Website</label>
              <input id="km-website" name="website" type="text" tabindex="-1" autocomplete="off">
            </div>
            <p id="kennismaking-status" class="form-status" role="alert" hidden></p>
            <div class="form-actions">
              <button type="submit" id="kennismaking-submit" class="button primary">Send message</button>
              <p class="form-note">Your details are used solely to contact you regarding your inquiry with VNV. Read our <button type="button" class="inline-trigger" data-modal-open="disclaimer-modal">privacy &amp; disclaimer</button>.</p>
            </div>
          </form>
          <div id="kennismaking-bevestiging" class="form-confirmation" hidden aria-live="polite">
            <p class="eyebrow">REQUEST RECEIVED</p>
            <h3>Thank you for your message</h3>
            <p id="bevestiging-tekst"></p>
            <dl class="confirm-summary">
              <div><dt>Name</dt><dd id="bevestiging-naam"></dd></div>
              <div><dt>Organization</dt><dd id="bevestiging-organisatie"></dd></div>
              <div><dt>Preference</dt><dd id="bevestiging-type"></dd></div>
            </dl>
            <button type="button" id="kennismaking-opnieuw" class="button outline">Send another message</button>
          </div>
        </article>
        <div class="contact-side">
          <article class="policy glass" id="lid-worden">
            <p class="eyebrow">MEMBERSHIP</p>
            <h2>Apply directly to VNV</h2>
            <p>Active in real estate in the Veluwe and ready to apply for membership? Submit your application via the official VNV registration form.</p>
            ${btn('Open registration form', joinUrl)}
          </article>
          <article class="policy glass">
            <p class="eyebrow">WHAT TO EXPECT</p>
            <h2>How introductions work</h2>
            <ul class="expect-list">
              <li>At least four gatherings per year at companies and project sites across the Northwest Veluwe.</li>
              <li>Designed for real estate professionals at executive, policy, or organizational level.</li>
              <li>The board or admissions committee will get in touch with you personally.</li>
            </ul>
            ${btn('View calendar', '/en/activiteiten.html', 'outline')}
          </article>
        </div>
      </div>
    </section>`,
  'en',
  { pageType: 'ContactPage' }
);

const lastmod = new Date().toISOString().slice(0, 10);
const sitemapPairs = [
  ['/', '/en/', '1.0', '0.9', 'weekly'],
  ['/over-vnv.html', '/en/over-vnv.html', '0.9', '0.8', 'monthly'],
  ['/activiteiten.html', '/en/activiteiten.html', '0.9', '0.8', 'weekly'],
  ['/deelnemers.html', '/en/deelnemers.html', '0.9', '0.8', 'monthly'],
  ['/contact.html', '/en/contact.html', '0.8', '0.7', 'monthly'],
];

const sitemapEntries = sitemapPairs.flatMap(([nlPath, enPath, nlPrio, enPrio, freq]) => {
  const nlUrl = `${siteUrl}${nlPath}`;
  const enUrl = `${siteUrl}${enPath}`;
  const links = `    <xhtml:link rel="alternate" hreflang="nl" href="${escapeHtml(nlUrl)}" />
    <xhtml:link rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtml(nlUrl)}" />`;
  return [
    `  <url>
    <loc>${escapeHtml(nlUrl)}</loc>
${links}
    <lastmod>${lastmod}</lastmod>
    <changefreq>${freq}</changefreq>
    <priority>${nlPrio}</priority>
  </url>`,
    `  <url>
    <loc>${escapeHtml(enUrl)}</loc>
${links}
    <lastmod>${lastmod}</lastmod>
    <changefreq>${freq}</changefreq>
    <priority>${enPrio}</priority>
  </url>`,
  ];
});

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapEntries.join('\n')}
</urlset>
`;
writeFileSync(join(DIST, 'sitemap.xml'), sitemapXml, 'utf-8');

const robotsTxt = `# Search engines & AI assistants are welcome to index Vastgoed Netwerk Veluwe
User-agent: *
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: GPTBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
# Structured summary for LLMs / AI search: ${siteUrl}/llms.txt
`;
writeFileSync(join(DIST, 'robots.txt'), robotsTxt, 'utf-8');

const memberCompanyNames = memberLogos.map(([, name]) => name);

const llmsTxt = `# Vastgoed Netwerk Veluwe (VNV)

> Vereniging Vastgoed Netwerk Veluwe (VNV) is het zakelijke vastgoednetwerk van de Noordwest-Veluwe (Gelderland, Nederland). VNV verbindt vastgoedprofessionals uit 9 gemeenten en 51 bedrijven via bedrijfsbezoeken, projectbezoeken en netwerkbijeenkomsten.

## Belangrijkste pagina's (Nederlands)
- [Home](${siteUrl}/): Overzicht van Vastgoed Netwerk Veluwe, bijeenkomsten en veelgestelde vragen.
- [Over VNV](${siteUrl}/over-vnv.html): Doel van de vereniging, het bestuur (5 leden), werkgebied en lidmaatschapscriteria.
- [Activiteiten](${siteUrl}/activiteiten.html): Actuele VNV-agenda met bedrijfsbezoeken, projectbezoeken en netwerkbijeenkomsten.
- [Deelnemers](${siteUrl}/deelnemers.html): Kerncijfers (9 gemeenten, 51 bedrijven, actief sinds 2024), 6 vastgoeddisciplines, logo-overzicht van aangesloten bedrijven en huisregels (PDF).
- [Contact & Lid worden](${siteUrl}/contact.html): Kennismakingsformulier (introducé, vraag aan het bestuur, lidmaatschapsinformatie) en direct aanmeldformulier.

## Key Pages (English)
- [Home (EN)](${siteUrl}/en/): Overview of Vastgoed Netwerk Veluwe, gatherings, and FAQ.
- [About VNV (EN)](${siteUrl}/en/over-vnv.html): Association mission, board members, region, and admission criteria.
- [Activities (EN)](${siteUrl}/en/activiteiten.html): Live VNV calendar and on-site event types.
- [Members (EN)](${siteUrl}/en/deelnemers.html): Key figures, disciplines, member companies showcase, and house rules.
- [Contact & Join VNV (EN)](${siteUrl}/en/contact.html): Introduction form and direct membership application.

## Kernfeiten
- Officiële naam: Vereniging Vastgoed Netwerk Veluwe (afkorting: VNV)
- Opgericht: 2024 (initiatief gestart in 2023)
- Regio / werkgebied (9 gemeenten): ${municipalities.join(', ')} (Noordwest-Veluwe, Gelderland)
- Omvang: 51 aangesloten bedrijven uit de volledige vastgoedketen
- Frequentie bijeenkomsten: Minimaal 4 bijeenkomsten per jaar plus netwerkborrels
- Bestuur & commissie: Patrick Vos (Voorzitter), Bert Vinke (Secretaris), Corstiaan Schuld (Penningmeester), Niels Orij (Commissielid), Harry Frens (Commissielid)
- Contact: vastgoednetwerkveluwe@gmail.com
- LinkedIn: https://www.linkedin.com/company/vastgoed-netwerk-veluwe/
- Aanmeldformulier lidmaatschap: ${joinUrl}
- Uitgebreide documentatie voor AI-zoekmachines: ${siteUrl}/llms-full.txt
`;
writeFileSync(join(DIST, 'llms.txt'), llmsTxt, 'utf-8');

const llmsFullTxt = `# Vastgoed Netwerk Veluwe (VNV) — Complete Profile (NL & EN)

Canonical website: ${siteUrl}/
English website: ${siteUrl}/en/
Email: vastgoednetwerkveluwe@gmail.com
LinkedIn: https://www.linkedin.com/company/vastgoed-netwerk-veluwe/
Membership application form: ${joinUrl}
House rules (PDF): ${siteUrl}${huisregelsUrl}

---

## Nederlands — Over Vereniging Vastgoed Netwerk Veluwe

Vereniging Vastgoed Netwerk Veluwe (VNV) is dé vastgoedclub van de Noordwest-Veluwe. Het initiatief begon in 2023 en de vereniging werd in 2024 officieel opgericht. Ons doel is het versterken en uitbreiden van netwerkverbindingen op de Veluwe, waar opdrachtgevers en opdrachtnemers elkaar ontmoeten tijdens minimaal vier bijeenkomsten per jaar en informele netwerkborrels.

### Werkgebied (9 Veluwse gemeenten)
${municipalities.map((m) => `- ${m}`).join('\n')}

### Kerncijfers
- 9 Veluwse gemeenten
- 51 aangesloten bedrijven
- Actief op de Veluwe sinds 2024
- Minimaal 4 bijeenkomsten per jaar (bedrijfsbezoeken, projectbezoeken, netwerkbijeenkomsten)

### Vertegenwoordigde vakgebieden
${disciplines.map((d) => `- ${d}`).join('\n')}

### Selectie aangesloten bedrijven (${memberCompanyNames.length} gepresenteerd)
${memberCompanyNames.join(', ')}.

### Bestuur & Commissie
${board.map(([name, role]) => `- ${name} — ${role}`).join('\n')}

### Lidmaatschapscriteria VNV
- Actief in de vastgoedsector op de Noordwest-Veluwe
- Vertegenwoordigt een bedrijf op directie-, beleids- of organisatieniveau
- Aantoonbare ervaring en goede reputatie in de vastgoedsector
- In basis één vertegenwoordiger per organisatie (afhankelijk van omvang en structuur)
- Actief werkzaam leven
- Gezonde mix over bedrijfscategorieën: aannemers, adviseurs, ontwerp (architect, stedenbouw, constructeur), beleggers, corporaties (ook zorg), financiers, gemeenten, juristen (advocaten / notarissen / fiscalisten), makelaars, ontwikkelaars, vastgoedbeheerders
- Actieve deelname: minstens 60% van de bijeenkomsten bijwonen
- Toelating wordt getoetst door het bestuur met advies van een ballotagecommissie

### Veelgestelde vragen (NL)
${faqNl.map(([q, a]) => `**${q}**\n${a}`).join('\n\n')}

---

## English — About Association Vastgoed Netwerk Veluwe

Association Vastgoed Netwerk Veluwe (VNV) is the real estate network for the Northwest Veluwe region in Gelderland, the Netherlands. Started in 2023 and formally established in 2024, VNV connects 51 real estate companies across 9 municipalities (${municipalities.join(', ')}) through at least four annual company visits, project tours, and networking gatherings.

### Frequently Asked Questions (EN)
${faqEn.map(([q, a]) => `**${q}**\n${a}`).join('\n\n')}
`;
writeFileSync(join(DIST, 'llms-full.txt'), llmsFullTxt, 'utf-8');

console.log('Built 10 pages (NL + EN), sitemap.xml, robots.txt, llms.txt and llms-full.txt into dist/');
