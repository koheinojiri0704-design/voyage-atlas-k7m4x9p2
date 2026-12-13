// River Thames sinuous path across Greater London [lng, lat]
export const RIVER_THAMES_COORDS: [number, number][] = [
  [-0.450, 51.430], // Hampton / Sunbury
  [-0.395, 51.404], // Hampton Court
  [-0.310, 51.410], // Kingston
  [-0.320, 51.448], // Twickenham
  [-0.305, 51.460], // Richmond
  [-0.289, 51.484], // Kew
  [-0.260, 51.489], // Chiswick
  [-0.236, 51.472], // Barnes loop
  [-0.228, 51.489], // Hammersmith
  [-0.214, 51.468], // Putney
  [-0.192, 51.466], // Wandsworth
  [-0.172, 51.478], // Chelsea Creek
  [-0.149, 51.483], // Battersea
  [-0.130, 51.487], // Vauxhall
  [-0.123, 51.495], // Lambeth
  [-0.120, 51.501], // Westminster
  [-0.118, 51.507], // Embankment / Waterloo
  [-0.104, 51.510], // Blackfriars
  [-0.090, 51.508], // London Bridge
  [-0.075, 51.505], // Tower Bridge
  [-0.056, 51.504], // Wapping
  [-0.036, 51.508], // Limehouse
  [-0.029, 51.492], // Isle of Dogs West
  [-0.015, 51.484], // Greenwich bend
  [0.002, 51.493],  // North Greenwich
  [0.008, 51.504],  // O2 Peninsula
  [0.030, 51.500],  // Silvertown
  [0.070, 51.494],  // Woolwich
  [0.145, 51.505],  // Erith / Barking Reach
  [0.240, 51.468],  // Dartford Reach
];

export interface LondonPark {
  id: string;
  nameJa: string;
  rings: [number, number][];
}

export const LONDON_PARKS: LondonPark[] = [
  {
    id: 'park-hyde',
    nameJa: 'Hyde Park & Kensington',
    rings: [
      [-0.192, 51.512],
      [-0.153, 51.513],
      [-0.151, 51.503],
      [-0.174, 51.501],
      [-0.189, 51.502],
    ],
  },
  {
    id: 'park-regents',
    nameJa: "Regent's Park",
    rings: [
      [-0.165, 51.535],
      [-0.145, 51.536],
      [-0.143, 51.524],
      [-0.163, 51.524],
    ],
  },
  {
    id: 'park-st-james',
    nameJa: "St James's & Green Park",
    rings: [
      [-0.149, 51.507],
      [-0.129, 51.505],
      [-0.131, 51.500],
      [-0.148, 51.501],
    ],
  },
  {
    id: 'park-hampstead',
    nameJa: 'Hampstead Heath',
    rings: [
      [-0.184, 51.572],
      [-0.151, 51.573],
      [-0.148, 51.556],
      [-0.178, 51.555],
    ],
  },
  {
    id: 'park-greenwich',
    nameJa: 'Greenwich Park',
    rings: [
      [-0.008, 51.482],
      [0.011, 51.482],
      [0.010, 51.471],
      [-0.007, 51.472],
    ],
  },
  {
    id: 'park-battersea',
    nameJa: 'Battersea Park',
    rings: [
      [-0.163, 51.482],
      [-0.146, 51.482],
      [-0.146, 51.475],
      [-0.163, 51.475],
    ],
  },
  {
    id: 'park-victoria',
    nameJa: 'Victoria Park',
    rings: [
      [-0.048, 51.540],
      [-0.025, 51.541],
      [-0.025, 51.533],
      [-0.048, 51.533],
    ],
  },
  {
    id: 'park-kew',
    nameJa: 'Kew Gardens',
    rings: [
      [-0.303, 51.485],
      [-0.285, 51.485],
      [-0.286, 51.470],
      [-0.303, 51.471],
    ],
  },
  {
    id: 'park-richmond',
    nameJa: 'Richmond Park',
    rings: [
      [-0.302, 51.456],
      [-0.256, 51.456],
      [-0.256, 51.428],
      [-0.298, 51.428],
    ],
  },
];
