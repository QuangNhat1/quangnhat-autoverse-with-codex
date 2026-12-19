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
  previous: Record<string, string>;
  wheelPivots: string[];
  materials: {
    paint: string[];
    rims: string;
    calipers: string;
    headlights: string;
    tails: string;
    signals: string;
  };
  points: Focus[];
  wheelCenters: Point[];
};
export const car: Vehicle = {
  brand: "McLaren",
  model: "720S",
  assets: {
    low: "caf341fb6147ab65ad106fe26a7fa3e48cbb74567c1c22069bcb6260797ac74f",
    medium: "073cec29a3c3e1581776721054b6179752f2847d00c9873f1119d8601cff010d",
    high: "6dfabd7ec3c49a5a656e2661a9db369ad7876c3999f253b38e4ad82d4bad150d",
    ultra: "2f2b7966949b87fc198370460a5bfa57bff7e3f0674e85b08a711bb5134638b1",
  },
  previous: {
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
    signals: "AV_side_indicators",
  },
  wheelPivots: [
    "PivotFrontLeft",
    "PivotFrontRight",
    "PivotRearLeft",
    "PivotRearRight",
  ],
  wheelCenters: [
    [0.76293, 0, 1.09195],
    [-0.76293, 0, 1.09195],
    [0.77551, 0, -1.33191],
    [-0.77551, 0, -1.33191],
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
    {
      name: ["Nose badge", "Logo đầu xe"],
      point: [0, 0.516, 1.976],
      direction: [0, 1.35, 0.86],
      description: [
        "The nose badge uses the artwork embedded in the Blender scene. It keeps its own finish when you change the body color.",
        "Logo trên nắp trước dùng ảnh nhúng trong tệp Blender và giữ màu riêng khi đổi sơn xe.",
      ],
    },
    {
      name: ["Rear plate", "Biển sau"],
      point: [0.0008, 0.5337, -2.057],
      direction: [0, 0.14, -1],
      description: [
        "The lettering on the rear plate comes from the original studio artwork.",
        "Dòng chữ trên biển sau được lấy từ ảnh gốc của studio trong tệp Blender.",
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
  rims: "#e5e0d5",
  calipers: "#bf5d13",
  wheelAngle: 0,
  signals: false,
  headlights: false,
  tails: false,
};
export type Settings = typeof defaults;

export const sourcePaint = {
  paint: "#bf5d13",
  finish: "source",
  rims: defaults.rims,
  calipers: defaults.calipers,
};
export const lighting = {
  studio: { url: "/studio.exr", name: "Studio", intensity: 1, rotation: -0.35 },
  market: {
    url: "/models/v4-market.hdr",
    name: "Leadenhall",
    intensity: 0.82,
    rotation: 0.7,
  },
  esplanade: {
    url: "/models/v4-esplanade.hdr",
    name: "Esplanade",
    intensity: 0.58,
    rotation: 2.5,
  },
};
export type Light = keyof typeof lighting;
