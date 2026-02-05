// src/modules/company/routes.js
import React, { Suspense } from "react";
import { Navigate } from "react-router-dom";
import RoleGuard from "../../shared/guards/RoleGuard";

// helper: guard + suspense
const Guarded = ({ children }) => (
  <RoleGuard allow="company">
    <Suspense fallback={<div className="p-4">Loading company…</div>}>
      {children}
    </Suspense>
  </RoleGuard>
);

// =======================
// LAZY IMPORTS
// =======================

const Dashboard = React.lazy(() => import("./views/dashboard/Dashboard"));
const Colors = React.lazy(() => import("./views/theme/colors/Colors"));
const Typography = React.lazy(() =>
  import("./views/theme/typography/Typography")
);

// Base
const Accordion = React.lazy(() => import("./views/base/accordion/Accordion"));
const Breadcrumbs = React.lazy(() =>
  import("./views/base/breadcrumbs/Breadcrumbs")
);
const Cards = React.lazy(() => import("./views/base/cards/Cards"));
const Carousels = React.lazy(() => import("./views/base/carousels/Carousels"));
const Collapses = React.lazy(() => import("./views/base/collapses/Collapses"));
const ListGroups = React.lazy(() =>
  import("./views/base/list-groups/ListGroups")
);
const Navs = React.lazy(() => import("./views/base/navs/Navs"));
const Paginations = React.lazy(() =>
  import("./views/base/paginations/Paginations")
);
const Placeholders = React.lazy(() =>
  import("./views/base/placeholders/Placeholders")
);
const Popovers = React.lazy(() => import("./views/base/popovers/Popovers"));
const Progress = React.lazy(() => import("./views/base/progress/Progress"));
const Spinners = React.lazy(() => import("./views/base/spinners/Spinners"));
const Tabs = React.lazy(() => import("./views/base/tabs/Tabs"));
const Tables = React.lazy(() => import("./views/base/tables/Tables"));
const Tooltips = React.lazy(() => import("./views/base/tooltips/Tooltips"));

// Buttons
const Buttons = React.lazy(() => import("./views/buttons/buttons/Buttons"));
const ButtonGroups = React.lazy(() =>
  import("./views/buttons/button-groups/ButtonGroups")
);
const Dropdowns = React.lazy(() =>
  import("./views/buttons/dropdowns/Dropdowns")
);

// Charts
const Charts = React.lazy(() => import("./views/charts/Charts"));

// Forms
const FormControl = React.lazy(() =>
  import("./views/forms/form-control/FormControl")
);
const Select = React.lazy(() => import("./views/forms/select/Select"));
const ChecksRadios = React.lazy(() =>
  import("./views/forms/checks-radios/ChecksRadios")
);
const Range = React.lazy(() => import("./views/forms/range/Range"));
const InputGroup = React.lazy(() =>
  import("./views/forms/input-group/InputGroup")
);
const FloatingLabels = React.lazy(() =>
  import("./views/forms/floating-labels/FloatingLabels")
);
const Layout = React.lazy(() => import("./views/forms/layout/Layout"));
const Validation = React.lazy(() =>
  import("./views/forms/validation/Validation")
);

// Icons
const CoreUIIcons = React.lazy(() =>
  import("./views/icons/coreui-icons/CoreUIIcons")
);
const Flags = React.lazy(() => import("./views/icons/flags/Flags"));
const Brands = React.lazy(() => import("./views/icons/brands/Brands"));

// Notifications
const Alerts = React.lazy(() => import("./views/notifications/alerts/Alerts"));
const Badges = React.lazy(() =>
  import("./views/notifications/badges/Badges")
);
const Modals = React.lazy(() =>
  import("./views/notifications/modals/Modals")
);
const Toasts = React.lazy(() =>
  import("./views/notifications/toasts/Toasts")
);

// Widgets
const Widgets = React.lazy(() => import("./views/widgets/Widgets"));

// =======================
// COMPANY PAGES
// =======================
const Role1Page = React.lazy(() => import("./views/company/Roles/Role1Page"));
const AddRole = React.lazy(() => import("./views/company/Roles/AddRole"));
const RoleBehaviouralQuestionnaire = React.lazy(() =>
  import("./views/company/Roles/RoleBehaviouralQuestionnaire")
);

