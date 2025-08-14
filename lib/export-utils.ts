export function getFileNameFromResponse(response: any): string | null {
  const contentDisposition = response.headers["content-disposition"];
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