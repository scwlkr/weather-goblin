import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, '..');

const color = {
  ink: '#20231D',
  skin: '#7D8C45',
  skinLight: '#9AA45F',
  skinDark: '#59652F',
  tunic: '#9A4F32',
  tunicDark: '#6F3426',
  tooth: '#EADCA9',
  blue: '#91B9C5',
  ice: '#DCEEF1',
  rain: '#5D8495',
  snow: '#F2F0E6',
  bucket: '#7B807A',
  bucketLight: '#A8AAA2',
  sun: '#D7A83F',
  tongue: '#B95E56',
};

const outline = `stroke="${color.ink}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"`;

function ears() {
  return `
    <path d="M365 320 C258 214 118 201 88 263 C61 321 172 407 337 421 C330 383 340 347 365 320Z" fill="${color.skin}" ${outline}/>
    <path d="M659 329 C752 227 890 217 936 271 C977 321 872 399 680 424 C690 381 682 347 659 329Z" fill="${color.skin}" ${outline}/>
    <path d="M316 330 C225 283 152 279 124 292 C180 309 238 343 319 386" fill="none" stroke="${color.skinDark}" stroke-width="14" stroke-linecap="round"/>
    <path d="M708 340 C782 292 860 280 901 292 C842 315 786 346 691 389" fill="none" stroke="${color.skinDark}" stroke-width="14" stroke-linecap="round"/>
    <path d="M120 278 L89 251 M155 291 L132 249 M893 289 L926 258" fill="none" stroke="${color.ink}" stroke-width="7" stroke-linecap="round"/>
  `;
}

function face(variant) {
  const mouth = variant === 'heat'
    ? `<path d="M455 552 C490 582 548 584 584 551 C577 620 468 625 455 552Z" fill="${color.ink}" stroke="${color.ink}" stroke-width="12"/>
       <path d="M503 579 C509 631 552 642 565 586 C549 571 525 570 503 579Z" fill="${color.tongue}" stroke="${color.ink}" stroke-width="10"/>`
    : variant === 'cold'
      ? `<path d="M451 559 C492 586 543 585 585 558" fill="none" stroke="${color.ink}" stroke-width="16"/>
         <path d="M478 565 L488 596 L510 568 L528 597 L547 566" fill="${color.tooth}" stroke="${color.ink}" stroke-width="9"/>`
      : `<path d="M450 554 C487 575 546 579 585 551" fill="none" stroke="${color.ink}" stroke-width="16"/>
         <path d="M468 557 L477 596 L506 568 L510 557Z" fill="${color.tooth}" stroke="${color.ink}" stroke-width="9"/>
         <path d="M548 560 L556 593 L577 558Z" fill="${color.tooth}" stroke="${color.ink}" stroke-width="9"/>`;

  return `
    ${ears()}
    <path d="M337 353 C344 260 421 206 518 207 C624 207 693 273 692 377 C692 500 636 603 516 610 C399 607 332 511 337 353Z" fill="${color.skin}" ${outline}/>
    <path d="M387 331 C416 296 457 294 486 332 C457 316 418 318 387 331Z" fill="${color.skinDark}" opacity=".7"/>
    <path d="M550 330 C582 294 622 300 647 335 C617 317 580 315 550 330Z" fill="${color.skinDark}" opacity=".7"/>
    <ellipse cx="441" cy="370" rx="47" ry="38" fill="#E5D8A8" stroke="${color.ink}" stroke-width="13"/>
    <ellipse cx="594" cy="370" rx="47" ry="38" fill="#E5D8A8" stroke="${color.ink}" stroke-width="13"/>
    <ellipse cx="448" cy="381" rx="12" ry="14" fill="${color.ink}"/>
    <ellipse cx="587" cy="381" rx="12" ry="14" fill="${color.ink}"/>
    <path d="M394 361 C422 339 461 337 487 360 M548 360 C577 338 616 341 641 363" fill="none" stroke="${color.ink}" stroke-width="17" stroke-linecap="round"/>
    <path d="M517 348 C568 347 609 417 592 465 C579 505 533 527 486 507 C441 488 439 440 461 397 C473 373 491 351 517 348Z" fill="${color.skinLight}" ${outline}/>
    <path d="M485 477 C512 492 547 488 563 470" fill="none" stroke="${color.skinDark}" stroke-width="9" stroke-linecap="round" opacity=".8"/>
    ${mouth}
    <circle cx="395" cy="438" r="8" fill="${color.skinDark}"/><circle cx="409" cy="466" r="6" fill="${color.skinDark}"/>
    <circle cx="636" cy="435" r="7" fill="${color.skinDark}"/><circle cx="621" cy="467" r="6" fill="${color.skinDark}"/>
    <path d="M426 226 l-12 -31 M464 215 l-4 -37 M506 210 l4 -38 M552 216 l13 -34 M590 232 l21 -27" fill="none" stroke="${color.ink}" stroke-width="8" stroke-linecap="round"/>
  `;
}

// This generator now owns the app icon only.
//
// The eight weather states used to be drawn here too. They are produced by
// scripts/gub-sheet/build.mjs now, which draws them from one shared body on a
// pivot-tagged rig, and npm run art-sheet:build writes assets/gub/<state>.png.
//
// The icon deliberately still uses the old face() drawing. It sits behind the
// owner's App Store publication gate, so it must stay byte-identical until that
// decision is made; see WLK-164. This is why face() survives below while body()
// and accessory() do not.
function iconSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
    <svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
      <rect width="1024" height="1024" fill="#D58A42"/>
      <circle cx="512" cy="530" r="410" fill="#E8C56C" opacity=".62"/>
      <g transform="translate(-7 110) scale(1.02)">${face('neutral')}</g>
    </svg>`;
}

async function writePng(svg, output, size = 1024) {
  await sharp(Buffer.from(svg)).resize(size, size).png({ compressionLevel: 9 }).toFile(output);
}

async function main() {
  const icon = iconSvg();
  await writePng(icon, path.join(projectRoot, 'assets', 'icon.png'));
  await writePng(icon, path.join(projectRoot, 'assets', 'splash-icon.png'));
}

await main();
