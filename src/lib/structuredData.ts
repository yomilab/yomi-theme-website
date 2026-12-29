import {
  META,
  OBSIDIAN_REPO_URL,
  OBSIDIAN_STORE_URL,
  SITE_ORIGIN,
  SUPPORT_EMAIL,
  THEME_REPO_URL,
  YOMILAB_GITHUB_URL,
  type PageKey,
} from '../copy';

const SITE_URL = `${SITE_ORIGIN}/`;
export const ORGANIZATION_ID = 'https://yomilab.app/#organization';
export const WEBSITE_ID = `${SITE_URL}#website`;
export const OBSIDIAN_THEME_ID = `${SITE_ORIGIN}/obsidian/#theme`;

export const organizationJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: 'Yomi Lab',
  email: SUPPORT_EMAIL,
  sameAs: [YOMILAB_GITHUB_URL],
});

export const websiteJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: 'Yomi Theme',
  url: SITE_URL,
  inLanguage: 'en',
  publisher: { '@id': ORGANIZATION_ID },
});

export const obsidianThemeJsonLd = ({ screenshots }: { screenshots: string[] }) => ({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  '@id': OBSIDIAN_THEME_ID,
  name: 'Yomi Reading',
  description: META.obsidian.description,
  applicationCategory: 'DesignApplication',
  operatingSystem: 'macOS, Windows, Linux, iOS, Android',
  isAccessibleForFree: true,
  license: 'https://opensource.org/licenses/MIT',
  url: `${SITE_ORIGIN}/obsidian/`,
  screenshot: screenshots,
  sameAs: [OBSIDIAN_STORE_URL, OBSIDIAN_REPO_URL, THEME_REPO_URL],
  publisher: { '@id': ORGANIZATION_ID },
});

export const webPageJsonLd = ({ page, url }: { page: PageKey; url: string }) => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': `${url}#webpage`,
  name: META[page].title,
  description: META[page].description,
  url,
  inLanguage: 'en',
  isPartOf: { '@id': WEBSITE_ID },
});

export const obsidianGuideJsonLd = ({
  url,
  faq,
}: {
  url: string;
  faq: readonly { question: string; answer: string }[];
}) => {
  const breadcrumbId = `${url}#breadcrumb`;
  return [
    {
      ...webPageJsonLd({ page: 'obsidian', url }),
      '@type': ['WebPage', 'FAQPage'],
      about: { '@id': OBSIDIAN_THEME_ID },
      breadcrumb: { '@id': breadcrumbId },
      mainEntity: faq.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Obsidian', item: url },
      ],
    },
  ];
};
