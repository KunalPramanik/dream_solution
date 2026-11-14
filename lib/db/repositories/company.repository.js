/**
 * Company Profile Repository (HARD-06, HARD-08)
 * Persists and supplies company identity, GSTIN, PAN, and address details.
 */

let inMemoryProfile = {
  businessName: "M/S DREAM SOLUTIONS",
  proprietorName: "Gopal Chakraborty",
  gstin: "19ABCDE1234F1Z5",
  pan: "ABCDE1234F",
  registeredAddress: "Kasthasali, Purbasthali, Purba Bardhaman, West Bengal - 713513",
  branchOfficeAddress: "City Center, Durgapur, Paschim Bardhaman, West Bengal - 713216",
  phone: "9832000000",
  email: "dreamsolution97@gmail.com",
  websiteUrl: "https://dreamsolutions.in",
  upiId: "dreamsolutions@upi",
  stateCode: "19",
  stateName: "West Bengal",
};

export function getCompanyProfile() {
  return { ...inMemoryProfile };
}

export function updateCompanyProfile(updates) {
  inMemoryProfile = { ...inMemoryProfile, ...updates, updatedAt: new Date().toISOString() };
  return { ...inMemoryProfile };
}

export function _resetCompanyProfile() {
  inMemoryProfile = {
    businessName: "M/S DREAM SOLUTIONS",
    proprietorName: "Gopal Chakraborty",
    gstin: "19ABCDE1234F1Z5",
    pan: "ABCDE1234F",
    registeredAddress: "Kasthasali, Purbasthali, Purba Bardhaman, West Bengal - 713513",
    branchOfficeAddress: "City Center, Durgapur, Paschim Bardhaman, West Bengal - 713216",
    phone: "9832000000",
    email: "dreamsolution97@gmail.com",
    websiteUrl: "https://dreamsolutions.in",
    upiId: "dreamsolutions@upi",
    stateCode: "19",
    stateName: "West Bengal",
  };
}

export const _resetCompanyRepository = _resetCompanyProfile;

export default {
  getCompanyProfile,
  updateCompanyProfile,
  _resetCompanyProfile,
};
