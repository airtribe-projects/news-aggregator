
const mockNewsResponse = {
    status: 'ok',
    totalResults: 2,
    articles: [
        {
            source: {
                name: 'Tech News'
            },
            author: 'John Doe',
            title: 'Latest Technology Updates',
            description: 'Latest updates from the technology industry.',
            content: 'Technology news content.',
            url: 'https://example.com/technology',
            urlToImage: 'https://example.com/technology.jpg',
            publishedAt: '2026-12-19T08:00:00Z'
        },
        {
            source: {
                name: 'World News'
            },
            author: 'Jane Doe',
            title: 'Latest World News',
            description: 'Important news from around the world.',
            content: 'World news content.',
            url: 'https://example.com/world',
            urlToImage: 'https://example.com/world.jpg',
            publishedAt: '2026-12-19T09:00:00Z'
        }
    ]
};

const mockFetch = async () => {
    return {
        ok: true,
        status: 200,
        json: async () => mockNewsResponse
    };
};

module.exports = {
    mockFetch,
    mockNewsResponse
};
