// src/modules/candidate/routes.js
import React, { Suspense } from "react";
import { Navigate } from "react-router-dom";
import RoleGuard from "../../shared/guards/RoleGuard";

// ✅ Always wrap lazy components
const withSuspense = (Comp) => (
  <Suspense fallback={<div className="p-4">Loading…</div>}>
    <Comp />
  </Suspense>
);

// ✅ Redirect helper (old URL -> new URL)
const makeRedirect = (to) =>
  function Redirector() {
    return <Navigate to={to} replace />;
  };

// =====================================================
// LAZY IMPORTS (same as your file)
// =====================================================

// Dashboard
const CandidateDashboard = React.lazy(() => import("./views/dashboard/Dashboard"));
const FullProfileView = React.lazy(() =>
  import("./views/candidate/FullProfileView")
);

// Theme
const Colors = React.lazy(() => import("./views/theme/colors/Colors"));
const Typography = React.lazy(() => import("./views/theme/typography/Typography"));

// Base
const Accordion = React.lazy(() => import("./views/base/accordion/Accordion"));
const Breadcrumbs = React.lazy(() => import("./views/base/breadcrumbs/Breadcrumbs"));
const Cards = React.lazy(() => import("./views/base/cards/Cards"));
const Carousels = React.lazy(() => import("./views/base/carousels/Carousels"));
const Collapses = React.lazy(() => import("./views/base/collapses/Collapses"));
const ListGroups = React.lazy(() => import("./views/base/list-groups/ListGroups"));
const Navs = React.lazy(() => import("./views/base/navs/Navs"));
const Paginations = React.lazy(() => import("./views/base/paginations/Paginations"));
const Placeholders = React.lazy(() => import("./views/base/placeholders/Placeholders"));
const Popovers = React.lazy(() => import("./views/base/popovers/Popovers"));
const Progress = React.lazy(() => import("./views/base/progress/Progress"));
const Spinners = React.lazy(() => import("./views/base/spinners/Spinners"));
const Tabs = React.lazy(() => import("./views/base/tabs/Tabs"));
const Tables = React.lazy(() => import("./views/base/tables/Tables"));
const Tooltips = React.lazy(() => import("./views/base/tooltips/Tooltips"));

// Buttons
const Buttons = React.lazy(() => import("./views/buttons/buttons/Buttons"));
const ButtonGroups = React.lazy(() => import("./views/buttons/button-groups/ButtonGroups"));
const Dropdowns = React.lazy(() => import("./views/buttons/dropdowns/Dropdowns"));

// Charts / Icons / Notifications / Widgets
const Charts = React.lazy(() => import("./views/charts/Charts"));
const CoreUIIcons = React.lazy(() => import("./views/icons/coreui-icons/CoreUIIcons"));
const Flags = React.lazy(() => import("./views/icons/flags/Flags"));
const Brands = React.lazy(() => import("./views/icons/brands/Brands"));

const Alerts = React.lazy(() => import("./views/notifications/alerts/Alerts"));
const Badges = React.lazy(() => import("./views/notifications/badges/Badges"));
const Modals = React.lazy(() => import("./views/notifications/modals/Modals"));
const Toasts = React.lazy(() => import("./views/notifications/toasts/Toasts"));

const Widgets = React.lazy(() => import("./views/widgets/Widgets"));

// Candidate pages
const CandidateProfile = React.lazy(() => import("./views/candidate/CandidateProfile"));
const CandidateKYC = React.lazy(() => import("./views/candidate/CandidateKYC"));
const BaseProfileEducation = React.lazy(() => import("./views/candidate/BaseProfileEducation"));
const Experience = React.lazy(() => import("./views/candidate/Experience"));
const CandidateJobPreferences = React.lazy(() =>
  import("./views/candidate/CandidateJobPreferences")
);
// ✅ NEW: Settings
const CandidateSettings = React.lazy(() => import("./views/Settings"));
const PrivacyPolicy = React.lazy(() => import("./views/candidate/PrivacyPolicy"));
const TermsAndConditions = React.lazy(() => import("./views/candidate/TermsAndConditions"));
const HelpCenter = React.lazy(() => import("./views/candidate/HelpCenter"));



// Behavioural
const MotivatorAssessment = React.lazy(() => import("./views/behavioural/MotivatorAssessment"));
const ArchetypePattern = React.lazy(() => import("./views/behavioural/ArchetypePattern"));
const WorkStyleInputs = React.lazy(() => import("./views/behavioural/WorkStyleInputs"));
const CareerTrajectoryInput = React.lazy(() =>
  import("./views/behavioural/CareerTrajectoryInput")
);
const GrowthArc = React.lazy(() => import("./views/behavioural/GrowthArc"));


