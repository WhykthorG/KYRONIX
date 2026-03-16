import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Lightweight navigation tracker — no external logging dependency.
// Extend this with your own analytics (e.g. Plausible, Umami) if needed.
export default function NavigationTracker() {
  const location = useLocation();

  useEffect(() => {
    // Optional: send page view to analytics
    // analytics.page(location.pathname);
  }, [location]);

  return null;
}
