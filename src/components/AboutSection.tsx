import React from 'react';
import { BookOpen, Trophy, TrendingUp, FileText, Award, Users, GraduationCap, ArrowRight } from 'lucide-react';
import generalData from '../data/general.json';
import { ABOUT_PHOTOS } from '../assets/images';
import { Reveal, RevealItem, RevealButton } from './Reveal';
import { PhotoCarousel } from './PhotoCarousel';
import { CONTAINER, CARD, CARD_INTERACTIVE, PILL } from '../lib/styles';

/** Navigator tiles at the foot of the page, one per sibling About page. */
const ABOUT_LINKS = [
  {
    id: 'leadership',
    Icon: Users,
    iconClass: 'bg-[#B03A40]/10 text-[#B03A40]',
    title: 'Leadership',
    body: "Meet this year's executive board: their roles, backgrounds, and how to reach them.",
  },
  {
    id: 'alumni',
    Icon: GraduationCap,
    iconClass: 'bg-[#F07B41]/10 text-[#F07B41]',
    title: 'Alumni Network',
    body: 'Former officers by year and position, and where to connect with them.',
  },
];

interface AboutSectionProps {
  onNavigate: (id: string) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onNavigate }) => {
  const pillarIcons: Record<string, React.ReactNode> = {
    BookOpen: <BookOpen className="w-6 h-6 text-[#B03A40]" />,
    Trophy: <Trophy className="w-6 h-6 text-[#F07B41]" />,
    TrendingUp: <TrendingUp className="w-6 h-6 text-[#B03A40]" />,
    FileText: <FileText className="w-6 h-6 text-[#842329]" />,
  };

  return (
    <section id="about" className="pt-12 sm:pt-16 pb-20 bg-[#FDF8F1]">
      <div className={`${CONTAINER} space-y-16`}>
        
        {/* Mission & Vision Header */}
        <Reveal className="text-center max-w-3xl mx-auto space-y-4">
          <span className={`${PILL} tracking-widest bg-white text-[#B03A40]`}>
            About The Society
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2D0A0C] tracking-tight">
            Bridging Theory, Data, & Real-World Economics
          </h2>
          <p className="text-base sm:text-lg text-[#524B47] leading-relaxed">
            {generalData.mission_statement}
          </p>
        </Reveal>

        {/* Club photo carousel - photos registered in assets/images.ts (ABOUT_PHOTOS) */}
        <Reveal>
          <PhotoCarousel photos={ABOUT_PHOTOS} />
        </Reveal>

        {/* Vision Statement Callout Banner - Bento Styled */}
        <Reveal className="bg-gradient-to-r from-[#B03A40] to-[#842329] rounded-2xl p-8 sm:p-12 text-white relative overflow-hidden">
          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[10px] font-bold tracking-widest uppercase text-[#FFD3B5]">
              <Award className="w-4 h-4 text-[#F07B41]" /> Strategic Vision
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold leading-snug">
              "{generalData.vision_statement}"
            </h3>
          </div>
        </Reveal>

        {/* 4 Core Organizational Pillars - Bento Grid Layout */}
        <div className="space-y-8">
          <Reveal className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-2">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#F07B41]">Our Foundation</span>
              <h3 className="text-2xl sm:text-3xl font-black text-[#2D0A0C]">
                Core Academic & Professional Pillars
              </h3>
            </div>
            <p className="text-xs text-[#605753] max-w-sm">
              Four structured development tracks for undergraduate success across economics, research, and corporate roles.
            </p>
          </Reveal>

          <Reveal stagger className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {generalData.pillars.map((pillar, idx) => {
              // Asymmetric Bento Grid spanning logic
              const isWide = idx === 0 || idx === 3;
              const spanClass = isWide ? 'md:col-span-7' : 'md:col-span-5';

              return (
                <RevealItem
                  key={pillar.id}
                  className={`${spanClass} ${CARD} p-6 sm:p-8 flex flex-col justify-between space-y-6`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-[#FDF8F1] flex items-center justify-center">
                        {pillarIcons[pillar.icon]}
                      </div>
                      <span className="text-[10px] uppercase font-bold text-[#F07B41] tracking-widest">Pillar 0{idx + 1}</span>
                    </div>

                    <h4 className="text-xl font-bold text-[#2D0A0C]">
                      {pillar.title}
                    </h4>

                    <p className="text-xs sm:text-sm text-[#524B47] leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </RevealItem>
              );
            })}
          </Reveal>
        </div>

        {/* History Timeline - Bento Container */}
        <Reveal className={`${CARD} p-8 sm:p-10 space-y-6`}>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#FDF8F1] text-[#B03A40]">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#F07B41]">Historical Track Record</span>
              <h3 className="text-xl font-bold text-[#2D0A0C]">Society Milestones</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t-2 border-[#1C1817]">
            {generalData.history.map((hist, i) => (
              <div key={i} className="bg-[#FDF8F1] rounded-xl p-4 space-y-2">
                <span className="text-2xl font-black text-[#B03A40]">
                  {hist.year}
                </span>
                <p className="text-xs text-[#524B47] leading-relaxed font-medium">
                  {hist.event}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Next steps: the other two About pages */}
        <div className="space-y-6">
          <Reveal className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#F07B41]">The People Behind UES</span>
            <h3 className="text-2xl sm:text-3xl font-black text-[#2D0A0C]">
              Meet Our Leadership & Alumni
            </h3>
          </Reveal>

          <Reveal stagger className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {ABOUT_LINKS.map(({ id, Icon, iconClass, title, body }) => (
              <RevealButton
                key={id}
                onClick={() => onNavigate(id)}
                className={`${CARD_INTERACTIVE} p-6 sm:p-8 text-left space-y-4 group`}
              >
                <div className={`w-12 h-12 rounded-2xl ${iconClass} flex items-center justify-center`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-[#2D0A0C] group-hover:text-[#B03A40] transition-colors flex items-center justify-between">
                    <span>{title}</span>
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                  </h4>
                  <p className="text-xs sm:text-sm text-[#524B47] mt-1 leading-relaxed">{body}</p>
                </div>
              </RevealButton>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
};
