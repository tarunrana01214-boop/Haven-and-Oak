import { photos } from './siteData.js';

export const journalPosts = [
  {
    slug: 'a-slower-kind-of-morning',
    title: 'A slower kind of morning',
    description: 'On making the first hour of the day your own.',
    image: photos.bed,
    readTime: '5 MIN READ',
    category: 'SLOW LIVING',
    intro: 'A gentler morning rarely starts with a grand plan. More often, it begins with a little room to pause before the day asks for your attention.',
    sections: [
      ['Let the room wake up with you', 'Open the curtains and let natural light move through the room. A made bed, a linen robe within reach, and a favourite chair by the window can turn an ordinary start into a small ritual.'],
      ['Make space for one thing', 'Choose a single moment to enjoy without rushing: make tea, read a few pages, or sit quietly while the house wakes. Keeping the ritual simple makes it easier to return to.'],
      ['Keep what you need close', 'A bedside table with just the useful things helps the room feel settled. Thoughtful storage and natural materials bring calm without making a space feel precious.']
    ]
  },
  {
    slug: 'the-quiet-beauty-of-oak',
    title: 'The quiet beauty of oak',
    description: 'Why the materials we choose matter over time.',
    image: photos.detail,
    readTime: '4 MIN READ',
    category: 'MATERIAL NOTES',
    intro: 'Oak has a way of making a room feel grounded. Its grain brings movement, its colour softens with the light, and its honest character makes every piece feel at home.',
    sections: [
      ['A grain that tells its own story', 'No two boards carry the same pattern. Those small differences are part of the material’s character, giving a table or chair a warmth that manufactured finishes cannot imitate.'],
      ['Made for everyday life', 'With considered joinery and a little care, solid oak can be lived with for years. It welcomes the marks of daily use and develops a richer patina over time.'],
      ['Pair it with quieter textures', 'Oak sits naturally beside linen, wool, stone, and soft neutral colours. Let the grain be one of the room’s details, then keep the surrounding forms simple.']
    ]
  },
  {
    slug: 'a-home-that-grows-with-you',
    title: 'A home that grows with you',
    description: 'Small rituals for a space that feels like yours.',
    image: photos.living,
    readTime: '6 MIN READ',
    category: 'AT HOME',
    intro: 'A personal home is built slowly. It changes as routines shift, people gather, and favourite objects find their place. The most meaningful rooms leave space for that change.',
    sections: [
      ['Start with how you live', 'Notice where you naturally pause, read, share a meal, or put your things down. Let those everyday habits guide the layout before choosing decorative details.'],
      ['Choose pieces with more than one life', 'A generous table can be a place to work, eat, and gather. Flexible furniture helps a room respond to the day instead of asking everyone to adapt to it.'],
      ['Leave a little room unfinished', 'A home does not need to be completed all at once. Open shelves, a spare corner, or a clear wall give new memories and objects somewhere to land.']
    ]
  }
];
