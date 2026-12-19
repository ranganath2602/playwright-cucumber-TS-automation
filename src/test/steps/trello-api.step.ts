import { After, AfterAll, BeforeAll, Given, Then, When, setDefaultTimeout } from '@cucumber/cucumber';
import { APIRequestContext, APIResponse, expect, request } from '@playwright/test';
import { ICustomWorld } from '../support/custom-world';
import { key, token, trelloApiHost } from '../utils/constants';

let apiContext: APIRequestContext;

setDefaultTimeout(60000);

function uniqueName(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function authParams(extra: Record<string, string | boolean> = {}): Record<string, string | boolean> {
    return { key, token, ...extra };
}

/**
 * Validates HTTP 200 and JSON content-type, returning the parsed response body.
 */
async function expectJsonOk<T = Record<string, unknown>>(response: APIResponse | undefined): Promise<T> {
    expect(response, 'Expected an API response to be recorded').toBeDefined();
    expect(response!.status()).toBe(200);
    expect(response!.headers()['content-type']).toContain('application/json');
    return (await response!.json()) as T;
}

async function createBoard(world: ICustomWorld, boardName: string): Promise<{ id: string; name: string }> {
    const response = await apiContext.post('/1/boards/', {
        params: authParams({ name: boardName }),
    });
    world.apiResponse = response;
    const body = await expectJsonOk<{ id: string; name: string }>(response);
    world.boardId = body.id;
    world.createdBoardIds = [...(world.createdBoardIds ?? []), body.id];
    return body;
}

async function ensureBoard(world: ICustomWorld): Promise<string> {
    if (world.boardId) {
        return world.boardId;
    }
    const board = await createBoard(world, uniqueName('qa-api-board'));
    return board.id;
}

async function createList(world: ICustomWorld, listName: string): Promise<{ id: string; name: string }> {
    const boardId = await ensureBoard(world);
    const response = await apiContext.post('/1/lists', {
        params: authParams({ idBoard: boardId, name: listName }),
    });
    world.apiResponse = response;
    const body = await expectJsonOk<{ id: string; name: string }>(response);
    world.listId = body.id;
    world.listName = body.name;
    world.createdListIds = [...(world.createdListIds ?? []), body.id];
    return body;
}

async function ensureList(world: ICustomWorld): Promise<string> {
    if (world.listId) {
        return world.listId;
    }
    const list = await createList(world, uniqueName('qa-api-list'));
    return list.id;
}

async function createCard(world: ICustomWorld, cardName: string): Promise<{ id: string; name: string }> {
    const listId = await ensureList(world);
    const response = await apiContext.post('/1/cards', {
        params: authParams({ idList: listId, name: cardName }),
    });
    world.apiResponse = response;
    const body = await expectJsonOk<{ id: string; name: string }>(response);
    world.cardId = body.id;
    world.createdCardIds = [...(world.createdCardIds ?? []), body.id];
    return body;
}

BeforeAll(async () => {
    apiContext = await request.newContext({ baseURL: trelloApiHost });
});

AfterAll(async () => {
    await apiContext?.dispose();
});

After({ tags: '@crud' }, async function (this: ICustomWorld) {
    for (const cardId of this.createdCardIds ?? []) {
        await apiContext.delete(`/1/cards/${cardId}`, { params: authParams() }).catch(() => undefined);
    }
    for (const listId of this.createdListIds ?? []) {
        await apiContext.put(`/1/lists/${listId}/closed`, { params: authParams({ value: true }) }).catch(() => undefined);
    }
    for (const boardId of this.createdBoardIds ?? []) {
        await apiContext.delete(`/1/boards/${boardId}`, { params: authParams() }).catch(() => undefined);
    }
});

// --- Boards ---

Given('I am authorized to manage Trello boards', async function () {
    expect(key, 'TRELLO_API_KEY must be configured').toBeTruthy();
    expect(token, 'TRELLO_API_TOKEN must be configured').toBeTruthy();
});

Given('a Trello board named {string} exists', async function (this: ICustomWorld, boardName: string) {
    await createBoard(this, boardName);
});

When('I create a board named {string}', async function (this: ICustomWorld, boardName: string) {
    await createBoard(this, boardName);
});

When('I rename the board to {string}', async function (this: ICustomWorld, updatedName: string) {
    expect(this.boardId, 'Expected a boardId in scenario context').toBeTruthy();
    this.apiResponse = await apiContext.put(`/1/boards/${this.boardId}`, {
        params: authParams(),
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
        },
        data: { name: updatedName },
    });
});

