import { useEffect } from 'react'
import '@mantine/core/styles.css'
import './index.css'
import { MantineProvider } from '@mantine/core'
import { theme } from './theme'
import { useLocation } from './lib/router'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { MapPage } from './pages/MapPage'
import { RoutePage } from './pages/RoutePage'
import { SharePage } from './pages/SharePage'
import { BuildsPage } from './pages/BuildsPage'
import { BuildPage } from './pages/BuildPage'
import { CommunityPage } from './pages/CommunityPage'
import { PublicRoutePage } from './pages/PublicRoutePage'

function Page() {
  const loc = useLocation()
  // a new page starts at the top, like a normal link (hash routing would keep the old scroll)
  const pageKey = window.location.hash.split('?')[0]
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pageKey])
  switch (loc.page) {
    case 'map':
      return <MapPage key={loc.mapId} mapId={loc.mapId} />
    case 'route':
      return <RoutePage key={loc.routeId} routeId={loc.routeId} />
    case 'share':
      return <SharePage code={loc.code} />
    case 'builds':
      return <BuildsPage />
    case 'build':
      return <BuildPage key={loc.buildId} buildId={loc.buildId} />
    case 'community':
      return <CommunityPage query={loc.query} />
    case 'publicRoute':
      return <PublicRoutePage key={loc.routeId} routeId={loc.routeId} />
    default:
      return <HomePage />
  }
}

export default function App() {
  return (
    <MantineProvider theme={theme} defaultColorScheme="dark">
      <Layout>
        <Page />
      </Layout>
    </MantineProvider>
  )
}
