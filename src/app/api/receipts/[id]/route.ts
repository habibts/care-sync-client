import { sendPrivateFile } from "@/lib/private-file";

/** Downloads the receipt of a payment as a PDF. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return sendPrivateFile(`/payments/${encodeURIComponent((await params).id)}/receipt`);
}
