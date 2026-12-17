import { Toolbar } from '../../components/toolbar/Toolbar.js'
import { SlideList } from '../../components/slideList/SlideList.js'
import { Workspace } from '../../components/workspace/Workspace.js'
import { PreviewOverlay } from '../../components/previewOverlay/PreviewOverlay.js'
import { Spinner } from '../../components/common/spinner/Spinner.js'
import { Button } from '../../components/common/button/Button.js'
import { useEditorPage } from './customHooks/useEditorPage.js'
import appStyles from '../../components/app/App.module.css'
import styles from './EditorPage.module.css'

function EditorPage() {
    const {
        presentation,
        activeSlideId,
        isPreviewMode,
        isLoading,
        loadError,
        canRetryLoad,
        canUndo,
        canRedo,
        onUndo,
        onRedo,
        saveStatus,
        saveError,
        triggerSave,
        handleClosePreview,
        handleNextSlide,
        handlePrevSlide,
        handleBack,
        handleLogout,
        handleRetryLoad,
    } = useEditorPage()

    if (isLoading) {
        return <Spinner label="Загрузка презентации..." />
    }

    if (loadError || !presentation) {
        return (
            <div className={styles.errorState}>
                <p className={styles.errorMessage}>
                    {loadError || 'Презентация не найдена'}
                </p>
                <div className={styles.errorActions}>
                    {canRetryLoad && <Button text="Повторить" onClick={handleRetryLoad} />}
                    <Button text="К списку презентаций" onClick={handleBack} />
                </div>
            </div>
        )
    }

    if (isPreviewMode) {
        return (
            <PreviewOverlay
                slides={presentation.slides}
                activeSlideId={activeSlideId}
                onClose={handleClosePreview}
                onNextSlide={handleNextSlide}
                onPrevSlide={handlePrevSlide}
            />
        )
    }

    return (
        <div className={appStyles.appContainer}>
            <Toolbar
                presentation={presentation}
                activeSlideId={activeSlideId}
                canUndo={canUndo}
                canRedo={canRedo}
                onUndo={onUndo}
                onRedo={onRedo}
                saveStatus={saveStatus}
                onSave={triggerSave}
                onBack={handleBack}
                onLogout={handleLogout}
            />

            {saveStatus === 'error' && (
                <div className={styles.saveErrorBanner}>
                    <span>Не удалось сохранить изменения{saveError ? `: ${saveError}` : ''}</span>
                    <Button text="Повторить сохранение" onClick={triggerSave} />
                </div>
            )}

            <div className={appStyles.mainArea}>
                <SlideList slides={presentation.slides} activeSlideId={activeSlideId} />
                <Workspace slides={presentation.slides} activeSlideId={activeSlideId} />
            </div>
        </div>
    )
}

export { EditorPage }