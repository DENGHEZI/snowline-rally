# 雪线拉力 · Snowline Rally

一款可以离线玩的单人 3D 拉力计时赛。开着 911 Dakar 沿雪山湖岸起跑，换上皮卡穿过赤岩峡谷，再到雨夜港区挑战自己的最佳圈速。

**[下载完整游戏 ZIP](https://github.com/DENGHEZI/snowline-rally/archive/refs/heads/main.zip)**　·　解压后双击 **`雪线拉力.html`** 即可开始，无需安装 Node.js 或 Blender。

![车库中的白蓝涂装 911 Dakar，背景为雪岭湖湾，底部可选赛道和驾驶模式](docs/images/911-dakar.jpg)

## 第一圈怎么玩

1. 在车库用 `←` `→` 选择车辆，按 `1` `2` `3` 切换赛道。拖动画面可以环视车身，滚轮可以拉近镜头。
2. 想先认路，点 **自动试驾**。按 `C` 切换跟车、高位追踪和引擎盖视角，按 `Esc` 返回车库。试驾成绩不计入个人最佳。
3. 点 **开始计时赛** 或按 `Enter`，按顺序穿过 **10 道计时门**。屏幕上方会提示下一个弯道和建议速度，漏门或手动回正每次罚时 2 秒。

跑完一圈后，用同一辆车再跑同一条赛道，就能追赶自己最快一圈的半透明影车。成绩和轨迹保存在当前浏览器里，清除本地数据后会丢失。

## 三条赛道

| 雪岭湖湾 | 赤岩峡谷 | 雨夜港区 |
| :---: | :---: | :---: |
| [![911 Dakar 沿雪山湖岸驶过松林](docs/images/alpine-lake.jpg)](docs/images/alpine-lake.jpg) | [![TR-61 皮卡穿过日落台地的红色岩柱](docs/images/red-canyon.jpg)](docs/images/red-canyon.jpg) | [![RS-23 在雨夜驶向灯火通明的船坞入口](docs/images/midnight-port.jpg)](docs/images/midnight-port.jpg) |
| 2.43 km · 山地碎石 | 2.96 km · 沙砾土路 | 2.18 km · 湿滑柏油 |
| 金牌 `01:47.00` | 金牌 `02:12.00` | 金牌 `01:34.00` |

点击赛道截图可查看大图。第一次跑港区时，试着在入弯前先减速，等车头对准出弯方向再加油，湿滑路面上更容易稳住车尾。

## 驾驶操作

| 按键 | 动作 |
| --- | --- |
| `W` / `↑` | 加速 |
| `S` / `↓` | 刹车，停稳后继续按住可倒车 |
| `A` `D` / `←` `→` | 左右转向 |
| `空格` | 手刹滑行 |
| `C` / `R` | 切换视角 / 回到道路中央 |
| `Esc` / `P` | 暂停或继续计时赛 |
| `H` / `M` / `F` | 驾驶说明 / 静音 / 全屏 |

触屏设备可使用屏幕上的方向、油门、刹车和手刹按钮。画面卡顿时，把右上角的 **高清** 切到 **流畅**。如果提示 WebGL 2 启动失败，请在 Chrome 或 Edge 中开启硬件加速，再重新打开游戏。

## 五款赛车

默认出场的 **911 Dakar** 是根据公开尺寸用代码建模的非官方游戏车型。其余四款原创车的 Blender 模型如下。

![四款原创车的 Blender 模型。左上为巡岭，右上为霜隼，左下为赤岩，右下为沙燕](docs/images/fleet.png)

| 车型 | 适合的驾驶方式 |
| --- | --- |
| [911 Dakar](model/911-Dakar.glb) · 四驱越野跑车 | 重心低，出弯时可以较早加速 |
| [AX-07 巡岭](model/AX-07.glb) · 短轴越野车 | 抓地均衡，适合在碎石路上熟悉走线 |
| [RS-23 霜隼](model/RS-23.glb) · 拉力掀背车 | 转向灵敏，适合连续弯道 |
| [TR-61 赤岩](model/TR-61.glb) · 沙漠皮卡 | 直道加速强，入弯前多留一点刹车距离 |
| [BX-04 沙燕](model/BX-04.glb) · 管架沙滩车 | 起步轻快，适合在松软路面练习手刹滑行 |

## 从源码构建

日常试玩只需根目录下的 `雪线拉力.html`。修改源码时，可使用 Node.js 22 和 npm 10 在项目根目录依次运行以下命令。

```sh
npm ci
npm test
npm run build
```

- `npm test` 用 5 款车、3 条赛道和 2 组目标速度模拟 30 圈，检查计时门、罚时与完赛逻辑。画面与操作手感需在浏览器中体验。
- `npm run build` 将 Three.js、游戏逻辑、界面和 GLB 车模打包，重新生成 `雪线拉力.html`。直接编辑生成的 HTML 会在下次构建时被覆盖。

| 想修改的部分 | 从这里开始 |
| --- | --- |
| 操作、镜头、计时与影车 | [src/main.js](src/main.js) |
| 赛道路线、车辆参数与简化驾驶物理 | [src/road.js](src/road.js) |
| 地形、地标、天空与路面材质 | [world.js](src/world.js) · [places.js](src/places.js) · [palette.js](src/palette.js) |
| 车轮、灯光、扬尘与声音 | [car.js](src/car.js) · [sound.js](src/sound.js) |
| 五款车的 Blender 工程、GLB 模型与建模脚本 | [model/](model/) |

车模使用 Blender 4.3.2 制作。修改 `.blend` 后，需导出对应的同名 `.glb`，再重新构建游戏。程序化建模入口见 [make_car.py](model/make_car.py)。

[Three.js 许可说明](Three-LICENSE.txt)