const CompanyProfile = React.lazy(() =>
  import("./views/company/profile/CompanyProfile")
);
const CompanyProfileAbout = React.lazy(() =>
  import("./views/company/profile/CompanyProfileAbout")
);
const CompanyProfileHiring = React.lazy(() =>
  import("./views/company/profile/CompanyProfileHiring")
);
const CompanyProfileCompliance = React.lazy(() =>
  import("./views/company/profile/CompanyProfileCompliance")
);
const CompanyProfileAddress = React.lazy(() =>
  import("./views/company/profile/CompanyProfileAddress")
);
const CompanyProfileMedia = React.lazy(() =>
  import("./views/company/profile/CompanyProfileMedia")
);

const CandidateProfilePage = React.lazy(() =>
  import("./views/candidates/CandidateProfilePage")
);

const PrivacyPolicy = React.lazy(() =>
  import("./views/company/sidebar/PrivacyPolicy")
);
const TermsAndConditions = React.lazy(() =>
  import("./views/company/sidebar/TermsAndConditions")
);
const HelpCenter = React.lazy(() =>
  import("./views/company/sidebar/HelpCenter")
);
const Settings = React.lazy(() => import("./components/Settings"));
const ProfileReviewPage = React.lazy(() =>
  import('./views/company/profile/ProfileReviewPage')
)


