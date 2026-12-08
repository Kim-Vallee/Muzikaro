const STORAGE_KEY = 'muzikaro:flash';

export type FlashMessage = {
    message: string,
    type: "success" | "warning" | "error",
}

export function setFlash(message: FlashMessage) {
    const messages = JSON.parse(
        sessionStorage.getItem(STORAGE_KEY) ?? '[]'
    );

    messages.push(message);

    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
}

export function getFlash(): FlashMessage[] {
    const messages = JSON.parse(
        sessionStorage.getItem(STORAGE_KEY) ?? '[]'
    );
    
    sessionStorage.removeItem(STORAGE_KEY);

    return messages;
}