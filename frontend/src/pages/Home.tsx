import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { mediaUrl } from '../api/client';
import { usePortfolio } from '../lib/portfolio';
import { useDocumentMeta, useStructuredData } from '../lib/meta';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { EmptyState, ErrorState } from '../components/States';
import { Hero } from '../sections/Hero';
import { About } from '../sections/About';
import { Skills } from '../sections/Skills';
import { Projects } from '../sections/Projects';
import { Certificates } from '../sections/Certificates';
import { Education } from '../sections/Education';
import { Experience } from '../sections/Experience';
import { Contact } from '../sections/Contact';
import { PageShell } from '../components/PageShell';

export default function Home() {
  const { data, loading, error, reload } = usePortfolio();
  const { hash } = useLocation();

  useDocumentMeta({
    title: data?.settings?.site_title,
    description: data?.settings?.site_description,
    keywords: data?.settings?.site_keywords,
    image: mediaUrl(data?.settings?.og_image_media_id ?? data?.profile?.photo_media_id ?? null),
  });

  const person = useMemo(() => {
    if (!data?.profile) return null;
    return {
      '@type': 'Person',
      name: data.profile.full_name,
      jobTitle: data.profile.headline,
      description: data.profile.short_bio ?? undefined,
      sameAs: data.social_links.filter((l) => l.url.startsWith('http')).map((l) => l.url),
    };
  }, [data]);
  useStructuredData(person);

  // Setelah data tampil, loncat ke section pada URL (mis. /#projects dari halaman detail)
  useEffect(() => {
    if (!data || !hash) return;
    const id = hash.slice(1);
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 60);
    return () => window.clearTimeout(t);
  }, [data, hash]);

  if (loading) return <PageShell loading />;
  if (error || !data) {
    return (
      <PageShell>
        <div className="container section">
          <ErrorState message={error ?? 'Data portfolio tidak dapat dimuat.'} onRetry={reload} />
        </div>
      </PageShell>
    );
  }
  if (!data.profile) {
    return (
      <PageShell>
        <div className="container section">
          <EmptyState title="Portfolio belum diisi" text="Masuk ke /admin/login lalu isi Profile terlebih dahulu." />
        </div>
      </PageShell>
    );
  }

  const { profile, settings, social_links: links } = data;
  return (
    <>
      <a className="skip-link" href="#about">Lompat ke konten</a>
      <Navbar brand={profile.full_name.split(' ')[0]} />
      <main id="top">
        <Hero profile={profile} settings={settings} links={links} />
        <About profile={profile} education={data.education} experiences={data.experiences} />
        <Skills skills={data.skills} />
        <Projects projects={data.projects} />
        <Certificates certificates={data.certificates} />
        <Education education={data.education} />
        <Experience experiences={data.experiences} />
        <Contact profile={profile} settings={settings} links={links} />
      </main>
      <Footer text={settings?.footer_text} name={profile.full_name} links={links} />
    </>
  );
}
