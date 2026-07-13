export function circleIntersectsRect(cx, cy, radius, rectX, rectY, rectW, rectH) {
  const closestX = Math.max(rectX, Math.min(cx, rectX + rectW))
  const closestY = Math.max(rectY, Math.min(cy, rectY + rectH))
  const dx = cx - closestX
  const dy = cy - closestY
  return dx * dx + dy * dy <= radius * radius
}
