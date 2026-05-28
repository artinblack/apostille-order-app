export async function POST(req: Request) {
  const formData = await req.formData();
  const res = await fetch(process.env.N8N_WEBHOOK_URL!, {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  return Response.json(data);
}
