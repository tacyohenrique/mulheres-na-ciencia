export type TourStage = {
  kind: string;
  seconds: number;
  scientist?: string;
  section?: string;
  game?: string;
  controls?: string[];
  includeAda?: boolean;
};
export type TourPlan = { version: 1; minutes: number; stages: TourStage[] };
export const games: string[];
export const sections: string[];
export const tourControls: string[];
export const stageCatalog: Record<
  string,
  { title: string; notes: string[]; target: string }
>;
export function presetTour(minutes?: number): TourPlan;
export function validateTour(plan: unknown, slugs: string[]): TourPlan | null;
export function stageActions(
  stage: TourStage,
  minutes: number,
  slugs: string[],
): { action: string; value?: string }[];
export function contextualHelp(view: {
  tour?: { status: string };
  game?: string;
  controls?: string[];
  page?: string;
  selectedScientist?: string;
}): string[];
export function scheduleTour(
  minutes: number,
  stages: Omit<TourStage, "seconds">[],
  slugs: string[],
): TourPlan | null;
