export function getFileNameFromResponse(response: unknown): string | null {
  const contentDisposition = (response as { headers?: { "content-disposition"?: string } })?.headers?.["content-disposition"];
  if (!contentDisposition) return null;

  const filenameMatch = contentDisposition.match(/filename="(.+)"/);
  return filenameMatch ? filenameMatch[1] : null;
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}