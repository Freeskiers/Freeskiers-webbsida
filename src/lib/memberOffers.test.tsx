import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import {
  getSkierMembershipCategory,
  getOffersForMemberView,
  membershipCategoryLabels
} from './memberOffers';
import { adminAccount, findMemberAccount, type MemberSkier } from './memberData';
import { sportadminSkiers } from './sportadminData';
import { DigitalMembershipCard } from '@/components/member/DigitalMembershipCard';

const makeSkier = (overrides: Partial<MemberSkier>): MemberSkier => ({
  id: 'FS-2026-9999',
  firstName: 'Test',
  lastName: 'Åkare',
  birthYear: 2016,
  groupName: 'Stödmedlem / Förälder',
  groupLevel: 'familj',
  season: '2026/2027',
  status: 'active',
  role: 'familjemedlem',
  memberSince: '2026',
  insuranceStatus: 'Folksam',
  ...overrides
});

describe('getSkierMembershipCategory', () => {
  it('classifies Skidklubb skiers (Skidor Åk 1-9 & Snowboard)', () => {
    expect(getSkierMembershipCategory(makeSkier({ groupName: 'Skidor Åk 1 Grupp A - Onsdag', role: 'åkare' }))).toBe('skidklubb');
    expect(getSkierMembershipCategory(makeSkier({ groupName: 'Skidor Åk 8 Grupp B', role: 'åkare' }))).toBe('skidklubb');
    expect(getSkierMembershipCategory(makeSkier({ groupName: 'Snowboard Barn åk 1-5', role: 'åkare' }))).toBe('skidklubb');
    expect(getSkierMembershipCategory(makeSkier({ groupName: 'Snowboard Ungdom åk 6-9', role: 'åkare' }))).toBe('skidklubb');
  });

  it('classifies Engagerade föräldrar & Vuxen hjälp accurately (not as Skidklubb)', () => {
    expect(
      getSkierMembershipCategory(
        makeSkier({ groupName: 'Engagerade vuxna - Lidingö Freeskiers', groupLevel: 'admin', role: 'styrelse' })
      )
    ).toBe('engagerad');
    expect(
      getSkierMembershipCategory(
        makeSkier({ groupName: 'FÖRÄLDRAENGAGEMANG SKIDKLUBB', groupLevel: 'familj', role: 'familjemedlem' })
      )
    ).toBe('engagerad');
  });

  it('classifies Helgskidskola groups including Swedish characters (Grön, Blå, Röd, Svart)', () => {
    expect(getSkierMembershipCategory(makeSkier({ groupName: 'Grön förmiddag - Grupp B', role: 'åkare' }))).toBe('skidskola');
    expect(getSkierMembershipCategory(makeSkier({ groupName: 'Blå. eftermiddag - Grupp A', role: 'åkare' }))).toBe('skidskola');
    expect(getSkierMembershipCategory(makeSkier({ groupName: 'Blå lunch - Grupp C', role: 'åkare' }))).toBe('skidskola');
    expect(getSkierMembershipCategory(makeSkier({ groupName: 'Röd eftermiddag - Grupp D', role: 'åkare' }))).toBe('skidskola');
    expect(getSkierMembershipCategory(makeSkier({ groupName: 'Svart. eftermiddag', role: 'åkare' }))).toBe('skidskola');
  });

  it('classifies general members, trainers, and club admin', () => {
    expect(getSkierMembershipCategory(makeSkier({ groupName: 'Stödmedlem / Förälder', role: 'familjemedlem' }))).toBe('medlem');
    expect(getSkierMembershipCategory(makeSkier({ groupName: 'Åkare (Inväntar grupptilldelning)', role: 'åkare' }))).toBe('medlem');
    expect(getSkierMembershipCategory(makeSkier({ groupName: 'Tränare', role: 'tränare', groupLevel: 'tranare' }))).toBe('tranare');
    expect(getSkierMembershipCategory(adminAccount.skiers[0]!)).toBe('admin');
  });

  it('correctly classifies every member in the real SportAdmin dataset', () => {
    for (const s of sportadminSkiers) {
      const cat = getSkierMembershipCategory(s);
      if (/^(grön|blå|röd|svart)/i.test(s.groupName)) {
        expect(cat).toBe('skidskola');
      }
      if (/föräldraengagemang|engagerade vuxna/i.test(s.groupName)) {
        expect(cat).toBe('engagerad');
      }
      if (/^skidor åk|^snowboard/i.test(s.groupName)) {
        expect(cat).toBe('skidklubb');
      }
    }
  });
});

