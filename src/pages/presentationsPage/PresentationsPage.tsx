import { Link } from 'react-router-dom'
import { Button } from '../../components/common/button/Button.js'
import { Spinner } from '../../components/common/spinner/Spinner.js'
import { ImportButton } from '../../components/importButton/ImportButton.js'
import { PresentationThumbnail } from '../../components/presentationThumbnail/PresentationThumbnail.js'
import { usePresentationsPage } from './customHooks/usePresentationsPage.js'
import styles from './PresentationsPage.module.css'

function formatSlidesCount(count: number): string {
    const mod10 = count % 10
    const mod100 = count % 100
    if (mod10 === 1 && mod100 !== 11) return `${count} слайд`
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} слайда`
    return `${count} слайдов`
}

function PresentationsPage() {
    const {
        presentations,
        loading,
        error,
        isCreating,
        loadPresentations,
        handleCreate,
        handleImport,
        handleDelete,
        handleLogout,
    } = usePresentationsPage()

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1>Мои презентации</h1>
                <div className={styles.headerActions}>
                    <Button
                        text={isCreating ? 'Создание...' : '+ Создать новую'}
                        onClick={handleCreate}
                        disabled={isCreating}
                    />
                    <ImportButton onImported={handleImport} />
                    <Button text="Выйти" onClick={handleLogout} />
                </div>
            </div>

            {error && (
                <div className={styles.errorText}>
                    <span>{error}</span>
                    <Button text="Повторить" onClick={loadPresentations} />
                </div>
            )}

            {loading ? (
                <Spinner label="Загрузка презентаций..." />
            ) : presentations.length === 0 && !error ? (
                <div className={styles.stateText}>
                    Презентаций пока нет. Нажмите «+ Создать новую».
                </div>
            ) : (
                <ul className={styles.grid}>
                    {presentations.map((p) => {
                        const previewSlide =
                            p.slides.find((slide) => slide.id === p.activeSlideId) ?? p.slides[0]

                        return (
                            <li key={p.id} className={styles.card}>
                                <Link to={`/editor/${p.id}`} className={styles.previewLink}>
                                    <PresentationThumbnail slide={previewSlide} />
                                </Link>

                                <div className={styles.cardBody}>
                                    <div className={styles.cardInfo}>
                                        <Link
                                            to={`/editor/${p.id}`}
                                            className={styles.titleLink}
                                            title={p.name}
                                        >
                                            {p.name}
                                        </Link>
                                        <span className={styles.meta}>
                                            {formatSlidesCount(p.slides.length)}
                                        </span>
                                    </div>

                                    <div className={styles.cardActions}>
                                        <Link to={`/view/${p.id}`} className={styles.viewLink}>
                                            Просмотр
                                        </Link>
                                        <Button text="Удалить" onClick={() => handleDelete(p.id)} />
                                    </div>
                                </div>
                            </li>
                        )
                    })}
                </ul>
            )}
        </div>
    )
}

export { PresentationsPage }