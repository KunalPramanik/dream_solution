/**
 * Pan-India Hierarchical Location Schema
 * Hierarchy: State -> District -> Sub-division -> Block / Municipality -> GP / Ward -> Village / Locality -> Booth / Venue / Centre
 */

export const LocationType = {
  STATE: "STATE",
  UT: "UT",
  DISTRICT: "DISTRICT",
  SUB_DIVISION: "SUB_DIVISION",
  BLOCK: "BLOCK",
  MUNICIPALITY: "MUNICIPALITY",
  MUNICIPAL_CORP: "MUNICIPAL_CORP",
  GRAM_PANCHAYAT: "GRAM_PANCHAYAT",
  WARD: "WARD",
  VILLAGE: "VILLAGE",
  LOCALITY: "LOCALITY",
  BOOTH: "BOOTH",
  EXAM_CENTRE: "EXAM_CENTRE",
  PUJA_PANDAL: "PUJA_PANDAL",
  FACTORY: "FACTORY",
  RESIDENCE: "RESIDENCE",
};

export const VenueCategory = {
  ELECTION_BOOTH: "ELECTION_BOOTH",
  EVM_STRONGROOM: "EVM_STRONGROOM",
  COUNTING_HALL: "COUNTING_HALL",
  NAKA_CHECKPOINT: "NAKA_CHECKPOINT",
  EXAM_VAULT: "EXAM_VAULT",
  EXAM_SEAL_ROOM: "EXAM_SEAL_ROOM",
  EXAM_HALL: "EXAM_HALL",
  PUJA_MEGA_PANDAL: "PUJA_MEGA_PANDAL",
  PUJA_GATE: "PUJA_GATE",
  PUJA_VIP_ENCLOSURE: "PUJA_VIP_ENCLOSURE",
  COMMERCIAL_PREMISES: "COMMERCIAL_PREMISES",
  RESIDENTIAL_COMPLEX: "RESIDENTIAL_COMPLEX",
};

export function validateHierarchyStep(parentType, childType) {
  const allowedChildren = {
    [LocationType.STATE]: [LocationType.DISTRICT],
    [LocationType.UT]: [LocationType.DISTRICT],
    [LocationType.DISTRICT]: [
      LocationType.SUB_DIVISION,
      LocationType.BLOCK,
      LocationType.MUNICIPALITY,
      LocationType.MUNICIPAL_CORP,
    ],
    [LocationType.SUB_DIVISION]: [LocationType.BLOCK, LocationType.MUNICIPALITY, LocationType.MUNICIPAL_CORP],
    [LocationType.BLOCK]: [LocationType.GRAM_PANCHAYAT, LocationType.VILLAGE],
    [LocationType.MUNICIPALITY]: [LocationType.WARD, LocationType.LOCALITY],
    [LocationType.MUNICIPAL_CORP]: [LocationType.WARD, LocationType.LOCALITY],
    [LocationType.GRAM_PANCHAYAT]: [LocationType.VILLAGE],
    [LocationType.WARD]: [LocationType.LOCALITY],
    [LocationType.VILLAGE]: [
      LocationType.BOOTH,
      LocationType.EXAM_CENTRE,
      LocationType.PUJA_PANDAL,
      LocationType.FACTORY,
      LocationType.RESIDENCE,
    ],
    [LocationType.LOCALITY]: [
      LocationType.BOOTH,
      LocationType.EXAM_CENTRE,
      LocationType.PUJA_PANDAL,
      LocationType.FACTORY,
      LocationType.RESIDENCE,
    ],
  };

  const list = allowedChildren[parentType] || [];
  return list.includes(childType);
}
