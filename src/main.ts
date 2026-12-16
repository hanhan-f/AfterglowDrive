import {createCanvas} from './render/canvas';
import {DrivingGame} from './game/DrivingGame';
import {Overlay} from './platform/Overlay';
import {loadPlayerAsset} from './render/playerAsset';
import {claimFirstDrive, migrateProfile, readProfile,playerCohort} from './storage/playerProfile';
import {DriveAnalytics} from './game/DriveAnalytics';

// 微信将第一个 Canvas 作为上屏画布；必须先于 HUD、灯光贴图等离屏画布创建。
const screen = createCanvas();
wx.setPreferredFramesPerSecond(60);
const analytics=new DriveAnalytics(playerCohort());
const hideLoading=()=>analytics.hide('loading'),showLoading=()=>analytics.show('loading');
wx.onHide(hideLoading);
wx.onShow(showLoading);

async function launch() {
  wx.showLoading({title:'正在驶入海岸', mask:true});
  try {
    let storageError = '';
    const profile = await readProfile().catch(error => {
      storageError = error.message || '本机存档暂时不可用';
      return migrateProfile(() => null);
    });
    const player = await loadPlayerAsset(profile.selected);
    const overlay = new Overlay();
    const game = new DrivingGame(screen, overlay, player, profile, storageError, overlay.setState, overlay.setHud,analytics);
    overlay.bind(game);
    wx.offHide(hideLoading);
    wx.offShow(showLoading);
    analytics.event('resource_ready',{storage_ok:Number(!storageError)});
    if(!storageError && claimFirstDrive())await game.start(false,true);
    wx.hideLoading();
  } catch (error) {
    analytics.event('resource_error');
    console.error('落日公路启动失败', error);
    wx.hideLoading();
    wx.showModal({title:'游戏启动失败', content:(error instanceof Error ? error.message : String(error && typeof error === 'object' && 'errMsg' in error ? error.errMsg : error)),
      confirmText:'重试', success:r=>{if(r.confirm)void launch();}});
  }
}
void launch();
