import React from 'react';

// Layout is a thin pass-through. The Desktop page handles its own chrome
// (taskbar, windows, start menu). Other pages render inside Desktop windows.
export default function Layout({ children, currentPageName }) {
  return <>{children}</>;
}
