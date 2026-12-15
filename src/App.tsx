import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider } from "./context/AuthContext";
import { MainLayout } from "./components/layout/MainLayout";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { AuthRedirect } from "./components/auth/AuthRedirect";
import { Loading } from "./components/common/Loading";

// Landing page kept eager to avoid a 2-step JS chunk waterfall on "/"
import { HomePage } from "./pages/HomePage";

// Secondary public & user pages (lazy-loaded)
const BlogListPage = lazy(() =>
  import("./pages/blog/BlogListPage").then((m) => ({ default: m.BlogListPage })),
);
const BlogDetailPage = lazy(() =>
  import("./pages/blog/BlogDetailPage").then((m) => ({ default: m.BlogDetailPage })),
);
const ProfilePage = lazy(() =>
  import("./pages/user/ProfilePage").then((m) => ({ default: m.ProfilePage })),
);

// Auth pages (lazy-loaded)
const LoginPage = lazy(() =>
  import("./pages/auth/LoginPage").then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import("./pages/auth/RegisterPage").then((m) => ({ default: m.RegisterPage })),
);
const ForgotPasswordPage = lazy(() =>
  import("./pages/auth/ForgotPasswordPage").then((m) => ({
    default: m.ForgotPasswordPage,
  })),
);
const ResetPasswordPage = lazy(() =>
  import("./pages/auth/ResetPasswordPage").then((m) => ({
    default: m.ResetPasswordPage,
  })),
);
const VerifyEmailPage = lazy(() =>
  import("./pages/auth/VerifyEmailPage").then((m) => ({
    default: m.VerifyEmailPage,
  })),
);

// Admin layout & CMS pages (lazy-loaded — isolates Tiptap, SweetAlert2, Hook Form, Zod)
const AdminLayout = lazy(() =>
  import("./components/layout/AdminLayout").then((m) => ({
    default: m.AdminLayout,
  })),
);
const DashboardPage = lazy(() =>
  import("./pages/admin/dashboard/DashboardPage").then((m) => ({
    default: m.DashboardPage,
  })),
);
const BlogIndex = lazy(() =>
  import("./pages/admin/blog/BlogIndex").then((m) => ({ default: m.BlogIndex })),
);
const BlogCreate = lazy(() =>
  import("./pages/admin/blog/BlogCreate").then((m) => ({
    default: m.BlogCreate,
  })),
);
const BlogEdit = lazy(() =>
  import("./pages/admin/blog/BlogEdit").then((m) => ({ default: m.BlogEdit })),
);
const BlogGenerate = lazy(() =>
  import("./pages/admin/blog/BlogGenerate").then((m) => ({
    default: m.BlogGenerate,
  })),
);
const CategoryIndex = lazy(() =>
  import("./pages/admin/category/CategoryIndex").then((m) => ({
    default: m.CategoryIndex,
  })),
);
const CategoryCreate = lazy(() =>
  import("./pages/admin/category/CategoryCreate").then((m) => ({
    default: m.CategoryCreate,
  })),
);
const CategoryEdit = lazy(() =>
  import("./pages/admin/category/CategoryEdit").then((m) => ({
    default: m.CategoryEdit,
  })),
);
const TagIndex = lazy(() =>
  import("./pages/admin/tag/TagIndex").then((m) => ({ default: m.TagIndex })),
);
const TagCreate = lazy(() =>
  import("./pages/admin/tag/TagCreate").then((m) => ({ default: m.TagCreate })),
);
const TagEdit = lazy(() =>
  import("./pages/admin/tag/TagEdit").then((m) => ({ default: m.TagEdit })),
);
const CommentIndex = lazy(() =>
  import("./pages/admin/comment/CommentIndex").then((m) => ({
    default: m.CommentIndex,
  })),
);
const AdIndex = lazy(() =>
  import("./pages/admin/ad/AdIndex").then((m) => ({ default: m.AdIndex })),
);
const AdminApprovalQueue = lazy(() =>
  import("./pages/admin/approval/ApprovalQueuePage").then((m) => ({
    default: m.ApprovalQueuePage,
  })),
);
const AdminApprovalHistory = lazy(() =>
  import("./pages/admin/approval/ApprovalHistoryPage").then((m) => ({
    default: m.ApprovalHistoryPage,
  })),
);
const AdminApprovalBlogEdit = lazy(() =>
  import("./pages/admin/approval/ApprovalBlogEdit").then((m) => ({
    default: m.ApprovalBlogEdit,
  })),
);
const AdminProfilePage = lazy(() =>
  import("./pages/admin/profile/ProfilePage").then((m) => ({
    default: m.AdminProfilePage,
  })),
);

