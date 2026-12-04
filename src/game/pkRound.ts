export const PK_DURATION_MS = 120_000;
export const PK_GROUP_COUNT = 3;
export const PK_WRONG_CLICK_COOLDOWN_MS = 3_000;

export function shuffle<T> (list: readonly T[], random = Math.random)
{
    const copy = list.slice();
    for (let index = copy.length - 1; index > 0; index--)
    {
        const swap = Math.floor(random() * (index + 1));
        [copy[index], copy[swap]] = [copy[swap], copy[index]];
    }
    return copy;
}

export function pickPkLevels<T extends { id: number }> (levels: readonly T[], roomId: string)
{
    if (levels.length < PK_GROUP_COUNT || levels.some(level => !Number.isSafeInteger(level.id)) ||
        new Set(levels.map(level => level.id)).size !== levels.length)
    {
        throw new Error('PK 题库至少需要三组有效且编号不同的图片。');
    }

    // Hash the whole SDK room ID, including prefixes and digits beyond JS number precision.
    let seed = 0x811c9dc5;
    for (const byte of new TextEncoder().encode(roomId))
    {
        seed = Math.imul(seed ^ byte, 0x01000193);
    }

    const random = () =>
    {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 0x100000000;
    };
    const ordered = [...levels].sort((left, right) => left.id - right.id);
    return shuffle(ordered, random).slice(0, PK_GROUP_COUNT);
}
