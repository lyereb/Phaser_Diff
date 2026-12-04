import { Boot } from './scenes/Boot';
import { GameOver } from './scenes/GameOver';
import { Game as MainGame } from './scenes/Game';
import { AnswerEditor } from './scenes/AnswerEditor';
import { PauseMenu } from './scenes/PauseMenu';
import { LevelClear } from './scenes/LevelClear';
import { MainMenu } from './scenes/MainMenu';
import { Settings } from './scenes/Settings';
import { AUTO, Game, Scale } from 'phaser';
import { Preloader } from './scenes/Preloader';
import { GAME_HEIGHT, GAME_WIDTH } from './layout';

//  Find out more information about the Game Config at:
//  https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config: Phaser.Types.Core.GameConfig = {
    type: AUTO,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    parent: 'game-container',
    backgroundColor: '#028af8',
    disableContextMenu: true,
    scale: {
        mode: Scale.EXPAND,
        autoCenter: Scale.CENTER_BOTH
    },
    scene: [
        Boot,
        Preloader,
        MainMenu,
        Settings,
        AnswerEditor,
        MainGame,
        PauseMenu,
        LevelClear,
        GameOver
    ]
};

const StartGame = (parent: HTMLElement | string, pkRoomId?: string) => {

    const game = new Game({
        ...config,
        parent,
        callbacks: {
            preBoot: instance => instance.registry.set('spotPkRoomId', pkRoomId)
        }
    });

    const refreshScale = () => game.scale.refresh();
    window.visualViewport?.addEventListener('resize', refreshScale);
    game.events.once('destroy', () => window.visualViewport?.removeEventListener('resize', refreshScale));

    return game;

}

export default StartGame;
