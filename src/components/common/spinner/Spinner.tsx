import styles from './Spinner.module.css'

type SpinnerProps = {
    label?: string
}

function Spinner({ label = 'Загрузка...' }: SpinnerProps) {
    return (
        <div className={styles.wrapper} role="status">
            <div className={styles.spinner} />
            {label && <span>{label}</span>}
        </div>
    )
}

export { Spinner }