// Technical
const TechnicalAssessment = React.lazy(() => import("./views/Technical/TechnicalAssessment"));

// =====================================================
// WRAPPER COMPONENTS (important because AppContent does <route.element />)
// =====================================================

// Dashboard guarded
const CandidateDashboardRoute = () => (
  <RoleGuard allow="candidate">
    {withSuspense(CandidateDashboard)}
  </RoleGuard>
);
const FullProfileViewPage = () => withSuspense(FullProfileView);


// Generic wrappers
const ColorsPage = () => withSuspense(Colors);
const TypographyPage = () => withSuspense(Typography);

const AccordionPage = () => withSuspense(Accordion);
const BreadcrumbsPage = () => withSuspense(Breadcrumbs);
const CardsPage = () => withSuspense(Cards);
const CarouselsPage = () => withSuspense(Carousels);
const CollapsesPage = () => withSuspense(Collapses);
const ListGroupsPage = () => withSuspense(ListGroups);
const NavsPage = () => withSuspense(Navs);
const PaginationsPage = () => withSuspense(Paginations);
const PlaceholdersPage = () => withSuspense(Placeholders);
const PopoversPage = () => withSuspense(Popovers);
const ProgressPage = () => withSuspense(Progress);
const SpinnersPage = () => withSuspense(Spinners);
const TabsPage = () => withSuspense(Tabs);
const TablesPage = () => withSuspense(Tables);
const TooltipsPage = () => withSuspense(Tooltips);

const ButtonsPage = () => withSuspense(Buttons);
const ButtonGroupsPage = () => withSuspense(ButtonGroups);
const DropdownsPage = () => withSuspense(Dropdowns);

const ChartsPage = () => withSuspense(Charts);
const CoreUIIconsPage = () => withSuspense(CoreUIIcons);
const FlagsPage = () => withSuspense(Flags);
const BrandsPage = () => withSuspense(Brands);

const AlertsPage = () => withSuspense(Alerts);
const BadgesPage = () => withSuspense(Badges);
const ModalsPage = () => withSuspense(Modals);
const ToastsPage = () => withSuspense(Toasts);

const WidgetsPage = () => withSuspense(Widgets);

// Candidate flow pages
const CandidateProfilePage = () => withSuspense(CandidateProfile);
const CandidateKYCPage = () => withSuspense(CandidateKYC);
const BaseProfileEducationPage = () => withSuspense(BaseProfileEducation);
const ExperiencePage = () => withSuspense(Experience);
const CandidateJobPreferencesPage = () => withSuspense(CandidateJobPreferences);
// ✅ NEW: Settings wrapper
const CandidateSettingsPage = () => withSuspense(CandidateSettings);
const PrivacyPolicyPage = () => withSuspense(PrivacyPolicy);
const TermsAndConditionsPage = () => withSuspense(TermsAndConditions);
const HelpCenterPage = () => withSuspense(HelpCenter);



const MotivatorAssessmentPage = () => withSuspense(MotivatorAssessment);
const ArchetypePatternPage = () => withSuspense(ArchetypePattern);
const WorkStyleInputsPage = () => withSuspense(WorkStyleInputs);
const CareerTrajectoryInputPage = () => withSuspense(CareerTrajectoryInput);
const GrowthArcPage = () => withSuspense(GrowthArc);
const RoleSelectionPage = () => withSuspense(RoleSelection);

const TechnicalAssessmentPage = () => withSuspense(TechnicalAssessment);


