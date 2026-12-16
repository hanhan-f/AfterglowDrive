# Afterglow Drive · F 系列车模

用 Blender 5.2 制作。[四车总览](lineup.blend) 是独立场景，每辆车都在一个单独集合中。单车文件保留可编辑的车身部件、轮轴、灯具、相机与棚拍灯光。GLB 只包含车辆和挂点。全部素材位于微信打包忽略的 `src` 目录。

![四车同尺度实模渲染](lineup.png)

| 车型 | 工程 | 导出 | 车头 | 车尾 | 三角面 | GLB 图元 |
| --- | --- | --- | --- | --- | ---: | ---: |
| 救护车 | [Blend](ambulance.blend) | [GLB](ambulance.glb) | [前侧](ambulance-main.png) | [后侧](ambulance-reverse.png) | 6924 | 20 |
| 极速跑车 | [Blend](nitro.blend) | [GLB](nitro.glb) | [前侧](nitro-reverse.png) | [后侧](nitro-main.png) | 5680 | 17 |
| 厢式货车 | [Blend](truck.blend) | [GLB](truck.glb) | [前侧](truck-main.png) | [后侧](truck-reverse.png) | 8148 | 19 |
| 特技赛车 | [Blend](stunt.blend) | [GLB](stunt.glb) | [前侧](stunt-reverse.png) | [后侧](stunt-main.png) | 5552 | 14 |

## 接入说明

- 每车同名 JSON 记录米制外廓长、宽、高，车轮节点与滚动半径、车漆、灯具和挂点。外廓含后视镜和尾翼，碰撞范围应另行标定。
- 单车原点位于地面，Blender 中车头朝 +Y，导出后朝游戏的 −Z。转动每个轮心节点的局部 X 轴即可滚动。货车有六个轮心，其余车辆各四个。GLB 将静态车身按材质合并，每个车轮用顶点色保留轮胎和轮毂配色。
- [车辆渲染](../../render/playerAsset.ts) 分别控制救护车 `AM_Beacon_L` 和 `AM_Beacon_R` 材质的自发光，跑车尾焰挂点为 `GT_Socket_Boost_L` 和 `GT_Socket_Boost_R`。技能逻辑见 [VehicleSkills](../../simulation/VehicleSkills.ts)，碰撞尺寸见 [vehicles](../../simulation/vehicles.ts)。
- `npm run build` 将 GLB 复制为 `fleet/*.bin` 供小游戏按需加载。车库缩略图由下方第二条命令单独更新。
- 与 [原始概念图](../../docs/vehicles-f/README.md) 对照审阅。单车集成时要检查后方视野、轮拱与悬挂间隙、贴近 NPC 的车身宽度以及跳板双轨对正情况。

## 重建与验证

在仓库根目录执行。重建会覆盖同名模型与预览，手工修改过的工程请先另存。

```powershell
& 'E:/DesignApps/Blender/blender.exe' --background --factory-startup --python-exit-code 1 --python scripts/build-vehicles.py -- --render
& 'E:/DesignApps/Blender/blender.exe' --background --factory-startup --python-exit-code 1 --python scripts/vehicle-icons.py
node scripts/check-vehicles.mjs
npm run build
```

在最后的 `--render` 前加车型英文名可单独重建一辆车。使用 `--lineup-only --render` 可以从现有四份单车工程重新排布总览，保留单车修改。
