import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

export const GET: APIRoute = async () => {
    const entries = await getCollection("news");
    entries.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());

    const news = entries.map(({ id, data, body }) => ({
        id,
        title: data.title,
        description: data.description,
        pubDate: data.pubDate.toISOString(),
        image: data.image ?? null,
        url: `/news/${encodeURIComponent(id)}/`,
        body: body ?? "",
    }));

    return Response.json(news);
};