// =====================================================
// ✅ CANONICAL ROUTES (all under /candidate/...)
// =====================================================
const canonicalRoutes = [
  // Dashboard
  { path: "/candidate/dashboard", name: "Candidate Dashboard", element: CandidateDashboardRoute },
  // ✅ add this
  { path: "/candidate/full-profile", name: "Full Profile", element: FullProfileViewPage },

  // Theme
  { path: "/candidate/theme", name: "Theme", element: ColorsPage, exact: true },
  { path: "/candidate/theme/colors", name: "Colors", element: ColorsPage },
  { path: "/candidate/theme/typography", name: "Typography", element: TypographyPage },

  // Base
  { path: "/candidate/base", name: "Base", element: CardsPage, exact: true },
  { path: "/candidate/base/accordion", name: "Accordion", element: AccordionPage },
  { path: "/candidate/base/breadcrumbs", name: "Breadcrumbs", element: BreadcrumbsPage },
  { path: "/candidate/base/cards", name: "Cards", element: CardsPage },
  { path: "/candidate/base/carousels", name: "Carousel", element: CarouselsPage },
  { path: "/candidate/base/collapses", name: "Collapse", element: CollapsesPage },
  { path: "/candidate/base/list-groups", name: "List Groups", element: ListGroupsPage },
  { path: "/candidate/base/navs", name: "Navs", element: NavsPage },
  { path: "/candidate/base/paginations", name: "Paginations", element: PaginationsPage },
  { path: "/candidate/base/placeholders", name: "Placeholders", element: PlaceholdersPage },
  { path: "/candidate/base/popovers", name: "Popovers", element: PopoversPage },
  { path: "/candidate/base/progress", name: "Progress", element: ProgressPage },
  { path: "/candidate/base/spinners", name: "Spinners", element: SpinnersPage },
  { path: "/candidate/base/tabs", name: "Tabs", element: TabsPage },
  { path: "/candidate/base/tables", name: "Tables", element: TablesPage },
  { path: "/candidate/base/tooltips", name: "Tooltips", element: TooltipsPage },

  // Buttons
  { path: "/candidate/buttons", name: "Buttons", element: ButtonsPage, exact: true },
  { path: "/candidate/buttons/buttons", name: "Buttons", element: ButtonsPage },
  { path: "/candidate/buttons/dropdowns", name: "Dropdowns", element: DropdownsPage },
  { path: "/candidate/buttons/button-groups", name: "Button Groups", element: ButtonGroupsPage },

  // Charts
  { path: "/candidate/charts", name: "Charts", element: ChartsPage },

  // Forms (CoreUI demo pages)
  { path: "/candidate/forms", name: "Forms", element: () => <div className="p-4">Forms index</div>, exact: true },

  // Icons
  { path: "/candidate/icons", exact: true, name: "Icons", element: CoreUIIconsPage },
  { path: "/candidate/icons/coreui-icons", name: "CoreUI Icons", element: CoreUIIconsPage },
  { path: "/candidate/icons/flags", name: "Flags", element: FlagsPage },
  { path: "/candidate/icons/brands", name: "Brands", element: BrandsPage },

  // Notifications
  { path: "/candidate/notifications", name: "Notifications", element: AlertsPage, exact: true },
  { path: "/candidate/notifications/alerts", name: "Alerts", element: AlertsPage },
  { path: "/candidate/notifications/badges", name: "Badges", element: BadgesPage },
  { path: "/candidate/notifications/modals", name: "Modals", element: ModalsPage },
  { path: "/candidate/notifications/toasts", name: "Toasts", element: ToastsPage },

  // Widgets
  { path: "/candidate/widgets", name: "Widgets", element: WidgetsPage },

  // ✅ Your candidate flow pages (canonical)
  { path: "/candidate/personal", name: "Personal Details", element: CandidateProfilePage },
  { path: "/candidate/kyc", name: "KYC Upload", element: CandidateKYCPage },

  { path: "/candidate/base-profile-education", name: "Base Profile Education", element: BaseProfileEducationPage },
  { path: "/candidate/experience", name: "Experience", element: ExperiencePage },
  { path: "/candidate/job-preferences", name: "Candidate Job Preferences", element: CandidateJobPreferencesPage },
    // ✅ NEW: Settings
  { path: "/candidate/settings", name: "Settings", element: CandidateSettingsPage },
  { path: "/candidate/privacy", name: "Privacy Policy", element: PrivacyPolicyPage },
  { path: "/candidate/terms", name: "Terms & Conditions", element: TermsAndConditionsPage },
  { path: "/candidate/help", name: "Help Center", element: HelpCenterPage },



  { path: "/candidate/motivator-assessment", name: "Motivator Assessment", element: MotivatorAssessmentPage },
  { path: "/candidate/archetype-pattern", name: "Archetype Pattern Questions", element: ArchetypePatternPage },
  { path: "/candidate/work-style-inputs", name: "WorkStyleInputs", element: WorkStyleInputsPage },
  { path: "/candidate/career-trajectory-input", name: "Career Trajectory Input", element: CareerTrajectoryInputPage },
  { path: "/candidate/growth-arc", name: "Growth Arc", element: GrowthArcPage },
  { path: "/candidate/role-selection", name: "Role Selection", element: RoleSelectionPage },

  { path: "/candidate/technical-assessment", name: "Technical Assessment", element: TechnicalAssessmentPage },
];

