import type { CraftId } from './crafts';
export type V3 = [number, number, number];
/** Where the camera looks from. Distances are worked out from the size of what is framed, so a pose holds on any screen. */
export type Pose = {
  dir: V3; part?: string | string[]; at?: V3; fit?: number;
  /** moves the subject across the frame, as a fraction of its width and height */ shift?: [number, number];
  /** the share of the frame the subject may fill */ area?: [number, number];
  /** used instead on narrow screens */ m?: Partial<Omit<Pose, 'm'>>;
};
export type Light = { key: V3; keyColor: string; keyPower: number; rim: V3; rimColor: string; rimPower: number; env: number; exposure: number };
export type Spot = { id: string; part?: string | string[]; at?: V3 };
export type StageApi = { zoom: (f: number) => void; reset: () => void; turn: (x: number, y: number) => void };
export type StageProps = {
  craft: CraftId; light: Light; poses: Pose[]; orient?: V3; lite?: boolean;
  /** scripted: the camera follows `progress` through the poses. Without it the visitor is in control. */
  progress?: { current: number }; focus?: Pose | null; active?: string | null; spots?: Spot[]; spotEls?: { current: Record<string, HTMLElement | null> };
  parts?: Record<string, string[]>; spin?: boolean; wheel?: boolean; touch?: 'page' | 'free';
  onHover?: (id: string | null) => void; onPick?: (id: string | null) => void; onProgress?: (n: number) => void; onReady?: () => void; api?: { current: StageApi | null };
};
