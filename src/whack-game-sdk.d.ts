declare module 'whack-game-sdk' {
    interface RoundContext {
        container: HTMLElement;
        payload?: {
            chatRoomId?: unknown;
            resultRules?: { rule_code?: string; result_direction?: number }[];
        };
        signal: AbortSignal;
    }

    export const RESULT_RULE_CODES: { readonly TIME: 'TIME' };

    export function createAppBridge(): { destroy(): void };

    export function createGameSdkFromConfig(options: {
        root: HTMLElement;
        appBridge: ReturnType<typeof createAppBridge>;
        requireCommunityRoom: boolean;
        game: {
            prepare(context: RoundContext): Promise<void>;
            start(context: RoundContext & {
                finish(data: { scores: { type: 'TIME'; score: number }[] }): boolean;
            }): void;
            stop(): void;
        };
        onError(error: unknown, operation: string): void;
    }): Promise<{ start(): void; destroy(): void }>;
}
