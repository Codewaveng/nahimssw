// Short name and logo for each chapter school, matched on the full name kept in the database.
// Logos come from the schools' own websites and Facebook pages. A logo uploaded in Admin > Chapters is used first.
const SCHOOLS = [
  [/ESCOHST/i, 'ESCOHST', 'escohst'],
  [/Bamidele Olumilua/i, 'BOUEK', 'bouesti'],
  [/FABOTAS/i, 'FABOTAS', 'fabotas'],
  [/KWASU/i, 'KWASU', 'kwasu'],
  [/Offa/i, 'CHT Offa', 'offa'],
  [/UITH/i, 'UITH Ilorin', 'uith'],
  [/Kwara State Polytechnic/i, 'Kwara Poly', 'kwarapoly'],
  [/Royal Institute/i, 'Royal Institute', 'royal'],
  [/\(LUTH\)/i, 'LUTH', 'luth'],
  [/Trinity/i, 'Trinity', 'trinity'],
  [/LASCOHET/i, 'LASCOHET', 'lascohet'],
  [/De Potter/i, 'De Potter', 'depotter'],
  [/POGIL/i, 'POGIL', 'pogil'],
  [/OSPOHAS/i, 'OSPOHAS', 'ospohas'],
  [/Ilese/i, 'CHT Ilese', 'ospohas'],
  [/Millennium/i, 'Millennium', 'millennium'],
  [/Mosunmola/i, 'Margaret Mosunmola', 'mosunmola'],
  [/Achievers/i, 'Achievers', 'achievers'],
  [/CHTA/i, 'CHTA'],
  [/UNIMED/i, 'UNIMED', 'unimed'],
  [/Wesley/i, 'Wesley', 'wesley'],
  [/University of Ilesa/i, 'UNILESA', 'unilesa'],
  [/OAUTHC/i, 'OAUTHC', 'oauthc'],
  [/Osun State College of Health Technology/i, 'OSCOHEALTH', 'oscohealth'],
  [/Oluwabunmi/i, 'Oluwabunmi', 'oluwabunmi'],
  [/UNIOSUN/i, 'UNIOSUN', 'uniosun'],
  [/Adeleke/i, 'Adeleke', 'adeleke'],
  [/Ikirun/i, 'CHT Ikirun', 'ikirun'],
  [/Igbajo/i, 'Igbajo Poly', 'igbajo'],
  [/Seventh Day/i, 'SDA College', 'sda'],
  [/Polytechnic Ibadan/i, 'Poly Ibadan', 'polyibadan'],
  [/ISCOTECH/i, 'ISCOTECH', 'iscotech'],
  [/OYSCOHEST/i, 'OYSCOHEST', 'oyscohest'],
  [/Lead City/i, 'Lead City', 'leadcity'],
  [/\(SHIM\)/i, 'SHIM UCH', 'shim-uch'],
];

const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function present(ch) {
  const school = String(ch.school || '').trim();
  const hit = SCHOOLS.find(([re]) => re.test(school)) || [];
  const short = hit[1] || (school.match(/\(([^)]+)\)/) || [])[1] || school.split(',')[0];
  const senators = (ch.senators || []).filter((s) => s && s.name).map((s) => ({ id: String(s._id), name: s.name, photo: s.photo || '' }));
  return {
    id: String(ch._id), school, short, slug: slugify(short), state: ch.state || 'Other', president: (ch.president || '').trim(),
    logo: ch.logo || (hit[2] ? `/images/chapters/${hit[2]}.webp` : ''),
    monogram: (/\s/.test(short) ? short.split(/\s+/).map((w) => w[0]).join('') : short).slice(0, 2).toUpperCase() || 'N',
    senators, verified: ch.due === 'Paid',
  };
}

// Every chapter with a unique address, sorted by state and then short name.
function presentAll(list) {
  const seen = {};
  return list.map(present).sort((a, b) => a.state.localeCompare(b.state) || a.short.localeCompare(b.short)).map((c) => {
    seen[c.slug] = (seen[c.slug] || 0) + 1;
    return seen[c.slug] > 1 ? { ...c, slug: `${c.slug}-${seen[c.slug]}` } : c;
  });
}
const byState = (list) => Object.entries(list.reduce((m, c) => { (m[c.state] = m[c.state] || []).push(c); return m; }, {}));

module.exports = { presentAll, byState };