// =======================
// ROUTES EXPORT
// =======================
const routes = [
  { path: "/company", element: <Navigate to="/company/dashboard" replace /> },

  {
    path: "/company/dashboard",
    name: "Dashboard",
    element: (
      <Guarded>
        <Dashboard />
      </Guarded>
    ),
  },
  {
    path: "/company/settings",
    name: "Settings",
    element: (
      <Guarded>
        <Settings />
      </Guarded>
    ),
  },

  // =====================================================
  // COREUI TEMPLATE ROUTES
  // =====================================================
  { path: "/company/theme", name: "Theme", element: <Guarded><Colors /></Guarded> },
  { path: "/company/theme/colors", name: "Colors", element: <Guarded><Colors /></Guarded> },
  { path: "/company/theme/typography", name: "Typography", element: <Guarded><Typography /></Guarded> },

  { path: "/company/base", name: "Base", element: <Guarded><Cards /></Guarded> },
  { path: "/company/base/accordion", name: "Accordion", element: <Guarded><Accordion /></Guarded> },
  { path: "/company/base/breadcrumbs", name: "Breadcrumbs", element: <Guarded><Breadcrumbs /></Guarded> },
  { path: "/company/base/cards", name: "Cards", element: <Guarded><Cards /></Guarded> },
  { path: "/company/base/carousels", name: "Carousel", element: <Guarded><Carousels /></Guarded> },
  { path: "/company/base/collapses", name: "Collapse", element: <Guarded><Collapses /></Guarded> },
  { path: "/company/base/list-groups", name: "List Groups", element: <Guarded><ListGroups /></Guarded> },
  { path: "/company/base/navs", name: "Navs", element: <Guarded><Navs /></Guarded> },
  { path: "/company/base/paginations", name: "Paginations", element: <Guarded><Paginations /></Guarded> },
  { path: "/company/base/placeholders", name: "Placeholders", element: <Guarded><Placeholders /></Guarded> },
  { path: "/company/base/popovers", name: "Popovers", element: <Guarded><Popovers /></Guarded> },
  { path: "/company/base/progress", name: "Progress", element: <Guarded><Progress /></Guarded> },
  { path: "/company/base/spinners", name: "Spinners", element: <Guarded><Spinners /></Guarded> },
  { path: "/company/base/tabs", name: "Tabs", element: <Guarded><Tabs /></Guarded> },
  { path: "/company/base/tables", name: "Tables", element: <Guarded><Tables /></Guarded> },
  { path: "/company/base/tooltips", name: "Tooltips", element: <Guarded><Tooltips /></Guarded> },

  { path: "/company/buttons", name: "Buttons", element: <Guarded><Buttons /></Guarded> },
  { path: "/company/buttons/buttons", name: "Buttons", element: <Guarded><Buttons /></Guarded> },
  { path: "/company/buttons/dropdowns", name: "Dropdowns", element: <Guarded><Dropdowns /></Guarded> },
  { path: "/company/buttons/button-groups", name: "Button Groups", element: <Guarded><ButtonGroups /></Guarded> },

  { path: "/company/charts", name: "Charts", element: <Guarded><Charts /></Guarded> },

  { path: "/company/forms", name: "Forms", element: <Guarded><FormControl /></Guarded> },
  { path: "/company/forms/form-control", name: "Form Control", element: <Guarded><FormControl /></Guarded> },
  { path: "/company/forms/select", name: "Select", element: <Guarded><Select /></Guarded> },
  { path: "/company/forms/checks-radios", name: "Checks & Radios", element: <Guarded><ChecksRadios /></Guarded> },
  { path: "/company/forms/range", name: "Range", element: <Guarded><Range /></Guarded> },
  { path: "/company/forms/input-group", name: "Input Group", element: <Guarded><InputGroup /></Guarded> },
  { path: "/company/forms/floating-labels", name: "Floating Labels", element: <Guarded><FloatingLabels /></Guarded> },
  { path: "/company/forms/layout", name: "Layout", element: <Guarded><Layout /></Guarded> },
  { path: "/company/forms/validation", name: "Validation", element: <Guarded><Validation /></Guarded> },

  { path: "/company/icons", name: "Icons", element: <Guarded><CoreUIIcons /></Guarded> },
  { path: "/company/icons/coreui-icons", name: "CoreUI Icons", element: <Guarded><CoreUIIcons /></Guarded> },
  { path: "/company/icons/flags", name: "Flags", element: <Guarded><Flags /></Guarded> },
  { path: "/company/icons/brands", name: "Brands", element: <Guarded><Brands /></Guarded> },

  { path: "/company/notifications", name: "Notifications", element: <Guarded><Alerts /></Guarded> },
  { path: "/company/notifications/alerts", name: "Alerts", element: <Guarded><Alerts /></Guarded> },
  { path: "/company/notifications/badges", name: "Badges", element: <Guarded><Badges /></Guarded> },
  { path: "/company/notifications/modals", name: "Modals", element: <Guarded><Modals /></Guarded> },
  { path: "/company/notifications/toasts", name: "Toasts", element: <Guarded><Toasts /></Guarded> },

  { path: "/company/widgets", name: "Widgets", element: <Guarded><Widgets /></Guarded> },

  // =====================================================
  // ✅ YOUR COMPANY ROLE ROUTES
  // =====================================================

  // Optional “overview” route (Role1Page will redirect to first role if no param)
  {
    path: "/company/roles/overview",
    name: "Role Overview",
    element: (
      <Guarded>
        <Role1Page />
      </Guarded>
    ),
  },

  // ✅ NEW: true “new page” URL for each role
  {
    path: "/company/roles/:roleId",
    name: "Role Detail",
    element: (
      <Guarded>
        <Role1Page />
      </Guarded>
    ),
  },

  {
    path: "/company/roles/add",
    name: "Add Role",
    element: (
      <Guarded>
        <AddRole />
      </Guarded>
    ),
  },
  {
    path: "/company/roles/RoleBehaviouralQuestionnaire",
    name: "Role Behavioural Questionnaire",
    element: (
      <Guarded>
        <RoleBehaviouralQuestionnaire />
      </Guarded>
    ),
  },

  // Company Profile
  {
    path: "/company/profile",
    name: "Company Profile",
    element: (
      <Guarded>
        <CompanyProfile />
      </Guarded>
    ),
  },
  {
    path: "/company/profile/about",
    name: "About & Branding",
    element: (
      <Guarded>
        <CompanyProfileAbout />
      </Guarded>
    ),
  },
  {
    path: "/company/profile/hiring",
    name: "Hiring & Work Model",
    element: (
      <Guarded>
        <CompanyProfileHiring />
      </Guarded>
    ),
  },
  {
    path: "/company/profile/compliance",
    name: "Compliance / Regulatory",
    element: (
      <Guarded>
        <CompanyProfileCompliance />
      </Guarded>
    ),
  },
  {
    path: "/company/profile/address",
    name: "Address & Registration",
    element: (
      <Guarded>
        <CompanyProfileAddress />
      </Guarded>
    ),
  },
  {
    path: "/company/profile/media",
    name: "Media & Attachments",
    element: (
      <Guarded>
        <CompanyProfileMedia />
      </Guarded>
    ),
  },
  { path: '/company/profile/review', name: 'Profile Review', element: <ProfileReviewPage /> },


  {
    path: "/company/privacy",
    name: "Privacy Policy",
    element: (
      <Guarded>
        <PrivacyPolicy />
      </Guarded>
    ),
  },
  {
    path: "/company/terms",
    name: "Terms & Conditions",
    element: (
      <Guarded>
        <TermsAndConditions />
      </Guarded>
    ),
  },
  {
    path: "/company/help",
    name: "Help Center",
    element: (
      <Guarded>
        <HelpCenter />
      </Guarded>
    ),
  },

  {
    path: "/company/candidates/:id",
    name: "Candidate Profile",
    element: (
      <Guarded>
        <CandidateProfilePage />
      </Guarded>
    ),
  },
];

export default routes;
