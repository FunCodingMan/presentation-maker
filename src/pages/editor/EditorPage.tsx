import { Toolbar } from '../../components/toolbar/Toolbar.js'
import { SlideList } from '../../components/slideList/SlideList.js'
import { Workspace } from '../../components/workspace/Workspace.js'
import { PreviewOverlay } from '../../components/previewOverlay/PreviewOverlay.js'
import { Spinner } from '../../components/common/spinner/Spinner.js'
import { Button } from '../../components/common/button/Button.js'
import { useEditorPage } from '../customHooks/useEditorPage.js'
import styles from '../../components/app/App.module.css'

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
            <div
                style={{
                    padding: 32,
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    alignItems: 'center',
                }}
            >
                <p style={{ color: '#c62828', margin: 0 }}>
                    {loadError || 'Презентация не найдена'}
                </p>
                <div style={{ display: 'flex', gap: 10 }}>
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
        <div className={styles.appContainer}>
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
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 12,
                        padding: '8px 16px',
                        backgroundColor: '#ffebee',
                        color: '#b71c1c',
                        fontSize: 14,
                    }}
                >
                    <span>Не удалось сохранить изменения{saveError ? `: ${saveError}` : ''}</span>
                    <Button text="Повторить сохранение" onClick={triggerSave} />
                </div>
            )}

            <div className={styles.mainArea}>
                <SlideList slides={presentation.slides} activeSlideId={activeSlideId} />
                <Workspace slides={presentation.slides} activeSlideId={activeSlideId} />
            </div>
        </div>
    )
}

export { EditorPage }