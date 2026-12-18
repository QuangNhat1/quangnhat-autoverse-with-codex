export type Point = [number, number, number];
export type Focus = {
  name: [string, string];
  point: Point;
  direction: Point;
  description: [string, string];
};
export type Vehicle = {
  brand: string;
  model: string;
  specs: [string, string, string, string][];
  assets: Record<string, string>;
  materials: {
    paint: string[];
    rims: string;
    calipers: string;
    headlights: string;
    tails: string;
  };
  points: Focus[];
  wheelCenters: Point[];
};
export const car: Vehicle = {
  brand: "McLaren",
  model: "720S",
  assets: {
    low: "1f6c75f87d427d0177f60417d8c1e45e085b1e4520a493d384ecc08c65d5270e",
    high: "df6ce3dd341c97a0e8e946e71d846df1bfd9b5756aa141636e4dc89869df756a",
    medium: "37d4eaa085da0ac86040a53812ad7a74e189ff0e4e975a51a0307f5ac50f86bf",
    ultra: "947a354ddba04ba1357b2cea26326e9ff57d037b246e8dd376733a645d83c79b",
  },
  materials: {
    paint: ["AV_BodyPaint", "AV_MirrorStems"],
    rims: "AV_Rims",
    calipers: "AV_Calipers",
    headlights: "AV_headights.emissions",
    tails: "AV_backights.emissions",
  },
  wheelCenters: [
    [0.78, 0, 1.09],
    [-0.78, 0, 1.09],
    [0.78, 0, -1.329],
    [-0.78, 0, -1.329],
  ],
  points: [
    {
      name: ["Headlight", "Đèn trước"],
      point: [0.5931, 0.5048, 1.6918],
      direction: [0.58, 0.32, 1],
      description: [
        "The light strip sits inside the recessed front air intake.",
        "Dải đèn nằm trong hốc hút gió ở đầu xe.",
      ],
    },
    {
      name: ["Front wheel", "Bánh trước"],
      point: [0.8508, 0.3289, 1.0908],
      direction: [1, 0.19, 0.32],
      description: [
        "Look through the spokes to see the brake disc and caliper. Each has its own finish.",
        "Nhìn qua các nan mâm để thấy đĩa và cùm phanh. Mỗi bộ phận có vật liệu riêng.",
      ],
    },
    {
      name: ["Brake caliper", "Cùm phanh"],
      point: [0.8486, 0.3276, 0.9289],
      direction: [1, 0.08, -0.06],
      description: [
        "The fixed caliper is visible behind the front rim. Change its color in Configurator.",
        "Cùm phanh nằm sau mâm trước. Bạn có thể đổi màu trong mục Tùy chỉnh.",
      ],
    },
    {
      name: ["Mirror", "Gương bên"],
      point: [0.8998, 0.8639, 0.5014],
      direction: [0.8, 0.24, -1],
      description: [
        "The body-colored stalk holds a contrasting dark mirror housing.",
        "Chân gương cùng màu thân xe, tương phản với vỏ gương tối màu.",
      ],
    },
    {
      name: ["Tail light", "Đèn sau"],
      point: [0.5875, 0.7717, -1.8211],
      direction: [0.5, 0.3, -1],
      description: [
        "A slim rear lamp follows the curve above the open grille.",
        "Dải đèn hậu mảnh chạy theo đường cong phía trên lưới tản nhiệt sau.",
      ],
    },
  ],
  specs: [
    ["Power", "Công suất", "720", "PS"],
    ["Torque", "Mô-men xoắn", "770", "Nm"],
    ["0–100 km/h", "0–100 km/h", "2.9", "s"],
    ["Top speed", "Tốc độ tối đa", "341", "km/h"],
    ["Engine", "Động cơ", "4.0L", "Twin-Turbo V8"],
  ],
};
export const colors = {
  "Papaya Orange": "#ff7307",
  "Silica White": "#f4f5f7",
  "Onyx Black": "#16171c",
  "Burton Blue": "#0679c5",
  "Vermilion Red": "#d41917",
  "Satin Silver": "#a5aab4",
};
export const defaults = {
  paint: colors["Papaya Orange"],
  finish: "gloss",
  rims: "#a1a3a7",
  calipers: "#fa4214",
  headlights: false,
  tails: false,
};
export type Settings = typeof defaults;
