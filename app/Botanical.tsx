import { useEffect, useRef } from 'react'

// Draw the two engraved floral sprays at the panel's actual resolution.
export default function Botanical() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    function leaf(x: number, y: number, angle: number, len: number) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      ctx.scale(len / 80, len / 80)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.bezierCurveTo(-25, -26, -9, -60, 4, -80)
      ctx.bezierCurveTo(6, -55, 30, -32, 0, 0)
      ctx.fill()
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.quadraticCurveTo(6, -37, 4, -78)
      for (let i = 1; i < 8; i++) {
        ctx.moveTo(i * 0.7, -i * 8)
        ctx.quadraticCurveTo(-5, -i * 8 - 7, -10 + i * 0.9, -i * 8 - 15)
        ctx.moveTo(i * 0.7, -i * 8)
        ctx.lineTo(13 - i * 0.6, -i * 8 - 12)
      }
      ctx.lineWidth = 0.5
      ctx.stroke()
      ctx.restore()
    }
    function bloom(x: number, y: number, r: number) {
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(r / 60, r / 60)
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 8; i++) {
          ctx.rotate(Math.PI / 4)
          ctx.beginPath()
          ctx.moveTo(0, 0)
          ctx.bezierCurveTo(-7, -19, -36, -43, -18, -56)
          ctx.bezierCurveTo(-6, -65, -7, -54, 4, -60)
          ctx.bezierCurveTo(30, -70, 33, -21, 0, 0)
          ctx.fill()
          ctx.stroke()
          ctx.beginPath()
          for (let j = -4; j <= 4; j++) {
            ctx.moveTo(0, -5)
            ctx.quadraticCurveTo(j * 5, -30, j * 4, -49 + ((j * j) % 7))
          }
          ctx.save()
          ctx.lineWidth = 0.38
          ctx.stroke()
          ctx.restore()
        }
        ctx.rotate(0.36)
        ctx.scale(0.68, 0.68)
      }
      ctx.restore()
    }
    function spray() {
      ctx.beginPath()
      ctx.moveTo(-8, 430)
      ctx.bezierCurveTo(18, 357, 112, 190, 57, 64)
      ctx.moveTo(-12, 97)
      ctx.bezierCurveTo(89, 6, 217, 66, 333, -14)
      ctx.moveTo(47, 298)
      ctx.bezierCurveTo(80, 232, 149, 209, 142, 145)
      ctx.stroke()
      for (const [x, y, a, l] of [
        [9, 385, 0.95, 79],
        [26, 346, -0.48, 94],
        [45, 300, 1.27, 85],
        [61, 255, -0.9, 92],
        [76, 189, -1.18, 80],
        [104, 229, 1.2, 66],
        [135, 184, 0.78, 60],
        [158, 53, 2.14, 78],
        [188, 44, 0.63, 84],
        [232, 32, 1.92, 64],
        [282, 14, 1.7, 84],
        [92, 36, -0.68, 77],
        [48, 101, -1.9, 81],
        [70, 130, 2.87, 75],
      ])
        leaf(x, y, a, l)
      bloom(39, 67, 77)
      bloom(129, 124, 49)
      bloom(20, 226, 39)
      bloom(198, 50, 28)
    }
    function paint() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      canvas.width = w * 2
      canvas.height = h * 2
      const scale = 2 * Math.min(w / 715, h / 865)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      ctx.strokeStyle = '#9c6b24'
      ctx.fillStyle = '#f1e7d3'
      ctx.lineWidth = 1.1
      ctx.translate(-12, canvas.height / scale + 7)
      ctx.scale(1, -1)
      spray()
      ctx.translate(canvas.width / scale + 24, canvas.height / scale + 14)
      ctx.scale(-1, -1)
      spray()
    }
    const observer = new ResizeObserver(paint)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])
  return <canvas aria-hidden ref={ref} className="flowers" />
}
