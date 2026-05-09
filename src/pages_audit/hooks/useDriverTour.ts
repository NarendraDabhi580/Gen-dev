import { useRef, useCallback, useEffect, useState } from "react";
import { driver, DriveStep } from "driver.js";
import { t } from "i18next";
import demoTour from "../demoTour.json";

export type PopoverAlign = "start" | "center" | "end";
export type PopoverSide = "top" | "bottom" | "left" | "right";

export interface Popover {
  title: string;
  description: string;
  align?: PopoverAlign;
  side?: PopoverSide;
}

export interface TourStep {
  element: string;
  popover: Popover;
}
interface UseDriverTourOptions {
  steps: Record<string, any[]>;
  currentPath: string;
  config?: {
    showProgress?: boolean;
    animate?: boolean;
    disableActiveInteraction?: boolean;
  };
}

const validAligns: PopoverAlign[] = ["start", "center", "end"];
const validSides: PopoverSide[] = ["top", "bottom", "left", "right"];

export const useDriverTour = ({
  steps,
  currentPath,
  config = {},
}: UseDriverTourOptions) => {
  const driverRef = useRef<any>(null);
  const [driverSteps, setDriverSteps] = useState<any>(null);

  useEffect(() => {
    setDriverSteps(demoTour?.DEMO_TOUR ?? null);
  }, []);

  useEffect(() => {
    return () => {
      if (driverRef.current) {
        driverRef.current.destroy();
      }
    };
  }, []);
  const getDriver = useCallback(() => {
    if (!driverRef.current) {
      driverRef.current = driver({
        showProgress: true,
        animate: true,
        disableActiveInteraction: true,
        ...config,
      });
    }
    return driverRef.current;
  }, [config]);

  const startTour = useCallback(() => {
    const rawSteps = steps?.[currentPath];
    if (!rawSteps || rawSteps.length === 0) return;

    const driverInstance = getDriver();
    if (driverInstance.isActive?.()) {
      driverInstance.destroy();
    }

    const validSteps: DriveStep[] = rawSteps
      .map((step): DriveStep | null => {
        const align =
          step.popover.align && validAligns.includes(step.popover.align as any)
            ? (step.popover.align as PopoverAlign)
            : undefined;

        const side =
          step.popover.side && validSides.includes(step.popover.side as any)
            ? (step.popover.side as PopoverSide)
            : undefined;

        return {
          element: step.element,
          popover: {
            title: t(step.popover.title),
            description: t(step.popover.description),
            align,
            side,
          },
        };
      })
      .filter((step): step is DriveStep => {
        try {
          return (
            step !== null && Boolean(document.querySelector(`${step.element}`))
          );
        } catch {
          return false;
        }
      });

    if (validSteps.length === 0) return;

    driverInstance.setSteps(validSteps);
    driverInstance.drive();
  }, [currentPath, steps, getDriver]);

  useEffect(() => {
    return () => {
      driverRef.current?.destroy();
      driverRef.current = null;
    };
  }, []);

  const hasTour = !!steps?.[currentPath]?.length;

  return { startTour, hasTour, driverSteps };
};
