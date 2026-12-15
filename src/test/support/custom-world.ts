import { IWorldOptions, setWorldConstructor, World } from "@cucumber/cucumber";
import { AllPagesObject } from "../pages/all-pages-object";
import { APIResponse, BrowserContext, Locator, Page } from "@playwright/test";

export interface CucumberWorldConstructorParams {
    parameters: { [key: string]: string };
}

export interface ICustomWorld extends World {
    page?: Page;
    pagesObj?: AllPagesObject;
    entry?: string;
    totp?: string;
    context?: BrowserContext;
    closedBoards?: Locator;
    apiResponse?: APIResponse;
    boardId?: string;
    listId?: string;
    listName?: string;
    cardId?: string;
    createdBoardIds?: string[];
    createdListIds?: string[];
    createdCardIds?: string[];
}

export class CustomWorld extends World implements ICustomWorld {
    constructor(options: IWorldOptions) {
        super(options);
    }
    entry?: string | undefined;
    totp?: string | undefined;
    context?: BrowserContext | undefined;
    page?: Page | undefined;
    pagesObj?: AllPagesObject | undefined;
    closedBoards?: Locator | undefined;
    apiResponse?: APIResponse | undefined;
    boardId?: string | undefined;
    listId?: string | undefined;
    listName?: string | undefined;
    cardId?: string | undefined;
    createdBoardIds?: string[] | undefined;
    createdListIds?: string[] | undefined;
    createdCardIds?: string[] | undefined;
}

setWorldConstructor(CustomWorld);