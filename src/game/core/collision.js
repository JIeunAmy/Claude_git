export function circleIntersectsRect(cx, cy, radius, rectX, rectY, rectW, rectH) {
  const closestX = Math.max(rectX, Math.min(cx, rectX + rectW))
  const closestY = Math.max(rectY, Math.min(cy, rectY + rectH))
  const dx = cx - closestX
  const dy = cy - closestY
  return dx * dx + dy * dy <= radius * radius
}

export function rectsIntersect(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by
}

// Bounces a moving circle (with .x/.y/.vx/.vy) off an axis-aligned rect,
// reflecting velocity along whichever axis was penetrated less (i.e. the
// side the circle actually hit) and pushing it back outside the rect.
export function resolveCircleRectBounce(circle, radius, rect) {
  const overlapLeft = circle.x + radius - rect.x
  const overlapRight = rect.x + rect.width - (circle.x - radius)
  const overlapTop = circle.y + radius - rect.y
  const overlapBottom = rect.y + rect.height - (circle.y - radius)

  const minOverlapX = Math.min(overlapLeft, overlapRight)
  const minOverlapY = Math.min(overlapTop, overlapBottom)

  if (minOverlapX < minOverlapY) {
    if (overlapLeft < overlapRight) {
      circle.x = rect.x - radius
    } else {
      circle.x = rect.x + rect.width + radius
    }
    circle.vx = -circle.vx
  } else if (overlapTop < overlapBottom) {
    circle.y = rect.y - radius
    circle.vy = -circle.vy
  } else {
    circle.y = rect.y + rect.height + radius
    circle.vy = -circle.vy
  }
}
