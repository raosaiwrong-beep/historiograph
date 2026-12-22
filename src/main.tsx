import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { openStorage } from './storage/adapter';
import { Store } from './storage/store';
import { App } from './ui/App';
import { applyRememberedTheme, MessageProvider, PreferenceProvider, StoreProvider } from './ui/state';
import './ui/styles/fonts.css';
import './ui/styles/app.css';

applyRememberedTheme();
const store = new Store(await openStorage());
await store.init();
createRoot(document.getElementById('root')!).render(
  <StrictMode><StoreProvider store={store}><MessageProvider><PreferenceProvider><App /></PreferenceProvider></MessageProvider></StoreProvider></StrictMode>,
);
