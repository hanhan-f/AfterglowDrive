// Three 的声明只接受浏览器画布；微信 Canvas 在这里提供相同的绘图和纹理上传接口。
export function createCanvas() {
  return wx.createCanvas() as unknown as HTMLCanvasElement;
}

export function getTextureContext(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D is required to generate scene textures.');
  return context;
}
