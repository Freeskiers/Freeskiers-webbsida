import type { MemberSkier } from './memberData';

export type MembershipOfferCategory =
  | 'skidklubb'
  | 'engagerad'
  | 'skidskola'
  | 'medlem'
  | 'tranare'
  | 'admin';

export type OfferAudience =
  | 'alla'
  | 'ledare'
  | 'ej_ledare'
  | 'skidklubb'
  | 'engagerad'
  | 'skidskola'
  | 'medlem';

export interface MemberOffer {
  id: string;
  partnerName: string;
  logo: string;
  discountBadge: string;
  title: string;
  shortDesc: string;
  howToRedeem: string;
  onlineCode?: string;
  inStoreInstructions: string;
  validThrough: string;
  category: 'utrustning' | 'backe' | 'ovrigt';
  audience?: OfferAudience;
  audienceLabel?: string;
}

export const membershipCategoryLabels: Record<MembershipOfferCategory, string> = {
  skidklubb: 'Tränande i skidklubb',
  engagerad: 'Engagerade föräldrar & Vuxen hjälp',
  skidskola: 'Skidskola',
  medlem: 'Medlem i Lidingö Freeskiers',
  tranare: 'Tränare',
  admin: 'Kansli & Klubbadmin'
};

/**
 * Classifies a SportAdmin skier/member into the club membership tier that
 * determines which Ekholmsnäsbacken / partner offers apply.
 */
export function getSkierMembershipCategory(skier: MemberSkier): MembershipOfferCategory {
  const group = (skier.groupName || '').toLowerCase().trim();

  if (skier.role === 'admin') {
    return 'admin';
  }

  if (
    skier.role === 'styrelse' ||
    group.includes('engagerad') ||
    group.includes('föräldraengagemang') ||
    group.includes('vuxen hjälp') ||
    group.includes('vuxenhjälp') ||
    group.includes('styrelse')
  ) {
    return 'engagerad';
  }

  if (
    group.includes('skidor åk') ||
    group.includes('snowboard') ||
    (group.includes('skidklubb') && !group.includes('föräldra'))
  ) {
    return 'skidklubb';
  }

  if (/^(grön|blå|röd|svart)([\s.\-]|$)/i.test(group) || group.includes('skidskola')) {
    return 'skidskola';
  }

  if (skier.role === 'tränare' || group.includes('tränare')) {
    return 'tranare';
  }

  return 'medlem';
}

export function isSkierLeader(skier: MemberSkier): boolean {
  const group = (skier.groupName || '').toLowerCase().trim();
  return (
    skier.role === 'tränare' ||
    skier.role === 'styrelse' ||
    skier.groupLevel === 'tranare' ||
    group.includes('tränare') ||
    group.includes('styrelse') ||
    group.includes('engagerade vuxna')
  );
}

export function doesOfferApplyToSkier(
  offer: MemberOffer,
  skier: MemberSkier
): boolean {
  const category = getSkierMembershipCategory(skier);

  // Kansli/admin account can preview all offers across all membership tiers
  if (category === 'admin') {
    return true;
  }

  switch (offer.audience ?? 'alla') {
    case 'alla':
      return true;
    case 'ledare':
      return isSkierLeader(skier);
    case 'ej_ledare':
      return !isSkierLeader(skier);
    case 'skidklubb':
      return category === 'skidklubb';
    case 'engagerad':
      return category === 'engagerad';
    case 'skidskola':
      return category === 'skidskola';
    case 'medlem':
      return category === 'medlem' || category === 'tranare';
    default:
      return true;
  }
}

export interface ResolvedMemberOffer {
  offer: MemberOffer;
  matchingSkiers: MemberSkier[];
}

export function getOffersForMemberView(
  skiers: MemberSkier[],
  selectedSkier: MemberSkier | null,
  showAllFamily: boolean
): ResolvedMemberOffer[] {
  const targetSkiers = showAllFamily
    ? skiers
    : selectedSkier
      ? [selectedSkier]
      : skiers.slice(0, 1);

  if (targetSkiers.length === 0) {
    return memberOffers
      .filter((o) => (o.audience ?? 'alla') === 'alla')
      .map((offer) => ({ offer, matchingSkiers: [] }));
  }

  const results: ResolvedMemberOffer[] = [];
  for (const offer of memberOffers) {
    const matchingSkiers = targetSkiers.filter((s) => doesOfferApplyToSkier(offer, s));
    if (matchingSkiers.length > 0) {
      results.push({ offer, matchingSkiers });
    }
  }
  return results;
}

