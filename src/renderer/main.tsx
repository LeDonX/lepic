import 'misans/lib/Normal/MiSansVF.min.css';
import './styles/index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App';
import { installScrollActivityTracker } from './scroll-activity';

installScrollActivityTracker();

const container = document.getElementById('root');
if (!container) throw new Error('缺少 #root 挂载节点');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);
