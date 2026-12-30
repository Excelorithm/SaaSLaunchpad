// Sends push notifications through the OneSignal REST API.
// Uses fetch directly instead of the unmaintained `onesignal-node` package,
// which depended on the deprecated `request` library (GHSA-p8p7-x288-28g6).
// Docs: https://documentation.onesignal.com/reference/push-notification

const ONESIGNAL_API_URL = 'https://api.onesignal.com/notifications?c=push';

type MessageType = {
    tokens: string[];
    notification: {
        title: string,
        body: string,
        imageUrl?: string,
    }
}

export const sendMessage = async (message: MessageType) => {

    let failedTokens: string[] = [];

    const notification = {
        app_id: process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID || '',
        contents: { en: message.notification.body },
        headings: { en: message.notification.title },
        include_subscription_ids: message.tokens,
        chrome_web_icon: message.notification.imageUrl,
    }

    try {
        const response = await fetch(ONESIGNAL_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Key ${process.env.ONESIGNAL_REST_API_KEY || ''}`,
            },
            body: JSON.stringify(notification),
        });
        if (!response.ok) {
            console.error('onesignal error code', response.status);
            console.error('onesignal error body', await response.text());
        }
    } catch (e) {
        console.error('onesignal request failed', e);
    }

    return {
        failedTokens,
    };
}
