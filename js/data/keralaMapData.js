// All 14 Districts of Kerala, Landmarks, Highways, Rivers, Bridges & Waterfalls
// Coordinate system:
// X: West (-1400, Arabian Sea) to East (+1400, Western Ghats)
// Z: North (-1500, Kasaragod) to South (+1500, Thiruvananthapuram)

export const WORLD_SIZE = 3400;

export const KERALA_DISTRICTS = [
  {
    id: "thiruvananthapuram",
    number: 1,
    nameEn: "Thiruvananthapuram",
    nameMl: "തിരുവനന്തപുരം",
    landmarkEn: "Kovalam Beach & Secretariat",
    landmarkMl: "കോവളം ബീച്ച് & സെക്രട്ടേറിയറ്റ്",
    type: "beach_city",
    x: -120,
    z: 1320,
    elevation: 4,
    radius: 210,
    color: "#e67e22",
    descriptionMl: "കേരളത്തിന്റെ തലസ്ഥാനം • കോവളം തീരം",
    descriptionEn: "Capital of Kerala • Kovalam Coast"
  },
  {
    id: "kollam",
    number: 2,
    nameEn: "Kollam",
    nameMl: "കൊല്ലം",
    landmarkEn: "Thangassery Lighthouse & Ashtamudi",
    landmarkMl: "തങ്കശ്ശേരി വിളക്കുമാടം & അഷ്ടമുടി",
    type: "lighthouse",
    x: -220,
    z: 1050,
    elevation: 3,
    radius: 190,
    color: "#d35400",
    descriptionMl: "കശുവണ്ടിയുടെ നാട് • അഷ്ടമുടി കായൽ",
    descriptionEn: "Cashew Capital • Ashtamudi Backwaters"
  },
  {
    id: "pathanamthitta",
    number: 3,
    nameEn: "Pathanamthitta",
    nameMl: "പത്തനംതിട്ട",
    landmarkEn: "Konni Forest & Gavi Hills",
    landmarkMl: "കോന്നി വനം & ഗവി മലനിരകൾ",
    type: "forest",
    x: 240,
    z: 920,
    elevation: 18,
    radius: 190,
    color: "#27ae60",
    descriptionMl: "തീർത്ഥാടന ഭൂമി • പമ്പയും വനവും",
    descriptionEn: "Pilgrim Heartland • Pamba & Forests"
  },
  {
    id: "alappuzha",
    number: 4,
    nameEn: "Alappuzha",
    nameMl: "ആലപ്പുഴ",
    landmarkEn: "Vembanad Backwaters & Houseboats",
    landmarkMl: "വേമ്പനാട്ട് കായൽ & ഹൗസ്‌ബോട്ടുകൾ",
    type: "backwater",
    x: -290,
    z: 740,
    elevation: 2,
    radius: 185,
    color: "#16a085",
    descriptionMl: "കിഴക്കിന്റെ വെനീസ് • കായൽ തീരം",
    descriptionEn: "Venice of the East • Backwaters"
  },
  {
    id: "kottayam",
    number: 5,
    nameEn: "Kottayam",
    nameMl: "കോട്ടയം",
    landmarkEn: "Rubber Estates & Kumarakom",
    landmarkMl: "റബ്ബർ തോട്ടങ്ങൾ & കുമരകം",
    type: "plantation",
    x: 40,
    z: 660,
    elevation: 10,
    radius: 185,
    color: "#2ecc71",
    descriptionMl: "അക്ഷരനഗരി • റബ്ബർ തോട്ടങ്ങൾ",
    descriptionEn: "Land of Letters • Rubber Plantations"
  },
  {
    id: "idukki",
    number: 6,
    nameEn: "Idukki",
    nameMl: "ഇടുക്കി",
    landmarkEn: "Idukki Arch Dam & Munnar Tea Hills",
    landmarkMl: "ഇടുക്കി ആർച്ച് ഡാം & മൂന്നാർ തേയിലത്തോട്ടം",
    type: "dam_hills",
    x: 460,
    z: 480,
    elevation: 36,
    radius: 230,
    color: "#1abc9c",
    descriptionMl: "മൂന്നാർ മലനിരകൾ • ഇടുക്കി ഡാം",
    descriptionEn: "Munnar Tea Hills • Idukki Arch Dam"
  },
  {
    id: "ernakulam",
    number: 7,
    nameEn: "Ernakulam",
    nameMl: "എറണാകുളം",
    landmarkEn: "Kochi Marine Drive & Metro",
    landmarkMl: "കൊച്ചി മറൈൻ ഡ്രൈവ് & മെട്രോ",
    type: "metro_city",
    x: -220,
    z: 360,
    elevation: 4,
    radius: 220,
    color: "#2980b9",
    descriptionMl: "അറബിക്കടലിന്റെ റാണി • കൊച്ചി നഗരം",
    descriptionEn: "Queen of Arabian Sea • Kochi Metro"
  },
  {
    id: "thrissur",
    number: 8,
    nameEn: "Thrissur",
    nameMl: "തൃശൂർ",
    landmarkEn: "Swaraj Round & Athirappilly Falls",
    landmarkMl: "സ്വരാജ് റൗണ്ട് & അതിരപ്പിള്ളി വെള്ളച്ചാട്ടം",
    type: "cultural_falls",
    x: -60,
    z: 60,
    elevation: 8,
    radius: 200,
    color: "#8e44ad",
    descriptionMl: "കേരളത്തിന്റെ സാംസ്കാരിക തലസ്ഥാനം",
    descriptionEn: "Cultural Capital of Kerala"
  },
  {
    id: "palakkad",
    number: 9,
    nameEn: "Palakkad",
    nameMl: "പാലക്കാട്",
    landmarkEn: "Palakkad Fort & Paddy Fields",
    landmarkMl: "പാലക്കാട് കോട്ട & നെൽവയലുകൾ",
    type: "fort_paddy",
    x: 380,
    z: -40,
    elevation: 14,
    radius: 210,
    color: "#f1c40f",
    descriptionMl: "കേരളത്തിന്റെ നെല്ലറ • പാലക്കാട് ചുരം",
    descriptionEn: "Granary of Kerala • Palakkad Gap"
  },
  {
    id: "malappuram",
    number: 10,
    nameEn: "Malappuram",
    nameMl: "മലപ്പുറം",
    landmarkEn: "Nilambur Teak & Kottakkal",
    landmarkMl: "നിലമ്പൂർ തേക്ക് & കോട്ടയ്ക്കൽ",
    type: "forest",
    x: -80,
    z: -320,
    elevation: 12,
    radius: 195,
    color: "#27ae60",
    descriptionMl: "നിലമ്പൂർ തേക്ക് വനം • ഫുട്ബോൾ നാട്",
    descriptionEn: "Nilambur Teak Forest • Cultural Hub"
  },
  {
    id: "kozhikode",
    number: 11,
    nameEn: "Kozhikode",
    nameMl: "കോഴിക്കോട്",
    landmarkEn: "Kozhikode Beach & Thamarassery Churam",
    landmarkMl: "കോഴിക്കോട് ബീച്ച് & താമരശ്ശേരി ചുരം",
    type: "beach_city",
    x: -260,
    z: -590,
    elevation: 4,
    radius: 210,
    color: "#e74c3c",
    descriptionMl: "സാമൂതിരിയുടെ നാട് • കോഴിക്കോട് ബീച്ച്",
    descriptionEn: "City of Spices • Kozhikode Beach"
  },
  {
    id: "wayanad",
    number: 12,
    nameEn: "Wayanad",
    nameMl: "വയനാട്",
    landmarkEn: "Chembra Peak & Banasura Dam",
    landmarkMl: "ചെമ്പ്ര പീക്ക് & ബാണാസുര ഡാം",
    type: "dam_hills",
    x: 280,
    z: -740,
    elevation: 34,
    radius: 215,
    color: "#1abc9c",
    descriptionMl: "പച്ചപ്പിന്റെ താഴ്വര • ചുരങ്ങളും വനവും",
    descriptionEn: "Green Mist Hills • Wildlife & Peaks"
  },
  {
    id: "kannur",
    number: 13,
    nameEn: "Kannur",
    nameMl: "കണ്ണൂർ",
    landmarkEn: "Muzhappilangad Beach & St. Angelo Fort",
    landmarkMl: "മുഴപ്പിലങ്ങാട് ബീച്ച് & സെന്റ് ആഞ്ചലോ കോട്ട",
    type: "fort_beach",
    x: -250,
    z: -980,
    elevation: 5,
    radius: 200,
    color: "#c0392b",
    descriptionMl: "തെയ്യങ്ങളുടെ നാട് • ഡ്രൈവ്-ഇൻ ബീച്ച്",
    descriptionEn: "Land of Theyyam • Drive-in Beach"
  },
  {
    id: "kasaragod",
    number: 14,
    nameEn: "Kasaragod",
    nameMl: "കാസർകോട്",
    landmarkEn: "Bekal Fort & Chandragiri Bridge",
    landmarkMl: "ബേക്കൽ കോട്ട & ചന്ദ്രഗിരി പാലം",
    type: "fort_beach",
    x: -280,
    z: -1320,
    elevation: 5,
    radius: 210,
    color: "#d35400",
    descriptionMl: "സപ്തഭാഷാ സംഗമഭൂമി • ബേക്കൽ കോട്ട",
    descriptionEn: "Northern Crown • Historic Bekal Fort"
  }
];

