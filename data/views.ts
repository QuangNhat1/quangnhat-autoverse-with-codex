import type { Point } from "./car";
export const views: { name: [string, string]; dir: Point; width: number }[] = [
  { name: ["Front ¾", "Chéo trước"], dir: [1, 0.35, 0.94], width: 4.95 },
  { name: ["Front", "Trước"], dir: [0, 0.16, 1], width: 3.7 },
  { name: ["Side", "Ngang"], dir: [1, 0.13, 0], width: 5.3 },
  { name: ["Rear", "Sau"], dir: [0, 0.17, -1], width: 3.7 },
  { name: ["Rear ¾", "Chéo sau"], dir: [1, 0.33, -0.96], width: 4.9 },
  { name: ["Top", "Trên cao"], dir: [0.001, 1, 0], width: 5.4 },
];
