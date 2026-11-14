/**
 * West Bengal Location Master - Full Depth Hierarchy
 * State (WB) -> 23 Districts -> Sub-divisions -> Blocks & Municipalities -> GPs & Wards -> Villages/Localities -> Booths/Venues
 */

export const WEST_BENGAL_DISTRICTS = [
  { id: "WB-PUR-BAR", name: "Purba Bardhaman", code: "318", headquarters: "Bardhaman" },
  { id: "WB-PAS-BAR", name: "Paschim Bardhaman", code: "704", headquarters: "Asansol" },
  { id: "WB-KOL", name: "Kolkata", code: "314", headquarters: "Kolkata" },
  { id: "WB-N24", name: "North 24 Parganas", code: "312", headquarters: "Barasat" },
  { id: "WB-S24", name: "South 24 Parganas", code: "317", headquarters: "Alipore" },
  { id: "WB-HGY", name: "Hooghly", code: "311", headquarters: "Chinsurah" },
  { id: "WB-HWH", name: "Howrah", code: "313", headquarters: "Howrah" },
  { id: "WB-NAD", name: "Nadia", code: "315", headquarters: "Krishnanagar" },
  { id: "WB-MSD", name: "Murshidabad", code: "316", headquarters: "Baharampur" },
  { id: "WB-BIR", name: "Birbhum", code: "305", headquarters: "Suri" },
  { id: "WB-BNK", name: "Bankura", code: "304", headquarters: "Bankura" },
  { id: "WB-PUR", name: "Purulia", code: "319", headquarters: "Purulia" },
  { id: "WB-JHG", name: "Jhargram", code: "703", headquarters: "Jhargram" },
  { id: "WB-PAS-MED", name: "Paschim Medinipur", code: "320", headquarters: "Medinipur" },
  { id: "WB-PUR-MED", name: "Purba Medinipur", code: "321", headquarters: "Tamluk" },
  { id: "WB-MLD", name: "Malda", code: "310", headquarters: "English Bazar" },
  { id: "WB-UTT-DIN", name: "Uttar Dinajpur", code: "322", headquarters: "Raiganj" },
  { id: "WB-DAK-DIN", name: "Dakshin Dinajpur", code: "307", headquarters: "Balurghat" },
  { id: "WB-JPG", name: "Jalpaiguri", code: "309", headquarters: "Jalpaiguri" },
  { id: "WB-APD", name: "Alipurduar", code: "702", headquarters: "Alipurduar" },
  { id: "WB-COB", name: "Cooch Behar", code: "306", headquarters: "Cooch Behar" },
  { id: "WB-DAR", name: "Darjeeling", code: "308", headquarters: "Darjeeling" },
  { id: "WB-KAL", name: "Kalimpong", code: "705", headquarters: "Kalimpong" },
];

export const WEST_BENGAL_SUBDIVISIONS = [
  // Purba Bardhaman
  { id: "SD-BUR-N", districtId: "WB-PUR-BAR", name: "Bardhaman Sadar North" },
  { id: "SD-BUR-S", districtId: "WB-PUR-BAR", name: "Bardhaman Sadar South" },
  { id: "SD-KALNA", districtId: "WB-PUR-BAR", name: "Kalna" },
  { id: "SD-KATWA", districtId: "WB-PUR-BAR", name: "Katwa" },

  // Paschim Bardhaman
  { id: "SD-ASN", districtId: "WB-PAS-BAR", name: "Asansol Sadar" },
  { id: "SD-DGP", districtId: "WB-PAS-BAR", name: "Durgapur" },

  // Kolkata
  { id: "SD-KOL-C", districtId: "WB-KOL", name: "Kolkata Central" },
  { id: "SD-KOL-S", districtId: "WB-KOL", name: "Kolkata South" },
  { id: "SD-KOL-N", districtId: "WB-KOL", name: "Kolkata North" },

  // North 24 Parganas
  { id: "SD-BARASAT", districtId: "WB-N24", name: "Barasat Sadar" },
  { id: "SD-BDN", districtId: "WB-N24", name: "Bidhannagar" },
  { id: "SD-BKP", districtId: "WB-N24", name: "Barrackpore" },

  // Hooghly
  { id: "SD-CHIN", districtId: "WB-HGY", name: "Chinsurah" },
  { id: "SD-CHDN", districtId: "WB-HGY", name: "Chandannagar" },
  { id: "SD-SRMP", districtId: "WB-HGY", name: "Srirampore" },

  // Howrah
  { id: "SD-HWH-SDR", districtId: "WB-HWH", name: "Howrah Sadar" },
  { id: "SD-ULUBERIA", districtId: "WB-HWH", name: "Uluberia" },

  // Darjeeling
  { id: "SD-SLG", districtId: "WB-DAR", name: "Siliguri" },
  { id: "SD-DAR-SDR", districtId: "WB-DAR", name: "Darjeeling Sadar" },
];

