import type { PropsWithChildren } from 'react';
import PublicHeader from './PublicHeader';

const PublicLayout = ({ children }: PropsWithChildren) => {
  return (
    <div className="public-layout">
      <PublicHeader />
      <main className="public-layout__content">{children}</main>
      <footer className="public-footer">
        <span>© {new Date().getFullYear()} CrownFurnish. All rights reserved.</span>
      </footer>
    </div>
  );
};

export default PublicLayout;

