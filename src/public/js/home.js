// anime.js v4 (ESM). Zarrachalar faqat .particles konteyneri ichida yaratiladi.
import { createTimeline, stagger, utils } from 'https://esm.sh/animejs';

const stage = document.querySelector('.particles');

if (stage) {
  const { random, cos, sin, sqrt, PI } = Math;

  const count = 2500; // zarrachalar soni
  const duration = 3000;
  const win = { w: window.innerWidth * 0.26, h: window.innerHeight * 0.26 };
  const target = { x: 0, y: 0, r: win.w * 0.25 };
  const radius = Symbol();
  const theta = Symbol();

  const particles = [];

  for (let i = 0; i < count; i++) {
    const $el = document.createElement('div');
    $el.className = 'particle';
    // Och gold zarrachalar — to'q amber fon ustida porlaydi
    const h = utils.random(36, 46);
    const l = utils.random(58, 74);
    utils.set($el, { background: `hsl(${h}, 65%, ${l}%)` });
    $el[theta] = random() * PI * 2;
    $el[radius] = target.r * sqrt(random());
    stage.appendChild($el);
    particles.push($el);
  }

  const tl = createTimeline({
    defaults: {
      loop: true,
      ease: 'inOut(1.3)',
      onLoop: (self) => self.refresh(),
    },
  });

  tl.add(
    particles,
    {
      x: ($el) => target.x + $el[radius] * cos($el[theta]),
      y: ($el) => target.y + $el[radius] * sin($el[theta]),
      duration: () => duration + utils.random(-100, 100),
      ease: 'inOut(1.5)',
      onLoop: (self) => {
        const t = self.targets[0];
        t[theta] = random() * PI * 2;
        t[radius] = target.r * sqrt(random());
        self.refresh();
      },
    },
    stagger((duration / count) * 1.125),
  )
    .add(
      target,
      {
        r: () => win.w * utils.random(0.05, 0.5, 2),
        duration: 1250,
      },
      0,
    )
    .add(
      target,
      {
        x: () => utils.random(-win.w, win.w),
        modifier: (x) => x + sin(tl.currentTime * 0.0007) * (win.w * 0.65),
        duration: 2800,
      },
      0,
    )
    .add(
      target,
      {
        y: () => utils.random(-win.h, win.h),
        modifier: (y) => y + cos(tl.currentTime * 0.00012) * (win.h * 0.65),
        duration: 1800,
      },
      0,
    );

  tl.seek(20000);
}
