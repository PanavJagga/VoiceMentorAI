import React from 'react';
import DashBoardProvider from './provider';
import { DashboardProvider } from '@/context/DashboardContext';

function DashBoardLayout({children}) {
    return (
        <div>
            <DashBoardProvider>
                <DashboardProvider>
                    {children}
                </DashboardProvider>
            </DashBoardProvider>
        </div>
    )
}

export default DashBoardLayout