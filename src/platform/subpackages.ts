type AssetPack = 'controls' | 'garage' | 'trail' | 'fleet';

// 同一分包的并发请求共享下载，成功后复用，失败后允许下次操作重试。
const downloads = new Map<AssetPack, Promise<void>>();

export function loadAssetPack(name: AssetPack): Promise<void> {
  const pending = downloads.get(name);
  if (pending) return pending;
  const download = new Promise<void>((resolve, reject) => {
    wx.loadSubpackage({
      name,
      success: () => resolve(),
      fail: error => reject(new Error(error?.errMsg || `分包 ${name} 加载失败`)),
      complete: () => {},
    });
  });
  downloads.set(name, download);
  download.catch(() => downloads.delete(name));
  return download;
}
