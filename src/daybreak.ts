// 영어로 쓴 이름표. 자리마다 dawn.ts와 같은 것을 가리킨다.
// 제목은 '날이 밝다'와 '하루가 부서지다'가 한 낱말에 든 것을 골랐고, 주조한 글자도 그 사이에서 부러진다.
import type { Lore } from './lore';

export const DAYBREAK: Lore = {
  title: 'Daybreak',
  // DAY와 BREAK 사이가 갈라진다
  cleft: 0.375,
  opening: 'The day no calendar remembers',
  boot: 'Lighting the cold brass',
  hero: 'Daybreak',
  bay: 'Brass Workshop',
  foes: {
    mute: { name: 'Unspoken', what: 'The second brass god' },
    after: { name: 'Afterglow', what: 'A heartless prototype' },
  },
  lines: {
    dawn: { name: 'Daybreak', from: 'The body of Daybreak, scattered on the day that broke' },
    mute: { name: 'Unspoken', from: 'The body of Unspoken, left unfinished under a volcano' },
    after: { name: 'Afterglow', from: 'The body of Afterglow, built by those who refused to use the heart' },
  },
  relics: {
    dawn: {
      blade: 'Forged to split a single toll into many. It is sized for the hand of a titan',
      arms: 'Made so that hands can touch the heart and not burn. They are sized for a titan',
    },
    mute: { blade: 'Forged to strike a stopped heart until it rings. It is sized for the hand of a titan' },
  },
  slots: { blade: 'Weapon', arms: 'Arms', shoulders: 'Shoulders', legs: 'Legs', back: 'Back', jets: 'Thrusters', core: 'Furnace' },
  grades: { stock: 'Cast', tuned: 'Forged', custom: 'Masterwork', proto: 'Relic' },
  parts: {
    dawn: {
      blade: ['Crystal Blade', 'Dawn Divided'],
      arms: ['Brass Fists', 'Unburnt Hands'],
      shoulders: ['Shoulder Towers', 'Crown of Seven Calls'],
      legs: ['Brass Pillar Legs', 'Feet Across the Sea'],
      back: ['Brass Boiler', 'House of Dawn'],
      jets: ['Brass Jets', 'Breath Behind Dawn'],
      core: ['Dawn Gem', 'Unstopped Heart'],
    },
    mute: {
      blade: ['Black Iron Hammer', 'First Toll'],
      arms: ['Scorched Grip', 'Hand That Held Fire'],
      shoulders: ['Scorched Pauldrons', 'Sealed Crater'],
      legs: ['Scorched Pile Legs', 'Rooted Mountain'],
      back: ['Red Boiler', 'Echo of the Heart'],
      jets: ['Scorched Jets', 'Mountain-Moving Breath'],
      core: ['Red Kiln', 'Nameless Fire'],
    },
    after: {
      blade: ['Thin Test Blade', 'First Stroke'],
      arms: ['Bare Frame Arms', 'First Hand to Land'],
      shoulders: ['Windfeather Mantle', 'Silent Wings'],
      legs: ['Bare Frame Legs', 'Groundless Feet'],
      back: ['Small Boiler', 'Room for a Heart'],
      jets: ['Long Tail Feathers', 'Ahead of the Wind'],
      core: ['Caged Fire', 'Borrowed Heart'],
    },
  },
  weapons: {
    gun: {
      dawn: { name: 'Steam Repeater', what: 'Steady at any range, and keeps the enemy ringing' },
      mute: { name: 'Steam Scattergun', what: 'The closer it hits, the louder it rings' },
      after: { name: 'Light Lance', what: 'Fast and painful, but rings less' },
    },
    pod: {
      dawn: { name: 'Sphere Launcher', what: 'Eight spheres rise, then dive at the enemy' },
      mute: { name: 'Twin Spheres', what: 'Two slow ones. A hit rings loud' },
      after: { name: 'Sphere Swarm', what: 'Sixteen close in from every side at once' },
    },
    cannon: {
      dawn: { name: 'Tone Cannon', what: 'Stand still and sound one note. It bursts even when it hits the ground' },
      mute: { name: 'Bass Cannon', what: 'Brace long, then sound the lowest and heaviest note' },
      after: { name: 'Treble Cannon', what: 'One note, straight as a spear, fired with hardly a pause' },
    },
  },
  blades: { dawn: 'Crystal Blade', mute: 'Hammer', after: 'Test Blade' },
  edges: { dawn: 'An even chain of three', mute: 'Slow, but rings loud in two swings and cools slowly', after: 'A light chain of five that cools fast' },
  poise: { name: 'Resonance', force: 'Resonance dealt', broken: 'Staggered' },
  surge: 'Surge',
  traits: {
    echo: { name: 'Double Toll', what: 'Your slam strikes the same spot again one beat later' },
    quake: { name: 'Aftershock', what: 'Your slam makes the enemy ring louder' },
    stand: { name: 'Bracing Iron', what: 'Once per run, you stand a while longer after a killing blow' },
    ram: { name: 'Breach', what: 'Your first hit out of an assault dash does far more damage' },
    twice: { name: 'Second Breath', what: 'You can dodge once more right after a dodge' },
    gust: { name: 'Slingshot', what: 'An assault dash right after a dodge starts at once' },
    linger: { name: 'Long Toll', what: 'A staggered enemy stays frozen longer' },
    mend: { name: 'Rekindled Fire', what: 'Breaking a gambit gives AP back' },
    steady: { name: 'Immovable', what: 'Hits do not interrupt you while you swing your weapon' },
    wake: { name: 'Afterimage', what: 'Your first weapon hit after a dodge does more damage' },
  },
  sorties: { raid: { name: 'Breakthrough', what: 'Through the streets' }, duel: { name: 'Duel', what: 'Straight to the fight' } },
  seeker: 'Sphere',
  calls: {
    hunted: 'Shift just before the spheres hit',
    bound: 'You can go no farther. The day breaks off here',
    slipped: 'Dodge in time or charge a strike to make it ring',
    ignite: { mute: 'The heart wakes', after: 'Every caged fire is lit' },
    gambit: { mute: 'Three leaps, all or nothing', after: 'It lets loose every last flame' },
    read: {
      guns: 'It comes on behind its guard. Break it with a charged strike or the cannon',
      whirl: 'Circle one way only and it will cut you off',
      rash: 'Rush in and it will hesitate. Dodge when its eyes flash',
      coiled: 'Hold and wait, and it will strike first',
    },
  },
  losses: {
    mute: { arms: 'its left-arm repeater', shoulders: 'its slam and upswing', legs: 'its charge and stomp', back: 'its sphere volley', jets: 'its leap', core: 'its Hush' },
    after: { arms: 'its left-arm gun', shoulders: 'its homing spheres', legs: 'its sidestep', back: 'its blade wind', jets: 'its dive', core: 'its storm' },
  },
  troops: {
    drone: { name: 'Drifting Sphere' },
    walker: { name: 'Sentinel' },
    turret: { name: 'Idol Ballista' },
    bastion: { name: 'Gate Colossus', what: 'The four-legged guard of the inner gate' },
  },
  places: [
    { name: 'City of Bells, Outer Court', order: 'Destroy every machine in the outer court', next: 'Go through the open gate into the abandoned street' },
    { name: 'Abandoned Street', order: 'Destroy the idol ballistae on the rooftops', next: 'Advance to the inner gate' },
    { name: 'Inner Gate', order: 'Break past the sentinels and destroy the Gate Colossus', next: 'Enter the plaza of the god' },
  ],
  arena: 'City of Bells, Plaza of the God',
  ends: {
    win: { name: 'Victory', line: 'You keep this ending. The day is not over yet' },
    lose: { name: 'Fallen', line: 'This ending is thrown out. The same day begins again' },
    quit: { name: 'Withdrawn', line: 'You never saw the ending. The same day is still waiting' },
  },
  tips: {
    places: [
      'Break their aim from behind buildings. Shoot down a Drifting Sphere with your guns, and strike a Sentinel with your weapon. Press R to repair when AP runs low.',
      'When a red line appears, a bolt is about to fly. A Ballista cannot shoot you behind a building.',
      'Jump when the Gate Colossus raises its front feet, and hide behind a building when a red line appears. Once it is staggered, close in and pour it on.',
    ],
    duel: 'Ring the enemy with your guns and spheres, and pour it on once it is staggered. Press Shift to dodge when the red ring closes, and R to repair when AP runs low.',
  },
};
