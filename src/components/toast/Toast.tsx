import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../../store/hooks.js'
import { getToast } from '../../store/slices/selectors.js'
import { clearToast, type ToastType } from '../../store/slices/uiSlice.js'
import styles from './Toast.module.css'

type ToastProps = {
    message: string
    type: ToastType
    onClose: () => void
}

function Toast({ message, type, onClose }: ToastProps) {
    useEffect(() => {
        const timer = window.setTimeout(onClose, 3000)
        return () => window.clearTimeout(timer)
    }, [onClose])

    return (
        <div
            className={`${styles.toast} ${styles[type]}`}
            role="status"
            onClick={onClose}
        >
            {message}
        </div>
    )
}

function ToastContainer() {
    const toast = useAppSelector(getToast)
    const dispatch = useAppDispatch()

    if (!toast) return null

    return (
        <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => dispatch(clearToast())}
        />
    )
}

export { Toast, ToastContainer }