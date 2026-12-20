import { useCallback, useEffect, useState } from 'react';
import { projects, type ProjectId } from '../data/projects';

const prefix = '#case-';

const idFromHash = (): ProjectId | null => {
  const id = window.location.hash.startsWith(prefix) ? window.location.hash.slice(prefix.length) : '';
  return projects.some((p) => p.id === id) ? (id as ProjectId) : null;
};

// Case studies are addressable (#case-keepr), so they can be linked to and closed with the back button.
export const useCaseStudy = () => {
  const [openId, setOpenId] = useState<ProjectId | null>(idFromHash);

  useEffect(() => {
    const onHash = () => setOpenId(idFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const open = useCallback((id: ProjectId) => {
    if (idFromHash()) history.replaceState(null, '', prefix + id);
    else history.pushState(null, '', prefix + id);
    setOpenId(id);
  }, []);

  const close = useCallback(() => {
    history.replaceState(null, '', '#work');
    setOpenId(null);
  }, []);

  return { openId, open, close };
};