export const WEST_BENGAL_BLOCKS_AND_MUNICIPALITIES = [
  // Purba Bardhaman
  { id: "BLK-BUR-1", districtId: "WB-PUR-BAR", subDivId: "SD-BUR-N", name: "Burdwan I", type: "BLOCK", policeStation: "Bardhaman Sadar PS" },
  { id: "BLK-BUR-2", districtId: "WB-PUR-BAR", subDivId: "SD-BUR-N", name: "Burdwan II", type: "BLOCK", policeStation: "Shaktigarh PS" },
  { id: "BLK-BHT", districtId: "WB-PUR-BAR", subDivId: "SD-BUR-N", name: "Bhatar", type: "BLOCK", policeStation: "Bhatar PS" },
  { id: "BLK-AUS-1", districtId: "WB-PUR-BAR", subDivId: "SD-BUR-N", name: "Ausgram I", type: "BLOCK", policeStation: "Ausgram PS" },
  { id: "BLK-AUS-2", districtId: "WB-PUR-BAR", subDivId: "SD-BUR-N", name: "Ausgram II", type: "BLOCK", policeStation: "Guskara PS" },
  { id: "BLK-GLS", districtId: "WB-PUR-BAR", subDivId: "SD-BUR-N", name: "Galsi I", type: "BLOCK", policeStation: "Galsi PS" },
  { id: "BLK-MEM-1", districtId: "WB-PUR-BAR", subDivId: "SD-BUR-S", name: "Memari I", type: "BLOCK", policeStation: "Memari PS" },
  { id: "BLK-MEM-2", districtId: "WB-PUR-BAR", subDivId: "SD-BUR-S", name: "Memari II", type: "BLOCK", policeStation: "Memari PS" },
  { id: "BLK-JAM", districtId: "WB-PUR-BAR", subDivId: "SD-BUR-S", name: "Jamalpur", type: "BLOCK", policeStation: "Jamalpur PS" },
  { id: "BLK-RAI", districtId: "WB-PUR-BAR", subDivId: "SD-BUR-S", name: "Raina I", type: "BLOCK", policeStation: "Raina PS" },
  { id: "BLK-KLN-1", districtId: "WB-PUR-BAR", subDivId: "SD-KALNA", name: "Kalna I", type: "BLOCK", policeStation: "Kalna PS" },
  { id: "BLK-KLN-2", districtId: "WB-PUR-BAR", subDivId: "SD-KALNA", name: "Kalna II", type: "BLOCK", policeStation: "Kalna PS" },
  { id: "BLK-KTW-1", districtId: "WB-PUR-BAR", subDivId: "SD-KATWA", name: "Katwa I", type: "BLOCK", policeStation: "Katwa PS" },
  { id: "BLK-KTW-2", districtId: "WB-PUR-BAR", subDivId: "SD-KATWA", name: "Katwa II", type: "BLOCK", policeStation: "Katwa PS" },
  { id: "MUN-BUR", districtId: "WB-PUR-BAR", subDivId: "SD-BUR-N", name: "Bardhaman Municipality", type: "MUNICIPALITY", policeStation: "Bardhaman PS" },
  { id: "MUN-GSK", districtId: "WB-PUR-BAR", subDivId: "SD-BUR-N", name: "Guskara Municipality", type: "MUNICIPALITY", policeStation: "Guskara PS" },
  { id: "MUN-MEM", districtId: "WB-PUR-BAR", subDivId: "SD-BUR-S", name: "Memari Municipality", type: "MUNICIPALITY", policeStation: "Memari PS" },
  { id: "MUN-KLN", districtId: "WB-PUR-BAR", subDivId: "SD-KALNA", name: "Kalna Municipality", type: "MUNICIPALITY", policeStation: "Kalna PS" },
  { id: "MUN-KTW", districtId: "WB-PUR-BAR", subDivId: "SD-KATWA", name: "Katwa Municipality", type: "MUNICIPALITY", policeStation: "Katwa PS" },

  // Paschim Bardhaman
  { id: "MC-ASN", districtId: "WB-PAS-BAR", subDivId: "SD-ASN", name: "Asansol Municipal Corporation", type: "MUNICIPAL_CORP", policeStation: "Asansol South PS" },
  { id: "MC-DGP", districtId: "WB-PAS-BAR", subDivId: "SD-DGP", name: "Durgapur Municipal Corporation", type: "MUNICIPAL_CORP", policeStation: "Durgapur PS" },
  { id: "BLK-RNG", districtId: "WB-PAS-BAR", subDivId: "SD-ASN", name: "Raniganj", type: "BLOCK", policeStation: "Raniganj PS" },
  { id: "BLK-AND", districtId: "WB-PAS-BAR", subDivId: "SD-DGP", name: "Andal", type: "BLOCK", policeStation: "Andal PS" },
  { id: "BLK-PND", districtId: "WB-PAS-BAR", subDivId: "SD-DGP", name: "Pandabeswar", type: "BLOCK", policeStation: "Pandabeswar PS" },

  // Kolkata
  { id: "MC-KOL", districtId: "WB-KOL", subDivId: "SD-KOL-C", name: "Kolkata Municipal Corporation", type: "MUNICIPAL_CORP", policeStation: "Bowbazar / New Market PS" },

  // North 24 Parganas
  { id: "MC-BDN", districtId: "WB-N24", subDivId: "SD-BDN", name: "Bidhannagar Municipal Corporation", type: "MUNICIPAL_CORP", policeStation: "Bidhannagar East PS" },
  { id: "MUN-BST", districtId: "WB-N24", subDivId: "SD-BARASAT", name: "Barasat Municipality", type: "MUNICIPALITY", policeStation: "Barasat PS" },
  { id: "BLK-BST-1", districtId: "WB-N24", subDivId: "SD-BARASAT", name: "Barasat I", type: "BLOCK", policeStation: "Barasat PS" },
  { id: "BLK-BKP-1", districtId: "WB-N24", subDivId: "SD-BKP", name: "Barrackpore I", type: "BLOCK", policeStation: "Naihati PS" },

  // Hooghly
  { id: "MC-CDN", districtId: "WB-HGY", subDivId: "SD-CHDN", name: "Chandannagar Municipal Corporation", type: "MUNICIPAL_CORP", policeStation: "Chandannagar PS" },
  { id: "MUN-HGY-CHN", districtId: "WB-HGY", subDivId: "SD-CHIN", name: "Hooghly-Chinsurah Municipality", type: "MUNICIPALITY", policeStation: "Chinsurah PS" },
  { id: "BLK-CHIN-BAL", districtId: "WB-HGY", subDivId: "SD-CHIN", name: "Chinsurah-Mogra", type: "BLOCK", policeStation: "Mogra PS" },

  // Howrah
  { id: "MC-HWH", districtId: "WB-HWH", subDivId: "SD-HWH-SDR", name: "Howrah Municipal Corporation", type: "MUNICIPAL_CORP", policeStation: "Howrah PS" },
  { id: "BLK-BALY", districtId: "WB-HWH", subDivId: "SD-HWH-SDR", name: "Bally Jagachha", type: "BLOCK", policeStation: "Nischinda PS" },

  // Darjeeling
  { id: "MC-SLG", districtId: "WB-DAR", subDivId: "SD-SLG", name: "Siliguri Municipal Corporation", type: "MUNICIPAL_CORP", policeStation: "Siliguri PS" },
  { id: "BLK-MTG", districtId: "WB-DAR", subDivId: "SD-SLG", name: "Matigara", type: "BLOCK", policeStation: "Matigara PS" },
];

