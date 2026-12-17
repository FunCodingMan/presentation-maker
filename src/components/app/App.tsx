import { useAppDispatch, useAppSelector } from '../../store/hooks.js'
import { getActiveSlideId, getIsPreviewMode, getPresentation } from '../../store/slices/selectors.js'
import { goToNextSlide, goToPrevSlide, setPreviewMode } from '../../store/slices/presentationSlice.js'
import { Toolbar } from '../toolbar/Toolbar.js'
import { SlideList } from '../slideList/SlideList.js'
import { Workspace } from '../workspace/Workspace.js'
import { PreviewOverlay } from '../previewOverlay/PreviewOverlay.js'
import { useHistoryUI } from './customHooks/useHistoryUI.js'
import { useHistoryShortcuts } from './customHooks/useHistoryShortcuts.js'
import styles from './App.module.css'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { LoginPage } from '../../pages/AuthPage/LoginPage.js'
import { RegisterPage } from '../../pages/AuthPage/RegisterPage.js'

function App() {
    // const presentation = useAppSelector(getPresentation)
    // const activeSlideId = useAppSelector(getActiveSlideId)
    // const isPreviewMode = useAppSelector(getIsPreviewMode)
    // const dispatch = useAppDispatch()

    // const { canUndo, canRedo, onUndo, onRedo } = useHistoryUI()

    // useHistoryShortcuts()

    // const handleClosePreview = () => {
    //     if (document.fullscreenElement) {
    //         document.exitFullscreen().catch(err => console.error(err))
    //     }
    //     dispatch(setPreviewMode(false))
    // }

    // if (!presentation) {
    //     return <div>Загрузка...</div>
    // }

    // if (isPreviewMode) {
    //     return (
    //         <PreviewOverlay
    //             slides={presentation.slides}
    //             activeSlideId={activeSlideId}
    //             onClose={handleClosePreview}
    //             onNextSlide={() => dispatch(goToNextSlide())}
    //             onPrevSlide={() => dispatch(goToPrevSlide())}
    //         />
    //     )
    // }

    // return (
    //     <div className={styles.appContainer}>
    //         <Toolbar
    //             presentation={presentation}
    //             activeSlideId={activeSlideId}
    //             canUndo={canUndo}
    //             canRedo={canRedo}
    //             onUndo={onUndo}
    //             onRedo={onRedo}
    //         />

    //         <div className={styles.mainArea}>
    //             <SlideList slides={presentation.slides} activeSlideId={activeSlideId} />
    //             <Workspace slides={presentation.slides} activeSlideId={activeSlideId} />
    //         </div>
    //     </div>
    // )
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    )
}

export { App }
