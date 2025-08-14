import { AxiosProgressEvent } from "axios";

export interface ExportOptions {
  sessionId: string | number;
  onProgress?: (progressEvent: AxiosProgressEvent) => void;
}

export interface ExportHistoryItem {
  id: string;
  fileName: string;
  type: "details" | "complete";
  sessionId: string | number;
  timestamp: Date;
  status: "success" | "failed";
}

export interface ExportResult {
  blob: Blob;
  fileName: string;
}