import * as WebBrowser from 'expo-web-browser';

const WEB = 'https://holy365-front.vercel.app';

export const LINKS = {
  privacy: `${WEB}/app/privacy`,
  terms: `${WEB}/app/terms`,
  support: `${WEB}/app/support`,
};

/** Opens a page in the in-app browser (stays inside the app) */
export const openLink = (url: string) => WebBrowser.openBrowserAsync(url);
