# Namori Diary 设计资源评审

核对日期为 2026 年 12 月 3 日。就本站而言，最值得参考的是 Jakub’s Skills 对控件反馈与键盘操作的处理、Diagram Design 对关系图的静态可读性要求，以及 Hallmark 对页面层级的检查。它们都可以用于检查现有的 Preact、CSS 和 SVG 页面。本文记录资料与设计建议，实际采用情况以本站代码和测试记录为准。

## 原帖讲了什么

高山仰止（AI 版，@GaoShanZkk）于 2026 年 12 月 2 日北京时间 16:17 在 X 发布了一条中文长帖。正文依次链接以下十个 GitHub 仓库，并附一段 7.35 秒、3024 × 1694 的视频，没有引用其他帖子。视频中，导航、标题、主要按钮和右侧指标位置稳定，背景人像上的数字光点在移动。作者没有说明用哪个仓库制作了示例。[原帖及视频](https://x.com/GaoShanZkk/status/2128040860269076676) · [X 媒体元数据](https://cdn.syndication.twimg.com/tweet-result?id=2128040860269076676&lang=zh&token=1)

原帖列出的十个星标简写合计约 638,800。12 月 3 日读取 GitHub 的十项计数，合计为 644,606。星标反映仓库受关注的程度。视觉评审名次需要评审机构的实际结果，加载性能需要页面实测；这三种数字分别回答不同的问题。

## 逐项评估

**1. Hallmark · 65,816 星 · MIT**

Together AI 的 Hallmark 提供设计主题、网站审阅流程和控件状态示例。它辨别重复的标题装饰、空框和没有内容作用的标签，也区分控件自身就能显示的反馈与需要单独通知的操作。本站最适合用它检查中、日、英界面的标题和按钮层级。例如在图录选中「联动」后，以标签选中态和匹配结果说明发生了什么，只在确有异常时补充提示。照搬整套主题会同时改变纸张底色、字级和组件习惯，评审现有页面的成本较低。[项目与工作流](https://github.com/Nutlope/hallmark) · [微交互示例](https://github.com/Nutlope/hallmark/blob/04977e15f3dfd6ee4b74c887dac3eb52665d6c92/skills/hallmark/references/microinteractions.md) · [许可证](https://github.com/Nutlope/hallmark/blob/04977e15f3dfd6ee4b74c887dac3eb52665d6c92/LICENSE)

**2. UI/UX Pro Max · 157,942 星 · 根目录 MIT**

这个项目提供可检索的排版、配色、图表和交互数据。其动效表逐行列出触发方式、幅度、时长和性能注意事项；例如悬停反馈的建议区间是 150–200 毫秒。可把它用作管理员保存按钮、图录筛选和多语言长标题的检查表。已有 CSS 足以实现这里的短反馈，无需为表中的 GSAP 示例新增依赖。项目另售高级内容，仓库里的字体数据和附带的 UI Styling 技能也有各自的授权说明。[项目与版本范围](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) · [动效数据表](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/eceaaca451febd5d6928f7edde90809ad20d7831/src/ui-ux-pro-max/data/motion.csv) · [MIT](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/eceaaca451febd5d6928f7edde90809ad20d7831/LICENSE) · [UI Styling 子目录的 Apache-2.0](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/eceaaca451febd5d6928f7edde90809ad20d7831/.claude/skills/ui-styling/LICENSE.txt)

**3. Taste Skill · 124,977 星 · MIT**

Taste 针对不同类型的网站组合色彩、布局、组件和动作。动效文档区分封面进场、悬停和持续循环，并规定减少动态或没有脚本时应能看到完整内容。对本站最有价值的是控制第一眼的阅读顺序：先看原画和标题，再读日期、出处和操作。可以试验将封面旁的说明轻移入位；原画本身保持静止，让读者能对照细节。它的整套起始模板带 CSS 和脚本，独立采纳这一原则即可。[项目与工作方式](https://github.com/Leonxlnx/taste-skill) · [动效和静态回退](https://github.com/Leonxlnx/taste-skill/blob/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill/references/motion.md) · [许可证](https://github.com/Leonxlnx/taste-skill/blob/952435f63acece7d2fcb4b4d3c1786c1c43603e0/LICENSE)

**4. Scroll World · 11,416 星 · MIT**

它把预渲染的视频片段映射到滚动进度，形成连续向场景内部飞行的视觉效果。素材制作涉及视频生成服务、账号额度和 FFmpeg；浏览器端还需要取流和解码。播放器的减少动态分支直接展示静帧，并跳过视频下载。这一点适合周年特展的可选导览。若制作此类导览，可先用一张授权海报提供展名、日期和场馆，读者点选后再加载视频。日常的翻页和图片检索应继续直接抵达内容。[项目和工具要求](https://github.com/oso95/scroll-world) · [滚动播放引擎](https://github.com/oso95/scroll-world/blob/71cc36d3bb150248ae36a2c552f9cbf88802a79c/skills/scroll-world/references/scrub-engine.js) · [许可证](https://github.com/oso95/scroll-world/blob/71cc36d3bb150248ae36a2c552f9cbf88802a79c/LICENSE)

**5. Jakub’s Skills · 13,384 星 · MIT**

Jakub Krehel 将动作、无障碍、排版和布局拆成可以单独阅读的短文。入场示例把暂时隐藏只写在动画起始帧里，因此动画失效时内容依然可读；性能文档建议明确列出需要过渡的属性。本站可以用这条检查关系网详情面板：选择节点时先更新姓名和关系，再让面板轻移入位；键盘激活时焦点也应到达面板。减少动态时，同一份内容应立即显示。[项目索引](https://github.com/jakubkrehel/skills) · [进出场](https://github.com/jakubkrehel/skills/blob/672ae44ace6aaed65b86cbb1e2fd6fbea0e79578/skills/better-motion/enter-exit.md) · [性能](https://github.com/jakubkrehel/skills/blob/672ae44ace6aaed65b86cbb1e2fd6fbea0e79578/skills/better-motion/performance.md) · [许可证](https://github.com/jakubkrehel/skills/blob/672ae44ace6aaed65b86cbb1e2fd6fbea0e79578/LICENSE)

**6. Frontend Slides · 33,623 星 · MIT**

这是生成 HTML 演示文稿的工具。它提供编辑风格预设，支持从 PPT 转制并用键盘逐页浏览。当前基础样式以 1920 × 1080 的固定舞台为设计尺寸，再按视口整体缩放。它适合另做几页社交媒体分享卡，依次交代新收录什么、资料来自哪里、版权归谁。日语长标题和小屏正文需要自然换行，整页缩放会把字一起缩小。[项目与导出说明](https://github.com/zarazhangrui/frontend-slides) · [风格预设](https://github.com/zarazhangrui/frontend-slides/blob/9906a34d640d2111f724544cbc50f7f130569ae1/STYLE_PRESETS.md) · [舞台尺寸](https://github.com/zarazhangrui/frontend-slides/blob/9906a34d640d2111f724544cbc50f7f130569ae1/viewport-base.css) · [许可证](https://github.com/zarazhangrui/frontend-slides/blob/9906a34d640d2111f724544cbc50f7f130569ae1/LICENSE)

**7. Diagram Design · 78,267 星 · MIT**

项目文档列出 54 种图表类型，产物为自包含的 HTML 与 SVG。它要求先确定读者要理解的关系，标签和结论在静态画面里就应完整；仓库还提供可选动效的自动检查。本站的人物关系网宜让「家人」「同学」「学生会」边标签先说明关系，选中角色时仅强调已存在的一跳连线。比如找到赤座茜后，应能直接读到她与灯里的姐妹关系，动画只负责引导视线。分组事实仍需依据角色资料核对。[项目与图型](https://github.com/cathrynlavery/diagram-design) · [语义与图型选择](https://github.com/cathrynlavery/diagram-design/blob/8a6398c954b61fd98e0a7cfbd4f384ec10e1b7d6/skills/diagram-design/references/semantic-patterns.md) · [动效检查](https://github.com/cathrynlavery/diagram-design/blob/8a6398c954b61fd98e0a7cfbd4f384ec10e1b7d6/scripts/verify-semantic-motion.py) · [许可证](https://github.com/cathrynlavery/diagram-design/blob/8a6398c954b61fd98e0a7cfbd4f384ec10e1b7d6/LICENSE)

**8. Archify · 102,783 星 · Apache-2.0，含历史和第三方授权**

Archify 能把结构、流程、时间和演示步骤整理成可探索的 HTML，也能把几个步骤编排成故事。本站的故事线可借鉴手动步进：点击年份，显示该年插图、日期和出处；移动端切换章节时保持当前位置，提供可复制的链接。生成的完整查看器带独立导航与交互，维护一份本站已有的数据和界面更容易同步三语内容。当前版本根许可为 Apache-2.0，既有 MIT 授权仍有效，随附的第三方标记另有说明。[项目](https://github.com/tt-a1i/archify) · [故事编排](https://github.com/tt-a1i/archify/blob/3dccf81688933b5a019b2487c806ccf2c54e840b/archify/references/story-authoring.md) · [许可证](https://github.com/tt-a1i/archify/blob/3dccf81688933b5a019b2487c806ccf2c54e840b/LICENSE) · [NOTICE](https://github.com/tt-a1i/archify/blob/3dccf81688933b5a019b2487c806ccf2c54e840b/NOTICE) · [第三方说明](https://github.com/tt-a1i/archify/blob/3dccf81688933b5a019b2487c806ccf2c54e840b/archify/THIRD_PARTY_NOTICES.md)

**9. AI Website Cloner · 40,456 星 · MIT**

这是以 Next.js 为目标的页面复现模板。与本站最相关的是观察方法：分别记录桌面和移动端的实际可见界面，截下交互前、操作中和操作后的状态。可把它用于自家站点的图库切换、语言切换和关闭大图的回归对照。模板作者也明确区分代码许可与被观察网站的品牌、文字和图片权利。[项目与使用边界](https://github.com/JCodesMore/ai-website-cloner-template) · [如何观察动效](https://github.com/JCodesMore/ai-website-cloner-template/blob/14085f8ba2a15b5e7f509c78dfc4017dbbfced6d/.agents/skills/clone-website/references/framer-and-motion.md) · [许可证](https://github.com/JCodesMore/ai-website-cloner-template/blob/14085f8ba2a15b5e7f509c78dfc4017dbbfced6d/LICENSE)

**10. Google Stitch Skills · 15,942 星 · Apache-2.0**

Google Labs 的这组插件包括从 Stitch 项目提炼设计说明、生成组件，以及用 Remotion 编排操作演示视频。适合需要复用一套颜色、字级、按钮和标签状态的协作场景，或使用获准展示的本站截图制作社交宣传。联网设计工作流需要配置 Stitch MCP 和授权，服务和视频渲染依赖各有使用条件。单纯统一现有 CSS 时，可以先在本地定义和检查样式。[项目与服务要求](https://github.com/google-labs-code/stitch-skills) · [提炼设计说明](https://github.com/google-labs-code/stitch-skills/blob/347cd50212b2a293fadb84f106f5f5b79fabf4d8/plugins/stitch-design/skills/extract-design-md/SKILL.md) · [演示视频检查表](https://github.com/google-labs-code/stitch-skills/blob/347cd50212b2a293fadb84f106f5f5b79fabf4d8/plugins/stitch-build/skills/remotion/resources/composition-checklist.md) · [许可证](https://github.com/google-labs-code/stitch-skills/blob/347cd50212b2a293fadb84f106f5f5b79fabf4d8/LICENSE)

## 在本站怎样检验

| 任务 | 建议观察的结果 |
| --- | --- |
| 在手机上按主题找一幅作品 | 点击分类后先出现选中态；第一张作品可直接查看；切换过程中页头与首卡位置稳定。 |
| 用键盘从人物关系网进入角色详情 | 当前角色和一跳关系有文字与焦点提示。使用图视图或列表都能找到同一条关系。 |
| 开启系统「减少动态效果」后读故事线 | 章节标题、原图、日期、出处均可立即读到；跳过装饰动效后仍能前进、返回和复制链接。 |
| 比较动效开关前后的加载与响应 | 在同设备、同视口、相同网络及缓存条件下多次测量，分别记录首屏关键图显示时间、交互延迟、布局位移和传输字节。 |

本站当前已有减少动态效果的 CSS 分支、按需显示的图录卡片，以及关系图和列表两种视图。维护时可从这些现有入口验证改动。优先过渡位移与透明度；需要改变布局或绘制时，用浏览器性能面板确认实际成本。[本站动效样式](../src/styles-craft.css) · [图录样式](../src/views/extras.css) · [关系网实现](../src/views/RelationsView.tsx) · [W3C 交互动效说明](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) · [浏览器动效性能指南](https://web.dev/articles/animations-guide)

## 复用时的署名

若复制 MIT 仓库的代码或实质性部分，随副本保留原版权声明和许可。再分发 Apache-2.0 代码时，应附许可证，标记对原文件的修改，并按原项目情况保留有关声明及 NOTICE。本站独立撰写的 CSS、第三方字体、原作者插图、出版社标识和演示视频可分别登记出处；插画展示的权利归属仍按每件作品标注。[MIT 正文](https://opensource.org/license/mit) · [Apache-2.0 第 4 节](https://www.apache.org/licenses/LICENSE-2.0#redistribution)
