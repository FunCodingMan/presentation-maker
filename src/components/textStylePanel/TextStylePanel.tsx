import type { CSSProperties, KeyboardEvent, RefObject } from 'react'
import { MIN_FONT_SIZE, MAX_FONT_SIZE } from '../workspace/customHooks/useTextStylePanel.js'
import type { TextStyle } from '../../model/types/objects.js'
import styles from './TextStylePanel.module.css'

type FontStyleItem = TextStyle['fontStyle'][number]

type TextStylePanelProps = {
    colorInputRef: RefObject<HTMLInputElement | null>
    fontFamily: string
    fontSizeInput: string
    fontColor: string
    fontStyle: TextStyle['fontStyle']
    handleFontFamilyChange: (fontFamily: string) => void
    handleFontSizeInputChange: (raw: string) => void
    handleFontSizeBlur: () => void
    handleFontSizeKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void
    handleFontSizeStep: (delta: number) => void
    handleFontColorChange: (color: string) => void
    handleFontStyleToggle: (item: FontStyleItem) => void
}

const FONT_FAMILIES = [
    'Arial', 'Helvetica', 'Times New Roman', 'Georgia', 'Courier New',
    'Verdana', 'Tahoma', 'Trebuchet MS', 'Comic Sans MS', 'Impact',
]

type StyleButton = {
    key: FontStyleItem
    label: string
    title: string
    iconStyle: CSSProperties
}

const STYLE_BUTTONS: StyleButton[] = [
    {
        key: 'bold',
        label: 'B',
        title: 'Жирный',
        iconStyle: { fontWeight: 700 },
    },
    {
        key: 'italic',
        label: 'I',
        title: 'Курсив',
        iconStyle: { fontStyle: 'italic' },
    },
    {
        key: 'underline',
        label: 'U',
        title: 'Подчёркнутый',
        iconStyle: { textDecoration: 'underline' },
    },
    {
        key: 'strikethrough',
        label: 'S',
        title: 'Зачёркнутый',
        iconStyle: { textDecoration: 'line-through' },
    },
]

function TextStylePanel({
    colorInputRef,
    fontFamily,
    fontSizeInput,
    fontColor,
    fontStyle,
    handleFontFamilyChange,
    handleFontSizeInputChange,
    handleFontSizeBlur,
    handleFontSizeKeyDown,
    handleFontSizeStep,
    handleFontColorChange,
    handleFontStyleToggle,
}: TextStylePanelProps) {
    const fontOptions = FONT_FAMILIES.includes(fontFamily)
        ? FONT_FAMILIES
        : [fontFamily, ...FONT_FAMILIES]

    return (
        <div className={styles.panel}>
            <h3 className={styles.title}>Свойства текста</h3>

            <div className={styles.field}>
                <label className={styles.label}>Шрифт</label>
                <select
                    className={styles.select}
                    value={fontFamily}
                    onChange={(e) => handleFontFamilyChange(e.target.value)}
                >
                    {fontOptions.map(f => (
                        <option key={f} value={f}>{f}</option>
                    ))}
                </select>
            </div>

            <div className={styles.field}>
                <label className={styles.label}>Размер</label>
                <div className={styles.sizeRow}>
                    <button
                        type="button"
                        className={styles.stepButton}
                        onClick={() => handleFontSizeStep(-1)}
                        aria-label="Уменьшить размер"
                    >−</button>
                    <input
                        type="number"
                        className={styles.numberInput}
                        value={fontSizeInput}
                        min={MIN_FONT_SIZE}
                        max={MAX_FONT_SIZE}
                        onChange={(e) => handleFontSizeInputChange(e.target.value)}
                        onBlur={handleFontSizeBlur}
                        onKeyDown={handleFontSizeKeyDown}
                    />
                    <button
                        type="button"
                        className={styles.stepButton}
                        onClick={() => handleFontSizeStep(1)}
                        aria-label="Увеличить размер"
                    >+</button>
                </div>
            </div>

            <div className={styles.field}>
                <label className={styles.label}>Начертание</label>
                <div className={styles.styleRow}>
                    {STYLE_BUTTONS.map(({ key, label, title, iconStyle }) => {
                        const isActive = fontStyle.includes(key)
                        return (
                            <button
                                key={key}
                                type="button"
                                className={`${styles.styleButton} ${isActive ? styles.styleButtonActive : ''}`}
                                onClick={() => handleFontStyleToggle(key)}
                                title={title}
                                aria-pressed={isActive}
                            >
                                <span style={iconStyle}>{label}</span>
                            </button>
                        )
                    })}
                </div>
            </div>

            <div className={styles.field}>
                <label className={styles.label}>Цвет</label>
                <input
                    type="color"
                    ref={colorInputRef}
                    className={styles.colorInput}
                    value={fontColor}
                    onChange={(e) => handleFontColorChange(e.target.value)}
                />
            </div>
        </div>
    )
}

export { TextStylePanel }