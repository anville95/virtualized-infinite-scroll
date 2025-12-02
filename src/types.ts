export type Duration = "short" | "long" | number;
export type Direction = "top-to-bottom" | "bottom-to-top" | "left-to-right" | "right-to-left";
export type StartPositionAnimationFunction = {
  (duration: Duration, direction?: Direction): void,
  (direction?: Direction): void,
  (probablyDurationOrDirection?: Duration | Direction, probablyDirection?: Direction): void
}
export type Position = {
  top?: number,
  bottom?: number,
  left?: number,
  right?: number
}
export type ShowSlidingToastFunction = {
  (text: string, duration: Duration, direction?: Direction): void,
  (text: string, direction?: Direction): void,
  (text: string, probablyDurationOrDirection?: Direction | Duration, probablyDirection?: Direction): void
}

export type StartOpacityAnimationFunction = (duration?: "short" | "long" | number) => void;
export type CancelAnimationFunction = () => void;
export type ShowOpacityToastFunction = (text: string, duration?: "short" | "long" | number) => void;