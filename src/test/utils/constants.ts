import dotenv from "dotenv";
dotenv.config({});

export const key = process.env.TRELLO_API_KEY ?? "";
export const token = process.env.TRELLO_API_TOKEN ?? "";
export const trelloApiHost = "https://api.trello.com";
export const trelloUIHost = "https://trello.com";
export const trelloLoginEmail = process.env.TRELLO_LOGIN_EMAIL ?? "";
export const trelloLoginPassword = process.env.TRELLO_LOGIN_PASSWORD ?? "";
export const trello2FASetupKey = process.env.TRELLO_2FA_SETUP_KEY ?? "";
