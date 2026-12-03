import { SlideView } from '../slideView/SlideView.js'
import { Slide } from '../../model/types/slide.js'
import { useAppDispatch } from '../../store/hooks.js'
import { setActiveSlide } from '../../store/slices/presentationSlice.js'
import styles from './SlideList.module.css'

type SlideListProps = {
    slides: Slide[]
    activeSlideId: string | null
}

function SlideList({ slides, activeSlideId }: SlideListProps) {
    const dispatch = useAppDispatch()

    return (
        <div className={styles.slideList}>
            {slides.map((slide, index) => {
                const isActive = slide.id === (activeSlideId || slides[0]?.id)

                return (
                    <div 
                        key={slide.id} 
                        className={styles.slideItem}
                        onClick={() => dispatch(setActiveSlide(slide.id))}
                    >
                        <span className={styles.slideNumber}>{index + 1}</span>
                        <div 
                            className={`${styles.thumbnailContainer} ${isActive ? styles.activeSlide : ''}`}
                        >
                            <div className={styles.thumbnailScale}>
                                <SlideView slide={slide} readonly={true}/>
                            </div>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}

export { SlideList }
