// Reuse exactly the same object in the path, action and payment tile.
const jewel=`<circle cx="29" cy="30" r="11" fill="none" stroke="#784421" stroke-width="6"/>
<circle cx="29" cy="30" r="11" fill="none" stroke="#ffc650" stroke-width="3"/>
<path fill="#14b294" d="M19 18l4-6h12l4 6-10 9Z"/><path d="M23 17l3-3h4" stroke="white"/>`;
const counter=`<path d="M5 21h43v22H5z" fill="#bee7fb"/><path d="M5 21v-7h43v7Z" fill="white"/><path d="M3 39h47v9H3z" fill="#ab6242"/>
<path stroke="white" stroke-width="3" d="M10 34l6-9m-4 11 4-5"/><g transform="translate(13 17) scale(.55)">${jewel}</g>`;
const phone=color=>`<rect fill="#22334d" x="13" y="4" width="28" height="46" rx="6"/><rect fill="${color}" x="16" y="8" width="22" height="35" rx="3" stroke="none"/><path d="M24 46h6" stroke="white"/>`;
const scenes={
  send:`<path d="M4 24 51 6 38 48 24 33 16 40 17 29Z" fill="#56bbcf"/><path d="M51 6 24 33l-8 7 1-11Z" fill="#ffcf64"/>`,
  display:counter,
  out:counter+`<path fill="#ffce6f" d="M37 32V16h-7L43 4l12 12h-7v16Z"/>`,
  sent:`<rect x="27" y="8" width="26" height="21" rx="4" fill="#5ba7ee"/><path fill="white" d="M31 12h18v13H31z"/><path d="M37 29h6v7h-6zM24 37l5-4h21l4 4v10H24Z" fill="#485b96"/><path stroke="white" d="M35 41h8"/><path fill="#ffc550" d="M3 22h13v-8l14 13-14 13v-8H3z"/>`,
  scan:`<path d="M6 21v-9q0-4 4-4h10m16 0h10q4 0 4 4v9m0 13v9q0 4-4 4H36m-16 0H10q-4 0-4-4v-9" stroke="#61368d" stroke-width="4"/>${jewel}<path d="M3 29h50" stroke="#a62860" stroke-width="3"/>`,
  pay:`<path fill="#82dbc4" d="M4 14 44 7l5 27-40 7z"/><rect x="3" y="16" width="45" height="27" rx="4" fill="#46b993"/><circle cx="25" cy="29.5" r="8" fill="#c4ffed"/><path d="M10 29h2m25 0h2"/><circle cx="44" cy="40" r="10" fill="#ffcb58"/><path stroke="#915315" d="M44 35v9"/>`,
  back:counter+`<path fill="#ffc660" d="M39 6v14h-7l11 12 11-12h-7V6Z"/>`,
  cancel:`<circle cx="28" cy="28" r="21" fill="#cb4460"/><path d="m19 19 18 18m0-18L19 37" stroke="white" stroke-width="5"/>`,
  photo:`<rect x="5" y="5" width="46" height="46" rx="10" fill="#fff5e3"/>${jewel}`,
  card:`<rect x="4" y="11" width="48" height="34" rx="6" fill="#7671dc"/><path d="M4 19h48v5H4z" fill="#27365e"/><rect x="11" y="30" width="10" height="8" rx="2" fill="#ffe094"/><path d="M36 36h9" stroke="white"/>`,
  wave:phone('#298ad1')+`<path d="M19 25q4-4 8 0t8 0m-16 5q4-4 8 0t8 0" stroke="#fff" stroke-width="2.8"/>`,
  orange:phone('#f38432')+`<path d="M19 28h14l-5 5m7-11H21l5-5" stroke="#231935" stroke-width="2.6"/>`,
  tag:`<path d="m7 10 18-3 24 25-18 18L6 25z" fill="#ffd276"/><circle cx="15" cy="16" r="3" fill="white"/><path d="M23 31h15m-11-6h.1m7 12h.1" stroke-width="3.6"/>`,
};
export function scene(id){
  return `<svg class="scene" viewBox="0 0 56 56" aria-hidden="true" width="44" height="44" fill="none" stroke="#2e2940" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.1">${scenes[id]}</svg>`;
}
export const finger=`<span class="tap-point" aria-hidden="true"><svg viewBox="0 0 32 32" width="27" height="27" fill="none" stroke="#362133" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"><path d="M12 3v-2m-6 5L4 4m14 2 2-2M3 11H1m20 0h2"/><path fill="#fff" d="m12 28-7-8a2.3 2.3 0 0 1 3-3l3 3V10a2 2 0 0 1 4 0v5a2 2 0 0 1 4 0 2 2 0 0 1 4 2 2 2 0 0 1 4 1v3l-3 7z"/><path d="M15 14v4m4-3v3m4-1v2"/></svg></span>`;
