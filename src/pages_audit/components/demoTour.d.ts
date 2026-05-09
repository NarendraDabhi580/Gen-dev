export interface Popover {
  title: string;
  description: string;
  align?: "start" | "center" | "end";
  side?: "top" | "bottom" | "left" | "right";
}

export interface TourStep {
  element: string;
  popover: Popover;
}

export interface DemoTour {
  DEMO_TOUR: Record<string, TourStep[]>;
}

declare const demoTour: DemoTour;
export default demoTour;
