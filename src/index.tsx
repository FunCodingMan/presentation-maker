import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { App } from './components/app/App.js'
import { store } from './store/index.js'

const root = createRoot(document.getElementById('root')!)

root.render(
  <Provider store={store}>
    <App />
  </Provider>
)
