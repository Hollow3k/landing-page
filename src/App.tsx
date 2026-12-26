import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Services from './components/Services'
import Brands from './components/Brands'
import Work from './components/Work'
import WhyUs from './components/WhyUs'
import Models from './components/Models'
import Faq from './components/Faq'
import Footer from './components/Footer'
import { useSmoothScroll } from './useSmoothScroll'

function App() {
  useSmoothScroll()

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Services />
        <Brands />
        <Work />
        <WhyUs />
        <Models />
        <Faq />
      </main>
      <Footer />
    </>
  )
}

export default App
