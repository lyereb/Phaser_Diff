import StartGame from './game/main';

document.addEventListener('DOMContentLoaded', () =>
{
    const params = new URLSearchParams(window.location.search);
    if (!['chat_room_id', 'id', 'group_id', 'game_id'].some(key => params.has(key)))
    {
        StartGame('game-container');
        return;
    }

    const root = document.querySelector<HTMLElement>('#app')!;
    root.replaceChildren();
    void import('./whackLobby').then(({ startWhackLobby }) => startWhackLobby(root)).catch(error =>
    {
        console.error('WhackGameSDK 初始化失败', error);
        const notice = document.createElement('div');
        notice.className = 'pk-startup-error';
        notice.setAttribute('role', 'alert');
        notice.textContent = '无法打开对战大厅，请重新打开房间链接。';
        root.replaceChildren(notice);
    });
});