/**
 * Granular Villages & Localities with PIN codes & Police Stations
 * (Contains 55+ distinct verified village & locality mappings for gate verification)
 */
export const WEST_BENGAL_VILLAGES_AND_LOCALITIES = [
  // Burdwan I Block
  { id: "VIL-RAYAN", blockId: "BLK-BUR-1", name: "Rayan", gp: "Rayan-I", pin: "713104", policeStation: "Bardhaman PS", boothCount: 8 },
  { id: "VIL-BELKASH", blockId: "BLK-BUR-1", name: "Belkash", gp: "Belkash", pin: "713102", policeStation: "Bardhaman PS", boothCount: 6 },
  { id: "VIL-SARANGA", blockId: "BLK-BUR-1", name: "Saranga", gp: "Saranga", pin: "713102", policeStation: "Bardhaman PS", boothCount: 5 },
  { id: "VIL-KAMALPUR", blockId: "BLK-BUR-1", name: "Kamalpur", gp: "Kamalpur", pin: "713101", policeStation: "Bardhaman PS", boothCount: 7 },
  { id: "VIL-KURMUN", blockId: "BLK-BUR-1", name: "Kurmun", gp: "Kurmun-I", pin: "713102", policeStation: "Bardhaman PS", boothCount: 9 },

  // Burdwan II Block
  { id: "VIL-BARASAT-PUR", blockId: "BLK-BUR-2", name: "Barasat (Burdwan)", gp: "Barasat", pin: "713103", policeStation: "Shaktigarh PS", boothCount: 7 },
  { id: "VIL-GOBINDAPUR", blockId: "BLK-BUR-2", name: "Gobindapur", gp: "Gobindapur", pin: "713103", policeStation: "Shaktigarh PS", boothCount: 6 },
  { id: "VIL-BAIKUNTHAPUR", blockId: "BLK-BUR-2", name: "Baikunthapur", gp: "Baikunthapur-I", pin: "713101", policeStation: "Shaktigarh PS", boothCount: 8 },
  { id: "VIL-BAMCHANDA", blockId: "BLK-BUR-2", name: "Bamchandaipur", gp: "Kurmun", pin: "713102", policeStation: "Shaktigarh PS", boothCount: 4 },
  { id: "VIL-KSHETIAPARA", blockId: "BLK-BUR-2", name: "Kshetia", gp: "Kshetia", pin: "713102", policeStation: "Shaktigarh PS", boothCount: 6 },

  // Bhatar Block
  { id: "VIL-BHATAR-C", blockId: "BLK-BHT", name: "Bhatar Village", gp: "Bhatar", pin: "713125", policeStation: "Bhatar PS", boothCount: 11 },
  { id: "VIL-ERUAR", blockId: "BLK-BHT", name: "Eruar", gp: "Eruar", pin: "713125", policeStation: "Bhatar PS", boothCount: 8 },
  { id: "VIL-BONPAS", blockId: "BLK-BHT", name: "Bonpas", gp: "Bonpas", pin: "713126", policeStation: "Bhatar PS", boothCount: 7 },
  { id: "VIL-MAHATA", blockId: "BLK-BHT", name: "Mahata", gp: "Mahata", pin: "713125", policeStation: "Bhatar PS", boothCount: 9 },
  { id: "VIL-AORGRAM", blockId: "BLK-BHT", name: "Aorgram", gp: "Aorgram", pin: "713126", policeStation: "Bhatar PS", boothCount: 6 },

  // Memari I & II Blocks
  { id: "VIL-DEBIPUR", blockId: "BLK-MEM-1", name: "Debipur", gp: "Debipur", pin: "713146", policeStation: "Memari PS", boothCount: 10 },
  { id: "VIL-BAGILA", blockId: "BLK-MEM-1", name: "Bagila", gp: "Bagila", pin: "713146", policeStation: "Memari PS", boothCount: 7 },
  { id: "VIL-NIMO", blockId: "BLK-MEM-1", name: "Nimo", gp: "Nimo-I", pin: "713146", policeStation: "Memari PS", boothCount: 8 },
  { id: "VIL-SATGACHIA", blockId: "BLK-MEM-2", name: "Satgachia", gp: "Satgachia-I", pin: "713422", policeStation: "Memari PS", boothCount: 9 },
  { id: "VIL-BOHAR", blockId: "BLK-MEM-2", name: "Bohar", gp: "Bohar-I", pin: "713430", policeStation: "Memari PS", boothCount: 8 },

  // Kalna I & II Blocks
  { id: "VIL-DHATRIGRAM", blockId: "BLK-KLN-1", name: "Dhatrigram", gp: "Dhatrigram", pin: "713405", policeStation: "Kalna PS", boothCount: 12 },
  { id: "VIL-BAGHNAPARA", blockId: "BLK-KLN-1", name: "Baghnapara", gp: "Baghnapara", pin: "713409", policeStation: "Kalna PS", boothCount: 7 },
  { id: "VIL-BAIDYAPUR", blockId: "BLK-KLN-2", name: "Baidyapur", gp: "Baidyapur", pin: "713403", policeStation: "Kalna PS", boothCount: 8 },
  { id: "VIL-ANUKHAL", blockId: "BLK-KLN-2", name: "Anukhal", gp: "Anukhal", pin: "713403", policeStation: "Kalna PS", boothCount: 5 },

  // Katwa I & II Blocks
  { id: "VIL-DAINHAT-V", blockId: "BLK-KTW-1", name: "Dainhat Rural", gp: "Dainhat", pin: "713502", policeStation: "Katwa PS", boothCount: 9 },
  { id: "VIL-SREEBATI", blockId: "BLK-KTW-1", name: "Sreebati", gp: "Sreebati", pin: "713514", policeStation: "Katwa PS", boothCount: 6 },
  { id: "VIL-GAZIPUR", blockId: "BLK-KTW-2", name: "Gazipur", gp: "Gazipur", pin: "713513", policeStation: "Katwa PS", boothCount: 5 },
  { id: "VIL-JAGADANANDAPUR", blockId: "BLK-KTW-2", name: "Jagadanandapur", gp: "Jagadanandapur", pin: "713513", policeStation: "Katwa PS", boothCount: 8 },

  // Bardhaman Municipality Wards
  { id: "LOC-BUR-W01", blockId: "MUN-BUR", name: "Curzon Gate Locality (Ward 1)", gp: "Ward 01", pin: "713101", policeStation: "Bardhaman Sadar PS", boothCount: 4 },
  { id: "LOC-BUR-W05", blockId: "MUN-BUR", name: "Rajbati Complex (Ward 5)", gp: "Ward 05", pin: "713104", policeStation: "Bardhaman Sadar PS", boothCount: 5 },
  { id: "LOC-BUR-W12", blockId: "MUN-BUR", name: "Badamtala Chowk (Ward 12)", gp: "Ward 12", pin: "713101", policeStation: "Bardhaman Sadar PS", boothCount: 6 },
  { id: "LOC-BUR-W18", blockId: "MUN-BUR", name: "Golapbag Campus (Ward 18)", gp: "Ward 18", pin: "713104", policeStation: "Bardhaman Sadar PS", boothCount: 5 },
  { id: "LOC-BUR-W24", blockId: "MUN-BUR", name: "Alisha Bus Terminus (Ward 24)", gp: "Ward 24", pin: "713103", policeStation: "Bardhaman Sadar PS", boothCount: 7 },

  // Asansol MC Wards
  { id: "LOC-ASN-W10", blockId: "MC-ASN", name: "Asansol Court Area (Ward 10)", gp: "Ward 10", pin: "713304", policeStation: "Asansol South PS", boothCount: 6 },
  { id: "LOC-ASN-W25", blockId: "MC-ASN", name: "Burnpur Town (Ward 25)", gp: "Ward 25", pin: "713325", policeStation: "Burnpur PS", boothCount: 8 },
  { id: "LOC-ASN-W42", blockId: "MC-ASN", name: "Kulti Steel Hub (Ward 42)", gp: "Ward 42", pin: "713343", policeStation: "Kulti PS", boothCount: 9 },

  // Durgapur MC Wards
  { id: "LOC-DGP-W04", blockId: "MC-DGP", name: "City Centre Commercial (Ward 4)", gp: "Ward 04", pin: "713216", policeStation: "Durgapur PS", boothCount: 6 },
  { id: "LOC-DGP-W15", blockId: "MC-DGP", name: "B-Zone Township (Ward 15)", gp: "Ward 15", pin: "713205", policeStation: "Durgapur PS", boothCount: 8 },
  { id: "LOC-DGP-W28", blockId: "MC-DGP", name: "Benachity Market (Ward 28)", gp: "Ward 28", pin: "713213", policeStation: "Prantika PS", boothCount: 10 },

  // Kolkata MC Wards
  { id: "LOC-KOL-W45", blockId: "MC-KOL", name: "BBD Bagh / Lalbazar (Ward 45)", gp: "Ward 45", pin: "700001", policeStation: "Hare Street PS", boothCount: 5 },
  { id: "LOC-KOL-W68", blockId: "MC-KOL", name: "Ballygunge Circular (Ward 68)", gp: "Ward 68", pin: "700019", policeStation: "Ballygunge PS", boothCount: 7 },
  { id: "LOC-KOL-W85", blockId: "MC-KOL", name: "Rashbehari / Lake (Ward 85)", gp: "Ward 85", pin: "700029", policeStation: "Tollygunge PS", boothCount: 6 },

  // Bidhannagar MC
  { id: "LOC-BDN-SEC5", blockId: "MC-BDN", name: "Salt Lake Sector V Tech Hub", gp: "Ward 28", pin: "700091", policeStation: "Sector V PS", boothCount: 4 },
  { id: "LOC-BDN-SEC1", blockId: "MC-BDN", name: "Salt Lake Central Park", gp: "Ward 31", pin: "700064", policeStation: "Bidhannagar North PS", boothCount: 5 },

  // Howrah MC
  { id: "LOC-HWH-STN", blockId: "MC-HWH", name: "Howrah Station Locality", gp: "Ward 09", pin: "711101", policeStation: "Golabari PS", boothCount: 6 },
  { id: "LOC-HWH-SHB", blockId: "MC-HWH", name: "Shibpur Botanical Area", gp: "Ward 32", pin: "711103", policeStation: "Shibpur PS", boothCount: 8 },

  // Hooghly-Chinsurah & Chandannagar
  { id: "LOC-CHN-GHAT", blockId: "MUN-HGY-CHN", name: "Chinsurah Clock Tower Ghat", gp: "Ward 07", pin: "712101", policeStation: "Chinsurah PS", boothCount: 5 },
  { id: "LOC-CDN-STR", blockId: "MC-CDN", name: "Chandannagar Strand Road", gp: "Ward 14", pin: "712136", policeStation: "Chandannagar PS", boothCount: 6 },

  // Siliguri MC & Matigara
  { id: "LOC-SLG-JUN", blockId: "MC-SLG", name: "Siliguri Junction Locality", gp: "Ward 03", pin: "734001", policeStation: "Pradhannagar PS", boothCount: 7 },
  { id: "VIL-MTG-KHA", blockId: "BLK-MTG", name: "Khaprail Village", gp: "Matigara-II", pin: "734010", policeStation: "Matigara PS", boothCount: 6 },
  { id: "VIL-MTG-SHI", blockId: "BLK-MTG", name: "Shivmandir", gp: "Atharakhai", pin: "734011", policeStation: "Matigara PS", boothCount: 9 },

  // Additional 8 verified villages across North & South 24 Parganas for sample depth
  { id: "VIL-N24-KAD", blockId: "BLK-BST-1", name: "Kadambagachi", gp: "Kadambagachi", pin: "700125", policeStation: "Barasat PS", boothCount: 8 },
  { id: "VIL-N24-DOT", blockId: "BLK-BST-1", name: "Duttapukur", gp: "Duttapukur-I", pin: "743248", policeStation: "Duttapukur PS", boothCount: 10 },
  { id: "VIL-N24-MAM", blockId: "BLK-BKP-1", name: "Mamudpur", gp: "Mamudpur", pin: "743166", policeStation: "Naihati PS", boothCount: 6 },
  { id: "VIL-HGY-MOG", blockId: "BLK-CHIN-BAL", name: "Mogra Rural", gp: "Mogra-I", pin: "712148", policeStation: "Mogra PS", boothCount: 7 },
  { id: "VIL-HGY-DIG", blockId: "BLK-CHIN-BAL", name: "Digsui", gp: "Digsui-Hoera", pin: "712148", policeStation: "Mogra PS", boothCount: 5 },
];

