import React, { useState } from 'react';
import {
  ShieldCheck,
  Sparkles,
  Maximize2,
  X,
  Share2,
  Check,
  Copy,
  Calendar,
  Hash,
  Info
} from 'lucide-react';
import { MemberSkier } from '@/lib/memberData';
import { getSkierMembershipCategory, membershipCategoryLabels } from '@/lib/memberOffers';
import logoWhite from '@/assets/logo/freeskiers-logo-2027-off-white.png';
import logoBlue from '@/assets/logo/freeskiers-logo-2027-blue.png';

interface DigitalMembershipCardProps {
  skier: MemberSkier;
  guardianName?: string;
  allSkierIds?: { id: string; name: string; group: string }[];
  onSelectSkier?: (id: string) => void;
}

export const DigitalMembershipCard: React.FC<DigitalMembershipCardProps> = ({
  skier,
  guardianName,
  allSkierIds = [],
  onSelectSkier
}) => {
  const [showLargeCardModal, setShowLargeCardModal] = useState(false);
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const membershipCategory = getSkierMembershipCategory(skier);
  const membershipCategoryLabel = membershipCategoryLabels[membershipCategory];

  const handleCopyMemberNumber = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(skier.id).catch(() => {});
      setCopiedNumber(true);
      setTimeout(() => setCopiedNumber(false), 2500);
    }
  };

  const handleShare = () => {
    const shareText = `IK Lidingö Freeskiers – Medlemskort ${skier.season}\nNamn: ${skier.firstName} ${skier.lastName}\nMedlemsnummer: ${skier.id}\nMedlemskap: ${membershipCategoryLabel} (${skier.groupName})`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator
        .share({
          title: `Medlemskort – ${skier.firstName} ${skier.lastName}`,
          text: shareText
        })
        .catch(() => {});
    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareText).catch(() => {});
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  const getGroupBadgeColor = (level: string) => {
    switch (level) {
      case 'gron':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40';
      case 'bla':
        return 'bg-sky-500/20 text-sky-300 border-sky-400/40';
      case 'rod':
        return 'bg-rose-500/20 text-rose-300 border-rose-400/40';
      case 'tranare':
        return 'bg-amber-500/20 text-amber-300 border-amber-400/40';
      case 'familj':
        return 'bg-purple-500/20 text-purple-300 border-purple-400/40';
      case 'admin':
        return 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40';
      default:
        return 'bg-freeskiers-cyan/20 text-freeskiers-lightcyan border-freeskiers-cyan/40';
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Sibling / Family Switcher (if multiple members under the account) */}
      {allSkierIds.length > 1 && (
        <div className="mb-4 bg-slate-100 p-1 rounded-2xl flex items-center gap-1.5 border border-slate-200 flex-wrap">
          <span className="text-[11px] font-bold text-slate-500 uppercase px-2.5">Medlem:</span>
          {allSkierIds.map((s) => (
            <button
              key={s.id}
              onClick={() => onSelectSkier && onSelectSkier(s.id)}
              className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all truncate text-center ${
                s.id === skier.id
                  ? 'bg-freeskiers-navy text-white shadow-soft'
                  : 'text-slate-700 hover:bg-white/80'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}

      {/* The Physical Card Container */}
      <div className="relative rounded-3xl overflow-hidden shadow-2xl transition-all duration-300 transform hover:scale-[1.01] border-2 border-slate-700/60 bg-gradient-to-br from-[#0B1728] via-[#132238] to-[#0A1424] text-white">
        {/* Holographic metallic sheen overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-freeskiers-cyan/10 via-transparent to-white/10 pointer-events-none" />

        {/* Subtle background patterns */}
        <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-freeskiers-cyan/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-blue-600/15 blur-3xl pointer-events-none" />

        {/* Card Header */}
        <div className="p-6 sm:p-7 relative z-10">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <img
                src={logoWhite}
                alt="IK Lidingö Freeskiers"
                className="h-10 w-auto object-contain drop-shadow"
              />
              <div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-freeskiers-lightcyan block leading-none">
                  Officiellt Medlemskort
                </span>
                <span className="text-base sm:text-lg font-black tracking-tight text-white leading-tight block mt-1">
                  IK LIDINGÖ FREESKIERS
                </span>
              </div>
            </div>

            {/* Active Membership Pulse Badge */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold uppercase tracking-wider shrink-0 shadow-xs">
              <span className="flex h-1.5 w-1.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"></span>
              </span>
              <span>Aktiv • Betald</span>
            </div>
          </div>

          {/* Member Name & Guardian */}
          <div className="space-y-1 mb-5">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Medlemsnamn
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white tracking-tight uppercase">
              {skier.firstName} {skier.lastName}
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-[11px] font-bold text-freeskiers-lightcyan bg-freeskiers-cyan/15 border border-freeskiers-cyan/30 px-2.5 py-0.5 rounded-full">
                {membershipCategoryLabel}
              </span>
              {guardianName && (
                <span className="text-[11px] text-slate-400 truncate">
                  Målsman: {guardianName}
                </span>
              )}
            </div>
          </div>

          {/* Group & Season Badges */}
          <div className="grid grid-cols-2 gap-3 mb-5 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider mb-0.5">
                Verksamhet / Grupp
              </span>
              <span
                className={`inline-block text-xs font-bold px-2 py-0.5 rounded-md border truncate max-w-full ${getGroupBadgeColor(skier.groupLevel)}`}
              >
                {skier.groupName}
              </span>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider mb-0.5">
                Giltig Säsong
              </span>
              <span className="text-xs font-black text-white inline-flex items-center gap-1 justify-end">
                <Calendar className="w-3.5 h-3.5 text-freeskiers-cyan" />
                <span>{skier.season}</span>
              </span>
            </div>
          </div>

          {/* Clear Membership Number Section (replaces QR code) */}
          <div className="pt-4 border-t border-white/15 space-y-3">
            <div className="rounded-2xl bg-white/10 border border-freeskiers-lightcyan/35 p-4 backdrop-blur-sm">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-freeskiers-lightcyan">
                  <Hash className="w-3.5 h-3.5 text-freeskiers-cyan" />
                  <span>Medlemsnummer</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>SportAdmin</span>
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowLargeCardModal(true)}
                  className="font-mono text-2xl sm:text-[26px] font-black tracking-[0.14em] text-white hover:text-freeskiers-lightcyan transition-colors text-left"
                  title="Klicka för att visa stort medlemsnummer"
                >
                  {skier.id}
                </button>

                <button
                  type="button"
                  onClick={handleCopyMemberNumber}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold transition-colors shrink-0 border border-white/15"
                  aria-label="Kopiera medlemsnummer"
                >
                  {copiedNumber ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      <span className="text-emerald-300">Kopierat</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-freeskiers-lightcyan" />
                      <span>Kopiera</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] text-slate-300 leading-snug">
                Visa kortet och uppge ditt medlemsnummer i kassan hos{' '}
                <strong>Ekholmsnäsbacken</strong> &amp; klubbens partners.
              </p>
              <button
                type="button"
                onClick={() => setShowLargeCardModal(true)}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-white hover:text-freeskiers-lightcyan underline shrink-0 transition-colors"
              >
                <Maximize2 className="w-3 h-3" />
                <span>Visa stort</span>
              </button>
            </div>
          </div>
        </div>

        {/* Card Footer Stripe */}
        <div className="bg-slate-950/80 px-6 py-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-freeskiers-cyan" />
            <span>Svenska Skidförbundet &amp; RF</span>
          </span>
          <button
            type="button"
            onClick={handleShare}
            className="text-slate-300 hover:text-white font-semibold flex items-center gap-1 transition-colors"
          >
            {copiedShare ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Kopierat!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-freeskiers-cyan" />
                <span>Dela / Spara</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Helpful Hint on how to use it */}
      <div className="mt-4 p-3.5 rounded-2xl bg-sky-50 border border-sky-100 flex items-start gap-2.5 text-xs text-slate-700">
        <Info className="w-4 h-4 text-freeskiers-cyan shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Tips:</strong> Spara den här sidan som ett bokmärke på hemskärmen i din iPhone
          eller Android för att alltid ha medlemskortet och medlemsnumret till hands i backen och
          butiken!
        </p>
      </div>

      {/* Enlarge Membership Number Modal */}
      {showLargeCardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className="fixed inset-0"
            onClick={() => setShowLargeCardModal(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl animate-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setShowLargeCardModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-800 rounded-full hover:bg-slate-100 transition-colors"
              aria-label="Stäng"
            >
              <X className="w-5 h-5" />
            </button>

            <img
              src={logoBlue}
              alt="IK Lidingö Freeskiers"
              className="h-12 w-auto mx-auto object-contain mb-3"
            />

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold uppercase tracking-wider mb-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Aktiv medlem • Säsong {skier.season}</span>
            </div>

            <h3 className="text-2xl font-black text-freeskiers-navy uppercase tracking-tight">
              {skier.firstName} {skier.lastName}
            </h3>
            <div className="text-xs font-bold text-freeskiers-cyan mt-1">
              {membershipCategoryLabel}
            </div>
            <div className="text-[11px] font-semibold text-slate-500 mb-5">
              {skier.groupName}
            </div>

            {/* Big High-Contrast Membership Number for counter display */}
            <div className="bg-slate-950 text-white px-5 py-6 rounded-2xl border-2 border-freeskiers-cyan/40 shadow-md mb-5">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-freeskiers-lightcyan mb-1.5">
                Medlemsnummer
              </div>
              <div className="font-mono text-3xl sm:text-4xl font-black tracking-[0.14em] text-white select-all">
                {skier.id}
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed mb-5">
              Visa upp denna vy i kassan i Ekholmsnäsbacken eller hos våra samarbetspartners.
            </p>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleCopyMemberNumber}
                className="w-full py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-freeskiers-navy border border-sky-200 font-bold text-xs uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-1.5"
              >
                {copiedNumber ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-700">Medlemsnummer kopierat!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-freeskiers-cyan" />
                    <span>Kopiera medlemsnummer</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowLargeCardModal(false)}
                className="w-full py-3 rounded-xl bg-freeskiers-navy hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider transition-colors"
              >
                Stäng fönstret
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
