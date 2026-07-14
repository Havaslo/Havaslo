import { createBrowserRouter } from "react-router-dom";
import { OnboardingScreen } from "./components/onboarding/OnboardingScreen";
import { RoleSelectionScreen } from "./components/onboarding/RoleSelectionScreen";
import { AuthScreen } from "./components/onboarding/AuthScreen";
import { WorkerHomeScreen } from "./components/worker/WorkerHomeScreen";
import { WorkerMapScreen } from "./components/worker/WorkerMapScreen";
import { ShiftCatalogScreen } from "./components/worker/ShiftCatalogScreen";
import { ShiftDetailScreen } from "./components/worker/ShiftDetailScreen";
import { MyShiftsScreen } from "./components/worker/MyShiftsScreen";
import { WorkerProfileScreen } from "./components/worker/WorkerProfileScreen";
import { WorkerProfileSetupScreen } from "./components/worker/WorkerProfileSetupScreen";
import { WorkerSettingsScreen } from "./components/worker/WorkerSettingsScreen";
import { GamificationScreen } from "./components/worker/GamificationScreen";
import { NotificationsScreen } from "./components/worker/NotificationsScreen";
import { ShiftConfirmationScreen } from "./components/worker/ShiftConfirmationScreen";
import { ShiftCompletionScreen } from "./components/worker/ShiftCompletionScreen";
import { ResumeCreateScreen } from "./components/worker/ResumeCreateScreen";
import { ResumeDetailsScreen } from "./components/worker/ResumeDetailsScreen";
import { EmployerDashboardScreen } from "./components/employer/EmployerDashboardScreen";
import { CreateShiftScreen } from "./components/employer/CreateShiftScreen";
import { ManageShiftsScreen } from "./components/employer/ManageShiftsScreen";
import { ApplicantsScreen } from "./components/employer/ApplicantsScreen";
import { ApplicantProfileScreen } from "./components/employer/ApplicantProfileScreen";
import { ConfirmedShiftScreen } from "./components/employer/ConfirmedShiftScreen";
import { AnalyticsScreen } from "./components/employer/AnalyticsScreen";
import { CompanyProfileScreen } from "./components/employer/CompanyProfileScreen";
import { EmployerProfileShiftScreen } from "./components/employer/EmployerProfileShiftScreen";
import { EmployerProfileSetupScreen } from "./components/employer/EmployerProfileSetupScreen";
import { LocationFormScreen } from "./components/employer/LocationFormScreen";
import { CompanySettingsScreen } from "./components/employer/CompanySettingsScreen";
import { TeamManagementScreen } from "./components/employer/TeamManagementScreen";
import { AdminDashboard } from "./components/admin/AdminDashboard";
import { RootLayout } from "./components/layouts/RootLayout";
import { AdminLayout } from "./components/layouts/AdminLayout";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: OnboardingScreen },
      { path: "role-selection", Component: RoleSelectionScreen },
      { path: "auth", Component: AuthScreen },

      // Worker routes
      { path: "worker/home", Component: WorkerHomeScreen },
      { path: "worker/map", Component: WorkerMapScreen },
      { path: "worker/catalog", Component: ShiftCatalogScreen },
      { path: "worker/shift/:id", Component: ShiftDetailScreen },
      { path: "worker/my-shifts", Component: MyShiftsScreen },
      { path: "worker/profile/setup", Component: WorkerProfileSetupScreen },
      { path: "worker/profile", Component: WorkerProfileScreen },
      { path: "worker/profile/resumes/new", Component: ResumeCreateScreen },
      { path: "worker/profile/resumes/:id", Component: ResumeDetailsScreen },
      { path: "worker/profile/resumes/:id/edit", Component: ResumeCreateScreen },
      { path: "worker/profile/settings", Component: WorkerSettingsScreen },
      { path: "worker/gamification", Component: GamificationScreen },
      { path: "worker/notifications", Component: NotificationsScreen },
      { path: "worker/shift/:id/confirmation", Component: ShiftConfirmationScreen },
      { path: "worker/shift/:id/completion", Component: ShiftCompletionScreen },

      // Employer routes
      { path: "employer/dashboard", Component: EmployerDashboardScreen },
      { path: "employer/create-shift", Component: CreateShiftScreen },
      { path: "employer/shifts/:id/edit", Component: CreateShiftScreen },
      { path: "employer/manage-shifts", Component: ManageShiftsScreen },
      { path: "employer/shift/:id/applicants", Component: ApplicantsScreen },
      { path: "employer/shift/:id/applicants/:applicantId", Component: ApplicantProfileScreen },
      { path: "employer/shift/:id/confirmed", Component: ConfirmedShiftScreen },
      { path: "employer/analytics", Component: AnalyticsScreen },
      { path: "employer/profile/setup", Component: EmployerProfileSetupScreen },
      { path: "employer/profile", Component: CompanyProfileScreen },
      { path: "employer/profile/shifts/:id", Component: EmployerProfileShiftScreen },
      { path: "employer/profile/settings", Component: CompanySettingsScreen },
      { path: "employer/profile/locations/:locationId", Component: LocationFormScreen },
      { path: "employer/profile/locations/:locationId/edit", Component: LocationFormScreen },
      { path: "employer/team", Component: TeamManagementScreen },
    ],
  },
  {
    path: "/admin",
    Component: AdminLayout,
    children: [
      { index: true, Component: AdminDashboard },
    ],
  },
]);
