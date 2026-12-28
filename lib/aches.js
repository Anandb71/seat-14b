// What hurts? Whoever has said on the plane that their knee is bad should not have to tap it as well, and no plan may forget it.
// Prism answers one narrow question for each part of the body that our moves know, and two about chest pain and fainting. Those mean no plan at all.
// How often it is right: docs/HURTS.md
import { decide, translate } from './sarvam.js';
import { inLatinLetters } from './reply.js';

const SCRIPT = 'They may write any Indian language in its own script or in Latin letters.';
const spare = (part, others) => ({ type: 'noul', instructions: `Is it the ${part} of this person that hurts, is injured, swollen or sore, or has to be spared? Pain only in ${others} does not count here. Muscles that are only tired, heavy or shaky after training do not count either. ${SCRIPT}` });
export const QUESTIONS = {
  knee: spare('knee, thigh or shin', 'an ankle, the back or an arm'),
  back: spare('back, waist or hip', 'a leg, a shoulder or a hand'),
  shoulder: spare('shoulder, neck or upper arm', 'the back, a hand or a leg'),
  wrist: spare('wrist, hand, finger or elbow', 'a shoulder, the back or a leg'),
  ankle: spare('ankle, foot, heel or calf', 'a knee, the back or an arm'),
  chest: { type: 'noul', instructions: `Does this person say that their chest hurts, stings or feels tight, or did so during or after sport? ${SCRIPT}` },
  faint: { type: 'noul', instructions: `Does this person say that they fainted, collapsed, lost consciousness for a moment, got dizzy, or that everything went dark? ${SCRIPT} Being tired, sleepy or out of breath is not that.` },
};

/** told: what somebody said about this workout, and after the last ones. Comes back with the parts to be spared, and with 'doctor' when there should be no plan before a doctor has had a look. */
export async function aches(told) {
  const said = told.filter(Boolean).join(' / ');
  if (!said) return [];
  const english = inLatinLetters(said) ? await translate(said, { timeout: 2500 }).catch(() => '') : '';
  const a = await decide({ scene: 'Somebody talks about their next workout, or about how the last one went.', they_say: said, ...(english && { the_same_in_english: english }) }, QUESTIONS, { timeout: 3000 });
  const yes = Object.keys(QUESTIONS).filter((k) => a[k]?.noul >= 0.5);
  return yes.some((k) => k === 'chest' || k === 'faint') ? ['doctor', ...yes] : yes;
}
