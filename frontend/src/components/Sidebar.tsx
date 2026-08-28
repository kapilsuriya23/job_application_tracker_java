import React from 'react';

export default function Sidebar() {
  return (
    <aside className="hidden md:flex w-56 flex-col border-r border-gray-200 bg-white p-4">
      <nav className="space-y-1 text-sm">
        <a className="block px-3 py-2 rounded-md bg-brand-50 text-brand-700 font-medium">
          Dashboard
        </a>
        <a className="block px-3 py-2 rounded-md text-gray-600 hover:bg-gray-50">
          Applications
        </a>
        <a className="block px-3 py-2 rounded-md text-gray-600 hover:bg-gray-50">
          Settings
        </a>
      </nav>
    </aside>
  );
}