/** Județele României + București, cu diacritice, ca în adresele FanCourier și FGO. */
export const COUNTIES = [
  "Alba", "Arad", "Argeș", "Bacău", "Bihor", "Bistrița-Năsăud", "Botoșani",
  "Brașov", "Brăila", "București", "Buzău", "Caraș-Severin", "Călărași",
  "Cluj", "Constanța", "Covasna", "Dâmbovița", "Dolj", "Galați", "Giurgiu",
  "Gorj", "Harghita", "Hunedoara", "Ialomița", "Iași", "Ilfov", "Maramureș",
  "Mehedinți", "Mureș", "Neamț", "Olt", "Prahova", "Sălaj", "Satu Mare",
  "Sibiu", "Suceava", "Teleorman", "Timiș", "Tulcea", "Vaslui", "Vâlcea",
  "Vrancea",
];

/** Codul județului (ca pe numerele auto), cerut de FGO API v2 la `cod_judet`. */
export const COUNTY_CODES: Record<string, string> = {
  "Alba": "AB", "Arad": "AR", "Argeș": "AG", "Bacău": "BC", "Bihor": "BH",
  "Bistrița-Năsăud": "BN", "Botoșani": "BT", "Brașov": "BV", "Brăila": "BR",
  "București": "B", "Buzău": "BZ", "Caraș-Severin": "CS", "Călărași": "CL",
  "Cluj": "CJ", "Constanța": "CT", "Covasna": "CV", "Dâmbovița": "DB",
  "Dolj": "DJ", "Galați": "GL", "Giurgiu": "GR", "Gorj": "GJ", "Harghita": "HR",
  "Hunedoara": "HD", "Ialomița": "IL", "Iași": "IS", "Ilfov": "IF",
  "Maramureș": "MM", "Mehedinți": "MH", "Mureș": "MS", "Neamț": "NT", "Olt": "OT",
  "Prahova": "PH", "Sălaj": "SJ", "Satu Mare": "SM", "Sibiu": "SB",
  "Suceava": "SV", "Teleorman": "TR", "Timiș": "TM", "Tulcea": "TL",
  "Vaslui": "VS", "Vâlcea": "VL", "Vrancea": "VN",
};

/** Cod de județ dintr-un nume scris oricum („Galati”, „GALAȚI”, „jud. Cluj”). */
export function countyCode(name: string | undefined | null): string | undefined {
  if (!name) return undefined;
  const norm = (s: string) =>
    s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/^jud(etul|\.)?\s*/, "").trim();
  const wanted = norm(name);
  if (wanted === "bucuresti" || wanted.startsWith("sector")) return "B";
  for (const [county, code] of Object.entries(COUNTY_CODES)) {
    if (norm(county) === wanted) return code;
  }
  return undefined;
}
