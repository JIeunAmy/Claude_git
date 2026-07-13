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
