# План миграции Presentation Maker на Redux Toolkit

## 1. Текущее состояние проекта

- Состояние приложения и история undo/redo хранятся в `src/editor.ts`
  (замыкание модуля, ручные подписки, `dispatch(modifier, params)`).
- Компоненты и хуки используют `dispatch`/`getState` из `editor.ts`.
- `selectedObjectIds` хранятся локально в `useSelection`.
- `src/store/index.ts` пуст.
- `src/store/slices/presentationSlice.ts` содержит только заготовку типов.
- Зависимости `@reduxjs/toolkit` и `react-redux` уже добавлены в `package.json`,
  но `node_modules` отсутствует.
- `usePdfExport.tsx` рендерит `SlideView` в отдельный React-root.
  После перехода на Redux этому root понадобится `Provider`.
- Чистые функции доменной модели в `src/model/functions/*` менять не нужно.

## 2. Целевая структура

```text
src/store/
├── index.ts
├── hooks.ts
├── listenerMiddleware.ts
├── slices/
│   ├── presentationSlice.ts
│   ├── historySlice.ts
│   └── selectors.ts
└── thunks/
    └── history.ts
```

## 3. Store и типизированные хуки

### `src/store/index.ts`

- Создать `configureStore`.
- Подключить reducers:
  - `presentation`;
  - `history`.
- Подключить listener-middleware для автоматической записи истории.
- Экспортировать:
  - `store`;
  - `RootState`;
  - `AppDispatch`.

### `src/store/hooks.ts`

- `useAppDispatch` через `useDispatch.withTypes<AppDispatch>()`.
- `useAppSelector` через `useSelector.withTypes<RootState>()`.

### `src/store/slices/selectors.ts`

Селекторы:

- `getPresentation`;
- `getSlides`;
- `getActiveSlideId`;
- `getActiveSlide`;
- `getSelectedObjectIds`;
- `getSelectedObjects` (через `createSelector`);
- `getCanUndo`;
- `getCanRedo`;
- `getIsPreviewMode`.

`canUndo` и `canRedo` вычисляются из `history.past`/`history.future`,
чтобы не дублировать состояние.

## 4. `presentationSlice.ts`

### State

```ts
interface PresentationState {
  presentation: Presentation | null;
  activeSlideId: string | null;
  selectedObjectIds: string[];
  isPreviewMode: boolean;
}
```

### Actions

Состояние:

- `setPresentation`;
- `restorePresentation`;
- `setActiveSlide`;
- `goToNextSlide`;
- `goToPrevSlide`;
- `setSelectedObjects`;
- `toggleSelectObject`;
- `clearSelection`;
- `setPreviewMode`.

Презентация:

- `updatePresentationName`;
- `addSlide`;
- `removeSlides`;
- `moveSlide`;
- `duplicateSlide`.

Объекты:

- `addTextObject`;
- `addImageObject`;
- `addFigureObject`;
- `removeObjects`;
- `moveObjects`;
- `resizeObjects`;
- `updateTextObjectStyle`;
- `updateImageObjectStyle`;
- `updateFigureObjectStyle`;
- `updateTextContent`;
- `bringToFront`;
- `sendToBack`.

Фон:

- `setSlideBackgroundColor`;
- `setSlideBackgroundImage`;
- `setSlideBackgroundGradient`;
- `clearSlideBackground`.

### Особенности реализации

- Чистые функции из `src/model/functions/*` не меняются.
- Внутри reducers они вызываются через общий helper
  `applySlideModification`.
- `duplicateSlide` использует `current()` из RTK,
  потому что `structuredClone` не работает с Immer-draft.
- `removeSlides` заменяет `removeActiveSlide`:
  удаляет слайды и корректно переключает активный слайд.
- `setPresentation`, `restorePresentation` и навигация очищают выделение.
- При восстановлении презентации активный слайд корректируется,
  если его больше не существует.

## 5. История undo/redo

### `src/store/slices/historySlice.ts`

State:

```ts
interface HistoryState {
  past: Presentation[];
  future: Presentation[];
}
```

Actions:

- `pushHistory`;
- `undo`;
- `redo`;
- `clearHistory`.

### `src/store/listenerMiddleware.ts`

