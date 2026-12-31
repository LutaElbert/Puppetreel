// What a flat character can feel and do. Every pose is a list of numbers, so the way from one pose to the next is just the numbers between them.
// Head numbers are in head units: a head is about 460 wide. Hands are measured from the feet: x to the side, y up is minus.
export const REST = {
  crouch: 0, lean: 0, sh: 0, hx: 0, hy: 0, tilt: 0, // body and head
  by: 0, ba: 0, eo: 1, lid: .08, px: 0, py: 0, // brows: height, angle (minus is worried). Eyes: size, how closed, where the pupils are
  nr: 0, blush: 0, mw: 56, up: 8, lo: 8, teeth: 0, // nose red, cheeks, mouth: half width, upper and lower curve, teeth
};
const p = (o) => ({ ...REST, ...o });
export const FEELS = {
  calm: p({}),
  careful: p({ hy: 8, tilt: 4, lid: .3, by: 6, ba: 6, mw: 26, up: -4, lo: -4, lean: 5 }),
  happy: p({ hy: -10, by: -12, mw: 78, up: 14, lo: 40, blush: .5, eo: 1.03 }),
  proud: p({ hy: -18, lean: -5, sh: -8, by: -16, mw: 92, up: 2, lo: 74, eo: 1.06, blush: .3 }),
  laugh: p({ hy: -26, tilt: -7, lean: -6, sh: -10, lid: 1, by: -14, mw: 96, up: 4, lo: 98, blush: .6 }),
  smug: p({ hy: -10, tilt: 7, lid: .46, by: -4, ba: 5, mw: 60, up: 20, lo: 20, blush: .2 }),
  tender: p({ tilt: 8, lid: .34, by: -8, ba: -7, mw: 52, up: 16, lo: 16, blush: .6 }),
  uhoh: p({ hy: -10, sh: -12, eo: 1.2, lid: -.05, by: -22, ba: -7, mw: 42, up: -10, lo: 14 }),
  shock: p({ hy: -24, lean: -8, sh: -26, eo: 1.38, lid: -.1, by: -36, ba: -5, mw: 38, up: -16, lo: 52 }),
  worried: p({ hy: 6, sh: -12, by: -12, ba: -12, eo: 1.06, lid: .1, mw: 46, up: -14, lo: -14 }),
  sad: p({ hy: 24, tilt: -5, lean: 7, sh: 14, by: -6, ba: -15, lid: .38, py: 10, mw: 46, up: -18, lo: -18 }),
  crying: p({ hy: 18, tilt: -6, lean: 6, sh: -4, by: -10, ba: -18, lid: 1, mw: 70, up: -30, lo: 44, nr: .5 }),
  annoyed: p({ hy: 6, by: 10, ba: 11, lid: .3, mw: 44, up: -10, lo: -10 }),
  angry: p({ hy: 12, lean: 8, sh: -18, by: 14, ba: 17, lid: .16, mw: 74, up: -16, lo: 30, teeth: 1, nr: .3 }),
  strain: p({ hy: 14, sh: -28, lean: 5, lid: 1, by: 14, ba: 14, mw: 60, up: -14, lo: 18, teeth: 1, blush: .7 }),
  sneezy: p({ hx: -30, hy: -50, tilt: -13, lean: -9, sh: -26, lid: .8, by: -20, ba: -10, mw: 64, up: -18, lo: 92, nr: 1 }),
  relief: p({ hy: 8, tilt: 4, sh: 12, lid: .5, by: -10, ba: -8, mw: 68, up: 18, lo: 26 }),
  breath: p({ hx: -18, hy: -34, tilt: -7, lean: -8, sh: -36, lid: 1, by: -14, ba: -6, mw: 32, up: -10, lo: 20 }),
  blow: p({ hx: 46, hy: 24, tilt: 9, lean: 12, sh: 18, lid: 1, by: -6, ba: -9, mw: 24, up: -20, lo: 24 }),
  deadpan: p({ hy: 14, sh: 14, lid: .5, by: 8, mw: 46, up: -2, lo: -2 }),
  sleepy: p({ hy: 20, tilt: 8, sh: 14, lid: .72, by: -8, ba: -4, mw: 30, up: -2, lo: 12 }),
  confused: p({ tilt: 12, by: -8, ba: 7, eo: 1.05, mw: 40, up: -8, lo: -8 }),
};
// Both hands. s is -1 for the hand on the left of the picture and 1 for the right. "stick" hands stay on the face when the head moves.
const both = (x, y, o) => ({ l: [-x, y], r: [x, y], ...o });
export const HANDS = {
  rest: both(80, -152, { low: 1 }), up: both(128, -500, { open: 1 }), out: both(150, -300, { open: 1 }), hips: both(58, -196, { low: 1 }), cheeks: both(100, -388, { open: 1, stick: 1 }),
  cover: both(36, -424, { open: 1, stick: 1 }), fists: both(74, -304), together: both(20, -280), knees: both(52, -120), ready: both(142, -286, { open: 1 }),
  nose: { l: [-80, -152], r: [16, -396], stick: 1 }, chin: { l: [-34, -262], r: [22, -350], stick: 1 }, mouth: { l: [-80, -152], r: [10, -372], open: 1, stick: 1 }, head: { l: [-80, -152], r: [84, -508], open: 1, stick: 1 }, wave: { l: [-80, -152], r: [138, -478], open: 1, wave: 1 }, point: { l: [-80, -152], r: [176, -322], point: 1 },
};
// Where eyes go. A look can also be a point, somebody, or something in the clip.
export const LOOKS = { ahead: [0, 0], left: [-19, 0], right: [19, 0], up: [0, -19], down: [0, 20] };
// The people. "looks" in a clip changes any of this, so one body can be anybody.
export const PEOPLE = {
  bo: { skin: '#F6CFA6', top: '#2F5D8C', trim: '#5F8FC4', legs: '#3A3F55', shoes: '#241C22', hair: '#5A3526', head: 'beanie', hat: '#E8912D', band: '#F2CF7C', nose: '#EFA77C', size: 1 },
  kit: { skin: '#B97A52', top: '#E9B949', trim: '#FFF1C9', legs: '#7A4B6E', shoes: '#C8473A', hair: '#2A1B1E', head: 'puffs', hat: '#D9654C', band: '#D9654C', nose: '#A8653F', size: .94 },
  nan: { skin: '#F2C6A8', top: '#8D5AA8', trim: '#E8D6F2', legs: '#4B5563', shoes: '#5A3526', hair: '#DAD6DD', head: 'bun', hat: '#DAD6DD', band: '#8D5AA8', nose: '#E59A84', glasses: 1, size: .9 },
  tim: { skin: '#E3A877', top: '#4B9A75', trim: '#D9F0DF', legs: '#C98B3F', shoes: '#2F5D8C', hair: '#8A4B25', head: 'mop', hat: '#8A4B25', band: '#4B9A75', nose: '#D0865A', size: .74 },
};
