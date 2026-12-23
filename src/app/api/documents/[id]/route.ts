import { sendPrivateFile } from "@/lib/private-file";

/** Opens a license or the file of a visit. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return sendPrivateFile(`/documents/${encodeURIComponent((await params).id)}`);
}
