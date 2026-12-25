import { Route, Routes } from "react-router-dom";
import { ROUTES } from "../constants/routes";
import AppLayout from "../components/layout/AppLayout";
import ProtectedRoute from "./ProtectedRoute";
import PublicOnlyRoute from "./PublicOnlyRoute";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import QuestionsPage from "../pages/QuestionsPage";
import QuestionDetailPage from "../pages/QuestionDetailPage";
import AskQuestionPage from "../pages/AskQuestionPage";
import DocumentsPage from "../pages/DocumentsPage";
import CampusBuzzPage from "../pages/CampusBuzzPage";
import ProfilePage from "../pages/ProfilePage";
import FollowListPage from "../pages/FollowListPage";
import SettingsPage from "../pages/SettingsPage";
import NotFoundPage from "../pages/NotFoundPage";

function AppRoutes() {
    return (
        <Routes>
            <Route element={<AppLayout />}>
                <Route element={<ProtectedRoute />}>
                    <Route path={ROUTES.HOME} element={<HomePage />} />
                    <Route path={ROUTES.QUESTIONS} element={<QuestionsPage />} />
                    <Route path={ROUTES.ASK_QUESTION} element={<AskQuestionPage />} />
                    <Route path={ROUTES.QUESTION_DETAIL} element={<QuestionDetailPage />} />
                    <Route path={ROUTES.EDIT_QUESTION} element={<AskQuestionPage />} />
                    <Route path={ROUTES.DOCUMENTS} element={<DocumentsPage />} />
                    <Route path={ROUTES.CAMPUS_BUZZ} element={<CampusBuzzPage />} />
                    <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
                    <Route
                        path={ROUTES.FOLLOWERS}
                        element={<FollowListPage type="followers" />}
                    />
                    <Route
                        path={ROUTES.FOLLOWING}
                        element={<FollowListPage type="following" />}
                    />
                    <Route path={ROUTES.SETTINGS} element={<SettingsPage />} />
                </Route>

                <Route element={<PublicOnlyRoute />}>
                    <Route path={ROUTES.LOGIN} element={<LoginPage />} />
                    <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    );
}

export default AppRoutes;