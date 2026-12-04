import { createAppBridge, createGameSdkFromConfig, RESULT_RULE_CODES } from 'whack-game-sdk';
import 'whack-game-sdk/styles.css';
import type { Game as PhaserGame } from 'phaser';
import StartGame from './game/main';
import { PK_DURATION_MS } from './game/pkRound';
import type { Game } from './game/scenes/Game';

export async function startWhackLobby (root: HTMLElement)
{
    const appBridge = createAppBridge();
    let phaser: PhaserGame | undefined;
    let scene: Game | undefined;
    let deadline: number | undefined;

    try
    {
        const sdk = await createGameSdkFromConfig({
            root,
            appBridge,
            requireCommunityRoom: true,
            game: {
                async prepare ({ container, payload, signal })
                {
                    const roomId = payload?.chatRoomId;
                    if (typeof roomId !== 'string' || !roomId.trim())
                    {
                        throw new Error('PK 开局缺少 SDK 房间 ID。');
                    }

                    const rules = payload?.resultRules;
                    if (rules?.length !== 1 || rules[0]?.rule_code !== RESULT_RULE_CODES.TIME ||
                        (rules[0].result_direction !== undefined && rules[0].result_direction !== 1))
                    {
                        throw new Error('PK 房间需要配置一项按用时升序结算的 TIME 规则。');
                    }

                    const mount = document.createElement('div');
                    mount.className = 'spot-pk-canvas';
                    container.append(mount);
                    const game = StartGame(mount, roomId);
                    phaser = game;

                    const prepared = await new Promise<Game>((resolve, reject) =>
                    {
                        const cleanup = () =>
                        {
                            window.clearTimeout(loadTimeout);
                            signal.removeEventListener('abort', onAbort);
                            game.events.off('spot-pk-ready', onReady);
                            game.events.off('spot-pk-error', onError);
                        };
                        const onReady = (ready: Game) =>
                        {
                            cleanup();
                            resolve(ready);
                        };
                        const onError = (error: unknown) =>
                        {
                            cleanup();
                            reject(error);
                        };
                        const onAbort = () => onError(signal.reason);
                        const loadTimeout = window.setTimeout(() => onError(new Error('PK 图片加载超时。')), 30_000);
                        game.events.once('spot-pk-ready', onReady);
                        game.events.once('spot-pk-error', onError);
                        signal.addEventListener('abort', onAbort, { once: true });
                    });
                    if (!signal.aborted) scene = prepared;
                },
                start ({ finish, signal })
                {
                    if (!scene) throw new Error('PK 场景未就绪。');

                    const submit = (score: number) =>
                    {
                        if (!signal.aborted)
                        {
                            finish({ scores: [{ type: RESULT_RULE_CODES.TIME, score }] });
                        }
                    };
                    scene.startPk(submit);
                    // The browser deadline also covers Phaser pausing its render loop in the background.
                    deadline = window.setTimeout(() => submit(PK_DURATION_MS), PK_DURATION_MS);
                },
                stop ()
                {
                    window.clearTimeout(deadline);
                    deadline = undefined;
                    phaser?.destroy(true);
                    phaser = undefined;
                    scene = undefined;
                }
            },
            onError: (error, operation) => console.error(`WhackGameSDK: ${operation}`, error)
        });
        sdk.start();

        window.addEventListener('pagehide', event =>
        {
            if (event.persisted) return;
            sdk.destroy();
            appBridge.destroy();
        });
    }
    catch (error)
    {
        appBridge.destroy();
        throw error;
    }
}