// Highway & District Road Connections (pairs of district IDs)
export const ROAD_CONNECTIONS = [
  // NH-66 Coastal Highway Spine (South to North)
  { from: "thiruvananthapuram", to: "kollam", nameMl: "NH-66 തീരദേശ പാത", nameEn: "NH-66 Coastal Hwy", width: 16 },
  { from: "kollam", to: "alappuzha", nameMl: "NH-66 ആലപ്പുഴ പാത", nameEn: "NH-66 Alappuzha", width: 16 },
  { from: "alappuzha", to: "ernakulam", nameMl: "NH-66 കൊച്ചി പാത", nameEn: "NH-66 Kochi Hwy", width: 16 },
  { from: "ernakulam", to: "thrissur", nameMl: "NH-544 തൃശൂർ പാത", nameEn: "NH-544 Thrissur", width: 16 },
  { from: "thrissur", to: "malappuram", nameMl: "NH-66 മലപ്പുറം പാത", nameEn: "NH-66 Malappuram", width: 15 },
  { from: "malappuram", to: "kozhikode", nameMl: "NH-66 കോഴിക്കോട് പാത", nameEn: "NH-66 Kozhikode", width: 16 },
  { from: "kozhikode", to: "kannur", nameMl: "NH-66 കണ്ണൂർ പാത", nameEn: "NH-66 Kannur", width: 16 },
  { from: "kannur", to: "kasaragod", nameMl: "NH-66 കാസർകോട് പാത", nameEn: "NH-66 Kasaragod", width: 16 },

  // MC Road & Eastern Hill Highways
  { from: "thiruvananthapuram", to: "pathanamthitta", nameMl: "MC റോഡ്", nameEn: "MC Road", width: 13 },
  { from: "kollam", to: "pathanamthitta", nameMl: "പുനലൂർ - പത്തനംതിട്ട", nameEn: "Punalur - Pathanamthitta", width: 12 },
  { from: "pathanamthitta", to: "kottayam", nameMl: "MC റോഡ് കോട്ടയം", nameEn: "MC Road Kottayam", width: 13 },
  { from: "alappuzha", to: "kottayam", nameMl: "എ.സി റോഡ്", nameEn: "AC Road", width: 12 },
  { from: "kottayam", to: "ernakulam", nameMl: "കോട്ടയം - കൊച്ചി", nameEn: "Kottayam - Kochi", width: 14 },
  { from: "kottayam", to: "idukki", nameMl: "മൂന്നാർ - ഇടുക്കി ചുരം", nameEn: "Idukki Ghat Road", width: 12 },
  { from: "ernakulam", to: "idukki", nameMl: "കൊച്ചി - മൂന്നാർ പാത", nameEn: "Kochi - Munnar Hwy", width: 13 },
  { from: "thrissur", to: "palakkad", nameMl: "കുതിരാൻ - പാലക്കാട്", nameEn: "Kuthiran - Palakkad", width: 15 },
  { from: "palakkad", to: "malappuram", nameMl: "മണ്ണാർക്കാട് പാത", nameEn: "Mannarkkad Hwy", width: 13 },
  { from: "kozhikode", to: "wayanad", nameMl: "താമരശ്ശേരി ചുരം", nameEn: "Thamarassery Churam", width: 12 },
  { from: "malappuram", to: "wayanad", nameMl: "നിലമ്പൂർ - വയനാട്", nameEn: "Nilambur - Wayanad", width: 12 },
  { from: "kannur", to: "wayanad", nameMl: "പേരിയ ചുരം", nameEn: "Periya Ghat Road", width: 12 }
];

