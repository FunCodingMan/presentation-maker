import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { LoginPage } from '../../pages/authPage/LoginPage.js'
import { RegisterPage } from '../../pages/authPage/RegisterPage.js'
import { PresentationsPage } from '../../pages/presentationsPage/PresentationsPage.js'
import { EditorPage } from '../../pages/editor/EditorPage.js'
import { ViewPage } from '../../pages/viewPage/ViewPage.js'
import { ProtectedRoute } from '../protectedRoute/ProtectedRoute.js'
import { ToastContainer } from '../toast/Toast.js'

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <PresentationsPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/editor/:id?"
                    element={
                        <ProtectedRoute>
                            <EditorPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/view/:id"
                    element={
                        <ProtectedRoute>
                            <ViewPage />
                        </ProtectedRoute>
                    }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <ToastContainer />
        </BrowserRouter>
    )
}

export { App }