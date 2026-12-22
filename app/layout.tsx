import '@fontsource-variable/instrument-sans/wght.css'
import '@fontsource-variable/fraunces/wght.css'
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/noto-sans-devanagari/wght.css'
import '@fontsource-variable/noto-naskh-arabic/wght.css'
import './styles.css'

export const metadata = {
  title: 'Mehraab • Invitation studio',
  description: 'Create and share a personal digital invitation.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
