import { useState, useEffect, Suspense, lazy } from "react";
import { Route, Routes, Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../features/auth/hooks/useAuth";
import AppLayout from "../components/layout/Applayout";
import DailyDishLoader from "../components/feedback/DailyDishLoader";
import LandingPage from "../features/landingpage/pages/LandingPage";

// Lazy Load Pages
const RecipesPage = lazy(() => import('../features/landingpage/components/ExploreRecipes'));
const HowItWorks = lazy(() => import('../features/landingpage/components/HowItWorks'));
const NutritionalScoring = lazy(() => import('../features/landingpage/pages/NutritionalScoring'));
const AiPersonalization = lazy(() => import('../features/landingpage/pages/DoctorFoodiePersonalization'));
const SpeedEfficiency = lazy(() => import('../features/landingpage/pages/SpeedEfficiency'));
const RecipeConfigurationChat = lazy(() => import("../features/pantry/components/RecipeConfigurationChat"));
const RecipeDetails = lazy(() => import("../features/pantry/components/RecipeDetails"));
const AiCuratedMenu = lazy(() => import("../features/pantry/components/AiCuratedMenu"));
const SavedRecipes = lazy(() => import("../features/pantry/pages/SavedRecipes"));
const MealPlan = lazy(() => import("../features/pantry/pages/MealPlan"));
const ShareMasterpiece = lazy(() => import("../features/pantry/pages/ShareMasterpiece"));
const Community = lazy(() => import("../features/community/pages/Community"));
const CommunityPostDetails = lazy(() => import("../features/community/pages/CommunityPostDetails"));
const ContactUs = lazy(() => import("../support/ContactUs"));
const PrivacyPolicy = lazy(() => import("../legal/PrivacyPolicy"));
const Disclaimer = lazy(() => import("../legal/Disclaimer"));
const TermsOfService = lazy(() => import("../legal/TermsOfService"));
const AboutUs = lazy(() => import("../support/AboutUs"));
const HelpCenter = lazy(() => import("../support/HelpCenter"));
const AdminLogin = lazy(() => import("../features/admin/pages/AdminLogin"));
const AdminDashboard = lazy(() => import("../features/admin/pages/AdminDashboard"));
const AllBlogPost = lazy(() => import("../features/admin/pages/AllBlogPost"));
const ViewPost = lazy(() => import("../features/admin/pages/ViewPost"));
const LlmConfigManager = lazy(() => import("../features/admin/pages/LlmConfigManager"));
const ManageBlogPost = lazy(() => import("../features/community/pages/ManageBlogPost"));
const AdminLayout = lazy(() => import("../features/admin/components/layout/AdminLayout"));


const SplashToLanding = () => <LandingPage />;

// Route Guards
const PrivateRoute = () => {
  const { isLoggedIn, isLoading } = useAuth();

  if (isLoading) {
    return <DailyDishLoader />;
  }

  return isLoggedIn ? <Outlet /> : <Navigate to="/" replace />;
};

const PublicRoute = () => {
  const { isLoggedIn, isLoading } = useAuth();

  if (isLoading) {
    return <DailyDishLoader />;
  }

  // Redirect to dashboard/configured page if already logged in
  if (!isLoggedIn) return <Outlet />;

  // Check if we have a pending AI generation
  const pendingChat = localStorage.getItem('pending_chat_context');
  if (pendingChat) {
    return <Navigate to="/ai-menu" replace />;
  }

  // Default redirect
  return <Navigate to="/recipe-configuration-chat" replace />;
};

const AdminRoute = () => {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    setIsAdmin(!!token);
  }, [location]);

  if (isAdmin === null) return <DailyDishLoader />;
  return isAdmin ? <Outlet /> : <Navigate to="/admin" replace />;
};

function AppRoutes() {
  return (
    <Suspense fallback={<DailyDishLoader />}>
      <Routes>
        <Route path="blog" element={<Community />} />
        <Route path="blog/:slug" element={<CommunityPostDetails />} />

        {/* --- PUBLIC ROUTES --- */}
        <Route element={<PublicRoute />}>
          <Route path="/" element={<SplashToLanding />} />

      
          <Route path="signup" element={<SplashToLanding />} />
        </Route>

        <Route path="explore-recipes" element={<RecipesPage />} />
        <Route path="How-it-Works" element={<HowItWorks />} />
        <Route path="nutritional-scoring" element={<NutritionalScoring />} />
        <Route path="ai-personalization" element={<AiPersonalization />} />
        <Route path="speed-efficiency" element={<SpeedEfficiency />} />
        <Route path="contact-us" element={<ContactUs />} />
        <Route path="privacy-policy" element={<PrivacyPolicy />} />
        <Route path="disclaimer" element={<Disclaimer />} />
        <Route path="terms-of-service" element={<TermsOfService />} />
        <Route path="about-us" element={<AboutUs />} />
        <Route path="faq" element={<HelpCenter />} />
        <Route path="help-center" element={<HelpCenter />} />
        <Route path="/admin" element={<AdminLogin />} />


        {/* --- PROTECTED ROUTES --- */}
        <Route element={<PrivateRoute />}>
          <Route element={<AppLayout />}>

            <Route path="recipe-configuration-chat" element={<RecipeConfigurationChat />} />
            <Route path="recipe-details" element={<RecipeDetails />} />
            <Route path="ai-menu" element={<AiCuratedMenu />} />
            <Route path="saved-recipes" element={<SavedRecipes />} />
            <Route path="meal-plan" element={<MealPlan />} />
            <Route path="share-masterpiece" element={<ShareMasterpiece />} />
            <Route path="manage-blog-post" element={<ManageBlogPost />} />



            {/* Add more protected routes here */}
          </Route>
        </Route>


        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/all-blog-posts" element={<AllBlogPost />} />
            <Route path="/admin/view-post/:postId" element={<ViewPost />} />
            <Route path="/admin/llm-config" element={<LlmConfigManager />} />
          </Route>
        </Route>

        {/* --- 404 CATCH-ALL --- */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

export default AppRoutes;