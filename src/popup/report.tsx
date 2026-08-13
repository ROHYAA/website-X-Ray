import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles.css';
import Report from './pages/Report';

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
    <Report />
  </React.StrictMode>
);

export {};