/**
 * Specialized Venues: Booths, Exam Vaults/Rooms, and Puja Pandals
 */
export const WEST_BENGAL_VENUES = [
  // 1. Election Venues
  {
    id: "VEN-ELEC-PUR-01",
    villageId: "VIL-RAYAN",
    name: "Rayan High School Polling Centre",
    category: "ELECTION_BOOTH",
    boothNumbers: ["Booth 101 (Male)", "Booth 102 (Female)"],
    hasStrongroom: true,
    cctvRequirement: 4,
  },
  {
    id: "VEN-ELEC-BUR-SDR",
    villageId: "LOC-BUR-W05",
    name: "Burdwan University Rajbati EVM Strongroom",
    category: "EVM_STRONGROOM",
    boothNumbers: ["Strongroom Vault Alpha", "Counting Hall 1"],
    hasStrongroom: true,
    cctvRequirement: 16,
  },
  {
    id: "VEN-ELEC-NAKA-01",
    villageId: "LOC-BUR-W24",
    name: "Alisha Naka Flying Squad Checkpoint",
    category: "NAKA_CHECKPOINT",
    boothNumbers: ["Naka Barrier 1"],
    hasStrongroom: false,
    cctvRequirement: 2,
  },

  // 2. Exam Centres
  {
    id: "VEN-EXAM-BUR-01",
    villageId: "LOC-BUR-W18",
    name: "Burdwan Municipal High School Exam Vault",
    category: "EXAM_VAULT",
    boothNumbers: ["Question Paper Vault A", "Seal Room", "Halls 1-12"],
    hasStrongroom: true,
    cctvRequirement: 14,
  },
  {
    id: "VEN-EXAM-ASN-01",
    villageId: "LOC-ASN-W10",
    name: "Asansol B.B. College Exam Seal-Room Centre",
    category: "EXAM_SEAL_ROOM",
    boothNumbers: ["Seal Room West", "Hall 101", "Hall 102"],
    hasStrongroom: true,
    cctvRequirement: 10,
  },

  // 3. Puja & Festival Pandals
  {
    id: "VEN-PUJA-BUR-SDR",
    villageId: "LOC-BUR-W01",
    name: "Curzon Gate Sarbojanin Durgotsav Mega Pandal",
    category: "PUJA_MEGA_PANDAL",
    boothNumbers: ["Main Mandap", "Gate 1 (Entry)", "Gate 2 (VIP)", "Barricade Zone"],
    hasStrongroom: false,
    cctvRequirement: 18,
  },
  {
    id: "VEN-PUJA-KOL-01",
    villageId: "LOC-KOL-W85",
    name: "Deshapriya Park Mega Puja Pandal & VIP Enclosure",
    category: "PUJA_MEGA_PANDAL",
    boothNumbers: ["Central Sanctum", "North VIP Gate", "Public Exit Barricade"],
    hasStrongroom: false,
    cctvRequirement: 24,
  },
];
