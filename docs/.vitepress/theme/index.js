import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import SiteIcon from './components/SiteIcon.vue'
import HomeHero from './components/HomeHero.vue'
import WorkflowShowcase from './components/WorkflowShowcase.vue'
import FeatureGrid from './components/FeatureGrid.vue'
import ScreenshotGallery from './components/ScreenshotGallery.vue'
import TechStack from './components/TechStack.vue'
import HelpSection from './components/HelpSection.vue'
import HomeLegal from './components/HomeLegal.vue'
import './styles/custom.css'
import './styles/home.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('SiteIcon', SiteIcon)
    app.component('HomeHero', HomeHero)
    app.component('WorkflowShowcase', WorkflowShowcase)
    app.component('FeatureGrid', FeatureGrid)
    app.component('ScreenshotGallery', ScreenshotGallery)
    app.component('TechStack', TechStack)
    app.component('HelpSection', HelpSection)
    app.component('HomeLegal', HomeLegal)
  }
}
