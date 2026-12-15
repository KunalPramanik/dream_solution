/**
 * Hardware Inventory & Asset Specification Schema
 * Defined in PRD §4 (Categories, Specifications, Condition, and Deployment Status)
 */

export const AssetCategory = {
  CCTV_CAMERA: "CCTV_CAMERA",
  LAPTOP: "LAPTOP",
  DESKTOP: "DESKTOP",
  MONITOR: "MONITOR",
  ADAPTER: "ADAPTER",
  UPS: "UPS",
  POE_SWITCH: "POE_SWITCH",
  ROUTER: "ROUTER",
  CAT6_CABLE: "CAT6_CABLE",
  NVR_DVR: "NVR_DVR",
  HDD: "HDD",
  SD_CARD: "SD_CARD",
  RJ45_CLIPS: "RJ45_CLIPS",
  TOOLS: "TOOLS",
  FIRE_ALARM: "FIRE_ALARM",
  PRINTER: "PRINTER",
};

export const AssetCondition = {
  WORKING: "WORKING",
  FAULTY: "FAULTY",
  IN_REPAIR: "IN_REPAIR",
  DAMAGED: "DAMAGED",
  LOST: "LOST",
  STOLEN: "STOLEN",
  WRITTEN_OFF: "WRITTEN_OFF",
};

export const DeploymentStatus = {
  IN_DEPOT: "IN_DEPOT",
  ALLOCATED: "ALLOCATED",
  IN_TRANSIT: "IN_TRANSIT",
  INSTALLED_VERIFIED: "INSTALLED_VERIFIED",
  RETURNED_TO_DEPOT: "RETURNED_TO_DEPOT",
};

export const CameraForm = {
  DOME: "DOME",
  BULLET: "BULLET",
  PTZ_360: "PTZ_360",
  BOX: "BOX",
};

export const CameraTransmission = {
  IP_POE: "IP_POE",
  WIFI: "WIFI",
  FOUR_G_IOT: "FOUR_G_IOT",
  ANALOG: "ANALOG",
};

export const SupportedBrands = [
  "CP Plus",
  "Hikvision",
  "Dahua",
  "TrueView",
  "NexusView",
  "Dell",
  "HP",
  "Lenovo",
  "TP-Link",
  "D-Link",
  "Seagate",
  "Western Digital",
];
