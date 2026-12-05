import React, { useState } from 'react';
import { Sparkles, CheckCircle2, ChevronDown, ChevronUp, HelpCircle, Mail, ArrowUpRight } from 'lucide-react';
import faqsData from '../data/faqs.json';
import { Reveal, RevealItem } from './Reveal';
import { contact, contactMailto, getSocialIcon, socials } from '../lib/contact';
import { CONTAINER, CARD, FOCUS, PILL } from '../lib/styles';

export const GetInvolvedSection: React.FC = () => {
  // FAQ Accordion State
  const [activeFaq, setActiveFaq] = useState<string | null>('faq-1');
  const [faqSearch, setFaqSearch] = useState<string>('');
  const [selectedFaqCat, setSelectedFaqCat] = useState<string>('All');

  const faqCategories = ['All', 'Membership', 'Case Competition', 'Resources & Journal', 'Get Involved'];

  const filteredFaqs = faqsData.items.filter((item) => {
    const matchesCat = selectedFaqCat === 'All' || item.category === selectedFaqCat;
    const matchesSearch =
      item.q.toLowerCase().includes(faqSearch.toLowerCase()) ||
      item.a.toLowerCase().includes(faqSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <section id="get-involved" className="pt-12 sm:pt-16 pb-20 bg-[#FDF8F1]">
      <div className={`${CONTAINER} space-y-16`}>
        
        {/* Section Header */}
        <Reveal className="text-center max-w-3xl mx-auto space-y-4">
          <span className={`${PILL} tracking-widest bg-white text-[#F07B41]`}>
            <Sparkles className="w-3.5 h-3.5 text-[#B03A40]" /> Join The Community
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2D0A0C] tracking-tight">
            Get Involved with UES
          </h2>
          <p className="text-base sm:text-lg text-[#524B47] leading-relaxed">
            Membership is open to every student. Come to a meeting and follow our socials to stay in the loop.
          </p>
        </Reveal>

        {/* Why Join & Socials - Bento Layout */}
        <Reveal stagger className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Info Panel - Bento Card */}
          <RevealItem className={`lg:col-span-5 ${CARD} p-8 space-y-6`}>
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#F07B41]">
                Why Join UES?
              </span>
              <h3 className="text-2xl font-black text-[#2D0A0C]">
                Elevate Your Academic & Professional Path
              </h3>
            </div>

            <ul className="space-y-4 text-xs sm:text-sm text-[#524B47]">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#B03A40] shrink-0 mt-0.5" />
                <span><strong className="text-[#2D0A0C]">Exclusive Mentorship:</strong> Direct pairing with alumni at Goldman Sachs, Cornerstone, and Fed Board.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#F07B41] shrink-0 mt-0.5" />
                <span><strong className="text-[#2D0A0C]">Case Comp Priority:</strong> First access to dataset releases, mock presentation prep, and travel stipends.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#B03A40] shrink-0 mt-0.5" />
                <span><strong className="text-[#2D0A0C]">Research Publishing:</strong> Submit original econometrics papers to our double-blind reviewed journal.</span>
              </li>
            </ul>

            <div className="bg-[#FDF8F1] p-4 rounded-xl text-xs text-[#605753] space-y-1">
              <div className="font-bold text-[#2D0A0C]">Zero Membership Fees</div>
              <p>General society membership is 100% free for all university students.</p>
            </div>
          </RevealItem>

          {/* Right Socials Panel - Bento Card. Links come from contact.json, same as the footer. */}
          <RevealItem className={`lg:col-span-7 ${CARD} p-6 sm:p-8 space-y-6`}>
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-[#2D0A0C]">
                Follow & Connect With UES
              </h3>
              <p className="text-xs text-[#605753]">
                No application needed: just show up to a general body meeting. Follow us for meeting updates, event announcements, and officer openings.
              </p>
            </div>

            <ul className="space-y-3">
              {socials.map((social) => {
                const Icon = getSocialIcon(social)!;
                return (
                  <li key={social.id}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`UES on ${social.label}`}
                      className={`group flex items-center gap-4 p-4 rounded-xl bg-[#FDF8F1] hover:bg-[#F3E9DC] transition-colors ${FOCUS}`}
                    >
                      <span className="w-10 h-10 rounded-xl bg-[#B03A40]/10 text-[#B03A40] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-[#2D0A0C]">{social.label}</span>
                        <span className="block text-xs text-[#605753] truncate">{social.handle}</span>
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-[#B03A40] shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </li>
                );
              })}
              <li>
                <a
                  href={contactMailto}
                  className={`group flex items-center gap-4 p-4 rounded-xl bg-[#FDF8F1] hover:bg-[#F3E9DC] transition-colors ${FOCUS}`}
                >
                  <span className="w-10 h-10 rounded-xl bg-[#F07B41]/10 text-[#F07B41] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-[#2D0A0C]">Email</span>
                    <span className="block text-xs text-[#605753] break-all">{contact.email}</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#B03A40] shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </li>
            </ul>
          </RevealItem>
        </Reveal>

        {/* Searchable FAQ Section */}
        <div className="space-y-8 pt-8">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#F07B41]">Frequently Asked Questions</span>
              <h3 className="text-2xl sm:text-3xl font-black text-[#2D0A0C] mt-1">
                Have Questions? We Have Answers.
              </h3>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {faqCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedFaqCat(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    selectedFaqCat === cat
                      ? 'bg-[#B03A40] text-white'
                      : 'bg-white text-[#524B47] hover:bg-[#FDF8F1]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </Reveal>

          {/* Accordions */}
          <Reveal stagger className="space-y-3 max-w-4xl mx-auto">
            {filteredFaqs.map((faq) => {
              const isOpen = activeFaq === faq.id;

              return (
                <RevealItem
                  key={faq.id}
                  className={`${CARD} overflow-hidden`}
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : faq.id)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-[#2D0A0C] hover:text-[#B03A40]"
                  >
                    <span className="flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-[#F07B41] shrink-0" />
                      {faq.q}
                    </span>
                    {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-[#524B47] leading-relaxed border-t-2 border-[#1C1817]">
                      {faq.a}
                    </div>
                  )}
                </RevealItem>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
};
