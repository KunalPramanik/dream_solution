// West Bengal Comprehensive Administrative Geo-Structure & Surveillance Venue Registry
// Contains all 23 Districts of West Bengal with Sub-Divisions, Blocks, Municipalities,
// Gram Panchayats / Villages / Wards, PIN Codes, Polling Booths, Durga Puja Pandals, and Exam Centers.

export const WB_DISTRICTS = [
  "Purba Bardhaman",
  "Paschim Bardhaman",
  "Nadia",
  "Hooghly",
  "Kolkata",
  "North 24 Parganas",
  "South 24 Parganas",
  "Howrah",
  "Murshidabad",
  "Birbhum",
  "Bankura",
  "Purulia",
  "Paschim Medinipur",
  "Purba Medinipur",
  "Jhargram",
  "Malda",
  "Uttar Dinajpur",
  "Dakshin Dinajpur",
  "Jalpaiguri",
  "Alipurduar",
  "Cooch Behar",
  "Darjeeling",
  "Kalimpong",
];

export const WB_GEO_DATA = {
  "Purba Bardhaman": {
    districtOfficer: {
      name: "District Election Officer & District Magistrate",
      mobile: "9832000002",
      office: "New Administrative Building, Court Compound, Burdwan",
    },
    subDivisions: [
      {
        id: "kalna_sub",
        name: "Kalna Sub-Division",
        officer: "Sub-Divisional Officer (SDO), Kalna",
        mobile: "9832000010",
        blocks: [
          {
            id: "purbasthali_2",
            name: "Purbasthali-II Block",
            officer: "BDO & Assistant Returning Officer, Purbasthali-II",
            mobile: "9832000011",
            pin: "713513",
            villages: ["Kasthasali", "Purbasthali", "Patuli", "Nimdah", "Mertala", "Chhoto Purbasthali", "Majida", "Jhawdanga"],
            schools: [
              { name: "Kasthasali Primary School", booth: "Booth No. 104", lat: 23.4542, lng: 88.3421, pin: "713513", type: "election" },
              { name: "Kasthasali Primary School (Room 2)", booth: "Booth No. 105", lat: 23.4543, lng: 88.3422, pin: "713513", type: "election" },
              { name: "Purbasthali Nilmoni Brahmachari High School", booth: "Booth No. 106", lat: 23.4561, lng: 88.3345, pin: "713513", type: "election" },
              { name: "Purbasthali Girls' High School", booth: "Booth No. 107", lat: 23.457, lng: 88.335, pin: "713513", type: "election" },
              { name: "Patuli High School", booth: "Booth No. 108", lat: 23.4712, lng: 88.312, pin: "713513", type: "election" },
              { name: "Nimdah Free Primary School", booth: "Booth No. 109", lat: 23.4601, lng: 88.341, pin: "713513", type: "election" },
            ],
            pujas: [
              { name: "Purbasthali Sarbojonin Main Pandal", booth: "Security Gate 01", lat: 23.455, lng: 88.336, pin: "713513", type: "puja" },
              { name: "Kasthasali Milan Sangha Puja Ground", booth: "Pandal CCTV Post", lat: 23.454, lng: 88.341, pin: "713513", type: "puja" },
              { name: "Patuli Ferry Ghat Immersion Point", booth: "Riverfront Watch 01", lat: 23.475, lng: 88.318, pin: "713513", type: "puja" },
            ],
            exams: [
              { name: "Purbasthali Nilmoni Brahmachari High School Exam Hall", booth: "Exam Hall 1A", lat: 23.4561, lng: 88.3345, pin: "713513", type: "exam" },
              { name: "Patuli High School Board Center", booth: "Exam Hall 2B", lat: 23.4712, lng: 88.312, pin: "713513", type: "exam" },
            ],
          },
          {
            id: "purbasthali_1",
            name: "Purbasthali-I Block",
            officer: "BDO, Purbasthali-I (Srirampur)",
            mobile: "9832000012",
            pin: "713512",
            villages: ["Srirampur", "Dogachhia", "Nutan Samudragarh", "Nadanghat", "Bogpur", "Nasratpur"],
            schools: [
              { name: "Samudragarh High School", booth: "Booth No. 115", lat: 23.421, lng: 88.351, pin: "713512", type: "election" },
              { name: "Nadanghat Rampuria High School", booth: "Booth No. 116", lat: 23.398, lng: 88.362, pin: "713512", type: "election" },
              { name: "Dogachhia Primary School", booth: "Booth No. 117", lat: 23.415, lng: 88.348, pin: "713512", type: "election" },
            ],
            pujas: [
              { name: "Samudragarh Station Bazar Sarbojonin", booth: "Main Gate Post", lat: 23.422, lng: 88.353, pin: "713512", type: "puja" },
              { name: "Nadanghat Barowari Puja Compound", booth: "Crowd Lane Post", lat: 23.399, lng: 88.364, pin: "713512", type: "puja" },
            ],
            exams: [
              { name: "Samudragarh High School Board Center", booth: "Hall A & Strong Room", lat: 23.421, lng: 88.351, pin: "713512", type: "exam" },
            ],
          },
          {
            id: "kalna_muni",
            name: "Kalna Municipality",
            officer: "Executive Officer, Kalna Municipality",
            mobile: "9832000013",
            pin: "713409",
            villages: ["Ward 1 to 5 (Dhatrigram Rd)", "Ward 6 to 12 (Station Rd)", "Ward 13 to 18 (Court Area)", "Ambika Kalna Ghat"],
            schools: [
              { name: "Kalna Maharaja's High School", booth: "Booth No. 42", lat: 23.2201, lng: 88.3654, pin: "713409", type: "election" },
              { name: "Kalna Hindu Girls' High School", booth: "Booth No. 43", lat: 23.2215, lng: 88.364, pin: "713409", type: "election" },
              { name: "Ambika Mahismardini High School", booth: "Booth No. 44", lat: 23.224, lng: 88.361, pin: "713409", type: "election" },
            ],
            pujas: [
              { name: "Ambika Kalna Mahismardini Tala", booth: "Main Sanctum Gate", lat: 23.223, lng: 88.362, pin: "713409", type: "puja" },
              { name: "108 Shiva Temple Complex Puja", booth: "Temple Courtyard", lat: 23.221, lng: 88.366, pin: "713409", type: "puja" },
            ],
            exams: [
              { name: "Kalna College Examination Block", booth: "University Exam Hall 01", lat: 23.218, lng: 88.369, pin: "713409", type: "exam" },
              { name: "Kalna Maharaja's High School Center", booth: "Board Exam Hall 3B", lat: 23.2201, lng: 88.3654, pin: "713409", type: "exam" },
            ],
          },
          {
            id: "kalna_1",
            name: "Kalna-I Block",
            officer: "BDO, Kalna-I",
            mobile: "9832000014",
            pin: "713405",
            villages: ["Dhatrigram", "Baghnapara", "Begpur", "Nandai", "Atghoria"],
            schools: [
              { name: "Dhatrigram High School", booth: "Booth No. 51", lat: 23.245, lng: 88.312, pin: "713405", type: "election" },
              { name: "Baghnapara Free Primary School", booth: "Booth No. 52", lat: 23.261, lng: 88.298, pin: "713405", type: "election" },
            ],
            pujas: [
              { name: "Dhatrigram Weavers Colony Puja", booth: "Pandal Perimeter", lat: 23.246, lng: 88.314, pin: "713405", type: "puja" },
            ],
            exams: [
              { name: "Dhatrigram High School Secondary Hall", booth: "Hall 1", lat: 23.245, lng: 88.312, pin: "713405", type: "exam" },
            ],
          },
        ],
      },
      {
        id: "katwa_sub",
        name: "Katwa Sub-Division",
        officer: "SDO, Katwa",
        mobile: "9832000015",
        blocks: [
          {
            id: "katwa_muni",
            name: "Katwa Municipality",
            officer: "Executive Officer, Katwa Municipality",
            mobile: "9832000016",
            pin: "713130",
            villages: ["Kachhari Road", "Station Bazar", "Chowrasta", "Circus Maidan", "Madhabpur"],
            schools: [
              { name: "Katwa Kashiram Das Institution", booth: "Booth No. 18", lat: 23.6412, lng: 88.1345, pin: "713130", type: "election" },
              { name: "Katwa Bharati Bhaban High School", booth: "Booth No. 19", lat: 23.643, lng: 88.136, pin: "713130", type: "election" },
              { name: "Katwa Balika Vidyalaya", booth: "Booth No. 20", lat: 23.642, lng: 88.138, pin: "713130", type: "election" },
            ],
            pujas: [
              { name: "Katwa Circus Maidan Sarbojonin", booth: "Entry Gate Camera 01", lat: 23.644, lng: 88.135, pin: "713130", type: "puja" },
              { name: "Katwa Ferry Ghat Immersion Control", booth: "Riverfront Watch", lat: 23.648, lng: 88.142, pin: "713130", type: "puja" },
            ],
            exams: [
              { name: "Katwa College Main Examination Center", booth: "College Hall 4", lat: 23.639, lng: 88.132, pin: "713130", type: "exam" },
            ],
          },
          {
            id: "dainhat_muni",
            name: "Dainhat Municipality",
            officer: "Executive Officer, Dainhat",
            mobile: "9832000018",
            pin: "713502",
            villages: ["Dainhat Ward 1-14", "Dainhat Bazar", "Matiari", "Bhairabpur"],
            schools: [
              { name: "Dainhat High School", booth: "Booth No. 31", lat: 23.612, lng: 88.182, pin: "713502", type: "election" },
            ],
            pujas: [
              { name: "Dainhat Rasotsab & Durga Pandal", booth: "Ras Mancha Gate", lat: 23.614, lng: 88.184, pin: "713502", type: "puja" },
            ],
            exams: [
              { name: "Dainhat High School Hall", booth: "Exam Hall 1", lat: 23.612, lng: 88.182, pin: "713502", type: "exam" },
            ],
          },
        ],
      },
      {
        id: "burdwan_sadar_north",
        name: "Burdwan Sadar North",
        officer: "SDO, Burdwan Sadar North",
        mobile: "9832000019",
        blocks: [
          {
            id: "burdwan_muni",
            name: "Burdwan Municipality",
            officer: "Executive Officer, Burdwan Municipality",
            mobile: "9832000020",
            pin: "713101",
            villages: ["Curzon Gate", "Rajbati", "Golapbag", "Pirbaharam", "Baburbag", "Badamtala"],
            schools: [
              { name: "Burdwan Town School", booth: "Booth No. 1", lat: 23.2386, lng: 87.8631, pin: "713101", type: "election" },
              { name: "Burdwan Municipal High School", booth: "Booth No. 2", lat: 23.2405, lng: 87.861, pin: "713101", type: "election" },
              { name: "Burdwan CMS High School", booth: "Booth No. 3", lat: 23.242, lng: 87.859, pin: "713101", type: "election" },
            ],
            pujas: [
              { name: "Curzon Gate Sarbojonin Durga Pandal", booth: "Grand Gate Camera", lat: 23.239, lng: 87.863, pin: "713101", type: "puja" },
              { name: "Badamtala Youth Club Mega Pandal", booth: "Crowd Lane Reticle", lat: 23.243, lng: 87.855, pin: "713101", type: "puja" },
            ],
            exams: [
              { name: "Burdwan University Golapbag Campus", booth: "Central Exam Auditorium", lat: 23.251, lng: 87.848, pin: "713104", type: "exam" },
              { name: "Burdwan Town School Exam Center", booth: "Hall 2 & Strong Room", lat: 23.2386, lng: 87.8631, pin: "713101", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Paschim Bardhaman": {
    districtOfficer: {
      name: "District Election Officer & DM, Paschim Bardhaman",
      mobile: "9832000004",
      office: "Kanyapur, Asansol",
    },
    subDivisions: [
      {
        id: "asansol_sadar",
        name: "Asansol Sadar Sub-Division",
        officer: "SDO, Asansol Sadar",
        mobile: "9832000021",
        blocks: [
          {
            id: "asansol_corp",
            name: "Asansol Municipal Corporation",
            officer: "Commissioner, AMC",
            mobile: "9832000022",
            pin: "713303",
            villages: ["Collegiate Road", "Burnpur", "Kulti", "Raniganj", "Jamuria", "Ushagram"],
            schools: [
              { name: "Asansol Durgapur Collegiate School", booth: "Booth No. 12", lat: 23.6889, lng: 86.9661, pin: "713303", type: "election" },
              { name: "Burnpur Boys' High School", booth: "Booth No. 15", lat: 23.665, lng: 86.942, pin: "713325", type: "election" },
              { name: "Kulti High School", booth: "Booth No. 24", lat: 23.731, lng: 86.848, pin: "713343", type: "election" },
            ],
            pujas: [
              { name: "Burnpur Stadium Sarbojonin Puja", booth: "Main Entrance PTZ", lat: 23.664, lng: 86.945, pin: "713325", type: "puja" },
              { name: "Asansol Court Area Citizen Puja", booth: "Gate 1", lat: 23.687, lng: 86.965, pin: "713303", type: "puja" },
            ],
            exams: [
              { name: "B.B. College Asansol Examination Hall", booth: "Hall A", lat: 23.681, lng: 86.974, pin: "713303", type: "exam" },
            ],
          },
        ],
      },
      {
        id: "durgapur_sub",
        name: "Durgapur Sub-Division",
        officer: "SDO, Durgapur",
        mobile: "9832000023",
        blocks: [
          {
            id: "durgapur_corp",
            name: "Durgapur Municipal Corporation",
            officer: "Commissioner, DMC",
            mobile: "9832000024",
            pin: "713216",
            villages: ["City Centre", "Benachity", "B-Zone", "A-Zone", "Steel Township", "Fuljhor"],
            schools: [
              { name: "Durgapur T.N. High School", booth: "Booth No. 304", lat: 23.5204, lng: 87.3119, pin: "713216", type: "election" },
              { name: "B-Zone Multi-Purpose School", booth: "Booth No. 308", lat: 23.535, lng: 87.291, pin: "713205", type: "election" },
            ],
            pujas: [
              { name: "Benachity Netaji Sangha Mega Pandal", booth: "Bazaar Gate Camera", lat: 23.538, lng: 87.302, pin: "713213", type: "puja" },
              { name: "City Centre Central Park Utsab Ground", booth: "Watch Tower 01", lat: 23.522, lng: 87.314, pin: "713216", type: "puja" },
            ],
            exams: [
              { name: "National Institute of Technology Durgapur (Auditorium)", booth: "Hall 1", lat: 23.549, lng: 87.293, pin: "713209", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Nadia": {
    districtOfficer: {
      name: "District Election Officer & DM, Nadia",
      mobile: "9832000007",
      office: "District Administrative Building, Krishnanagar",
    },
    subDivisions: [
      {
        id: "krishnanagar_sadar",
        name: "Krishnanagar Sadar Sub-Division",
        officer: "SDO, Krishnanagar",
        mobile: "9832000025",
        blocks: [
          {
            id: "krishnanagar_muni",
            name: "Krishnanagar Municipality",
            officer: "Executive Officer, Krishnanagar",
            mobile: "9832000026",
            pin: "741101",
            villages: ["Rajbari Complex", "Nediarpara", "Bowbazar", "Ananda Nagar", "Ghurni"],
            schools: [
              { name: "Krishnanagar Collegiate School", booth: "Booth No. 71", lat: 23.4013, lng: 88.5034, pin: "741101", type: "election" },
              { name: "Krishnanagar High School", booth: "Booth No. 72", lat: 23.405, lng: 88.498, pin: "741101", type: "election" },
            ],
            pujas: [
              { name: "Krishnanagar Rajbari Jagaddhatri & Durga Pandal", booth: "Palace Gate Post", lat: 23.403, lng: 88.504, pin: "741101", type: "puja" },
            ],
            exams: [
              { name: "Krishnanagar Government College Hall", booth: "Center 01", lat: 23.408, lng: 88.506, pin: "741101", type: "exam" },
            ],
          },
          {
            id: "nabadwip_muni",
            name: "Nabadwip Municipality",
            officer: "Executive Officer, Nabadwip",
            mobile: "9832000027",
            pin: "741302",
            villages: ["Poramatala", "Mayapur Ghat", "Prachin Mayapur", "Ramshita", "Bara Bazar"],
            schools: [
              { name: "Nabadwip Bakultala High School", booth: "Booth No. 85", lat: 23.418, lng: 88.371, pin: "741302", type: "election" },
              { name: "Nabadwip Hindu School", booth: "Booth No. 86", lat: 23.421, lng: 88.368, pin: "741302", type: "election" },
            ],
            pujas: [
              { name: "Nabadwip Poramatala Maha Pandal", booth: "Sanctum Lane", lat: 23.419, lng: 88.372, pin: "741302", type: "puja" },
              { name: "Mayapur Ferry Ghat Immersion Hub", booth: "Ghat Camera 1", lat: 23.425, lng: 88.384, pin: "741302", type: "puja" },
            ],
            exams: [
              { name: "Nabadwip Vidyasagar College Exam Hall", booth: "Main Hall", lat: 23.415, lng: 88.374, pin: "741302", type: "exam" },
            ],
          },
        ],
      },
      {
        id: "kalyani_sub",
        name: "Kalyani Sub-Division",
        officer: "SDO, Kalyani",
        mobile: "9832000028",
        blocks: [
          {
            id: "kalyani_muni",
            name: "Kalyani Municipality",
            officer: "Executive Officer, Kalyani",
            mobile: "9832000029",
            pin: "741235",
            villages: ["Block A to D", "Central Park", "Buddha Park", "IT Park", "Silpanchal"],
            schools: [
              { name: "Kalyani Shikshayatan", booth: "Booth No. 92", lat: 22.978, lng: 88.432, pin: "741235", type: "election" },
              { name: "Kalyani University Model School", booth: "Booth No. 93", lat: 22.984, lng: 88.438, pin: "741235", type: "election" },
            ],
            pujas: [
              { name: "Kalyani ITI More Luminary Mega Pandal", booth: "Grand Entry Arch", lat: 22.975, lng: 88.435, pin: "741235", type: "puja" },
              { name: "Kalyani Central Park Sarbojonin", booth: "Park Gate Post", lat: 22.979, lng: 88.431, pin: "741235", type: "puja" },
            ],
            exams: [
              { name: "University of Kalyani Exam Complex", booth: "Auditorium Hall 1", lat: 22.986, lng: 88.441, pin: "741235", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Hooghly": {
    districtOfficer: {
      name: "District Election Officer & DM, Hooghly",
      mobile: "9832000030",
      office: "Chinsurah Collectorate, Hooghly",
    },
    subDivisions: [
      {
        id: "chinsurah_sadar",
        name: "Chinsurah Sadar Sub-Division",
        officer: "SDO, Chinsurah",
        mobile: "9832000031",
        blocks: [
          {
            id: "hooghly_chinsurah_muni",
            name: "Hooghly-Chinsurah Municipality",
            officer: "Executive Officer, Hooghly-Chinsurah",
            mobile: "9832000032",
            pin: "712101",
            villages: ["Pipulpati", "Khadina More", "Tolafatak", "Bandel", "Dharampur"],
            schools: [
              { name: "Chinsurah Deshbandhu High School", booth: "Booth No. 88", lat: 22.9032, lng: 88.3968, pin: "712101", type: "election" },
              { name: "Hooghly Collegiate School", booth: "Booth No. 89", lat: 22.908, lng: 88.399, pin: "712101", type: "election" },
            ],
            pujas: [
              { name: "Chinsurah Khadina More Sarbojonin", booth: "Junction PTZ", lat: 22.905, lng: 88.395, pin: "712101", type: "puja" },
            ],
            exams: [
              { name: "Hooghly Mohsin College Exam Centre", booth: "Historic Hall A", lat: 22.898, lng: 88.398, pin: "712101", type: "exam" },
            ],
          },
        ],
      },
      {
        id: "chandannagar_sub",
        name: "Chandannagar Sub-Division",
        officer: "SDO, Chandannagar",
        mobile: "9832000033",
        blocks: [
          {
            id: "chandannagar_corp",
            name: "Chandannagar Municipal Corporation",
            officer: "Commissioner, CMC",
            mobile: "9832000034",
            pin: "712136",
            villages: ["Strand Road", "Baghbazar", "Fatokgora", "Boro", "Palpara"],
            schools: [
              { name: "Chandannagar Kanailal Vidyamandir", booth: "Booth No. 101", lat: 22.868, lng: 88.368, pin: "712136", type: "election" },
              { name: "Chandannagar Banga Vidyalaya", booth: "Booth No. 102", lat: 22.871, lng: 88.366, pin: "712136", type: "election" },
            ],
            pujas: [
              { name: "Chandannagar Strand Jagaddhatri & Durga Complex", booth: "Riverfront Watch Tower", lat: 22.869, lng: 88.371, pin: "712136", type: "puja" },
            ],
            exams: [
              { name: "Chandannagar College Hall", booth: "Center 01", lat: 22.866, lng: 88.369, pin: "712136", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Kolkata": {
    districtOfficer: {
      name: "District Election Officer & Municipal Commissioner, Kolkata",
      mobile: "9832000035",
      office: "KMC Central Building, 5 S.N. Banerjee Road, Kolkata",
    },
    subDivisions: [
      {
        id: "kolkata_central_north",
        name: "Kolkata North & Central",
        officer: "District Surveillance Officer (North/Central)",
        mobile: "9832000036",
        blocks: [
          {
            id: "kmc_borough_5",
            name: "KMC Borough V & VI (Central)",
            officer: "Borough Executive, KMC",
            mobile: "9832000037",
            pin: "700009",
            villages: ["Amherst Street", "College Square", "Sealdah", "Bowbazar", "Chittaranjan Avenue"],
            schools: [
              { name: "Hare School (Main Building)", booth: "Booth No. 1", lat: 22.574, lng: 88.362, pin: "700073", type: "election" },
              { name: "Hindu School (Auditorium)", booth: "Booth No. 2", lat: 22.575, lng: 88.363, pin: "700073", type: "election" },
            ],
            pujas: [
              { name: "College Square Mega Pandal Center", booth: "Lake Perimeter Watch", lat: 22.5745, lng: 88.364, pin: "700073", type: "puja" },
              { name: "Santosh Mitra Square Mega Pandal Center", booth: "Main Sanctum Gate", lat: 22.5684, lng: 88.367, pin: "700009", type: "puja" },
              { name: "Babu Ghat Immersion Monitoring Post", booth: "Ghat Master Tower", lat: 22.564, lng: 88.339, pin: "700001", type: "puja" },
            ],
            exams: [
              { name: "Presidency University Central Exam Hall", booth: "Derozio Hall", lat: 22.5755, lng: 88.3625, pin: "700073", type: "exam" },
              { name: "Calcutta University Centenary Building", booth: "Board Strong Room", lat: 22.5748, lng: 88.3635, pin: "700073", type: "exam" },
            ],
          },
          {
            id: "kmc_borough_8",
            name: "KMC Borough VIII & IX (South)",
            officer: "Borough Executive (South)",
            mobile: "9832000038",
            pin: "700026",
            villages: ["Gariahat", "Rashbehari", "Bhowanipore", "Kalighat", "Hazra"],
            schools: [
              { name: "South Suburban School (Main)", booth: "Booth No. 45", lat: 22.529, lng: 88.349, pin: "700025", type: "election" },
            ],
            pujas: [
              { name: "Ekdalia Evergreen Mega Pandal", booth: "Gariahat Arch Post", lat: 22.519, lng: 88.367, pin: "700019", type: "puja" },
              { name: "Singhi Park Sarbojonin", booth: "Crowd Lane Post", lat: 22.518, lng: 88.364, pin: "700019", type: "puja" },
              { name: "Ballygunge Cultural Association Pandal", booth: "Gate 1", lat: 22.515, lng: 88.362, pin: "700019", type: "puja" },
            ],
            exams: [
              { name: "Asutosh College Examination Center", booth: "Main Hall", lat: 22.527, lng: 88.348, pin: "700026", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "North 24 Parganas": {
    districtOfficer: {
      name: "District Election Officer & DM, North 24 Parganas",
      mobile: "9832000039",
      office: "Barasat District Magistrate Office",
    },
    subDivisions: [
      {
        id: "barasat_sadar",
        name: "Barasat Sadar Sub-Division",
        officer: "SDO, Barasat",
        mobile: "9832000040",
        blocks: [
          {
            id: "barasat_muni",
            name: "Barasat Municipality",
            officer: "Executive Officer, Barasat",
            mobile: "9832000041",
            pin: "700124",
            villages: ["Champadali", "Colony More", "Sethpukur", "Dakbangla More"],
            schools: [
              { name: "Barasat Peary Charan Sarkar Government High School", booth: "Booth No. 14", lat: 22.721, lng: 88.482, pin: "700124", type: "election" },
              { name: "Barasat Mahatma Gandhi Memorial High School", booth: "Booth No. 15", lat: 22.724, lng: 88.485, pin: "700124", type: "election" },
            ],
            pujas: [
              { name: "Barasat Pioneer Club Mega Pandal", booth: "National Highway Gate", lat: 22.723, lng: 88.481, pin: "700124", type: "puja" },
              { name: "Barasat Sandhani Club Kali & Durga Pandal", booth: "Pandal Reticle", lat: 22.725, lng: 88.486, pin: "700124", type: "puja" },
            ],
            exams: [
              { name: "Barasat Government College Center", booth: "Hall A", lat: 22.728, lng: 88.489, pin: "700124", type: "exam" },
            ],
          },
          {
            id: "bidhannagar_corp",
            name: "Bidhannagar Municipal Corporation (Salt Lake)",
            officer: "Commissioner, BMC",
            mobile: "9832000042",
            pin: "700091",
            villages: ["Sector I to V", "Karunamoyee", "City Centre Salt Lake", "New Town Axis"],
            schools: [
              { name: "Bidhannagar Government High School (BD Block)", booth: "Booth No. 58", lat: 22.589, lng: 88.412, pin: "700064", type: "election" },
            ],
            pujas: [
              { name: "Salt Lake FD Block Sarbojonin Mega Pandal", booth: "Park Perimeter", lat: 22.584, lng: 88.417, pin: "700064", type: "puja" },
              { name: "Salt Lake BJ Block Puja Compound", booth: "Entry Gate 01", lat: 22.588, lng: 88.419, pin: "700064", type: "puja" },
            ],
            exams: [
              { name: "Maulana Abul Kalam Azad University (MAKAUT)", booth: "Exam Complex", lat: 22.576, lng: 88.428, pin: "700064", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "South 24 Parganas": {
    districtOfficer: {
      name: "District Election Officer & DM, South 24 Parganas",
      mobile: "9832000043",
      office: "Alipore Collectorate, Kolkata 700027",
    },
    subDivisions: [
      {
        id: "baruipur_sub",
        name: "Baruipur Sub-Division",
        officer: "SDO, Baruipur",
        mobile: "9832000044",
        blocks: [
          {
            id: "baruipur_muni",
            name: "Baruipur Municipality",
            officer: "Executive Officer, Baruipur",
            mobile: "9832000045",
            pin: "700144",
            villages: ["Baruipur Kutchery", "Padmapukur", "Kulpi Road", "Madarat"],
            schools: [
              { name: "Baruipur High School", booth: "Booth No. 22", lat: 22.365, lng: 88.431, pin: "700144", type: "election" },
            ],
            pujas: [
              { name: "Baruipur Rail Gate Sarbojonin", booth: "Railway Station Cross", lat: 22.366, lng: 88.433, pin: "700144", type: "puja" },
            ],
            exams: [
              { name: "Baruipur College Exam Block", booth: "Hall 1", lat: 22.361, lng: 88.429, pin: "700144", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Howrah": {
    districtOfficer: {
      name: "District Election Officer & DM, Howrah",
      mobile: "9832000046",
      office: "District Magistrate Office, Howrah",
    },
    subDivisions: [
      {
        id: "howrah_sadar",
        name: "Howrah Sadar Sub-Division",
        officer: "SDO, Howrah Sadar",
        mobile: "9832000047",
        blocks: [
          {
            id: "howrah_corp",
            name: "Howrah Municipal Corporation",
            officer: "Commissioner, HMC",
            mobile: "9832000048",
            pin: "711101",
            villages: ["Shibpur", "Mandirtala", "Salkia", "Bally", "Kadamtala"],
            schools: [
              { name: "Howrah Zilla School", booth: "Booth No. 34", lat: 22.591, lng: 88.324, pin: "711101", type: "election" },
              { name: "Shibpur Dinobundhoo Institution", booth: "Booth No. 35", lat: 22.571, lng: 88.321, pin: "711102", type: "election" },
            ],
            pujas: [
              { name: "Shibpur Mandirtala Mega Pandal", booth: "Vidyasagar Setu Gate", lat: 22.565, lng: 88.328, pin: "711102", type: "puja" },
              { name: "Salkia Alapani Sarbojonin", booth: "Grand Mandap", lat: 22.602, lng: 88.334, pin: "711106", type: "puja" },
            ],
            exams: [
              { name: "Indian Institute of Engineering Science and Technology (IIEST Shibpur)", booth: "Main Exam Complex", lat: 22.555, lng: 88.307, pin: "711103", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Murshidabad": {
    districtOfficer: {
      name: "District Election Officer & DM, Murshidabad",
      mobile: "9832000049",
      office: "Berhampore Collectorate, Murshidabad",
    },
    subDivisions: [
      {
        id: "berhampore_sadar",
        name: "Berhampore Sadar Sub-Division",
        officer: "SDO, Berhampore",
        mobile: "9832000050",
        blocks: [
          {
            id: "berhampore_muni",
            name: "Berhampore Municipality",
            officer: "Executive Officer, Berhampore",
            mobile: "9832000051",
            pin: "742101",
            villages: ["Gorabazar", "Cantonment", "Khagra", "Saidabad", "Mohona"],
            schools: [
              { name: "Berhampore Krishnath Collegiate School", booth: "Booth No. 11", lat: 24.095, lng: 88.252, pin: "742101", type: "election" },
            ],
            pujas: [
              { name: "Berhampore Swarnamoyee Mega Pandal", booth: "Main Gate", lat: 24.098, lng: 88.255, pin: "742101", type: "puja" },
            ],
            exams: [
              { name: "Krishnath College Examination Centre", booth: "Centenary Hall", lat: 24.094, lng: 88.251, pin: "742101", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Birbhum": {
    districtOfficer: {
      name: "District Election Officer & DM, Birbhum",
      mobile: "9832000052",
      office: "Suri Collectorate, Birbhum",
    },
    subDivisions: [
      {
        id: "bolpur_sub",
        name: "Bolpur Sub-Division",
        officer: "SDO, Bolpur",
        mobile: "9832000053",
        blocks: [
          {
            id: "bolpur_muni",
            name: "Bolpur Municipality & Santiniketan",
            officer: "Executive Officer, Bolpur",
            mobile: "9832000054",
            pin: "731204",
            villages: ["Santiniketan Ashram", "Sriniketan", "Prantik", "Jamboni", "Bolpur Bazar"],
            schools: [
              { name: "Bolpur High School", booth: "Booth No. 27", lat: 23.668, lng: 87.691, pin: "731204", type: "election" },
              { name: "Patha Bhavana (Visva-Bharati)", booth: "Booth No. 28", lat: 23.679, lng: 87.685, pin: "731235", type: "election" },
            ],
            pujas: [
              { name: "Bolpur Lodge More Sarbojonin", booth: "Chowrasta Post", lat: 23.671, lng: 87.694, pin: "731204", type: "puja" },
            ],
            exams: [
              { name: "Visva-Bharati Central Examination Hall", booth: "Lipika Auditorium", lat: 23.678, lng: 87.687, pin: "731235", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Bankura": {
    districtOfficer: {
      name: "District Election Officer & DM, Bankura",
      mobile: "9832000055",
      office: "Bankura Collectorate",
    },
    subDivisions: [
      {
        id: "bankura_sadar",
        name: "Bankura Sadar Sub-Division",
        officer: "SDO, Bankura Sadar",
        mobile: "9832000056",
        blocks: [
          {
            id: "bankura_muni",
            name: "Bankura Municipality",
            officer: "Executive Officer, Bankura",
            mobile: "9832000057",
            pin: "722101",
            villages: ["Machantala", "Katjuridanga", "Pratapbagan", "Kenduadihi"],
            schools: [
              { name: "Bankura Zilla School", booth: "Booth No. 5", lat: 23.235, lng: 87.071, pin: "722101", type: "election" },
            ],
            pujas: [
              { name: "Bankura Machantala Sarbojonin", booth: "Market Square Gate", lat: 23.236, lng: 87.073, pin: "722101", type: "puja" },
            ],
            exams: [
              { name: "Bankura Sammilani College Exam Hall", booth: "Main Block", lat: 23.228, lng: 87.069, pin: "722102", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Purulia": {
    districtOfficer: {
      name: "District Election Officer & DM, Purulia",
      mobile: "9832000058",
      office: "Purulia Collectorate",
    },
    subDivisions: [
      {
        id: "purulia_sadar",
        name: "Purulia Sadar Sub-Division",
        officer: "SDO, Purulia",
        mobile: "9832000059",
        blocks: [
          {
            id: "purulia_muni",
            name: "Purulia Municipality",
            officer: "Executive Officer, Purulia",
            mobile: "9832000060",
            pin: "723101",
            villages: ["Court Road", "Nilkuthidanga", "Bhatbandh", "Ranchi Road"],
            schools: [
              { name: "Purulia Zilla School", booth: "Booth No. 8", lat: 23.332, lng: 86.368, pin: "723101", type: "election" },
            ],
            pujas: [
              { name: "Purulia Nilkuthidanga Sarbojonin", booth: "Pandal Gate", lat: 23.334, lng: 86.369, pin: "723101", type: "puja" },
            ],
            exams: [
              { name: "J.K. College Purulia Exam Center", booth: "Hall A", lat: 23.339, lng: 86.362, pin: "723101", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Paschim Medinipur": {
    districtOfficer: {
      name: "District Election Officer & DM, Paschim Medinipur",
      mobile: "9832000061",
      office: "Collectorate Building, Midnapore",
    },
    subDivisions: [
      {
        id: "midnapore_sadar",
        name: "Midnapore Sadar Sub-Division",
        officer: "SDO, Midnapore",
        mobile: "9832000062",
        blocks: [
          {
            id: "midnapore_muni",
            name: "Midnapore Municipality",
            officer: "Executive Officer, Midnapore",
            mobile: "9832000063",
            pin: "721101",
            villages: ["Keranitola", "Golkuan Chowk", "Battala", "Chhotobazar"],
            schools: [
              { name: "Midnapore Collegiate School", booth: "Booth No. 16", lat: 22.428, lng: 87.324, pin: "721101", type: "election" },
            ],
            pujas: [
              { name: "Midnapore Keranitola Sarbojonin", booth: "Main Gate", lat: 22.429, lng: 87.326, pin: "721101", type: "puja" },
            ],
            exams: [
              { name: "Vidyasagar University Central Examination Complex", booth: "Vidyasagar Hall", lat: 22.434, lng: 87.318, pin: "721102", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Purba Medinipur": {
    districtOfficer: {
      name: "District Election Officer & DM, Purba Medinipur",
      mobile: "9832000064",
      office: "Nimtouri, Tamluk",
    },
    subDivisions: [
      {
        id: "tamluk_sadar",
        name: "Tamluk Sub-Division",
        officer: "SDO, Tamluk",
        mobile: "9832000065",
        blocks: [
          {
            id: "tamluk_muni",
            name: "Tamluk Municipality",
            officer: "Executive Officer, Tamluk",
            mobile: "9832000066",
            pin: "721636",
            villages: ["Bargabhima Mandir Area", "Hospital Road", "Maniktala", "Padumbasan"],
            schools: [
              { name: "Tamluk Hamilton High School", booth: "Booth No. 19", lat: 22.298, lng: 87.925, pin: "721636", type: "election" },
            ],
            pujas: [
              { name: "Tamluk Bargabhima Devi Temple Puja", booth: "Sanctum Gate", lat: 22.296, lng: 87.928, pin: "721636", type: "puja" },
            ],
            exams: [
              { name: "Tamralipta Mahavidyalaya Center", booth: "Auditorium", lat: 22.302, lng: 87.922, pin: "721636", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Jhargram": {
    districtOfficer: {
      name: "District Election Officer & DM, Jhargram",
      mobile: "9832000067",
      office: "Jhargram Collectorate",
    },
    subDivisions: [
      {
        id: "jhargram_sadar",
        name: "Jhargram Sub-Division",
        officer: "SDO, Jhargram",
        mobile: "9832000068",
        blocks: [
          {
            id: "jhargram_muni",
            name: "Jhargram Municipality",
            officer: "Executive Officer, Jhargram",
            mobile: "9832000069",
            pin: "721507",
            villages: ["Rajbari Compound", "Kadamkanan", "Bachhurdoba", "Ghoradhara"],
            schools: [
              { name: "Jhargram Kumud Kumari Institution", booth: "Booth No. 14", lat: 22.451, lng: 86.985, pin: "721507", type: "election" },
            ],
            pujas: [
              { name: "Jhargram Rajbari Sarbojonin", booth: "Palace Arch", lat: 22.454, lng: 86.988, pin: "721507", type: "puja" },
            ],
            exams: [
              { name: "Jhargram Raj College Exam Hall", booth: "Hall A", lat: 22.452, lng: 86.982, pin: "721507", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Malda": {
    districtOfficer: {
      name: "District Election Officer & DM, Malda",
      mobile: "9832000070",
      office: "English Bazar, Malda",
    },
    subDivisions: [
      {
        id: "malda_sadar",
        name: "Malda Sadar Sub-Division",
        officer: "SDO, Malda Sadar",
        mobile: "9832000071",
        blocks: [
          {
            id: "englishbazar_muni",
            name: "English Bazar Municipality",
            officer: "Executive Officer, English Bazar",
            mobile: "9832000072",
            pin: "732101",
            villages: ["Mahananda Riverfront", "Mokdumpur", "Singatala", "Rabindra Avenue"],
            schools: [
              { name: "Malda Zilla School", booth: "Booth No. 29", lat: 25.004, lng: 88.145, pin: "732101", type: "election" },
            ],
            pujas: [
              { name: "Singatala Sarbojonin Mega Pandal", booth: "Main Gate", lat: 25.006, lng: 88.147, pin: "732101", type: "puja" },
            ],
            exams: [
              { name: "Malda College Exam Auditorium", booth: "Hall 1", lat: 25.001, lng: 88.141, pin: "732101", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Uttar Dinajpur": {
    districtOfficer: {
      name: "District Election Officer & DM, Uttar Dinajpur",
      mobile: "9832000073",
      office: "Karnajora, Raiganj",
    },
    subDivisions: [
      {
        id: "raiganj_sadar",
        name: "Raiganj Sub-Division",
        officer: "SDO, Raiganj",
        mobile: "9832000074",
        blocks: [
          {
            id: "raiganj_muni",
            name: "Raiganj Municipality",
            officer: "Executive Officer, Raiganj",
            mobile: "9832000075",
            pin: "733134",
            villages: ["Karnajora", "Silpanchal", "Mohanbati", "Bandar"],
            schools: [
              { name: "Raiganj Coronation High School", booth: "Booth No. 12", lat: 25.621, lng: 88.125, pin: "733134", type: "election" },
            ],
            pujas: [
              { name: "Raiganj Mohanbati Sarbojonin", booth: "Pandal Gate", lat: 25.623, lng: 88.128, pin: "733134", type: "puja" },
            ],
            exams: [
              { name: "Raiganj University Central Hall", booth: "Examination Wing", lat: 25.626, lng: 88.129, pin: "733134", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Dakshin Dinajpur": {
    districtOfficer: {
      name: "District Election Officer & DM, Dakshin Dinajpur",
      mobile: "9832000076",
      office: "Balurghat Collectorate",
    },
    subDivisions: [
      {
        id: "balurghat_sadar",
        name: "Balurghat Sub-Division",
        officer: "SDO, Balurghat",
        mobile: "9832000077",
        blocks: [
          {
            id: "balurghat_muni",
            name: "Balurghat Municipality",
            officer: "Executive Officer, Balurghat",
            mobile: "9832000078",
            pin: "733101",
            villages: ["Thana More", "Chowrasta", "Mongalpur", "Khidirpur"],
            schools: [
              { name: "Balurghat High School", booth: "Booth No. 20", lat: 25.221, lng: 88.765, pin: "733101", type: "election" },
            ],
            pujas: [
              { name: "Balurghat Thana More Sarbojonin", booth: "Traffic Gate Post", lat: 25.223, lng: 88.767, pin: "733101", type: "puja" },
            ],
            exams: [
              { name: "Balurghat College Examination Hall", booth: "Main Hall", lat: 25.218, lng: 88.762, pin: "733101", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Jalpaiguri": {
    districtOfficer: {
      name: "District Election Officer & DM, Jalpaiguri",
      mobile: "9832000079",
      office: "Jalpaiguri Collectorate",
    },
    subDivisions: [
      {
        id: "jalpaiguri_sadar",
        name: "Jalpaiguri Sadar Sub-Division",
        officer: "SDO, Jalpaiguri",
        mobile: "9832000080",
        blocks: [
          {
            id: "jalpaiguri_muni",
            name: "Jalpaiguri Municipality",
            officer: "Executive Officer, Jalpaiguri",
            mobile: "9832000081",
            pin: "735101",
            villages: ["Kadamtala", "Hakimpara", "DBC Road", "Deshbandhupara"],
            schools: [
              { name: "Jalpaiguri Zilla School", booth: "Booth No. 17", lat: 26.521, lng: 88.721, pin: "735101", type: "election" },
            ],
            pujas: [
              { name: "Jalpaiguri DBC Road Sarbojonin", booth: "Main Avenue Post", lat: 26.523, lng: 88.724, pin: "735101", type: "puja" },
            ],
            exams: [
              { name: "Ananda Chandra College Center", booth: "Examination Wing", lat: 26.518, lng: 88.718, pin: "735101", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Alipurduar": {
    districtOfficer: {
      name: "District Election Officer & DM, Alipurduar",
      mobile: "9832000082",
      office: "Dooars Kanya, Alipurduar",
    },
    subDivisions: [
      {
        id: "alipurduar_sadar",
        name: "Alipurduar Sub-Division",
        officer: "SDO, Alipurduar",
        mobile: "9832000083",
        blocks: [
          {
            id: "alipurduar_muni",
            name: "Alipurduar Municipality",
            officer: "Executive Officer, Alipurduar",
            mobile: "9832000084",
            pin: "736121",
            villages: ["Buxa Feeder Road", "Babupara", "New Town", "Shanti Nagar"],
            schools: [
              { name: "Alipurduar High School", booth: "Booth No. 15", lat: 26.491, lng: 89.528, pin: "736121", type: "election" },
            ],
            pujas: [
              { name: "Alipurduar Babupara Puja Ground", booth: "Grand Arch", lat: 26.493, lng: 89.531, pin: "736121", type: "puja" },
            ],
            exams: [
              { name: "Alipurduar University Complex", booth: "Main Auditorium", lat: 26.488, lng: 89.524, pin: "736121", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Cooch Behar": {
    districtOfficer: {
      name: "District Election Officer & DM, Cooch Behar",
      mobile: "9832000085",
      office: "Sagar Dighi Complex, Cooch Behar",
    },
    subDivisions: [
      {
        id: "coochbehar_sadar",
        name: "Cooch Behar Sadar Sub-Division",
        officer: "SDO, Cooch Behar",
        mobile: "9832000086",
        blocks: [
          {
            id: "coochbehar_muni",
            name: "Cooch Behar Municipality",
            officer: "Executive Officer, Cooch Behar",
            mobile: "9832000087",
            pin: "736101",
            villages: ["Palace Compound", "Sagar Dighi", "Madan Mohan Temple Area", "Gunjabari"],
            schools: [
              { name: "Jenkins School", booth: "Booth No. 23", lat: 26.324, lng: 89.448, pin: "736101", type: "election" },
            ],
            pujas: [
              { name: "Madan Mohan Bari Ras & Durga Pandal", booth: "Temple Entrance", lat: 26.326, lng: 89.451, pin: "736101", type: "puja" },
            ],
            exams: [
              { name: "Acharya Brojendra Nath Seal College Exam Hall", booth: "Hall A", lat: 26.321, lng: 89.444, pin: "736101", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Darjeeling": {
    districtOfficer: {
      name: "District Election Officer & DM, Darjeeling",
      mobile: "9832000088",
      office: "Kutchery Compound, Darjeeling",
    },
    subDivisions: [
      {
        id: "darjeeling_sadar",
        name: "Darjeeling Sadar Sub-Division",
        officer: "SDO, Darjeeling",
        mobile: "9832000089",
        blocks: [
          {
            id: "darjeeling_muni",
            name: "Darjeeling Municipality",
            officer: "Executive Officer, Darjeeling",
            mobile: "9832000090",
            pin: "734101",
            villages: ["Mall Road", "Chowrasta", "Lebong", "Ghum", "Jorebungalow"],
            schools: [
              { name: "Darjeeling Government High School", booth: "Booth No. 31", lat: 27.042, lng: 88.265, pin: "734101", type: "election" },
            ],
            pujas: [
              { name: "Darjeeling Chowrasta Sarbojonin", booth: "Mall Watch Tower", lat: 27.043, lng: 88.267, pin: "734101", type: "puja" },
            ],
            exams: [
              { name: "St. Joseph's College Exam Hall", booth: "Main Hall", lat: 27.058, lng: 88.261, pin: "734104", type: "exam" },
            ],
          },
          {
            id: "siliguri_corp",
            name: "Siliguri Municipal Corporation",
            officer: "Commissioner, SMC",
            mobile: "9832000091",
            pin: "734001",
            villages: ["Hill Cart Road", "Sevoke Road", "Pradhan Nagar", "Hakimpara"],
            schools: [
              { name: "Siliguri Baradakanta Vidyapith", booth: "Booth No. 102", lat: 26.718, lng: 88.428, pin: "734001", type: "election" },
            ],
            pujas: [
              { name: "Siliguri Subhas Pally Sarbojonin", booth: "Grand Mandap Gate", lat: 26.715, lng: 88.425, pin: "734001", type: "puja" },
            ],
            exams: [
              { name: "University of North Bengal (Raja Rammohunpur)", booth: "Central Exam Complex", lat: 26.711, lng: 88.355, pin: "734013", type: "exam" },
            ],
          },
        ],
      },
    ],
  },

  "Kalimpong": {
    districtOfficer: {
      name: "District Election Officer & DM, Kalimpong",
      mobile: "9832000092",
      office: "Kalimpong Collectorate",
    },
    subDivisions: [
      {
        id: "kalimpong_sadar",
        name: "Kalimpong Sub-Division",
        officer: "SDO, Kalimpong",
        mobile: "9832000093",
        blocks: [
          {
            id: "kalimpong_muni",
            name: "Kalimpong Municipality",
            officer: "Executive Officer, Kalimpong",
            mobile: "9832000094",
            pin: "734301",
            villages: ["Rishi Road", "Main Bazaar", "Durbin Dara", "Pedong Road"],
            schools: [
              { name: "Kalimpong Kumudini Homes", booth: "Booth No. 12", lat: 27.065, lng: 88.472, pin: "734301", type: "election" },
            ],
            pujas: [
              { name: "Kalimpong Mela Ground Durga Pandal", booth: "Gate Post", lat: 27.067, lng: 88.475, pin: "734301", type: "puja" },
            ],
            exams: [
              { name: "Kalimpong College Examination Hall", booth: "Hall 1", lat: 27.062, lng: 88.469, pin: "734301", type: "exam" },
            ],
          },
        ],
      },
    ],
  },
};

// Helper lookup functions for cascading dropdowns and authority verification
export function getSubDivisions(district) {
  const d = WB_GEO_DATA[district];
  return d ? d.subDivisions || [] : [];
}

export function getBlocks(district, subDivId) {
  const subs = getSubDivisions(district);
  const foundSub = subs.find((s) => s.id === subDivId) || subs[0];
  return foundSub ? foundSub.blocks || [] : [];
}

export function getVenuesForBlock(district, subDivId, blockId, category = "election") {
  const blks = getBlocks(district, subDivId);
  const foundBlk = blks.find((b) => b.id === blockId) || blks[0];
  if (!foundBlk) return [];

  if (category === "puja") {
    return foundBlk.pujas || [];
  }
  if (category === "exam") {
    return foundBlk.exams || [];
  }
  return foundBlk.schools || [];
}
