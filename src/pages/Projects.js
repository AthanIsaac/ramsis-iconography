import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import LazyImage from '../components/LazyImage';
import Lightbox from '../components/Lightbox';
import { useJson } from '../hooks/useJson';
import { useParallax } from '../hooks/useParallax';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import './Projects.css';

const IMAGES_PER_PAGE = 6;

const Pagination = ({ current, total, onChange }) => {
  if (total <= 1) return null;
  return (
    <div className="pagination">
      <button className="pagination-btn" onClick={() => onChange(current - 1)} disabled={current === 0}>
        ‹ Previous
      </button>
      <span className="pagination-info">Page {current + 1} of {total}</span>
      <button className="pagination-btn" onClick={() => onChange(current + 1)} disabled={current === total - 1}>
        Next ›
      </button>
    </div>
  );
};

const Projects = () => {
  const { data, error } = useJson('/data/projects.json');
  const projects = data?.projects ?? [];
  const [currentPages, setCurrentPages] = useState({});
  const [lightbox, setLightbox] = useState(null); // { projectIndex, imageIndex }

  useParallax();
  useRevealOnScroll([projects.length]);

  const getPage = (i) => currentPages[i] ?? 0;

  const getPageImages = (projectIndex) => {
    const start = getPage(projectIndex) * IMAGES_PER_PAGE;
    return projects[projectIndex].images.slice(start, start + IMAGES_PER_PAGE);
  };

  const getTotalPages = (projectIndex) =>
    Math.ceil(projects[projectIndex].images.length / IMAGES_PER_PAGE);

  const changePage = (projectIndex, newPage) =>
    setCurrentPages(prev => ({ ...prev, [projectIndex]: newPage }));

  const lightboxImages = lightbox
    ? projects[lightbox.projectIndex].images.map((img, i) => ({
        src: img.src,
        alt: `${projects[lightbox.projectIndex].name} - ${i + 1}`,
      }))
    : [];

  return (
    <div className="projects-page">
      {lightbox && (
        <Lightbox
          images={lightboxImages}
          index={lightbox.imageIndex}
          onChange={imageIndex => setLightbox({ ...lightbox, imageIndex })}
          onClose={() => setLightbox(null)}
        />
      )}

      <section className="hero">
        <div className="hero-content">
          <h1>Church Projects</h1>
          <p className="lead">Sacred iconographic works across North America by George Ramsis</p>
        </div>
        <div className="hero-scroll-indicator"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg></div>
      </section>

      <section className="page-section">
        <div className="proj-intro-content">
          <div className="proj-intro-text animate-in">
            <span className="section-label">Collaboration</span>
            <h2>In Collaboration with Fadi Mikhail</h2>
            <p>
              George Ramsis had the privilege of working in collaboration with the renowned iconographer
              Fadi Mikhail, contributing to several significant church projects across North America.
            </p>
            <p>
              Fadi Mikhail, born in 1984, is an Egyptian-English painter and graduate from the
              world-renowned Slade School of Fine Art, University College London (UCL). His mastery
              of traditional iconographic methods and theological depth have made him one of the most
              sought-after iconographers in the Coptic Orthodox tradition.
            </p>
          </div>
        </div>
      </section>

      {error && <p className="load-error">Projects couldn't be loaded. Please refresh the page.</p>}

      {projects.map((project, projectIndex) => {
        const pageImages = getPageImages(projectIndex);
        const pageStart = getPage(projectIndex) * IMAGES_PER_PAGE;

        return (
          <section key={projectIndex} className="page-section">
            <div className="proj-church-content">
              <div className="proj-church-header animate-in">
                <span className="section-label">{project.location}</span>
                <h2>{project.name}</h2>
              </div>
              <div className="proj-church-grid">
                {pageImages.map((image, i) => (
                  <div
                    key={i}
                    className="proj-img-wrap"
                    onClick={() => setLightbox({ projectIndex, imageIndex: pageStart + i })}
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => e.key === 'Enter' && setLightbox({ projectIndex, imageIndex: pageStart + i })}
                    aria-label={`View ${project.name} image ${pageStart + i + 1}`}
                  >
                    <LazyImage
                      src={image.src}
                      alt={`${project.name} - ${pageStart + i + 1}`}
                      sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 400px"
                    />
                    <div className="proj-img-overlay">
                      <span className="proj-img-expand">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="15 3 21 3 21 9"/>
                          <polyline points="9 21 3 21 3 15"/>
                          <line x1="21" y1="3" x2="14" y2="10"/>
                          <line x1="3" y1="21" x2="10" y2="14"/>
                        </svg>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <Pagination
                current={getPage(projectIndex)}
                total={getTotalPages(projectIndex)}
                onChange={page => changePage(projectIndex, page)}
              />
            </div>
          </section>
        );
      })}

      <section className="cta-section">
        <div className="cta-section-content">
          <h2>Commission Your Sacred Art</h2>
          <p>Ready to discuss your vision for a custom icon or church project?</p>
          <Link to="/contact" className="btn btn-primary">Get In Touch</Link>
        </div>
      </section>
    </div>
  );
};

export default Projects;