describe('getOffersForMemberView — Ekholmsnäsbacken & Kang membership linking', () => {
  it('links Skidklubb training member to +1 100 kr Ski Stockholm offer only', () => {
    const skier = makeSkier({ groupName: 'Skidor Åk 4 Grupp A - Måndag', role: 'åkare' });
    const ids = getOffersForMemberView([skier], skier, false)
      .filter((r) => r.offer.partnerName === 'Ekholmsnäsbacken')
      .map((r) => r.offer.id);

    expect(ids).toEqual(['ekholmsnas-skidklubb-skistockholm']);
  });

  it('links Engagerade föräldrar & Vuxen hjälp to 800 kr Ekholmsnäsbacken & 2 900 kr Ski Stockholm', () => {
    const skier = makeSkier({ groupName: 'FÖRÄLDRAENGAGEMANG SKIDKLUBB', role: 'familjemedlem' });
    const ids = getOffersForMemberView([skier], skier, false)
      .filter((r) => r.offer.partnerName === 'Ekholmsnäsbacken')
      .map((r) => r.offer.id);

    expect(ids).toEqual(['ekholmsnas-engagerad-hemma', 'ekholmsnas-engagerad-skistockholm']);
  });

  it('links regular Medlem i Lidingö Freeskiers to 1 100 kr rabatt Ski Stockholm', () => {
    const skier = makeSkier({ groupName: 'Stödmedlem / Förälder', role: 'familjemedlem' });
    const ekOffers = getOffersForMemberView([skier], skier, false)
      .filter((r) => r.offer.partnerName === 'Ekholmsnäsbacken')
      .map((r) => r.offer);

    expect(ekOffers.map((o) => o.id)).toEqual(['ekholmsnas-medlem-skistockholm']);
    expect(ekOffers[0]!.shortDesc).toContain('Väsjöbacken');
    expect(ekOffers[0]!.shortDesc).toContain('Ekebyhovsbacken');
  });

  it('links Skidskola member to Tillval skidskola (Skidhyra +900 kr & SkiPass +1 100 kr)', () => {
    const skier = makeSkier({ groupName: 'Blå förmiddag - Grupp A', role: 'åkare' });
    const ekOffers = getOffersForMemberView([skier], skier, false)
      .filter((r) => r.offer.partnerName === 'Ekholmsnäsbacken')
      .map((r) => r.offer);

    expect(ekOffers.map((o) => o.id)).toEqual([
      'ekholmsnas-skidskola-hyra',
      'ekholmsnas-skidskola-skipass'
    ]);
    expect(ekOffers[1]!.shortDesc).toContain('3 390 kr');
    expect(ekOffers[1]!.shortDesc).toContain('Ekebyhovsbacken');
  });

  it('shows only 20% Kang for non-leader skiers (Ruben) and only 25% Kang for leaders/coaches (Stefan & Tränare)', () => {
    const stefanAccount = findMemberAccount('stefan.aaroe@me.com')!;
    expect(stefanAccount).toBeDefined();

    const ruben = stefanAccount.skiers.find((s) => s.firstName === 'Ruben')!;
    const stefan = stefanAccount.skiers.find((s) => s.firstName === 'Stefan')!;

    const rubenOffers = getOffersForMemberView(stefanAccount.skiers, ruben, false);
    expect(
      rubenOffers.filter((r) => r.offer.partnerName === 'Ekholmsnäsbacken').map((r) => r.offer.id)
    ).toEqual(['ekholmsnas-skidklubb-skistockholm']);
    expect(
      rubenOffers.filter((r) => r.offer.partnerName === 'Kang Poles').map((r) => r.offer.id)
    ).toEqual(['kang-poles-medlem']);

    const stefanOffers = getOffersForMemberView(stefanAccount.skiers, stefan, false);
    expect(
      stefanOffers.filter((r) => r.offer.partnerName === 'Ekholmsnäsbacken').map((r) => r.offer.id)
    ).toEqual(['ekholmsnas-engagerad-hemma', 'ekholmsnas-engagerad-skistockholm']);
    expect(
      stefanOffers.filter((r) => r.offer.partnerName === 'Kang Poles').map((r) => r.offer.id)
    ).toEqual(['kang-poles-ledare']);

    const coach = makeSkier({ groupName: 'Tränare', role: 'tränare', groupLevel: 'tranare' });
    const coachKangIds = getOffersForMemberView([coach], coach, false)
      .filter((r) => r.offer.partnerName === 'Kang Poles')
      .map((r) => r.offer.id);
    expect(coachKangIds).toEqual(['kang-poles-ledare']);

    const allFamilyOffers = getOffersForMemberView(stefanAccount.skiers, ruben, true);
    const allFamilyEk = allFamilyOffers.filter((r) => r.offer.partnerName === 'Ekholmsnäsbacken');
    expect(allFamilyEk.map((r) => r.offer.id)).toEqual([
      'ekholmsnas-skidklubb-skistockholm',
      'ekholmsnas-engagerad-hemma',
      'ekholmsnas-engagerad-skistockholm'
    ]);
    expect(allFamilyEk[0]!.matchingSkiers.map((s) => s.firstName)).toEqual(['Ruben']);
    expect(allFamilyEk[1]!.matchingSkiers.map((s) => s.firstName)).toEqual(['Stefan']);

    const allFamilyKang = allFamilyOffers.filter((r) => r.offer.partnerName === 'Kang Poles');
    expect(allFamilyKang.map((r) => r.offer.id)).toEqual(['kang-poles-medlem', 'kang-poles-ledare']);
    expect(allFamilyKang[0]!.matchingSkiers.map((s) => s.firstName)).toEqual(['Ruben']);
    expect(allFamilyKang[1]!.matchingSkiers.map((s) => s.firstName)).toEqual(['Stefan']);
  });
});

