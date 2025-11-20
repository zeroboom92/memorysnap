export interface Point {
  x: number;
  y: number;
}

export interface PhotoData {
  id: string;
  timestamp: number;
  imageData: string; // Base64
  rotation: number;
  x: number;
  y: number;
  caption?: string;
  isPinned: boolean; // New property to track if it's on the board
}

export interface CameraDimensions {
  width: number;
  height: number;
}