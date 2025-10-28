import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from "react-router/dom";
import { AppProvider } from './Provider';
import { router } from './router';

import './index.css';
import './mdx-editor.css';

const root = document.getElementById('root')

createRoot(root).render(
  <StrictMode>
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  </StrictMode>,
)
