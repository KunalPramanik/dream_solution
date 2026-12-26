import { getCompanyProfile as getProfileFromRepo } from "../db/repositories/company.repository.js";
import { env } from "./env.js";

/**
 * Loads the active company profile from the database repository with environment fallback.
 */
export function getCompanyProfile() {
  const profile = getProfileFromRepo();
  return {
    businessName: profile.businessName || "M/S DREAM SOLUTIONS",
    proprietorName: profile.proprietorName || "Gopal Chakraborty",
    gstin: profile.gstin || "19ABCDE1234F1Z5",
    pan: profile.pan || "ABCDE1234F",
    registeredAddress: profile.registeredAddress || "Kasthasali, Purbasthali, Purba Bardhaman, West Bengal - 713513",
    branchOfficeAddress:
      profile.branchOfficeAddress || "City Center, Durgapur, Paschim Bardhaman, West Bengal - 713216",
    phone: env.OWNER_PHONE || profile.phone || "9832000000",
    email: env.OWNER_EMAIL || profile.email || "dreamsolution97@gmail.com",
    websiteUrl: env.NEXT_PUBLIC_SITE_URL || profile.websiteUrl || "https://dreamsolutions.in",
    upiId: profile.upiId || "dreamsolutions@upi",
    stateCode: profile.stateCode || "19",
    stateName: profile.stateName || "West Bengal",
  };
}

export const COMPANY_PROFILE = getCompanyProfile();
export default getCompanyProfile;
