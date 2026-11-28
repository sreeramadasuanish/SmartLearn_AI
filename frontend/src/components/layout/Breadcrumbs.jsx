import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export const Breadcrumbs = ({ paths = [] }) => {
    return (
        <nav className="flex items-center space-x-2 text-sm text-slate-500 mb-6 px-4 py-2 bg-slate-50 rounded-lg border border-slate-100 italic">
            <Link to="/dashboard" className="flex items-center hover:text-primary transition-colors">
                <Home size={16} className="mr-1" />
                Home
            </Link>
            {paths.map((path, idx) => (
                <React.Fragment key={idx}>
                    <ChevronRight size={14} className="text-slate-300" />
                    {path.link ? (
                        <Link to={path.link} className="hover:text-primary transition-colors">
                            {path.label}
                        </Link>
                    ) : (
                        <span className="text-slate-900 font-medium">{path.label}</span>
                    )}
                </React.Fragment>
            ))}
        </nav>
    );
};
