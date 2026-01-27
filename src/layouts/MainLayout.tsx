import React, { type ReactNode } from 'react';
import { Header } from '../components/layout/Header';
import { Sidebar } from '../components/layout/Sidebar';
import '../styles/MainLayout.css';
import { Outlet } from 'react-router-dom';

interface MainLayoutProps {
    children?: ReactNode; // Optional if we use Outlet only, but good to have.
}

export const MainLayout: React.FC<MainLayoutProps> = () => {
    return (
        <div className="app-layout">
            <Header />
            <div className="main-content">
                <Sidebar />
                {/* Outlet renders the child route's element */}
                <Outlet />
            </div>
        </div>
    );
};
