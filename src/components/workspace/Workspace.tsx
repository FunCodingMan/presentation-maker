import { SlideView } from '../slideView/SlideView.js'
import { Slide } from '../../model/types/slide.js'
import { TextStylePanel } from '../textStylePanel/TextStylePanel.js'
import { BackgroundPanel } from '../backgroundPanel/BackgroundPanel.js'
import styles from './Workspace.module.css'
import { useSelection } from './customHooks/useSelection.js'
import { useWorkspaceShortcuts } from './customHooks/useWorkspaceShortcuts.js'
import { useBackgroundPanel } from './customHooks/useBackgroundPanel.js'

type WorkspaceProps = {
    slides: Slide[]
    activeSlideId: string | null
}

function Workspace({ slides, activeSlideId }: WorkspaceProps) {
    const activeSlide = slides.find(slide => slide.id === activeSlideId) || slides[0]
    const { selectedObjectIds, handleSelect, clearSelection } = useSelection({
        activeSlideId,
    })

    const showBackgroundPanel = Boolean(activeSlide) && selectedObjectIds.length === 0

    const { previewColor, ...backgroundPanelProps } = useBackgroundPanel({
        activeSlideId: activeSlide?.id ?? null,
        background: activeSlide?.background ?? null,
        isVisible: showBackgroundPanel,
    })

    useWorkspaceShortcuts({
        selectedObjectIds,
        activeSlideId: activeSlide?.id ?? null,
        onDelete: clearSelection,
    })

    const handleCanvasMouseDown = (e: React.MouseEvent) => {
        const target = e.target
        const isBackgroundClick =
            target === e.currentTarget ||
            (target instanceof HTMLElement && target.id === 'workspace-slide-view')

        if (isBackgroundClick) {
            clearSelection()
        }
    }

    return (
        <div className={styles.workspace}>
            <div className={styles.canvasContainer} onMouseDown={handleCanvasMouseDown}>
                {activeSlide ? (
                    <SlideView
                        id="workspace-slide-view"
                        slide={activeSlide}
                        readonly={false}
                        selectedObjectIds={selectedObjectIds}
                        onObjectSelect={handleSelect}
                        previewBackgroundColor={previewColor}
                    />
                ) : (
                    <div className={styles.emptyState}>Нет слайдов</div>
                )}
            </div>

            {showBackgroundPanel && (
                <BackgroundPanel {...backgroundPanelProps} />
            )}

            {activeSlide && (
                <TextStylePanel
                    activeSlideId={activeSlide.id}
                    selectedObjectIds={selectedObjectIds}
                    objects={activeSlide.objects}
                />
            )}
        </div>
    )
}

export { Workspace }