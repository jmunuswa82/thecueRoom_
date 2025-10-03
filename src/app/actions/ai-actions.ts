
'use server';

import { personalizeNews, PersonalizeNewsInput, NewsHighlight } from "@/ai/flows/personalize-news-flow";
import { FeedItem } from "../components/HomeClient";

// A type guard to check if an object is a FeedItem
function isFeedItem(item: any): item is FeedItem {
    return (
        typeof item.title === 'string' &&
        typeof item.url === 'string' &&
        typeof item.summary === 'string' &&
        typeof item.source === 'string' &&
        Array.isArray(item.tags)
    );
}

// The input for the server action can be more flexible
interface ActionPersonalizeNewsInput {
    articles: (FeedItem | {title: string, url: string, summary: string, source: string, tags: string[]})[];
    userInterests: string[];
}


export async function personalizeNewsForUser(input: ActionPersonalizeNewsInput): Promise<NewsHighlight[]> {

    const validArticles = input.articles.map(article => {
        // Here you can add more robust validation or transformation if needed
        return {
            title: article.title,
            url: article.url,
            summary: article.summary,
            source: article.source,
            tags: article.tags,
        };
    });
    
    const flowInput: PersonalizeNewsInput = {
        articles: validArticles,
        userInterests: input.userInterests,
    }

    return await personalizeNews(flowInput);
}
