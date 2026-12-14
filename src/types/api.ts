export type HttpMethod = "GET" | "POST";

export type ApiCategory = "Downloader" | "AI" | "Developer Tools" | "System";

export interface EndpointParam {
  name: string;
  type: "string" | "number" | "select";
  required: boolean;
  defaultValue?: string;
  placeholder?: string;
  options?: string[];
  description: string;
}

export interface EndpointConfig {
  id: string;
  category: ApiCategory;
  method: HttpMethod;
  path: string;
  title: string;
  description: string;
  params: EndpointParam[];
  exampleQuery?: string;
}

export interface DownloadOption {
  quality: string;
  format: string;
  type: "video" | "audio" | "image";
  url: string;
}

export interface AioResponse {
  status: boolean;
  service: string;
  source_url: string;
  resolved_url?: string;
  platform: string;
  media_type?: string;
  title?: string;
  author?: {
    name: string;
    username: string;
    avatar?: string;
  };
  thumbnail?: string;
  duration?: number;
  stats?: {
    plays: number;
    likes: number;
    comments: number;
    shares: number;
  };
  downloads?: DownloadOption[];
  message?: string;
}
