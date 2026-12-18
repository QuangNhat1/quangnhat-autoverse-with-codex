export type Vehicle = {
  brand: string;
  model: string;
  specs: [string, string, string, string][];
  paintMaterials: string[];
};
export const car: Vehicle = {
  brand: "McLaren",
  model: "720S",
  paintMaterials: [],
  specs: [
    ["Power", "Công suất", "720", "PS"],
    ["Torque", "Mô-men xoắn", "770", "Nm"],
    ["0–100 km/h", "0–100 km/h", "2.9", "s"],
    ["Top speed", "Tốc độ tối đa", "341", "km/h"],
    ["Engine", "Động cơ", "4.0L", "Twin-Turbo V8"],
  ],
};
export const colors = {
  "Papaya Orange": "#ff8000",
  "Silica White": "#eee",
  "Onyx Black": "#121417",
  "Burton Blue": "#005b98",
  "Vermilion Red": "#cf2821",
  "Satin Silver": "#999fa4",
};
