import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';

const app = mount(App, {
  target: document.getElementById('app')!
});

const splash = document.getElementById('splash');
if (splash) {
  setTimeout(() => {
    splash.classList.add('out');
    setTimeout(() => splash.remove(), 480);
  }, 420);
}

export default app;
