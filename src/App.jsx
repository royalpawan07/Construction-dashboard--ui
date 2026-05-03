import { Fragment, useEffect, useMemo, useState } from 'react';
import FinancialDashboard from './Projects/Financials/FinancialDashboard';
import ProjectDashboard from './Projects/ProjectDashboard.jsx';
import CompanyFinancials from './CompanyFinancials/CompanyFinancials.jsx';
import Vendors from './CompanyFilesRecords/Vendors/Vendors.jsx';
import Categorieslist from './CompanyFilesRecords/Companycategorylist/Categorieslist.jsx';


export default function App() {
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    location: '',
    start_date: '',
    end_date: '',
    status: 'active',
  });

  /* =========================================================
     1. PROJECT CONSTANTS
  ========================================================= */
  const PROJECT_ID = '0f4c1ab2-2bcd-40f6-b18e-f56078e662aa';
  const PROJECT_NAME = 'Project Name';


  const [companyFilesSection, setCompanyFilesSection] = useState(null);
  /* =========================================================
     2. APP
  ========================================================= */

  /* ===================== APP NAVIGATION STATE ===================== */
  const [activePage, setActivePage] = useState(
    () => localStorage.getItem('activePage') || 'Dashboard'
  );
  const [mainPage, setMainPage] = useState(
    () => localStorage.getItem('mainPage') || 'projects'
  );
  useEffect(() => {
    localStorage.setItem('mainPage', mainPage);
  }, [mainPage]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [companyFinancialTab, setCompanyFinancialTab] = useState(
    () => localStorage.getItem('companyFinancialTab') || 'Accounting'
  );
  useEffect(() => {
    localStorage.setItem('companyFinancialTab', companyFinancialTab);
  }, [companyFinancialTab]);

  const [showMenu, setShowMenu] = useState(false);
  const [scheduleView, setScheduleView] = useState('List View');
  const pages = ['Schedule', 'Financial', 'Project Tracking', 'Files', 'Reports'];


  const [selectedProject, setSelectedProject] = useState({
    id: PROJECT_ID,
    name: PROJECT_NAME,
  });
  const [projectList, setProjectList] = useState([]);
  async function loadProjects() {
    try {
      const res = await fetch('http://localhost:3000/api/projects');
      const data = await res.json();
      setProjectList(data || []);
    } catch (err) {
      console.error('Error loading projects:', err);
    }
  }
  useEffect(() => {
    loadProjects();
  }, []);

  const [companyMaterials, setCompanyMaterials] = useState([]);


  /* ===================== FINANCIAL DATA STATE ===================== */
  const [summary, setSummary] = useState(null);
  const [rows, setRows] = useState([]);
  const [bidRequests, setBidRequests] = useState([]);
  const [vendorResponses, setVendorResponses] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [bills, setBills] = useState([]);
  const [financialTab, setFinancialTab] = useState(
    () => localStorage.getItem('financialTab') || 'Estimates'
  );
  const [loadingFinancial, setLoadingFinancial] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [editingCostCodeId, setEditingCostCodeId] = useState(null);
  const [editingCostCodeValue, setEditingCostCodeValue] = useState('');
  const [editingBudgetId, setEditingBudgetId] = useState(null);
  const [editingBudgetValue, setEditingBudgetValue] = useState('');
  const [addingSubcategoryFor, setAddingSubcategoryFor] = useState(null);
  const [newSubcategoryName, setNewSubcategoryName] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [contextMenu, setContextMenu] = useState({
    visible: false,
    x: 0,
    y: 0,
    rowId: null,
    rowName: '',
    rowType: '',
    parentId: null,
  });
  useEffect(() => {
    function closeMenu() {
      setContextMenu((prev) => ({ ...prev, visible: false }));
    }

    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, []);





  /* ===================== LOAD FINANCIAL DATA ===================== */
  useEffect(() => {
    localStorage.setItem('activePage', activePage);
  }, [activePage]);
  useEffect(() => {
    localStorage.setItem('financialTab', financialTab);
  }, [financialTab]);
  async function loadFinancialData() {
    try {
      setLoadingFinancial(true);

      const [
        summaryRes,
        rowsRes,
        bidRequestsRes,
        responsesRes,
        poRes,
        materialsRes,
        billsRes,
      ] = await Promise.all([
        fetch(`http://localhost:3000/api/financials-summary/${selectedProject.id}`),
        fetch(`http://localhost:3000/api/financials/${selectedProject.id}`),
        fetch(`http://localhost:3000/api/bid-requests/${selectedProject.id}`),
        fetch(`http://localhost:3000/api/vendor-bid-responses/${selectedProject.id}`),
        fetch(`http://localhost:3000/api/purchase-orders/${selectedProject.id}`),
        fetch(`http://localhost:3000/api/company-materials`),
        fetch(`http://localhost:3000/api/bills/${selectedProject.id}`),
      ]);

      setSummary(await summaryRes.json());
      setRows(await rowsRes.json());
      setBidRequests(await bidRequestsRes.json());
      setVendorResponses(await responsesRes.json());
      setPurchaseOrders(await poRes.json());
      setCompanyMaterials(await materialsRes.json());
      setBills(await billsRes.json());
    } catch (err) {
      console.error('Error loading financial data:', err);
    } finally {
      setLoadingFinancial(false);
    }
  }
  useEffect(() => {
    if (activePage !== 'Financial') return;
    if (!selectedProject?.id) return;

    loadFinancialData();
  }, [activePage, selectedProject]);

  /* =====================  HELPERS ===================== */














  /* IMPORTANT:
     Current add-bid flow still creates a vendor response without a real bid_request link.
     This keeps your current UI working, but later you should improve this model.
    */



  function renderCompanySidebar() {
    const navItems = [
      { key: 'home', label: 'Home', icon: '⌂' },
      { key: 'projects', label: 'Projects', icon: '▦' },
      { key: 'company-files', label: 'Company Files & Records', icon: '▣' },
      { key: 'company-financials', label: 'Company Financials', icon: '$' },
      { key: 'my-files', label: 'My Files', icon: '📁' },
      { key: 'team', label: 'Team', icon: '👥', unread: 3 },
      { key: 'settings', label: 'Settings', icon: '⚙' },
    ];

    const initials = 'SG';

    const navStyle = (active) => ({
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: sidebarOpen ? '12px 12px' : '10px 0',
      justifyContent: sidebarOpen ? 'flex-start' : 'center',
      cursor: 'pointer',
      borderRadius: 12,
      marginBottom: 8,
      background: active ? '#2563eb' : 'transparent',
      color: active ? '#ffffff' : '#cbd5e1',
      fontWeight: active ? 700 : 600,
      fontSize: sidebarOpen ? 14 : 20,
      transition: 'background 0.15s ease, color 0.15s ease',
    });

    return (
      <div
        style={{
          width: sidebarOpen ? 260 : 64,
          height: '100vh',
          background: '#0f172a',
          color: '#ffffff',
          overflow: 'hidden',
          transition: 'width 0.25s ease',
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* LOGO */}
        <div
          style={{
            padding: sidebarOpen ? 18 : 10,
            minHeight: 74,
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarOpen ? 'space-between' : 'center',
          }}
        >
          {sidebarOpen ? (
            <>
              <div style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.2 }}>
                Construction
                <br />
                Management
              </div>

              <button
                onClick={() => alert('Edit company logo later')}
                style={{
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'transparent',
                  color: '#cbd5e1',
                  borderRadius: 8,
                  padding: '4px 6px',
                  cursor: 'pointer',
                  fontSize: 12,
                }}
                title="Admin only: edit company logo"
              >
                ✎
              </button>
            </>
          ) : (
            <div style={{ fontSize: 18, fontWeight: 900 }}>CM</div>
          )}
        </div>

        {/* USER */}
        <div
          style={{
            padding: sidebarOpen ? '18px 16px' : '14px 8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarOpen ? 'flex-start' : 'center',
            gap: 12,
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <div
            style={{
              width: sidebarOpen ? 54 : 40,
              height: sidebarOpen ? 54 : 40,
              borderRadius: '50%',
              background: '#1e293b',
              border: '1px solid rgba(255,255,255,0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              color: '#ffffff',
            }}
          >
            {initials}
          </div>

          {sidebarOpen && (
            <div>
              <div style={{ fontWeight: 800 }}>Name</div>
              <div style={{ fontSize: 12, color: '#94a3b8' }}>Designation</div>
            </div>
          )}
        </div>

        {/* MENU */}
        <div style={{ padding: sidebarOpen ? 12 : 8, flex: 1 }}>
          {navItems.map((item) => {
            const active = mainPage === item.key;

            return (
              <div
                key={item.key}
                onClick={() => {
                  setMainPage(item.key);
                  setActivePage('Dashboard');
                }}
                onMouseEnter={(e) => {
                  if (!active) e.currentTarget.style.background = '#1e293b';
                }}
                onMouseLeave={(e) => {
                  if (!active) e.currentTarget.style.background = 'transparent';
                }}
                title={!sidebarOpen ? item.label : ''}
                style={navStyle(active)}
              >
                <span style={{ width: sidebarOpen ? 24 : 'auto', textAlign: 'center' }}>
                  {item.icon}
                </span>

                {sidebarOpen && (
                  <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between' }}>
                    <span>{item.label}</span>

                    {item.unread > 0 && (
                      <span
                        style={{
                          background: '#ef4444',
                          color: '#ffffff',
                          borderRadius: 999,
                          padding: '2px 7px',
                          fontSize: 11,
                          fontWeight: 800,
                        }}
                      >
                        {item.unread}
                      </span>
                    )}
                  </div>
                )}

                {!sidebarOpen && item.unread > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      marginLeft: 24,
                      marginTop: -18,
                      background: '#ef4444',
                      color: '#ffffff',
                      borderRadius: 999,
                      padding: '1px 5px',
                      fontSize: 10,
                      fontWeight: 800,
                    }}
                  >
                    {item.unread}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* LOGOUT */}
        <div
          onClick={() => alert('Logout coming later')}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#1e293b')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          style={{
            padding: sidebarOpen ? '14px 16px' : '12px 0',
            margin: sidebarOpen ? 12 : 8,
            borderRadius: 12,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarOpen ? 'flex-start' : 'center',
            gap: 10,
            color: '#f87171',
            fontWeight: 800,
          }}
          title={!sidebarOpen ? 'Logout' : ''}
        >
          <span>⎋</span>
          {sidebarOpen && <span>Logout</span>}
        </div>
      </div>
    );
  }
  /* ===================== APP UI ===================== */
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        background: '#eef3f8',
        fontFamily: 'Arial, sans-serif',
        color: '#0f172a',
        overflow: 'hidden',
      }}
    >
      {/* ===================== LEFT SIDEBAR ===================== */}
      {renderCompanySidebar()}

      {/* ===================== RIGHT SIDE ===================== */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          height: '100vh',
          overflowY: 'auto',
          position: 'relative',
        }}
      >
        {/* ===================== SIDEBAR TOGGLE BUTTON ===================== */}
        <button
          onClick={() => setSidebarOpen((prev) => !prev)}
          style={{
            position: 'fixed',
            top: 16,
            left: sidebarOpen ? 270 : 16,
            zIndex: 2000,
            padding: '8px 10px',
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            background: '#ffffff',
            cursor: 'pointer',
            transition: 'left 0.25s ease',
          }}
        >
          ☰
        </button>

        {/* ===================== PROJECT DASHBOARD TOP AREA ===================== */}
        {mainPage === 'project-dashboard' && (
          <>
            {/* TOP BAR */}
            <div
              style={{
                background: '#0f172a',
                color: '#ffffff',
                padding: '14px 24px 12px 24px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center',
              }}
            >
              <div
                onClick={() => setActivePage('Dashboard')}
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  cursor: 'pointer',
                  lineHeight: 1.2,
                }}
              >
                {PROJECT_NAME}
                <div style={{ fontSize: 18, fontWeight: 700 }}>Dashboard</div>
              </div>
            </div>

            {/* PROJECT PAGE NAVIGATION */}
            {activePage === 'Dashboard' ? (
              <div
                style={{
                  background: '#ffffff',
                  padding: '12px 24px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderBottom: '1px solid #dbe3ee',
                  boxShadow: '0 1px 4px rgba(15, 23, 42, 0.04)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    gap: 12,
                    flexWrap: 'wrap',
                    background: '#ffffff',
                    padding: '10px 14px',
                    borderRadius: 18,
                    boxShadow: '0 4px 14px rgba(15, 23, 42, 0.08)',
                  }}
                >
                  {pages.map((page) => (
                    <button
                      key={page}
                      onClick={() => setActivePage(page)}
                      style={{
                        padding: '10px 18px',
                        borderRadius: 12,
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#1e293b',
                        fontSize: 14,
                        fontWeight: 600,
                        cursor: 'pointer',
                        minWidth: page === 'Project Tracking' ? 150 : 100,
                      }}
                    >
                      {page}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div
                style={{
                  background: '#ffffff',
                  padding: '14px 24px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: '1px solid #dbe3ee',
                  boxShadow: '0 1px 4px rgba(15, 23, 42, 0.04)',
                }}
              >
                <div style={{ position: 'relative' }}>
                  <button
                    onClick={() => setShowMenu((prev) => !prev)}
                    style={{
                      padding: '10px 18px',
                      borderRadius: 10,
                      border: '1px solid #cbd5e1',
                      background: '#ffffff',
                      fontWeight: 600,
                      cursor: 'pointer',
                      minWidth: 170,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span>{activePage}</span>
                    <span style={{ fontSize: 16 }}>▼</span>
                  </button>

                  {showMenu && (
                    <div
                      style={{
                        position: 'fixed',
                        top: 46,
                        left: sidebarOpen ? 270 : 16,
                        width: 210,
                        background: '#ffffff',
                        border: '1px solid #cbd5e1',
                        borderRadius: 12,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                        zIndex: 100,
                        overflow: 'hidden',
                      }}
                    >
                      {pages.map((page) => (
                        <div
                          key={page}
                          onClick={() => {
                            setActivePage(page);
                            setShowMenu(false);
                          }}
                          style={{
                            padding: '12px 16px',
                            cursor: 'pointer',
                            borderBottom: '1px solid #e2e8f0',
                            fontSize: 14,
                            background: activePage === page ? '#eff6ff' : '#ffffff',
                          }}
                        >
                          {page}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {activePage === 'Schedule' ? (
                  <div style={{ display: 'flex', gap: 10 }}>
                    {['List View', 'Gantt Chart', 'Calendar View'].map((view) => (
                      <button
                        key={view}
                        onClick={() => setScheduleView(view)}
                        style={{
                          padding: '8px 14px',
                          borderRadius: 10,
                          border:
                            scheduleView === view
                              ? '1px solid #2563eb'
                              : '1px solid #cbd5e1',
                          background: scheduleView === view ? '#dbeafe' : '#ffffff',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {view}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div />
                )}
              </div>
            )}
          </>
        )}

        {/* ===================== MAIN PAGE CONTENT ===================== */}
        <div
          style={{
            maxWidth: 'none',
            margin: 0,
            padding: mainPage === 'project-dashboard' ? 24 : '64px 16px 16px 16px',
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          {/* ===================== HOME ===================== */}
          {mainPage === 'home' && (
            <div>
              <h2>Home</h2>
              <div>Coming soon</div>
            </div>
          )}

          {/* ===================== PROJECTS ===================== */}
          {mainPage === 'projects' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 18,
                }}
              >
                <h2 style={{ margin: 0 }}>Projects</h2>

                <button
                  onClick={() => setShowProjectForm(true)}
                  style={primaryButton}
                >
                  + Create New Project
                </button>
              </div>

              <div
                style={{
                  background: '#ffffff',
                  borderRadius: 14,
                  overflow: 'hidden',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
                }}
              >
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f1f5f9' }}>
                      <th style={tableCell}>Project Name</th>
                      <th style={tableCell}>Location</th>
                      <th style={tableCell}>Status</th>
                      <th style={tableCell}>Start Date</th>
                      <th style={tableCell}>End Date</th>
                      <th style={tableCell}>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {projectList.length === 0 ? (
                      <tr>
                        <td style={tableCell} colSpan={5}>
                          No projects yet
                        </td>
                      </tr>
                    ) : (
                      projectList.map((project) => (
                        <tr key={project.id}>
                          <td
                            onClick={() => {
                              setSelectedProject(project);
                              setMainPage('project-dashboard');
                              setActivePage('Dashboard');
                            }}
                            style={{
                              ...tableCell,
                              fontWeight: 700,
                              color: '#2563eb',
                              cursor: 'pointer',
                            }}
                          >
                            {project.name}
                          </td>

                          <td style={tableCell}>{project.location || '-'}</td>
                          <td style={tableCell}>{project.status || '-'}</td>
                          <td style={tableCell}>
                            {project.start_date
                              ? new Date(project.start_date).toLocaleDateString()
                              : '-'}
                          </td>
                          <td style={tableCell}>
                            {project.end_date
                              ? new Date(project.end_date).toLocaleDateString()
                              : '-'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===================== PROJECT DASHBOARD CONTENT ===================== */}
          {mainPage === 'project-dashboard' && (
            <>
              {activePage === 'Dashboard' && (
                <ProjectDashboard
                  project={selectedProject}
                />
              )}

              {activePage === 'Schedule' && <Schedule view={scheduleView} />}

              {activePage === 'Financial' && (
                <FinancialDashboard
                  summary={summary}
                  rows={rows}
                  setRows={setRows}
                  bidRequests={bidRequests}
                  vendorResponses={vendorResponses}
                  purchaseOrders={purchaseOrders}
                  bills={bills}
                  financialTab={financialTab}
                  setFinancialTab={setFinancialTab}
                  loading={loadingFinancial}
                  editingCategoryId={editingCategoryId}
                  setEditingCategoryId={setEditingCategoryId}
                  editingCategoryName={editingCategoryName}
                  setEditingCategoryName={setEditingCategoryName}
                  addingSubcategoryFor={addingSubcategoryFor}
                  setAddingSubcategoryFor={setAddingSubcategoryFor}
                  newSubcategoryName={newSubcategoryName}
                  setNewSubcategoryName={setNewSubcategoryName}
                  addingCategory={addingCategory}
                  setAddingCategory={setAddingCategory}
                  newCategoryName={newCategoryName}
                  setNewCategoryName={setNewCategoryName}
                  contextMenu={contextMenu}
                  setContextMenu={setContextMenu}
                  editingCostCodeId={editingCostCodeId}
                  setEditingCostCodeId={setEditingCostCodeId}
                  editingCostCodeValue={editingCostCodeValue}
                  setEditingCostCodeValue={setEditingCostCodeValue}
                  editingBudgetId={editingBudgetId}
                  setEditingBudgetId={setEditingBudgetId}
                  editingBudgetValue={editingBudgetValue}
                  setEditingBudgetValue={setEditingBudgetValue}
                  loadFinancialData={loadFinancialData}
                  Panel={Panel}
                  SummaryCard={SummaryCard}
                  Fragment={Fragment}
                  tableCell={tableCell}
                  tableCellRight={tableCellRight}
                  tableCellBold={tableCellBold}
                  requestHeaderCell={requestHeaderCell}
                  requestHeaderCenterCell={requestHeaderCenterCell}
                  requestCountCell={requestCountCell}
                  primarySmallButton={primarySmallButton}
                  secondarySmallButton={secondarySmallButton}
                  popupLabel={popupLabel}
                  popupInput={popupInput}
                  popupTextarea={popupTextarea}
                  primaryButton={primaryButton}
                  secondaryButton={secondaryButton}
                  PROJECT_ID={selectedProject.id}
                  PROJECT_NAME={selectedProject.name}
                />
              )}

              {activePage === 'Project Tracking' && (
                <PlaceholderPage title="Project Tracking Page" />
              )}

              {activePage === 'Files' && <PlaceholderPage title="Files Page" />}
              {activePage === 'Reports' && <PlaceholderPage title="Reports Page" />}
            </>
          )}

          {/* ===================== COMPANY FILES ===================== */}
          {/* ===================== COMPANY FILES ===================== */}
          {mainPage === 'company-files' && (
            <div style={{ width: '100%' }}>
              {companyFilesSection === 'Vendors' && (
                <>
                  <button
                    onClick={() => setCompanyFilesSection(null)}
                    style={secondaryButton}
                  >
                    ← Back to Company Files & Records
                  </button>

                  <div style={{ marginTop: 16 }}>
                    <Vendors />
                  </div>
                </>
              )}

              {companyFilesSection === 'CategoriesList' && (
                <>
                  <button
                    onClick={() => setCompanyFilesSection(null)}
                    style={secondaryButton}
                  >
                    ← Back to Company Files & Records
                  </button>

                  <div style={{ marginTop: 16 }}>
                    <Categorieslist />
                  </div>
                </>
              )}

              {!companyFilesSection && (
                <>
                  <h2 style={{ marginTop: 0 }}>Company Files & Records</h2>

                  <div
                    style={{
                      background: '#ffffff',
                      borderRadius: 14,
                      padding: 28,
                      boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
                      minHeight: 'calc(100vh - 160px)',
                    }}
                  >
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, minmax(180px, 1fr))',
                        gap: 28,
                      }}
                    >
                      <div
                        onClick={() => setCompanyFilesSection('Vendors')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: 14,
                          borderRadius: 12,
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ fontSize: 42 }}>📁</div>
                        <div style={{ fontWeight: 800 }}>Vendors</div>
                      </div>

                      <div
                        onClick={() => setCompanyFilesSection('CategoriesList')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: 14,
                          borderRadius: 12,
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ fontSize: 42 }}>📁</div>
                        <div style={{ fontWeight: 800 }}>Categories List</div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}


          {/* ===================== COMPANY FINANCIALS ===================== */}
          {mainPage === 'company-financials' && (
            <CompanyFinancials />
          )}
          {/* ===================== my files ===================== */}
          {
            mainPage === 'my-files' && (
              <div>
                <h2>My Files</h2>
                <div>Coming soon</div>
              </div>
            )
          }
          {/* ===================== Team ===================== */}
          {mainPage === 'team' && (
            <div>
              <h2>Team</h2>

              <div
                style={{
                  background: '#ffffff',
                  borderRadius: 14,
                  padding: 18,
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
                  maxWidth: 700,
                }}
              >
                <h3 style={{ marginTop: 0 }}>Messages</h3>

                {[
                  { name: 'PM Team', message: 'Schedule update discussion', unread: 2 },
                  { name: 'ABC Vendor', message: 'Invoice question', unread: 1 },
                  { name: 'Client', message: 'Project update', unread: 0 },
                ].map((chat) => (
                  <div
                    key={chat.name}
                    style={{
                      padding: '12px 0',
                      borderBottom: '1px solid #e2e8f0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 800 }}>{chat.name}</div>
                      <div style={{ color: '#64748b', fontSize: 13 }}>{chat.message}</div>
                    </div>

                    {chat.unread > 0 && (
                      <div
                        style={{
                          background: '#ef4444',
                          color: '#ffffff',
                          borderRadius: 999,
                          padding: '4px 8px',
                          fontSize: 12,
                          fontWeight: 800,
                          height: 18,
                        }}
                      >
                        {chat.unread}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          {/* ===================== settings ===================== */}
          {
            mainPage === 'settings' && (
              <div>
                <h2>Settings</h2>
                <div>Coming soon</div>
              </div>
            )
          }
        </div>
      </div>
    </div>
  );
}





/* =========================================================
   9. DASHBOARD PAGE
========================================================= */
function Dashboard() {
  return (
    <div>
      <div
        style={{
          background: '#ffffff',
          padding: 20,
          borderRadius: 18,
          marginBottom: 20,
          boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1fr',
            gap: 14,
          }}
        >
          <InfoBox label="Project Name" value="Project X" />
          <InfoBox label="Status Date" value="26-Jul-25" />
          <InfoBox label="Overall Status" value="Red" red />
        </div>

        <div
          style={{
            marginTop: 14,
            padding: '14px 16px',
            borderRadius: 12,
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            fontSize: 14,
            color: '#334155',
            textAlign: 'center',
          }}
        >
          <strong>Project Commentary:</strong> The project status is red as there are too
          many risks.
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: 18,
          marginBottom: 18,
        }}
      >
        <Panel title="Schedule">Schedule / timeline area</Panel>
        <Panel title="Tasks">Task status chart</Panel>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr 1fr',
          gap: 18,
        }}
      >
        <Panel title="Budget">Chart</Panel>
        <Panel title="Risks">Chart</Panel>
        <Panel title="Issues">Chart</Panel>
        <Panel title="Actions">Chart</Panel>
      </div>
    </div>
  );
}

/* =========================================================
   10. SCHEDULE PAGE
========================================================= */
function Schedule({ view }) {
  return (
    <Panel title={`Schedule - ${view}`}>
      <div
        style={{
          height: 560,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#64748b',
          fontSize: 28,
          fontWeight: 700,
        }}
      >
        {view}
      </div>
    </Panel>
  );
}



/* =========================================================
   12. GENERIC COMPONENTS
========================================================= */
function PlaceholderPage({ title }) {
  return <Panel title={title}>Coming next</Panel>;
}
function Panel({ title, children }) {
  return (
    <div
      style={{
        background: '#ffffff',
        borderRadius: 18,
        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          background: '#dbe7f4',
          padding: 14,
          fontWeight: 700,
          textAlign: 'center',
          fontSize: 16,
        }}
      >
        {title}
      </div>
      <div
        style={{
          padding: 18,
          color: '#334155',
        }}
      >
        {children}
      </div>
    </div>
  );
}

function SummaryCard({ label, value }) {
  return (
    <div
      style={{
        background: '#ffffff',
        borderRadius: 16,
        padding: '18px 16px',
        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: 13, color: '#64748b', marginBottom: 10 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700 }}>{value}</div>
    </div>
  );
}
function InfoBox({ label, value, red = false }) {
  return (
    <div
      style={{
        background: red ? '#fee2e2' : '#f8fafc',
        borderRadius: 14,
        padding: '16px 18px',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: 13, color: '#64748b', marginBottom: 10 }}>{label}</div>
      <div
        style={{
          fontSize: 20,
          fontWeight: 700,
          color: red ? '#b91c1c' : '#0f172a',
        }}
      >
        {value}
      </div>
    </div>
  );
}




/* =========================================================
   13. SHARED STYLES
========================================================= */
const popupLabel = {
  display: 'block',
  marginBottom: 6,
  fontWeight: 600,
};

const popupInput = {
  width: '100%',
  padding: 10,
  borderRadius: 10,
  border: '1px solid #cbd5e1',
  marginBottom: 14,
  boxSizing: 'border-box',
};

const popupTextarea = {
  width: '100%',
  padding: 10,
  borderRadius: 10,
  border: '1px solid #cbd5e1',
  marginBottom: 14,
  boxSizing: 'border-box',
};

const primaryButton = {
  padding: '10px 16px',
  borderRadius: 10,
  border: 'none',
  background: '#2563eb',
  color: '#ffffff',
  cursor: 'pointer',
  fontWeight: 600,
};

const secondaryButton = {
  padding: '10px 16px',
  borderRadius: 10,
  border: '1px solid #cbd5e1',
  background: '#ffffff',
  cursor: 'pointer',
  fontWeight: 600,
};

const primarySmallButton = {
  padding: '8px 14px',
  borderRadius: 10,
  border: 'none',
  background: '#2563eb',
  color: '#ffffff',
  fontWeight: 600,
  cursor: 'pointer',
};
const secondarySmallButton = {
  padding: '6px 10px',
  borderRadius: 6,
  border: '1px solid #cbd5e1',
  background: '#fff',
  color: '#0f172a',
  fontWeight: 600,
  cursor: 'pointer',
};

const tableCell = {
  padding: '14px 16px',
  borderBottom: '1px solid #e2e8f0',
  fontSize: 14,
  textAlign: 'left',
};

const tableCellBold = {
  ...tableCell,
  fontWeight: 700,
};

const tableCellRight = {
  ...tableCell,
  textAlign: 'right',
};

const tableCellRightBold = {
  ...tableCellRight,
  fontWeight: 700,
};

const requestHeaderCell = {
  padding: 14,
  textAlign: 'left',
  borderBottom: '1px solid #cbd5e1',
};

const requestHeaderCenterCell = {
  padding: 14,
  textAlign: 'center',
  borderBottom: '1px solid #cbd5e1',
};

const requestCountCell = {
  padding: 14,
  borderBottom: '1px solid #e2e8f0',
  textAlign: 'center',
  fontWeight: 600,
};