// Rivers crossing Kerala East -> West (bridges are automatically placed where roads cross rivers!)
export const KERALA_RIVERS = [
  { nameMl: "ചന്ദ്രഗിരി പുഴ", nameEn: "Chandragiri River", z: -1150, width: 42 },
  { nameMl: "ചാലിയാർ പുഴ", nameEn: "Chaliyar River", z: -460, width: 38 },
  { nameMl: "ഭാരതപ്പുഴ", nameEn: "Bharathapuzha", z: -140, width: 48 },
  { nameMl: "പെരിയാർ നദി", nameEn: "Periyar River", z: 220, width: 52 },
  { nameMl: "പമ്പ നദി", nameEn: "Pamba River", z: 830, width: 44 }
];

// Famous Waterfalls
export const KERALA_WATERFALLS = [
  { nameMl: "അതിരപ്പിള്ളി വെള്ളച്ചാട്ടം", nameEn: "Athirappilly Falls", x: 160, z: 120, height: 32 },
  { nameMl: "ചീയപ്പാറ വെള്ളച്ചാട്ടം", nameEn: "Cheeyappara Falls", x: 260, z: 420, height: 26 },
  { nameMl: "സൂചിപ്പാറ വെള്ളച്ചാട്ടം", nameEn: "Soochipara Falls", x: 170, z: -690, height: 28 }
];

