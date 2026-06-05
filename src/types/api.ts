export interface GenerateRequest {
  prompt: string;
  style: string;
  ratio: string;
}

export interface GenerateResponse {
  imageUrl?: string;
  error?: string;
}