- Слушает actions, которые меняют `presentation`.
- Сравнивает презентацию до и после action.
- Если ссылка изменилась, добавляет предыдущую презентацию в историю.
- Компонентам не нужно вручную вызывать `pushHistory`.

### `src/store/thunks/history.ts`

Thunks `undo` и `redo`:

- читают `history` и текущую презентацию;
- согласованно обновляют `history` и `presentation`;
- очищают выделение.

## 6. Миграция компонентов

- `src/index.tsx`
  - обернуть `<App />` в `<Provider store={store}>`;
  - начальная инициализация через
    `store.dispatch(setPresentation(createTestPresentation()))`;
  - убрать импорты `editor.ts`.

- `src/components/app/App.tsx`
  - убрать props;
  - использовать `useAppSelector` и `useAppDispatch`;
  - preview-режим через Redux.

- `src/components/app/customHooks/useHistoryUI.ts`
  - `canUndo`/`canRedo` из селекторов;
  - `onUndo`/`onRedo` через thunks.

- `src/components/app/customHooks/useHistoryShortcuts.ts`
  - `isPreviewMode` из селектора;
  - Ctrl+Z/Ctrl+Y через thunks.

- `src/components/toolbar/Toolbar.tsx`
  - Redux-actions вместо `editor.ts`;
  - исправить опечатку `slidename` → `slideName`;
  - удаление слайда через `removeSlides`;
  - добавить кнопки:
    - перемещение активного слайда влево/вправо (`moveSlide`);
    - дублирование активного слайда (`duplicateSlide`).

- `src/components/slideList/SlideList.tsx`
  - переключение слайда через `setActiveSlide`.

- `src/components/slideObject/SlideObject.tsx`
  - изменение текста через `updateTextContent`.

- `src/components/workspace/customHooks/useSelection.ts`
  - `selectedObjectIds` из Redux;
  - `setSelectedObjects`, `toggleSelectObject`, `clearSelection`.

- `src/components/workspace/customHooks/useObjectDrag.ts`
  - `moveObjects`.

- `src/components/workspace/customHooks/useObjectResize.ts`
  - `resizeObjects`.

- `src/components/workspace/customHooks/useBackgroundPanel.ts`
  - actions изменения фона.

- `src/components/workspace/customHooks/useTextStylePanel.ts`
  - `updateTextObjectStyle`.

- `src/components/workspace/customHooks/useWorkspaceShortcuts.ts`
  - `removeObjects`, `bringToFront`, `sendToBack`.

- `src/components/toolbar/customHooks/useImageUpload.ts`
  - `addImageObject`.

- `src/components/toolbar/customHooks/usePdfExport.tsx`
  - обернуть временный root в `<Provider store={store}>`;
  - иначе Redux-хуки внутри `SlideView` упадут.

## 7. Очистка

- Удалить `src/editor.ts`.
- Удалить неиспользуемые после миграции:
  - `src/viewmodel/functions/navigation.ts`;
  - `src/viewmodel/types/view.ts`.
- Проверить, что в проекте не осталось импортов `editor.ts` и `viewmodel`.

## 8. Проверка

1. `npm install` — создать `node_modules`.
2. Добавить `src/__tests__/store.test.ts`:
   - инициализация презентации;
   - добавление слайда;
   - undo/redo;
   - очистка redo после нового изменения.
3. `npx vitest run`.
4. `npm run build` (`tsc` + `vite build`).
5. `npm run dev` и вручную проверить:
   - добавление/удаление/перемещение/дублирование слайдов;
   - добавление текста, картинок и фигур;
   - drag и resize объектов;
   - изменение стиля текста;
   - изменение фона слайда;
   - undo/redo и Ctrl+Z/Ctrl+Y;
   - экспорт в PDF;
   - предпросмотр;
   - Redux DevTools: состояние `presentation` и `history`,
     список dispatched actions, time-travel.

## 9. Критерии готовности

- Приложение запускается без ошибок.
- Тестовая презентация отображается при загрузке.
- Все операции редактора работают через Redux.
- Undo/redo работает через `historySlice`.
- Preview-режим управляется через Redux.
- `editor.ts` удалён.
- Redux DevTools показывает actions и состояние store.
- `npm run build` и `npx vitest run` проходят успешно.
