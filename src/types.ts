export interface BalloonColor {
  bg: string;
  text: string;
  shadow: string;
}

export interface Particle {
  id: string;
  type: 'snowflake' | 'balloon';
  left: number; // percentage horizontal position (0-100)
  size: number; // size in pixels
  duration: number; // animation travel speed in seconds
  sway: number; // maximum horizontal drift sway factor
  color?: BalloonColor; // specialized color configuration for balloons
  createdAt: number;
}

export interface SimulationStats {
  totalSnowclicks: number;
  totalBalloonclicks: number;
  snowflakesSpawned: number;
  balloonsSpawned: number;
}
