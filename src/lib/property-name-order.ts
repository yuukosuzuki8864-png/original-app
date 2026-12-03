const propertyNameCollator = new Intl.Collator("ja-JP", {
  usage: "sort",
  sensitivity: "base",
  numeric: true,
});

/** 比較用に全角英数などを正規化（Ａ→A、１→1 など） */
function normalizePropertyNameForSort(name: string): string {
  return name.normalize("NFKC").trim();
}

/** 物件名をアルファベット順・五十音順で比較する */
export function comparePropertyNames(a: string, b: string): number {
  return propertyNameCollator.compare(
    normalizePropertyNameForSort(a),
    normalizePropertyNameForSort(b),
  );
}

export function sortByPropertyName<T extends { name: string }>(
  items: readonly T[],
): T[] {
  return [...items].sort((x, y) => comparePropertyNames(x.name, y.name));
}

export function sortPropertyNames(names: readonly string[]): string[] {
  return [...names].sort(comparePropertyNames);
}

/** 収入・支出など、物件名文字列を持つレコードの表示順 */
export function sortRecordsByPropertyName<T extends { propertyName: string }>(
  items: readonly T[],
): T[] {
  return [...items].sort((x, y) =>
    comparePropertyNames(x.propertyName, y.propertyName),
  );
}