export const memberOffers: MemberOffer[] = [
  {
    id: 'ekholmsnas-skidklubb-skistockholm',
    partnerName: 'Ekholmsnäsbacken',
    logo: '/assets/partners/ekholmsnas.png',
    discountBadge: '+1 100 KR',
    title: 'Uppgradera till Ski Stockholm hela säsongen',
    shortDesc:
      'Tränande i skidklubb: Lägg till 1 100 kr och åk i alla Ski Stockholms backar (Ekholmsnäsbacken, Väsjöbacken och Ekebyhovsbacken) hela säsongen.',
    howToRedeem:
      'Visa upp ditt digitala medlemskort och medlemsnummer i kassan i Ekholmsnäsbacken för att lägga till Ski Stockholm.',
    inStoreInstructions: 'Visa medlemskort och medlemsnummer i kassan.',
    validThrough: 'Vintersäsongen 2026/2027',
    category: 'backe',
    audience: 'skidklubb',
    audienceLabel: 'Tränande i skidklubb'
  },
  {
    id: 'ekholmsnas-engagerad-hemma',
    partnerName: 'Ekholmsnäsbacken',
    logo: '/assets/partners/ekholmsnas.png',
    discountBadge: '800 KR',
    title: 'Säsongskort i Ekholmsnäsbacken – 800 kr',
    shortDesc:
      'Engagerade föräldrar och vuxenhjälp: Säsongskort i Ekholmsnäsbacken för 800 kr.',
    howToRedeem:
      'Visa upp ditt digitala medlemskort och medlemsnummer i kassan i Ekholmsnäsbacken vid köp av säsongskort.',
    inStoreInstructions: 'Visa medlemskort och medlemsnummer i kassan.',
    validThrough: 'Vintersäsongen 2026/2027',
    category: 'backe',
    audience: 'engagerad',
    audienceLabel: 'Engagerade föräldrar & Vuxen hjälp'
  },
  {
    id: 'ekholmsnas-engagerad-skistockholm',
    partnerName: 'Ekholmsnäsbacken',
    logo: '/assets/partners/ekholmsnas.png',
    discountBadge: '2 900 KR',
    title: 'Säsongskort Ski Stockholm – 2 900 kr',
    shortDesc:
      'Engagerade föräldrar och vuxenhjälp: Säsongskort Ski Stockholm för 2 900 kr – gäller i alla Ski Stockholms backar (Ekholmsnäsbacken, Väsjöbacken och Ekebyhovsbacken).',
    howToRedeem:
      'Visa upp ditt digitala medlemskort och medlemsnummer i kassan i Ekholmsnäsbacken vid köp av säsongskort.',
    inStoreInstructions: 'Visa medlemskort och medlemsnummer i kassan.',
    validThrough: 'Vintersäsongen 2026/2027',
    category: 'backe',
    audience: 'engagerad',
    audienceLabel: 'Engagerade föräldrar & Vuxen hjälp'
  },
  {
    id: 'ekholmsnas-medlem-skistockholm',
    partnerName: 'Ekholmsnäsbacken',
    logo: '/assets/partners/ekholmsnas.png',
    discountBadge: '1 100 KR RABATT',
    title: '1 100 kr rabatt på säsongskort Ski Stockholm',
    shortDesc:
      'Medlemmar i Lidingö Freeskiers har 1 100 kr rabatt på säsongskortet som gäller i alla Ski Stockholms backar (Ekholmsnäsbacken, Väsjöbacken och Ekebyhovsbacken).',
    howToRedeem:
      'Visa upp ditt digitala medlemskort och medlemsnummer i kassan i Ekholmsnäsbacken vid köp av säsongskort.',
    inStoreInstructions: 'Visa medlemskort och medlemsnummer i kassan.',
    validThrough: 'Vintersäsongen 2026/2027',
    category: 'backe',
    audience: 'medlem',
    audienceLabel: 'Medlem i Lidingö Freeskiers'
  },
  {
    id: 'ekholmsnas-skidskola-hyra',
    partnerName: 'Ekholmsnäsbacken',
    logo: '/assets/partners/ekholmsnas.png',
    discountBadge: '+900 KR',
    title: 'Tillval skidskola: Skidhyra hela säsongen',
    shortDesc:
      'Skidhyra hela säsongen: +900 kr som tillval för dig som går i skidskolan.',
    howToRedeem:
      'Visa upp ditt digitala medlemskort och medlemsnummer i Ekholmsnäsbacken eller boka som tillval till skidskolan.',
    inStoreInstructions: 'Visa medlemskort och medlemsnummer i backen.',
    validThrough: 'Vintersäsongen 2026/2027',
    category: 'backe',
    audience: 'skidskola',
    audienceLabel: 'Tillval skidskola'
  },
  {
    id: 'ekholmsnas-skidskola-skipass',
    partnerName: 'Ekholmsnäsbacken',
    logo: '/assets/partners/ekholmsnas.png',
    discountBadge: '+1 100 KR',
    title: 'Tillval skidskola: SkiPass hela säsongen',
    shortDesc:
      'SkiPass hela säsongen: +1 100 kr – ordinarie pris 3 390 kr och gäller även i Ekebyhovsbacken och Ekholmsnäsbacken.',
    howToRedeem:
      'Visa upp ditt digitala medlemskort och medlemsnummer i kassan i Ekholmsnäsbacken vid köp av SkiPass.',
    inStoreInstructions: 'Visa medlemskort och medlemsnummer i kassan.',
    validThrough: 'Vintersäsongen 2026/2027',
    category: 'backe',
    audience: 'skidskola',
    audienceLabel: 'Tillval skidskola'
  },
  {
    id: 'kang-poles-medlem',
    partnerName: 'Kang Poles',
    logo: '/assets/partners/kang.png',
    discountBadge: '20% RABATT',
    title: '20% rabatt online för medlemmar',
    shortDesc: '20% rabatt online på hela sortimentet av hållbara skidstavar i bambu och lin.',
    howToRedeem: 'Ange rabattkoden i kassan vid beställning online på kangpoles.com.',
    onlineCode: 'LFSGROM2627',
    inStoreInstructions: 'Gäller online på kangpoles.com.',
    validThrough: 'Gäller säsongen 2026/2027',
    category: 'utrustning',
    audience: 'ej_ledare'
  },
  {
    id: 'kang-poles-ledare',
    partnerName: 'Kang Poles',
    logo: '/assets/partners/kang.png',
    discountBadge: '25% LEDARRABATT',
    title: '25% rabatt för tränare, styrelse & ledare',
    shortDesc: 'Exklusiv ledarrabatt på 25% online för klubbens tränare, styrelsemedlemmar och ledare.',
    howToRedeem: 'Ange koden i kassan vid beställning online på kangpoles.com.',
    onlineCode: 'PRO-LFS2627',
    inStoreInstructions: 'Gäller tränare, styrelse och ledare på kangpoles.com.',
    validThrough: 'Gäller säsongen 2026/2027',
    category: 'utrustning',
    audience: 'ledare',
    audienceLabel: 'Ledare & Tränare'
  },
  {
    id: 'alpingaraget-rabatt',
    partnerName: 'Alpingaraget',
    logo: '/assets/partners/alpingaraget.png',
    discountBadge: 'ERBJUDANDE KOMMER',
    title: 'Erbjudande kommer',
    shortDesc: 'Erbjudande och klubbrabatt för säsongen 2026/2027 presenteras inom kort.',
    howToRedeem: 'Information om säsongens förmåner hos Alpingaraget publiceras här inom kort.',
    inStoreInstructions: 'Erbjudande kommer.',
    validThrough: 'Säsongen 2026/2027',
    category: 'utrustning',
    audience: 'alla'
  },
  {
    id: '1000skis-rabatt',
    partnerName: '1000 Skis',
    logo: '/assets/partners/1000skis.avif',
    discountBadge: 'ERBJUDANDE KOMMER',
    title: 'Erbjudande kommer',
    shortDesc: 'Erbjudande och klubbrabatt från 1000 Skis för säsongen 2026/2027 presenteras inom kort.',
    howToRedeem: 'Information om säsongens erbjudande publiceras här inom kort.',
    inStoreInstructions: 'Erbjudande kommer.',
    validThrough: 'Säsongen 2026/2027',
    category: 'utrustning',
    audience: 'alla'
  },
  {
    id: 'stellar-rabatt',
    partnerName: 'Stellar',
    logo: '/assets/partners/stellar.jpeg',
    discountBadge: 'ERBJUDANDE KOMMER',
    title: 'Erbjudande kommer',
    shortDesc: 'Erbjudande och samarbete med Stellar Equipment för säsongen 2026/2027 presenteras inom kort.',
    howToRedeem: 'Information om säsongens erbjudande publiceras här inom kort.',
    inStoreInstructions: 'Erbjudande kommer.',
    validThrough: 'Säsongen 2026/2027',
    category: 'utrustning',
    audience: 'alla'
  }
];
