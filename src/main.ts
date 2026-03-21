import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import './assets/styles/main.css'
import App from './App.vue'
import router from './router'
import i18n from './locales'
import { initDB } from './db'

const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)
app.use(router)
app.use(i18n)

initDB().then(() => {
  app.mount('#app')
})
