import { createApp } from 'vue';

import '@fontsource-variable/inter/index.css';
import './assets/styles/global.css';

import App from './App.vue';
import router from './router';

const app = createApp(App);

app.use(router);

app.mount('#app');
