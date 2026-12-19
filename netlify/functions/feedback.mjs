import { randomUUID } from "node:crypto";
import { getStore } from "@netlify/blobs";

export const config = { path: "/api/feedback" };

const fieldLengths = { name: 120, email: 254, subject: 200, message: 5000 };

export default async function feedback(request) {
  if (request.method !== "POST") {
    return Response.json(
      { error: "Используйте метод POST" },
      { status: 405, headers: { Allow: "POST" } },
    );
  }

  const contentType = request.headers.get("content-type")?.split(";")[0];
  if (contentType?.trim().toLowerCase() !== "application/json") {
    return Response.json({ error: "Ожидается application/json" }, { status: 415 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "Ожидается объект JSON" }, { status: 400 });
  }

  const fields = {};
  const errors = {};

  for (const [name, maxLength] of Object.entries(fieldLengths)) {
    const value = typeof body[name] === "string" ? body[name].trim() : "";

    if (!value || value.length > maxLength) {
      errors[name] = `Введите от 1 до ${maxLength} символов`;
    } else {
      fields[name] = value;
    }
  }

  if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(fields.email)) {
    errors.email = "Введите корректный email";
  }
  if (body.consent !== true) {
    errors.consent = "Подтвердите согласие на обработку данных";
  }
  if (Object.keys(errors).length > 0) {
    return Response.json(
      { error: "Проверьте поля обращения", fields: errors },
      { status: 400 },
    );
  }

  const id = randomUUID();

  try {
    await getStore("feedback").setJSON(id, {
      ...fields,
      consent: true,
      createdAt: new Date().toISOString(),
    });
  } catch {
    console.error("Не удалось сохранить обращение в Netlify Blobs");
    return Response.json({ error: "Не удалось сохранить обращение" }, { status: 503 });
  }

  return Response.json({ id }, { status: 201 });
}
