/**
 * layered-avatar-test-entry.tsx
 *
 * DEV-ONLY entry point for the LayeredAvatar test page.
 * Not included in production builds.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import LayeredAvatarTestPage from './pages/LayeredAvatarTestPage';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <LayeredAvatarTestPage />
  </React.StrictMode>,
);
