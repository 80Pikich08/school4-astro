import news from "../../dist/data/news.json" with { type: "json" };

const summaries = news.map(({ body, ...summary }) => summary);

export default function handleNews(request) {
    if (request.method !== "GET") {
        return Response.json(
            { error: "Используйте метод GET" },
            { status: 405, headers: { Allow: "GET" } },
        );
    }

    const { pathname } = new URL(request.url);
    const route = pathname.match(
        /^\/(?:api\/news|\.netlify\/functions\/news)(?:\/([^/]+))?\/?$/,
    );

    if (!route) {
        return Response.json({ error: "Маршрут не найден" }, { status: 404 });
    }

    const [, encodedId] = route;

    if (encodedId === undefined) {
        return Response.json(summaries);
    }

    let articleId;
    try {
        articleId = decodeURIComponent(encodedId);
    } catch {
        return Response.json(
            { error: "Некорректный ID новости" },
            { status: 400 },
        );
    }

    const article = news.find((entry) => entry.id === articleId);

    if (!article) {
        return Response.json({ error: "Новость не найдена" }, { status: 404 });
    }

    return Response.json(article);
}
