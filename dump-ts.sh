#!/bin/sh

TARGET_DIR="${1:-.}"
OUT_FILE="project_dump.txt"

if [ ! -d "$TARGET_DIR" ]; then
  echo "Ошибка: папка '$TARGET_DIR' не найдена" >&2
  exit 1
fi

# Убираем завершающий слэш, чтобы пути выглядели аккуратно (src/index.ts вместо src//index.ts)
clean_root="${TARGET_DIR%/}"
: > "$OUT_FILE"

find "$clean_root" \
  \( \
    -name 'node_modules' -o \
    -name '.git' -o \
    -name 'dist' -o \
    -name 'build' -o \
    -name '.next' -o \
    -name 'coverage' \
  \) -prune -o \
  -type f \( -name '*.ts' -o -name '*.tsx' \) -print | sort | while IFS= read -r file; do
    clean_path="${file#./}"
    printf '%s\n' "$clean_path" >> "$OUT_FILE"
    cat "$file" >> "$OUT_FILE"
    printf '\n\n' >> "$OUT_FILE"
  done

if command -v pbcopy >/dev/null 2>&1; then
  pbcopy < "$OUT_FILE"
  echo "Готово! Скопировано в буфер обмена и сохранено в $OUT_FILE (источник: $clean_root)"
elif command -v xclip >/dev/null 2>&1; then
  xclip -selection clipboard < "$OUT_FILE"
  echo "Готово! Скопировано в буфер обмена и сохранено в $OUT_FILE (источник: $clean_root)"
elif command -v wl-copy >/dev/null 2>&1; then
  wl-copy < "$OUT_FILE"
  echo "Готово! Скопировано в буфер обмена и сохранено в $OUT_FILE (источник: $clean_root)"
else
  echo "Готово! Результат сохранён в $OUT_FILE (источник: $clean_root)"
fi