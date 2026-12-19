import { AfterAll, Before, After, BeforeAll, setDefaultTimeout, Status, ITestCaseHookParameter } from '@cucumber/cucumber';
import { chromium, Browser, BrowserContext } from 'playwright';
import { ICustomWorld } from './custom-world';
import { cleanupBrowsers } from '../utils/helpers';
import { AllPagesObject } from '../pages/all-pages-object';
import { LoginPage } from '../pages/login.page';
import { join } from 'path';
import { mkdirSync, existsSync } from 'fs';

setDefaultTimeout(60 * 1000);

const browserInstances: Browser[] = [];
const AUTH_STATE_PATH = 'auth-state.json';
const TRACE_DIR = 'test-results';
const TRACE_OPTIONS = {
    screenshots: true,
    snapshots: true,
    sources: true,
};

function buildArtifactPath(dir: string, name: string, suffix: string): string {
    mkdirSync(dir, { recursive: true });
    const safeName = name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    return join(dir, `${safeName}_${Date.now()}${suffix}`);
}

/**
 * Stops Playwright tracing on the given context, saving the trace zip to `test-results/` on failure.
 */
async function stopAndSaveTrace(context: BrowserContext, name: string, shouldSave: boolean): Promise<void> {
    if (!shouldSave) {
        await context.tracing.stop();
        return;
    }
    const tracePath = buildArtifactPath(TRACE_DIR, name, '_trace.zip');
    await context.tracing.stop({ path: tracePath });
    console.log(`🎬 Trace saved: ${tracePath}`);
}

BeforeAll({ timeout: 120 * 1000 }, async function () {
    const browser = await chromium.launch({ headless: process.env.HEADLESS !== 'false' });
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    await context.tracing.start(TRACE_OPTIONS);
    const page = await context.newPage();

    try {
        const loginPage = new LoginPage(page, context);
        await loginPage.loginToTrelloAccount();

        await context.storageState({ path: AUTH_STATE_PATH });
        await stopAndSaveTrace(context, 'before_all_login', false);
    } catch (err) {
        try {
            await stopAndSaveTrace(context, 'before_all_login', true);
        } catch (traceErr) {
            console.error('Failed to save BeforeAll trace:', traceErr);
        }
        throw err;
    } finally {
        await browser.close();
    }
});

Before(async function (this: ICustomWorld) {
    const newBrowser = await chromium.launch({ headless: process.env.HEADLESS !== 'false' });
    browserInstances.push(newBrowser);

    this.context = await newBrowser.newContext({
        viewport: { width: 1920, height: 1080 },
        ...(existsSync(AUTH_STATE_PATH) ? { storageState: AUTH_STATE_PATH } : {})
    });
    await this.context.tracing.start(TRACE_OPTIONS);
    this.page = await this.context.newPage();
    this.pagesObj = new AllPagesObject(this.page, this.page.context());
});

After(async function (this: ICustomWorld, { result, pickle }: ITestCaseHookParameter) {
    const isFailed = result?.status === Status.FAILED;

    if (this.context) {
        try {
            await stopAndSaveTrace(this.context, pickle.name, isFailed);
        } catch (err) {
            console.error('Failed to handle trace:', err);
        }
    }

    if (isFailed && this.page) {
        try {
            const path = buildArtifactPath('screenshots', pickle.name, '.png');
            await this.page.screenshot({ path, fullPage: true });
            console.log(`📸 Screenshot saved: ${path}`);
        } catch (err) {
            console.error('Failed to capture screenshot:', err);
        }
    }
    const browser = this.context?.browser() ?? this.page?.context().browser();
    if (browser) {
        await browser.close();
        const idx = browserInstances.indexOf(browser);
        if (idx !== -1) browserInstances.splice(idx, 1);
    }
});

AfterAll(async () => {
    await cleanupBrowsers(browserInstances);
});