export function getDistrictById(id) {
  return KERALA_DISTRICTS.find(d => d.id === id);
}

// Compute terrain height at any (x, z) so roads, hills, coast & rivers blend smoothly
export function getTerrainHeight(x, z) {
  // West coast drops gently to sea level (x < -420 is Arabian Sea)
  if (x < -480) return -3.5;

  // Riverbeds
  for (const r of KERALA_RIVERS) {
    const distR = Math.abs(z - r.z);
    if (distR < r.width * 0.5 && x > -480) {
      return -2.2;
    }
  }

  // Smooth district-influenced elevation + Western Ghats on the east (x > 160)
  let eastGhat = 0;
  if (x > 120) {
    const t = Math.min(1, (x - 120) / 700);
    eastGhat = t * t * 38;
  }

  // Gentle rolling Kerala midland hills using deterministic trig waves
  const hillNoise =
    Math.sin(x * 0.0045) * Math.cos(z * 0.0045) * 4.5 +
    Math.sin(x * 0.011 + 1.2) * Math.sin(z * 0.009) * 2.2;

  let h = Math.max(0.5, 2.0 + eastGhat + (x > -280 ? hillNoise : 0));

  // Flatten slightly near district town centers for clean town & road placement
  for (const d of KERALA_DISTRICTS) {
    const dx = x - d.x;
    const dz = z - d.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist < d.radius) {
      const blend = Math.max(0, 1 - dist / d.radius);
      h = h * (1 - blend * 0.85) + d.elevation * (blend * 0.85);
    }
  }

  return h;
}
