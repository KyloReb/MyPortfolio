// Fill rows up to `columns` cards per row, then stretch the final partial row equally.
// Example (columns = 4):
//   7 cards  -> rows of 4 + 3 -> spans [3, 3, 3, 3, 4, 4, 4]
//   10 cards -> rows of 4 + 4 + 2 -> spans [3, 3, 3, 3, 3, 3, 3, 3, 6, 6]
export const getBalancedSpans = (count, columns = 4) => {
  if (!Number.isFinite(count) || count < 1) return [];

  const totalColumns = columns * 3;
  const fullRows = Math.floor(count / columns);
  const remainder = count % columns;

  const rowSizes = [];
  for (let row = 0; row < fullRows; row += 1) {
    rowSizes.push(columns);
  }
  if (remainder > 0) {
    rowSizes.push(remainder);
  }

  const spans = [];
  rowSizes.forEach((rowSize) => {
    const span = totalColumns / rowSize;
    for (let i = 0; i < rowSize; i += 1) {
      spans.push(span);
    }
  });
  return spans;
};
