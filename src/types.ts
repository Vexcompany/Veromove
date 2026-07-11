export interface Movie {
  no?: number;
  title: string;
  url: string;
  image: string;
  year?: string;
  genre?: string;
}

export interface MovieDetail {
  title: string;
  synopsis: string;
  year: string;
  genre: string;
  image: string;
  url: string;
  rating?: string;
  duration?: string;
  director?: string;
  cast?: string;
}

export interface StreamServer {
  provider: string;
  url: string;
  quality?: string;
}

export interface StreamResponse {
  creator?: string;
  success: boolean;
  project?: string;
  streaming?: StreamServer[] | string;
}

export interface Comment {
  id: string;
  author: string;
  avatar: string;
  content: string;
  timestamp: string;
  rating: number;
}
