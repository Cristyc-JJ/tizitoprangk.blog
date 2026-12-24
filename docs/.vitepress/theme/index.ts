import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import Layout from './Layout.vue';
import './custom.css';

import BrandLogo from './components/BrandLogo.vue';
import FourDHero from './components/FourDHero.vue';
import RankingCard from './components/RankingCard.vue';
import RankingStage from './components/RankingStage.vue';
import PackageTable from './components/PackageTable.vue';
import PriceCompare from './components/PriceCompare.vue';
import FAQSection from './components/FAQSection.vue';
import SearchPanel from './components/SearchPanel.vue';
import BreadcrumbBar from './components/BreadcrumbBar.vue';
import BrandProfileHeader from './components/BrandProfileHeader.vue';
import BrandSourcesBox from './components/BrandSourcesBox.vue';
import HomePortalSections from './components/HomePortalSections.vue';
import SelectionWizard from './components/SelectionWizard.vue';
import KnowledgeGraph from './components/KnowledgeGraph.vue';
import { EDGENOVA_AFFILIATE_URLS } from '../../../src/data/brands';

const EDGENOVA_SET = new Set(EDGENOVA_AFFILIATE_URLS);

function installAffiliateRandomizer() {
  if (typeof window === 'undefined') return;
  const win = window as typeof window & { __edgenovaRandomBound?: boolean };
  if (win.__edgenovaRandomBound) return;
  win.__edgenovaRandomBound = true;

  const randomizeAnchor = (event: Event) => {
    const target = event.target as Element | null;
    const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    if (!EDGENOVA_SET.has(href)) return;
    const nextUrl =
      EDGENOVA_AFFILIATE_URLS[Math.floor(Math.random() * EDGENOVA_AFFILIATE_URLS.length)];
    anchor.href = nextUrl;
  };

  document.addEventListener('click', randomizeAnchor, true);
  document.addEventListener('auxclick', randomizeAnchor, true);
}

installAffiliateRandomizer();

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('BrandLogo', BrandLogo);
    app.component('FourDHero', FourDHero);
    app.component('RankingCard', RankingCard);
    app.component('RankingStage', RankingStage);
    app.component('PackageTable', PackageTable);
    app.component('PriceCompare', PriceCompare);
    app.component('FAQSection', FAQSection);
    app.component('SearchPanel', SearchPanel);
    app.component('BreadcrumbBar', BreadcrumbBar);
    app.component('BrandProfileHeader', BrandProfileHeader);
    app.component('BrandSourcesBox', BrandSourcesBox);
    app.component('HomePortalSections', HomePortalSections);
    app.component('SelectionWizard', SelectionWizard);
    app.component('KnowledgeGraph', KnowledgeGraph);
  },
} satisfies Theme;