describe('DigitalMembershipCard — name and 6-digit personnummer only', () => {
  it('renders only member name and the first 6 digits of personnummer with no membership number or QR code', () => {
    const skier = makeSkier({
      id: 'FS-2026-0412',
      firstName: 'Ruben',
      lastName: 'Aaröe',
      birthYear: 2012,
      birthDate6: '120415',
      groupName: 'Skidor Åk 8 Grupp B',
      groupLevel: 'skidklubb',
      role: 'åkare'
    });

    const html = renderToString(
      React.createElement(DigitalMembershipCard, {
        skier,
        guardianName: 'Stefan Aaröe'
      })
    );

    expect(html).toContain('Ruben');
    expect(html).toContain('Aaröe');
    expect(html).toContain('120415');
    expect(html).not.toContain('Medlemsnummer');
    expect(html).not.toContain('FS-2026-0412');
    expect(html).not.toContain('Stefan Aaröe');
    expect(html).not.toContain('Skidor Åk 8 Grupp B');
    expect(html).not.toContain(membershipCategoryLabels.skidklubb);
    expect(html).not.toMatch(/QR-kod/i);
    expect(html).not.toContain('qrcode');
  });

  it('resolves 6-digit personnummer from SportAdmin registry even when a cached skier lacks birthDate6', () => {
    const staleStefan = makeSkier({
      id: 'FS-2026-0554',
      firstName: 'Stefan',
      lastName: 'Aaröe',
      birthYear: 1976,
      birthDate6: undefined,
      groupName: 'Engagerade vuxna - Lidingö Freeskiers',
      groupLevel: 'admin',
      role: 'styrelse'
    });

    const html = renderToString(React.createElement(DigitalMembershipCard, { skier: staleStefan }));

    expect(html).toContain('760311');
    expect(html).not.toContain('>1976<');
  });
});