When('I delete the board', async function (this: ICustomWorld) {
    expect(this.boardId, 'Expected a boardId in scenario context').toBeTruthy();
    this.apiResponse = await apiContext.delete(`/1/boards/${this.boardId}`, {
        params: authParams(),
    });
});

Then('the board {string} should be created successfully', async function (this: ICustomWorld, expectedName: string) {
    const body = await expectJsonOk<{ id: string; name: string }>(this.apiResponse);
    expect(body).toHaveProperty('id');
    expect(body.name).toBe(expectedName);
});

Then('the board should be renamed to {string}', async function (this: ICustomWorld, expectedName: string) {
    const body = await expectJsonOk<{ name: string }>(this.apiResponse);
    expect(body.name).toBe(expectedName);
});

Then('the board should no longer exist', async function (this: ICustomWorld) {
    await expectJsonOk(this.apiResponse);
    const lookupResponse = await apiContext.get(`/1/boards/${this.boardId}`, {
        params: authParams(),
    });
    expect(lookupResponse.status()).toBe(404);
    this.createdBoardIds = (this.createdBoardIds ?? []).filter((id) => id !== this.boardId);
});

// --- Lists ---

Given('an existing Trello board is available', async function (this: ICustomWorld) {
    await ensureBoard(this);
});

Given('the Trello board has at least one existing list', async function (this: ICustomWorld) {
    const boardId = await ensureBoard(this);
    const response = await apiContext.get(`/1/boards/${boardId}/lists`, {
        params: authParams(),
        headers: { Accept: 'application/json' },
    });
    const lists = await expectJsonOk<Array<{ id: string; name: string }>>(response);
    expect(Array.isArray(lists)).toBe(true);
    expect(lists.length).toBeGreaterThan(0);
    this.listId = lists[0].id;
    this.listName = lists[0].name;
});

Given('a list named {string} exists on the board', async function (this: ICustomWorld, listName: string) {
    await createList(this, listName);
});

When('I retrieve the lists on the board', async function (this: ICustomWorld) {
    expect(this.boardId, 'Expected a boardId in scenario context').toBeTruthy();
    this.apiResponse = await apiContext.get(`/1/boards/${this.boardId}/lists`, {
        params: authParams(),
        headers: { Accept: 'application/json' },
    });
});

When('I retrieve the details of that list', async function (this: ICustomWorld) {
    expect(this.listId, 'Expected a listId in scenario context').toBeTruthy();
    this.apiResponse = await apiContext.get(`/1/lists/${this.listId}`, {
        params: authParams(),
        headers: { Accept: 'application/json' },
    });
});

When('I create a list named {string} on the board', async function (this: ICustomWorld, listName: string) {
    await createList(this, listName);
});

When('I rename the list to {string}', async function (this: ICustomWorld, updatedName: string) {
    expect(this.listId, 'Expected a listId in scenario context').toBeTruthy();
    this.apiResponse = await apiContext.put(`/1/lists/${this.listId}`, {
        params: authParams({ name: updatedName }),
    });
});

When('I archive the list', async function (this: ICustomWorld) {
    expect(this.listId, 'Expected a listId in scenario context').toBeTruthy();
    this.apiResponse = await apiContext.put(`/1/lists/${this.listId}/closed`, {
        params: authParams({ value: true }),
    });
});

Then('the board should return valid lists with identifiers and names', async function (this: ICustomWorld) {
    const lists = await expectJsonOk<Array<{ id: string; name: string }>>(this.apiResponse);
    expect(lists).toBeInstanceOf(Array);
    expect(lists.length).toBeGreaterThan(0);

    for (const list of lists) {
        expect(list).toHaveProperty('id');
        expect(typeof list.id).toBe('string');
        expect(list.id.length).toBeGreaterThan(5);
        expect(list).toHaveProperty('name');
        expect(typeof list.name).toBe('string');
        expect(list.name.length).toBeGreaterThan(1);
    }
});

