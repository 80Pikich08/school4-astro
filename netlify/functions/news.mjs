import news from "../../dist/data/news.json" with { type: "json" };

const summaries = news.map(({ body, ...summary }) => summary);

export default function handleNews(request) {
    if (request.method !== "GET") {
        return Response.json(
            { error: "Используйте метод GET" },
            { status: 405, headers: { Allow: "GET" } },
        );
    }

    const articleId = new URL(request.url).searchParams.get("id");

    if (articleId === null) {
        return Response.json(summaries);
    }

    const article = news.find((entry) => entry.id === articleId);

    if (!article) {
        return Response.json({ error: "Новость не найдена" }, { status: 404 });
    }

    return Response.json(article);
}