// =====================================================
// ✅ LEGACY ALIASES (old URLs still work)
// This fixes: base-profile, experience, job-pref, motivator etc.
// =====================================================
const legacyRoutes = [
  // Candidate flow old paths
  { path: "/base-profile-education", name: "Legacy", element: makeRedirect("/candidate/base-profile-education") },
  { path: "/experience", name: "Legacy", element: makeRedirect("/candidate/experience") },
  { path: "/candidate/job-preferences", name: "Legacy", element: makeRedirect("/candidate/job-preferences") },

  { path: "/motivator-assessment", name: "Legacy", element: makeRedirect("/candidate/motivator-assessment") },
  { path: "/archetype-pattern", name: "Legacy", element: makeRedirect("/candidate/archetype-pattern") },
  { path: "/work-style-inputs", name: "Legacy", element: makeRedirect("/candidate/work-style-inputs") },
  { path: "/career-trajectory-input", name: "Legacy", element: makeRedirect("/candidate/career-trajectory-input") },
  { path: "/growth-arc", name: "Legacy", element: makeRedirect("/candidate/growth-arc") },
  { path: "/candidate/role-selection", name: "Role Selection", element: RoleSelectionPage },

  { path: "/technical-assessment", name: "Legacy", element: makeRedirect("/candidate/technical-assessment") },

  // CoreUI demo old paths (optional but keeps old template links working)
  { path: "/theme", name: "Legacy", element: makeRedirect("/candidate/theme") },
  { path: "/theme/colors", name: "Legacy", element: makeRedirect("/candidate/theme/colors") },
  { path: "/theme/typography", name: "Legacy", element: makeRedirect("/candidate/theme/typography") },

  { path: "/base", name: "Legacy", element: makeRedirect("/candidate/base") },
  { path: "/base/accordion", name: "Legacy", element: makeRedirect("/candidate/base/accordion") },
  { path: "/base/breadcrumbs", name: "Legacy", element: makeRedirect("/candidate/base/breadcrumbs") },
  { path: "/base/cards", name: "Legacy", element: makeRedirect("/candidate/base/cards") },
  { path: "/base/carousels", name: "Legacy", element: makeRedirect("/candidate/base/carousels") },
  { path: "/base/collapses", name: "Legacy", element: makeRedirect("/candidate/base/collapses") },
  { path: "/base/list-groups", name: "Legacy", element: makeRedirect("/candidate/base/list-groups") },
  { path: "/base/navs", name: "Legacy", element: makeRedirect("/candidate/base/navs") },
  { path: "/base/paginations", name: "Legacy", element: makeRedirect("/candidate/base/paginations") },
  { path: "/base/placeholders", name: "Legacy", element: makeRedirect("/candidate/base/placeholders") },
  { path: "/base/popovers", name: "Legacy", element: makeRedirect("/candidate/base/popovers") },
  { path: "/base/progress", name: "Legacy", element: makeRedirect("/candidate/base/progress") },
  { path: "/base/spinners", name: "Legacy", element: makeRedirect("/candidate/base/spinners") },
  { path: "/base/tabs", name: "Legacy", element: makeRedirect("/candidate/base/tabs") },
  { path: "/base/tables", name: "Legacy", element: makeRedirect("/candidate/base/tables") },
  { path: "/base/tooltips", name: "Legacy", element: makeRedirect("/candidate/base/tooltips") },

  { path: "/buttons", name: "Legacy", element: makeRedirect("/candidate/buttons") },
  { path: "/buttons/buttons", name: "Legacy", element: makeRedirect("/candidate/buttons/buttons") },
  { path: "/buttons/dropdowns", name: "Legacy", element: makeRedirect("/candidate/buttons/dropdowns") },
  { path: "/buttons/button-groups", name: "Legacy", element: makeRedirect("/candidate/buttons/button-groups") },

  { path: "/charts", name: "Legacy", element: makeRedirect("/candidate/charts") },

  { path: "/icons", name: "Legacy", element: makeRedirect("/candidate/icons") },
  { path: "/icons/coreui-icons", name: "Legacy", element: makeRedirect("/candidate/icons/coreui-icons") },
  { path: "/icons/flags", name: "Legacy", element: makeRedirect("/candidate/icons/flags") },
  { path: "/icons/brands", name: "Legacy", element: makeRedirect("/candidate/icons/brands") },

  { path: "/notifications", name: "Legacy", element: makeRedirect("/candidate/notifications") },
  { path: "/notifications/alerts", name: "Legacy", element: makeRedirect("/candidate/notifications/alerts") },
  { path: "/notifications/badges", name: "Legacy", element: makeRedirect("/candidate/notifications/badges") },
  { path: "/notifications/modals", name: "Legacy", element: makeRedirect("/candidate/notifications/modals") },
  { path: "/notifications/toasts", name: "Legacy", element: makeRedirect("/candidate/notifications/toasts") },

  { path: "/widgets", name: "Legacy", element: makeRedirect("/candidate/widgets") },
  { path: "/full-profile", name: "Legacy", element: makeRedirect("/candidate/full-profile") },

];

export default [...canonicalRoutes, ...legacyRoutes];