Then('the retrieved list details should match the requested list', async function (this: ICustomWorld) {
    const list = await expectJsonOk<{ id: string; name: string }>(this.apiResponse);
    expect(list.id).toBe(this.listId);
    expect(list.name).toBe(this.listName);
});

Then('the list {string} should be created successfully', async function (this: ICustomWorld, expectedName: string) {
    const list = await expectJsonOk<{ id: string; name: string }>(this.apiResponse);
    expect(list).toHaveProperty('id');
    expect(list).toHaveProperty('name', expectedName);
});

Then('the list should be renamed to {string}', async function (this: ICustomWorld, expectedName: string) {
    const list = await expectJsonOk<{ id: string; name: string }>(this.apiResponse);
    expect(list).toHaveProperty('id');
    expect(list).toHaveProperty('name', expectedName);
});

Then('the list should be marked as archived', async function (this: ICustomWorld) {
    const list = await expectJsonOk<{ id: string; closed: boolean }>(this.apiResponse);
    expect(list.id).toBe(this.listId);
    expect(list.closed).toBe(true);
    this.createdListIds = (this.createdListIds ?? []).filter((id) => id !== this.listId);
});

// --- Cards ---

Given('an existing Trello list is available', async function (this: ICustomWorld) {
    await ensureList(this);
});

Given('a card named {string} exists in the list', async function (this: ICustomWorld, cardName: string) {
    await createCard(this, cardName);
});

When('I create a card named {string} in the list', async function (this: ICustomWorld, cardName: string) {
    await createCard(this, cardName);
});

When('I retrieve the card details', async function (this: ICustomWorld) {
    expect(this.cardId, 'Expected a cardId in scenario context').toBeTruthy();
    this.apiResponse = await apiContext.get(`/1/cards/${this.cardId}`, {
        params: authParams(),
        headers: { Accept: 'application/json' },
    });
});

When('I rename the card to {string}', async function (this: ICustomWorld, updatedName: string) {
    expect(this.cardId, 'Expected a cardId in scenario context').toBeTruthy();
    this.apiResponse = await apiContext.put(`/1/cards/${this.cardId}`, {
        params: authParams({ name: updatedName }),
        headers: { Accept: 'application/json' },
    });
});

When('I delete the card', async function (this: ICustomWorld) {
    expect(this.cardId, 'Expected a cardId in scenario context').toBeTruthy();
    this.apiResponse = await apiContext.delete(`/1/cards/${this.cardId}`, {
        params: authParams(),
    });
});

Then('the card {string} should be created successfully', async function (this: ICustomWorld, expectedName: string) {
    const card = await expectJsonOk<{ id: string; name: string }>(this.apiResponse);
    expect(card).toHaveProperty('id');
    expect(card).toHaveProperty('name', expectedName);
});

Then('the retrieved card should have the name {string}', async function (this: ICustomWorld, expectedName: string) {
    const card = await expectJsonOk<{ id: string; name: string }>(this.apiResponse);
    expect(card).toHaveProperty('id', this.cardId);
    expect(card).toHaveProperty('name', expectedName);
});

Then('the card should be renamed to {string}', async function (this: ICustomWorld, expectedName: string) {
    const card = await expectJsonOk<{ id: string; name: string }>(this.apiResponse);
    expect(card).toHaveProperty('id', this.cardId);
    expect(card).toHaveProperty('name', expectedName);
});

Then('the card should no longer exist', async function (this: ICustomWorld) {
    await expectJsonOk(this.apiResponse);
    const lookupResponse = await apiContext.get(`/1/cards/${this.cardId}`, {
        params: authParams(),
    });
    expect(lookupResponse.status()).toBe(404);
    this.createdCardIds = (this.createdCardIds ?? []).filter((id) => id !== this.cardId);
});
