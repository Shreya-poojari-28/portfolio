import { useEffect } from 'react'
import About from './components/About'
import AiTools from './components/AiTools'
import Contact from './components/Contact'
import Experience from './components/Experience'
import Hero from './components/Hero'
import Navbar from './components/Navbar'
import Projects from './components/Projects'
import WorkProjects from './components/WorkProjects'
import Skills from './components/Skills'
import { ErrorScreen, Skeleton } from './components/States'
import SiteFooter from './components/SiteFooter'
import Tools from './components/Tools'
import { mergeFooter, mergeProfile, usePortfolio } from './usePortfolio'
import { useSectionRoutes } from './useSectionRoutes'
import { trackSections } from './analytics'

// Fades sections in as they scroll into view. CSS only hides them when motion is allowed
// and this class is on <html>, so content is never lost if this doesn't run.
function useReveal(deps) {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    document.documentElement.classList.add('reveal-on')
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            io.unobserve(e.target)
          }
        }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    )
    document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
}

export default function App({ initialData = null }) {
  const { data, status, slow, retry } = usePortfolio(initialData)
  const profile = data?.profile || mergeProfile(null)

  // Same title rule as scripts/prerender.js: the Profile role, else the current job's title
  const titleRole = profile.role || data?.experiences?.find((e) => !e.endDate)?.role || ''
  useEffect(() => {
    if (profile.name) document.title = titleRole ? `${profile.name} · ${titleRole}` : `${profile.name} · Portfolio`
    if (profile.intro) document.querySelector('meta[name="description"]')?.setAttribute('content', profile.intro)
  }, [profile.name, titleRole, profile.intro])

  useReveal([data])
  useSectionRoutes(Boolean(data)) // /about, /projects… instead of #about

  // Which sections visitors scroll to, for the admin Dashboard (once the sections exist)
  const hasData = Boolean(data)
  useEffect(() => (hasData ? trackSections() : undefined), [hasData])

  const skills = data?.skills || []
  const projects = data?.projects || []
  const workProjects = data?.workProjects || []
  const experiences = data?.experiences || []
  const aiTools = data?.aiTools || []
  const tools = data?.tools || []

  // Links only for sections that actually have content
  const links = [
    { href: '/about', label: 'About', show: Boolean(profile.about) },
    { href: '/skills', label: 'Skills', show: skills.length > 0 },
    { href: '/ai-tools', label: 'AI Tools', show: aiTools.length > 0 },
    { href: '/tools', label: 'Tools', show: tools.length > 0 },
    { href: '/projects', label: 'Projects', show: projects.length > 0 },
    { href: '/professional-work', label: 'Work', show: workProjects.length > 0 },
    { href: '/experience', label: 'Experience', show: experiences.length > 0 },
    { href: '/contact', label: 'Contact', show: true },
  ].filter((l) => l.show)

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Navbar name={profile.name} links={data ? links : []} />
      <main id="main">
        <span id="top" />
        {status === 'error' && !data && <ErrorScreen onRetry={retry} />}
        {status === 'loading' && !data && <Skeleton slow={slow} />}
        {data && (
          <>
            <Hero profile={profile} skills={skills} projects={projects} workProjects={workProjects} experiences={experiences} />
            {profile.about && <About profile={profile} />}
            {skills.length > 0 && <Skills skills={skills} />}
            {aiTools.length > 0 && <AiTools tools={aiTools} />}
            {tools.length > 0 && <Tools tools={tools} />}
            {projects.length > 0 && <Projects projects={projects} />}
            {workProjects.length > 0 && <WorkProjects projects={workProjects} />}
            {experiences.length > 0 && <Experience experiences={experiences} />}
            <Contact profile={profile} />
          </>
        )}
      </main>
      <SiteFooter
        profile={profile}
        footer={data?.footer || mergeFooter(null)}
        navLinks={data ? links : []}
        skills={data ? skills : []}
      />
    </>
  )
}