// Super admin pages (lazy-loaded)
const SuperDashboard = lazy(() =>
  import("./pages/super_admin/dashboard/DashboardPage").then((m) => ({
    default: m.DashboardPage,
  })),
);
const UserManagementPage = lazy(() =>
  import("./pages/super_admin/admins/UserManagementPage").then((m) => ({
    default: m.UserManagementPage,
  })),
);
const ApprovalQueuePage = lazy(() =>
  import("./pages/super_admin/approval/ApprovalQueuePage").then((m) => ({
    default: m.ApprovalQueuePage,
  })),
);
const ApprovalHistoryPage = lazy(() =>
  import("./pages/super_admin/approval/ApprovalHistoryPage").then((m) => ({
    default: m.ApprovalHistoryPage,
  })),
);
const ApprovalConfigPage = lazy(() =>
  import("./pages/super_admin/approval/ApprovalConfigPage").then((m) => ({
    default: m.ApprovalConfigPage,
  })),
);
const SuperAdminApprovalBlogEdit = lazy(() =>
  import("./pages/super_admin/approval/ApprovalBlogEdit").then((m) => ({
    default: m.ApprovalBlogEdit,
  })),
);
const SuperAdminProfilePage = lazy(() =>
  import("./pages/super_admin/profile/ProfilePage").then((m) => ({
    default: m.SuperAdminProfilePage,
  })),
);

function RouteFallback() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <Loading />
    </div>
  );
}

function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {/* Public routes */}
              <Route element={<MainLayout />}>
                <Route
                  path="/"
                  element={
                    <AuthRedirect>
                      <HomePage />
                    </AuthRedirect>
                  }
                />
                <Route path="/blog" element={<BlogListPage />} />
                <Route path="/blog/:slug" element={<BlogDetailPage />} />
                {/* Profile — requires login */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/profile" element={<ProfilePage />} />
                </Route>
              </Route>

              {/* Auth routes (no layout) */}
              <Route path="/auth/login" element={<LoginPage />} />
              <Route path="/auth/register" element={<RegisterPage />} />
              <Route
                path="/auth/forgot-password"
                element={<ForgotPasswordPage />}
              />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />

              {/* Admin routes — content management (admin + super_admin) */}
              <Route element={<ProtectedRoute requireAdmin />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route path="dashboard" element={<DashboardPage />} />
                  <Route path="blog" element={<BlogIndex />} />
                  <Route path="blog/create" element={<BlogCreate />} />
                  <Route path="blog/generate" element={<BlogGenerate />} />
                  <Route path="blog/:id/edit" element={<BlogEdit />} />
                  <Route path="category" element={<CategoryIndex />} />
                  <Route path="category/create" element={<CategoryCreate />} />
                  <Route path="category/:id/edit" element={<CategoryEdit />} />
                  <Route path="tag" element={<TagIndex />} />
                  <Route path="tag/create" element={<TagCreate />} />
                  <Route path="tag/:id/edit" element={<TagEdit />} />
                  <Route path="comment" element={<CommentIndex />} />
                  <Route path="ads" element={<AdIndex />} />
                  <Route
                    path="approval-queue"
                    element={<AdminApprovalQueue />}
                  />
                  <Route
                    path="approval-queue/:id/edit"
                    element={<AdminApprovalBlogEdit />}
                  />
                  <Route
                    path="approval-history"
                    element={<AdminApprovalHistory />}
                  />
                  <Route path="profile" element={<AdminProfilePage />} />
                </Route>
              </Route>

              {/* Super admin routes — oversight (super_admin only) */}
              <Route element={<ProtectedRoute requireSuperAdmin />}>
                <Route path="/super-admin" element={<AdminLayout />}>
                  <Route path="dashboard" element={<SuperDashboard />} />
                  <Route path="admins" element={<UserManagementPage />} />
                  <Route
                    path="approval-queue"
                    element={<ApprovalQueuePage />}
                  />
                  <Route
                    path="approval-queue/:id/edit"
                    element={<SuperAdminApprovalBlogEdit />}
                  />
                  <Route
                    path="approval-history"
                    element={<ApprovalHistoryPage />}
                  />
                  <Route
                    path="approval-config"
                    element={<ApprovalConfigPage />}
                  />
                  <Route path="profile" element={<SuperAdminProfilePage />} />
                </Route>
              </Route>
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </HelmetProvider>
  );
}

export default App;
