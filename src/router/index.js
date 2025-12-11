import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../views/HomePage.vue'
import GeneratorPage from '../views/GeneratorPage.vue'
import LibraryPage from '../views/LibraryPage.vue'
import AccessibilityPage from '../views/AccessibilityPage.vue'
import ExportPage from '../views/ExportPage.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomePage
  },
  {
    path: '/generator',
    name: 'Generator',
    component: GeneratorPage
  },
  {
    path: '/library',
    name: 'Library',
    component: LibraryPage
  },
  {
    path: '/accessibility',
    name: 'Accessibility',
    component: AccessibilityPage
  },
  {
    path: '/export',
    name: 'Export',
    component: ExportPage
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router