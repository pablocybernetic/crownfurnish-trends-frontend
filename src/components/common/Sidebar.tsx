import { NavLink } from 'react-router-dom';
import type { FC } from 'react';
import { ROUTES } from '../../utils/constants';

const Sidebar: FC = () => {
  const items = [
    { to: ROUTES.POSTS, label: 'Posts' },
    { to: ROUTES.CATEGORIES, label: 'Categories' },
    { to: ROUTES.TAGS, label: 'Tags' },
  ];

  return (
    <aside className="app-sidebar">
      <nav aria-label="Main navigation">
        <ul className="app-sidebar__list">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  ['app-sidebar__link', isActive ? 'is-active' : '']
                    .filter(Boolean)
                    .join(' ')
                }
                end
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;

