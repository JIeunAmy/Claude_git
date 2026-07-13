export function drawHeart(ctx, cx, cy, radius, color) {
  const width = radius * 2
  const height = radius * 2
  const x = cx
  const top = cy - height / 2
  const topCurveHeight = height * 0.3

  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(x, top + topCurveHeight)
  ctx.bezierCurveTo(
    x, top,
    x - width / 2, top,
    x - width / 2, top + topCurveHeight,
  )
  ctx.bezierCurveTo(
    x - width / 2, top + (height + topCurveHeight) / 2,
    x, top + (height + topCurveHeight) / 2,
    x, top + height,
  )
  ctx.bezierCurveTo(
    x, top + (height + topCurveHeight) / 2,
    x + width / 2, top + (height + topCurveHeight) / 2,
    x + width / 2, top + topCurveHeight,
  )
  ctx.bezierCurveTo(
    x + width / 2, top,
    x, top,
    x, top + topCurveHeight,
  )
  ctx.closePath()
  ctx.fill()
}

// Draws a puffy cloud made of overlapping circles, centered around (x, y).
export function drawCloud(ctx, x, y, scale = 1) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
  ctx.beginPath()
  ctx.arc(x, y, 20 * scale, 0, Math.PI * 2)
  ctx.arc(x + 22 * scale, y - 10 * scale, 26 * scale, 0, Math.PI * 2)
  ctx.arc(x + 46 * scale, y, 20 * scale, 0, Math.PI * 2)
  ctx.arc(x + 22 * scale, y + 9 * scale, 24 * scale, 0, Math.PI * 2)
  ctx.closePath()
  ctx.fill()
}

// Draws a Greek-temple facade (base, fluted columns, entablature, triangular
// pediment) whose base rests on the bottom edge of the given obstacle rect.
// The facade is drawn taller than a thin platform rect so it stays readable.
export function drawGreekTemple(ctx, x, y, width, height) {
  const cx = x + width / 2
  const baseBottom = y + height
  const templeHeight = Math.max(height, width * 0.5)

  const baseHeight = templeHeight * 0.1
  const entablatureHeight = templeHeight * 0.12
  const pedimentHeight = templeHeight * 0.22
  const columnAreaHeight =
    templeHeight - baseHeight - entablatureHeight - pedimentHeight

  const stone = '#efe9da'
  const stoneShadow = '#bdb193'

  const columnCount = 4
  const columnWidth = width / (columnCount * 2)
  const gap =
    columnCount > 1
      ? (width - columnCount * columnWidth) / (columnCount - 1)
      : 0

  const columnsTop = baseBottom - baseHeight - columnAreaHeight
  const entablatureTop = columnsTop - entablatureHeight

  // base
  ctx.fillStyle = stoneShadow
  ctx.fillRect(x, baseBottom - baseHeight, width, baseHeight)

  // columns
  ctx.fillStyle = stone
  ctx.strokeStyle = stoneShadow
  ctx.lineWidth = 1
  for (let i = 0; i < columnCount; i += 1) {
    const colX = x + i * (columnWidth + gap)
    ctx.fillRect(colX, columnsTop, columnWidth, columnAreaHeight)
    ctx.beginPath()
    ctx.moveTo(colX + columnWidth / 2, columnsTop)
    ctx.lineTo(colX + columnWidth / 2, columnsTop + columnAreaHeight)
    ctx.stroke()
  }

  // entablature
  ctx.fillStyle = stone
  ctx.fillRect(x, entablatureTop, width, entablatureHeight)

  // pediment
  ctx.beginPath()
  ctx.moveTo(x, entablatureTop)
  ctx.lineTo(cx, entablatureTop - pedimentHeight)
  ctx.lineTo(x + width, entablatureTop)
  ctx.closePath()
  ctx.fill()
}

// Draws an upward-pointing arrow occupying (x, y) .. (x + width, y + length),
// matching the wire's travel direction (y decreases as it flies up).
export function drawArrow(ctx, x, y, width, length, color) {
  const centerX = x + width / 2
  const headLength = Math.min(length * 0.4, 14)
  const headWidth = width * 2.5

  ctx.fillStyle = color
  ctx.fillRect(x, y + headLength, width, length - headLength)

  ctx.beginPath()
  ctx.moveTo(centerX, y)
  ctx.lineTo(centerX - headWidth / 2, y + headLength)
  ctx.lineTo(centerX + headWidth / 2, y + headLength)
  ctx.closePath()
  ctx.fill()
}
