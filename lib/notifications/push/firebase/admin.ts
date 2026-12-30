import { cert, getApp, initializeApp, type App } from "firebase-admin/app";
import { getMessaging as getAdminMessaging, type MulticastMessage } from "firebase-admin/messaging";

// Initialise lazily so the app can build and run without Firebase credentials
// when push notifications are disabled or use another provider.
export const getFirebaseAdminApp = (): App => {
    try {
        return getApp();
    } catch (error) {
        return initializeApp({
            credential: cert({
                projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
                clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
                privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY,
            }),
        });
    }
};

export const getMessaging = () => getAdminMessaging(getFirebaseAdminApp());

export const sendMessage = async (message: MulticastMessage) => {
    const response = await getMessaging().sendEachForMulticast(message);
    const failedTokens: string[] = [];
    if (response.failureCount > 0) {
        response.responses.forEach((resp, idx) => {
            if (!resp.success) {
                failedTokens.push(message.tokens[idx]);
            }
        });
    }
    return {
        failedTokens,
    };
}
