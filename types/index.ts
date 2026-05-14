export interface Hook {
  id: string;
  content: string;
  style: string;
  score: number;
  reason: string;
}

export interface GenerateRequest {
  topic: string;
  platforms: string[];
  contentType: string;
}

export interface GenerateResponse {
  hooks: Hook[];
  generatedAt: string;
}

export interface HistoryItem {
  id: string;
  topic: string;
  platforms: string[];
  contentType: string;
  hooks: Hook[];
  createdAt: string;
}

export type Platform = "小红书" | "抖音" | "B站" | "YouTube" | "X";
export type ContentType = "视频" | "图文" | "产品广告" | "教程" | "观点帖";

export const PLATFORMS: Platform[] = ["小红书", "抖音", "B站", "YouTube", "X"];
export const CONTENT_TYPES: ContentType[] = ["视频", "图文", "产品广告", "教程", "观点帖"];
