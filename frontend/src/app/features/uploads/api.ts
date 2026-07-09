export type UploadResult = {
  url: string;
  original_filename: string;
  content_type: string;
  size: number;
};

export async function uploadImage(file: File): Promise<UploadResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/uploads/image", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    let details: unknown = null;
    try {
      details = await response.json();
    } catch {
      details = null;
    }

    throw new Error(`Upload failed: ${response.status} ${JSON.stringify(details)}`);
  }

  return response.json() as Promise<UploadResult>;
}
