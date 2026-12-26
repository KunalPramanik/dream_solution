/**
 * Official Pan-India Master (LGD - Local Government Directory Aligned)
 * 28 States + 8 Union Territories (36 Total)
 */

export const PAN_INDIA_STATES_AND_UTS = [
  // 28 States
  { id: "AP", name: "Andhra Pradesh", code: "28", type: "STATE", districtCount: 26, capital: "Amaravati" },
  { id: "AR", name: "Arunachal Pradesh", code: "12", type: "STATE", districtCount: 26, capital: "Itanagar" },
  { id: "AS", name: "Assam", code: "18", type: "STATE", districtCount: 35, capital: "Dispur" },
  { id: "BR", name: "Bihar", code: "10", type: "STATE", districtCount: 38, capital: "Patna" },
  { id: "CG", name: "Chhattisgarh", code: "22", type: "STATE", districtCount: 33, capital: "Raipur" },
  { id: "GA", name: "Goa", code: "30", type: "STATE", districtCount: 2, capital: "Panaji" },
  { id: "GJ", name: "Gujarat", code: "24", type: "STATE", districtCount: 33, capital: "Gandhinagar" },
  { id: "HR", name: "Haryana", code: "06", type: "STATE", districtCount: 22, capital: "Chandigarh" },
  { id: "HP", name: "Himachal Pradesh", code: "02", type: "STATE", districtCount: 12, capital: "Shimla" },
  { id: "JH", name: "Jharkhand", code: "20", type: "STATE", districtCount: 24, capital: "Ranchi" },
  { id: "KA", name: "Karnataka", code: "29", type: "STATE", districtCount: 31, capital: "Bengaluru" },
  { id: "KL", name: "Kerala", code: "32", type: "STATE", districtCount: 14, capital: "Thiruvananthapuram" },
  { id: "MP", name: "Madhya Pradesh", code: "23", type: "STATE", districtCount: 55, capital: "Bhopal" },
  { id: "MH", name: "Maharashtra", code: "27", type: "STATE", districtCount: 36, capital: "Mumbai" },
  { id: "MN", name: "Manipur", code: "14", type: "STATE", districtCount: 16, capital: "Imphal" },
  { id: "ML", name: "Meghalaya", code: "17", type: "STATE", districtCount: 12, capital: "Shillong" },
  { id: "MZ", name: "Mizoram", code: "15", type: "STATE", districtCount: 11, capital: "Aizawl" },
  { id: "NL", name: "Nagaland", code: "13", type: "STATE", districtCount: 16, capital: "Kohima" },
  { id: "OD", name: "Odisha", code: "21", type: "STATE", districtCount: 30, capital: "Bhubaneswar" },
  { id: "PB", name: "Punjab", code: "03", type: "STATE", districtCount: 23, capital: "Chandigarh" },
  { id: "RJ", name: "Rajasthan", code: "08", type: "STATE", districtCount: 50, capital: "Jaipur" },
  { id: "SK", name: "Sikkim", code: "11", type: "STATE", districtCount: 6, capital: "Gangtok" },
  { id: "TN", name: "Tamil Nadu", code: "33", type: "STATE", districtCount: 38, capital: "Chennai" },
  { id: "TS", name: "Telangana", code: "36", type: "STATE", districtCount: 33, capital: "Hyderabad" },
  { id: "TR", name: "Tripura", code: "16", type: "STATE", districtCount: 8, capital: "Agartala" },
  { id: "UP", name: "Uttar Pradesh", code: "09", type: "STATE", districtCount: 75, capital: "Lucknow" },
  { id: "UK", name: "Uttarakhand", code: "05", type: "STATE", districtCount: 13, capital: "Dehradun" },
  { id: "WB", name: "West Bengal", code: "19", type: "STATE", districtCount: 23, capital: "Kolkata" },

  // 8 Union Territories
  { id: "AN", name: "Andaman and Nicobar Islands", code: "35", type: "UT", districtCount: 3, capital: "Port Blair" },
  { id: "CH", name: "Chandigarh", code: "04", type: "UT", districtCount: 1, capital: "Chandigarh" },
  {
    id: "DH",
    name: "Dadra and Nagar Haveli and Daman and Diu",
    code: "26",
    type: "UT",
    districtCount: 3,
    capital: "Daman",
  },
  { id: "DL", name: "Delhi", code: "07", type: "UT", districtCount: 11, capital: "New Delhi" },
  { id: "JK", name: "Jammu and Kashmir", code: "01", type: "UT", districtCount: 20, capital: "Srinagar / Jammu" },
  { id: "LA", name: "Ladakh", code: "37", type: "UT", districtCount: 2, capital: "Leh" },
  { id: "LD", name: "Lakshadweep", code: "31", type: "UT", districtCount: 1, capital: "Kavaratti" },
  { id: "PY", name: "Puducherry", code: "34", type: "UT", districtCount: 4, capital: "Puducherry" },
];

export function getAllStatesAndUTs() {
  return PAN_INDIA_STATES_AND_UTS;
}

export function getStateById(id) {
  const clean = String(id || "")
    .trim()
    .toUpperCase();
  return PAN_INDIA_STATES_AND_UTS.find((s) => s.id === clean || s.name.toUpperCase() === clean) || null;
}
