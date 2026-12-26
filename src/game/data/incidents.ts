import type { Beat } from './stories';
import { me, place, says } from './stories/shots';

/** What happens between the gate and the interview room. */
export interface Incident {
  id: string;
  beats: Beat[];
  /** How the interviewer calls him in. */
  door: string;
}

const half = (beat: Beat): Beat => ({ ...beat, span: 'half', ratio: '4 / 3' }) as Beat;

export const INCIDENTS: Incident[] = [
  {
    id: 'in-lift',
    beats: [half({ kind: 'panel', scene: 'lift', opts: { label: '3½' }, cast: [{ who: 'me', face: 'worried', side: 'center' }], sfx: { text: 'CLUNK', x: '12%', y: '30%' }, say: [{ cap: 'The lift stopped between the third floor and the fourth.' }] }), half(says('lift', 'rival', 'smirk', 'I’m interviewing today too. Do you want to do a quick mock? We have time.'))],
    door: 'You came by the stairs? Interesting. Sit down.',
  },
  {
    id: 'in-register',
    beats: [half(place('reception', 'Name, phone, laptop make, laptop serial number, purpose of visit, blood group.')), half(me('reception', 'cold', 'Under “purpose of visit” I wrote: “I ask myself that too.” The guard didn’t look up. “Next.”'))],
    door: 'Sachin? You signed in as “Sachin (self)”.',
  },
  {
    id: 'in-chai',
    beats: [half({ kind: 'panel', scene: 'tapri', cast: [{ who: 'me', face: 'panic', side: 'left' }], sfx: { text: 'SPLASH', x: '50%', y: '44%' }, say: [{ cap: 'One cutting chai, to calm my nerves. It went all over the white shirt.' }] }), half(me('waiting', 'smirk', 'So I buttoned up the blazer. In a waiting room at thirty-one degrees. With confidence.'))],
    door: 'Sachin? You can take off the blazer if you like. No? All right.',
  },
  {
    id: 'in-mom',
    beats: [
      { kind: 'chat', app: 'whatsapp', title: 'Mom ❤️', subtitle: 'online', scene: 'waiting', lines: [{ who: 'Mom', text: 'Eat curd and sugar before you go in' }, { who: 'me', text: 'Ma I’m already in the waiting room' }, { who: 'Mom', text: 'Is there curd in the waiting room' }] },
      half(me('waiting', 'smile', 'I asked at the desk. There was no curd. The receptionist gave me a mint, and wished me luck like she meant it.')),
    ],
    door: 'Sachin? Come in. Phone on silent, please.',
  },
  {
    id: 'in-excuse',
    beats: [
      { kind: 'chat', app: 'slack', title: 'rakesh', subtitle: 'Engineering Manager', scene: 'waiting', lines: [{ who: 'rakesh', text: 'You’re on leave? For what' }, { who: 'me', text: 'Dentist' }, { who: 'rakesh', text: 'Again? How many teeth do you have' }] },
      half(says('pantry', 'vikram', 'smile', 'I told him it’s a root canal. A big one. Limp a little when you come back.')),
    ],
    door: 'Sachin? Is something wrong with your jaw?',
  },
  {
    id: 'in-rohit',
    beats: [half({ kind: 'panel', scene: 'waiting', cast: [{ who: 'rohit', face: 'surprised', side: 'right' }], say: [{ from: 'right', text: 'Sachin?! I’m here for… my cousin. He’s, uh, a plant. I mean, he owns a plant.' }] }), half(me('waiting', 'smirk', '“Dentist,” I said. “Dentist,” he agreed. We sat two chairs apart and never spoke of it again.'))],
    door: 'Sachin? You two know each other? No? Of course not.',
  },
  {
    id: 'in-early',
    beats: [half(me('cafe', 'cold', 'I was two hours early. I had one coffee. Then I had another two, because the chair was comfortable.')), half({ kind: 'panel', scene: 'waiting', cast: [{ who: 'me', face: 'panic', side: 'left', sweat: true }], sfx: { text: 'TAP TAP TAP', x: '46%', y: '64%' }, say: [{ cap: 'By ten I could hear colours. My knee was running at 4 gigahertz.' }] })],
    door: 'Sachin? You’re… vibrating.',
  },
  {
    id: 'in-wrongtower',
    beats: [half(me('reception', 'smile', 'I walked in, smiled and gave my name. “This is a dental college,” said the lady.')), half({ kind: 'panel', scene: 'outside', opts: { seed: 'tower' }, cast: [{ who: 'me', face: 'panic', side: 'left', sweat: true }], sfx: { text: 'PANT PANT', x: '48%', y: '40%' }, say: [{ cap: 'Tower B. Not Tower B of Phase 2. Tower B of Phase 1. Four hundred metres, in formal shoes.' }] })],
    door: 'Sachin? Take a minute. Take two.',
  },
  {
    id: 'in-hashmap',
    beats: [half(me('waiting', 'worried', 'Four minutes left. I opened my notes on HashMap. Suddenly I wasn’t sure how to spell HashMap.')), half({ kind: 'terminal', scene: 'waiting', cap: 'My brain, at that moment:', lines: [{ text: '$ recall --topic "everything"', tone: 'cmd' }, { text: 'WARN  247 tabs open', tone: 'dim' }, { text: 'ERROR OutOfMemory: song stuck in head', tone: 'err' }] })],
    door: 'Sachin? Put the notes away. They won’t help you now.',
  },
  {
    id: 'in-sir',
    beats: [half({ kind: 'panel', scene: 'waiting', cast: [{ who: 'rival', face: 'smirk', side: 'right' }], say: [{ from: 'right', text: 'Good morning, sir! Are you the interviewer, sir?' }] }), half(me('waiting', 'cold', 'I’m twenty-four. He stood up for me. He offered me his chair.'))],
    door: 'Sachin? The other candidate says that you’re “very senior”.',
  },
  {
    id: 'in-typo',
    beats: [half(me('waiting', 'smile', 'Six printed copies of my resume, on the thick paper. Forty rupees a page.')), half({ kind: 'panel', scene: 'waiting', cast: [{ who: 'me', face: 'panic', side: 'left', sweat: true }], say: [{ cap: '“Attention to detial.” Page one, line one. Bold.' }] })],
    door: 'Sachin? I’ve got your resume here. I have a question about line one.',
  },
  {
    id: 'in-dog',
    beats: [half(place('reception', 'The office had a dog. He was called Kernel, and he had his own badge.')), half({ kind: 'panel', scene: 'waiting', cast: [{ who: 'me', face: 'smile', side: 'left' }], sfx: { text: 'WOOF', x: '58%', y: '58%' }, say: [{ cap: 'He looked at eleven candidates and put his chin on my shoe. I took it as a strong hire.' }] })],
    door: 'Sachin? Kernel likes you. He liked the last one too. We didn’t.',
  },
  {
    id: 'in-token',
    beats: [half(place('waiting', 'It was also walk-in day. Four hundred freshers, one coffee machine. I was given token number 412.')), half({ kind: 'panel', scene: 'waiting', cast: [{ who: 'rival', face: 'smirk', side: 'right' }], say: [{ from: 'right', text: 'They’re on 37, uncle. I brought a mattress.' }] })],
    door: 'Is there a Sachin here? Senior round? You don’t need the token.',
  },
  {
    id: 'in-power',
    beats: [half({ kind: 'panel', scene: 'lift', opts: { label: '▲ 9' }, cast: [{ who: 'me', face: 'smirk', side: 'center' }], say: [{ cap: 'I’d read about power poses. Hands on hips, chest out, chin up. For two minutes. Alone, in the lift.' }] }), half({ kind: 'panel', scene: 'lift', opts: { label: '9' }, cast: [{ who: 'me', face: 'surprised', side: 'center' }], sfx: { text: 'DING', x: '10%', y: '26%' }, say: [{ cap: 'The doors had opened on six. And on seven. And on eight.' }] })],
    door: 'Sachin? We’ve met, I think. In the lift.',
  },
  {
    id: 'in-prepared',
    beats: [half({ kind: 'panel', scene: 'waiting', cast: [{ who: 'rival', face: 'smirk', side: 'right' }, { who: 'me', face: 'worried', side: 'left', size: 0.74, sweat: true }], say: [{ from: 'right', text: 'I’ve done 1,200 problems. My mother types them in for me now.' }, { cap: 'Every one of them looked more prepared than me.', bottom: true }] })],
    door: 'Sachin? We’re ready for you.',
  },
  {
    id: 'in-negotiate',
    beats: [half({ kind: 'panel', scene: 'waiting', cast: [{ who: 'rival', face: 'smirk', side: 'right' }], say: [{ from: 'right', text: 'I already have two offers. I’m just here to negotiate.' }] }), half(me('waiting', 'smirk', '“Same,” I said. I had one bar of battery and half a biscuit.'))],
    door: 'Sachin? You look relaxed. Let’s see how long that lasts.',
  },
  {
    id: 'in-shoes',
    beats: [half({ kind: 'panel', scene: 'reception', cast: [{ who: 'me', face: 'surprised', side: 'left' }], sfx: { text: 'FLAP', x: '56%', y: '66%' }, say: [{ cap: 'The sole of my left shoe resigned on the marble floor. With immediate effect.' }] }), half(me('waiting', 'smirk', 'The receptionist had a stapler. I’ve never loved a stranger more.'))],
    door: 'Sachin? What is that clicking noise?',
  },
];
