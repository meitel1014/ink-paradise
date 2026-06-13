import { readFileSync } from 'fs';
import { join } from 'path';

/** data/ゲスト.txt に記載されたプレイヤー名（順位除外対象）を読み込む */
export function loadGuestSet(dataDir: string): Set<string> {
  let content: string;
  try {
    content = readFileSync(join(dataDir, 'ゲスト.txt'), 'utf8');
  } catch {
    return new Set();
  }
  return new Set(
    content
      .replace(/^﻿/, '')
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0),
  );
}
