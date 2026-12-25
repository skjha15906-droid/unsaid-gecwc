const crypto = require('crypto');

const ADJECTIVES = [
  'Midnight', 'Silent', 'Velvet', 'Cosmic', 'Neon', 'Hidden',
  'Wandering', 'Quiet', 'Shadow', 'Starry', 'Electric', 'Misty',
  'Lunar', 'Echoing', 'Crimson', 'Violet', 'Dreaming', 'Candid',
];

const NOUNS = [
  'Owl', 'Fox', 'Raven', 'Wolf', 'Panther', 'Sparrow',
  'Lynx', 'Phoenix', 'Falcon', 'Pegasus', 'Tiger', 'Otter',
  'Comet', 'Ghost', 'Soul', 'Voice', 'Voyager', 'Scholar',
];

function generateAnonLabel(prefix = 'Anon') {
  const adj = ADJECTIVES[crypto.randomInt(0, ADJECTIVES.length)];
  const noun = NOUNS[crypto.randomInt(0, NOUNS.length)];
  const num = crypto.randomInt(100, 999);
  return `${prefix} ${adj} ${noun} #${num}`;
}

module.exports = { generateAnonLabel };
