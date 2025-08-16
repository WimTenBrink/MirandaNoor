import React, { useState, useEffect, useCallback } from 'react';
import Dialog from './Dialog';
import { useLog } from '../contexts/LogContext';
import { LogLevel } from '../types';
import Showdown from 'showdown';

interface AboutDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const navConfig = {
    general: [
        { id: 'about', label: 'About Comic Maker', path: '/markdown/about.md' }
    ],
    companies: [
        { id: 'katje_bv', label: 'Katje B.V.', path: '/markdown/companies/katje_bv.md' },
        { id: 'yilmaz_bv', label: 'Yilmaz B.V.', path: '/markdown/companies/yilmaz_bv.md' },
        { id: 'foxboom_bv', label: 'Foxboom B.V.', path: '/markdown/companies/foxboom_bv.md' },
    ],
    employees: [
        { id: 'azra_yilmaz', label: 'Azra Yilmaz', path: '/markdown/employees/azra_yilmaz.md' },
        { id: 'bianca_delmonde', label: 'Bianca Delmonde', path: '/markdown/employees/bianca_delmonde.md' },
        { id: 'femke_wittemans', label: 'Femke Wittemans', path: '/markdown/employees/femke_wittemans.md' },
        { id: 'fanny_foxboom', label: 'Fanny Foxboom', path: '/markdown/employees/fanny_foxboom.md' },
        { id: 'fiona_foxboom', label: 'Fiona Foxboom', path: '/markdown/employees/fiona_foxboom.md' },
        { id: 'frankie_delacroix', label: 'Frankie Delacroix', path: '/markdown/employees/frankie_delacroix.md' },
        { id: 'katja_bergman', label: 'Katja Bergman', path: '/markdown/employees/katja_bergman.md' },
        { id: 'lisa_westveld', label: 'Lisa Westveld', path: '/markdown/employees/lisa_westveld.md' },
        { id: 'marianne_quix', label: 'Marianne Quix', path: '/markdown/employees/marianne_quix.md' },
    ].sort((a, b) => a.label.localeCompare(b.label))
};

interface EmployeeNavItem {
  id: string;
  label: string;
  path: string;
  image?: string;
}

const markdownConverter = new Showdown.Converter({ openLinksInNewWindow: true });

const AboutDialog: React.FC<AboutDialogProps> = ({ isOpen, onClose }) => {
    const { addLog } = useLog();
    const [activePage, setActivePage] = useState('about');
    const [content, setContent] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [employeeNavItems, setEmployeeNavItems] = useState<EmployeeNavItem[]>(navConfig.employees);

    const fetchContent = useCallback(async (pageId: string) => {
        const page = [...navConfig.general, ...navConfig.companies, ...navConfig.employees].find(p => p.id === pageId);
        if (!page) {
            setError('Content not found.');
            return;
        }

        setIsLoading(true);
        setError(null);
        addLog(LogLevel.INFO, 'Fetching Markdown Content', { page: page.path });

        try {
            const response = await fetch(page.path);
            if (!response.ok) {
                throw new Error(`Failed to load content: ${response.statusText}`);
            }
            const markdown = await response.text();
            const html = markdownConverter.makeHtml(markdown);
            setContent(html);
            addLog(LogLevel.INFO, 'Markdown Content Loaded', { page: page.path });
        } catch (err: any) {
            setError(err.message);
            setContent('');
            addLog(LogLevel.ERROR, 'Failed to Fetch Markdown', { page: page.path, error: err.message });
        } finally {
            setIsLoading(false);
        }
    }, [addLog]);

    useEffect(() => {
        if (isOpen) {
            fetchContent(activePage);
        }
    }, [isOpen, activePage, fetchContent]);

    useEffect(() => {
        if (isOpen) {
            const fetchEmployeeData = async () => {
                try {
                    addLog(LogLevel.INFO, 'Fetching employee data for sidebar', { file: '/employee.json' });
                    const res = await fetch('/employee.json');
                    if (!res.ok) throw new Error('Employee data fetch failed');
                    const data: { employees: { id: string; image: string }[] } = await res.json();
                    const employeeMap = new Map(data.employees.map((e) => [e.id, e.image]));

                    setEmployeeNavItems(navConfig.employees.map(item => ({
                        ...item,
                        image: employeeMap.get(item.id)
                    })));
                    addLog(LogLevel.INFO, 'Employee images loaded for sidebar', {});
                } catch (err: any) {
                    addLog(LogLevel.ERROR, 'Failed to load employee images', { error: err.message });
                }
            };
            fetchEmployeeData();
        }
    }, [isOpen, addLog]);
    
    const NavLink: React.FC<{ pageId: string, label: string, imageUrl?: string, isEmployee: boolean }> = ({ pageId, label, imageUrl, isEmployee }) => (
        <button
          onClick={() => setActivePage(pageId)}
          className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors flex items-center gap-3 ${
            activePage === pageId 
              ? 'bg-katje-primary text-white font-semibold' 
              : 'hover:bg-black/10 dark:hover:bg-white/10 text-katje-light-text-secondary dark:text-katje-dark-text-secondary'
          }`}
        >
          {isEmployee ? (
            imageUrl ? (
                <img src={imageUrl} alt={label} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
            ) : (
                <div className="w-8 h-8 rounded-full bg-katje-light-border dark:bg-katje-dark-border flex-shrink-0 animate-pulse"></div>
            )
          ) : (
              <div className="w-8 h-8 flex-shrink-0" />
          )}
          <span>{label}</span>
        </button>
    );

    const NavSection: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
        <div>
            <h4 className="px-3 pt-4 pb-2 text-xs font-bold tracking-wider uppercase text-katje-light-text-secondary dark:text-katje-dark-text-secondary">{title}</h4>
            <div className="space-y-1">{children}</div>
        </div>
    );

    return (
        <Dialog isOpen={isOpen} onClose={onClose} title="About Comic Maker">
            <div className="flex h-full -m-6">
                <aside className="w-1/4 max-w-xs h-full p-4 border-r border-katje-light-border dark:border-katje-dark-border overflow-y-auto">
                    <nav>
                        <NavSection title="General">
                            {navConfig.general.map(p => <NavLink key={p.id} pageId={p.id} label={p.label} isEmployee={false} />)}
                        </NavSection>
                        <NavSection title="Companies">
                             {navConfig.companies.map(p => <NavLink key={p.id} pageId={p.id} label={p.label} isEmployee={false} />)}
                        </NavSection>
                        <NavSection title="Employees">
                            {employeeNavItems.map(p => <NavLink key={p.id} pageId={p.id} label={p.label} imageUrl={p.image} isEmployee={true} />)}
                        </NavSection>
                    </nav>
                </aside>
                <main className="w-3/4 p-6 overflow-y-auto">
                    {isLoading && <div className="text-center">Loading...</div>}
                    {error && <div className="text-center text-red-500">Error: {error}</div>}
                    {!isLoading && !error && (
                         <div
                            className="markdown-content text-katje-light-text-primary dark:text-katje-dark-text-primary"
                            dangerouslySetInnerHTML={{ __html: content }}
                        />
                    )}
                </main>
            </div>
        </Dialog>
    );
};

export default AboutDialog;