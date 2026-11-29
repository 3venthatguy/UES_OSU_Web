// Club b-roll photo registry.
//
// Every place on the site that shows one of the club's own photos reads it from
// here, so a photo's crop and alt text are decided once rather than at each
// call site. These are bundled imports, not `public/` paths: Vite fingerprints
// them and rewrites the URL for the `/UES_OSU_Web/` base on its own.
//
// ⚠️ Weight. PanelRealTalk is ~400 KB at 4000×3000, which is fine for the one
// above-the-fold slot it fills. The other four are still full-resolution
// 5472×3648 exports at 1.4–2.2 MB each — resize them (≈1600px on the long
// edge is plenty for any slot on this site) before they go anywhere a visitor
// will load several at once, such as a gallery.
import panelRealTalk from './b-roll/PanelRealTalk.webp';
import caseCompPresentation from './b-roll/CaseCompPresentation.webp';
import collaborationTwo from './b-roll/CollaborationTwo.webp';
import collaborationThree from './b-roll/CollaborationThree.webp';
import groupClub from './b-roll/GroupClub.webp';

export interface BrollPhoto {
  src: string;
  /** Intrinsic pixel size. Feeds the <img> width/height so the slot reserves its box before the bytes land. */
  width: number;
  height: number;
  alt: string;
  /**
   * CSS `object-position` for any crop of this photo — where its subject is.
   * Centre is the right answer for most shots; set it when the people are
   * clearly off-centre so a tight crop keeps them in frame.
   */
  focal: string;
}

export const BROLL = {
  panelRealTalk: {
    src: panelRealTalk,
    width: 4000,
    height: 3000,
    alt: 'Four industry panelists seated in front of a lecture hall screen reading "Meet the Panelists", with a student moderator at the podium.',
    // The panel sits in the lower half under the projector screen; a centred
    // crop would spend the frame on the slide and cut off their feet.
    focal: '50% 62%',
  },
  caseCompPresentation: {
    src: caseCompPresentation,
    width: 5472,
    height: 3648,
    alt: 'A five-person student team presenting an economics model in a classroom, its chart projected on the screen behind them.',
    focal: '50% 55%',
  },
  collaborationTwo: {
    src: collaborationTwo,
    width: 5472,
    height: 3648,
    alt: 'Two students talking through an analysis over their laptops.',
    focal: '50% 40%',
  },
  collaborationThree: {
    src: collaborationThree,
    width: 5472,
    height: 3648,
    alt: 'Three students debating a problem with laptops and notes, worked econ diagrams pinned to the wall behind them.',
    focal: '50% 55%',
  },
  groupClub: {
    src: groupClub,
    width: 5472,
    height: 3648,
    alt: 'A full classroom of UES members at laptops during a working session, a countdown timer on the projector.',
    focal: '50% 60%',
  },
} as const satisfies Record<string, BrollPhoto>;
