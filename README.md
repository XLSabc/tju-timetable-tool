# 同济大学个人课表查询工具

[在线使用](https://xlsabc.github.io/tju-timetable-tool/) · [GitHub 仓库](https://github.com/XLSabc/tju-timetable-tool)

一个通过浏览器书签 / 用户脚本运行的只读个人课表查询工具。工具页负责生成书签或提供入口；查询在已登录的同济大学教学管理信息系统页面内发出。

> 非官方工具，与同济大学无关。请仅用于查询自己的课表。

## 三种使用方式

1. **兼容版书签（默认，推荐）**：书签只包含一个短加载器，运行时脚本从 GitHub Pages 加载。适合对书签 URL 长度有限制的浏览器。打开在线工具页，在“学期名称”下拉框选择要查的学期，把“🔖 个人课表查询”拖到书签栏；登录教务系统并进入“个人课表”页面后点击书签。
2. **完整版书签**：在工具页把“书签类型”切换到“完整版”，生成把全部代码写入书签的版本。不依赖外部脚本加载，但书签 URL 很长。适合兼容版加载失败、但仍允许长 JavaScript 书签的浏览器。
3. **用户脚本（油猴脚本）**：如果浏览器完全不支持 `javascript:` 书签，安装 Tampermonkey 或 Violentmonkey，然后打开 [`tju-timetable-tool.user.js`](https://xlsabc.github.io/tju-timetable-tool/tju-timetable-tool.user.js) 安装。之后在 `1.tongji.edu.cn` 页面右下角会出现“个人课表”按钮。

> 部分手机浏览器既不支持 JavaScript 书签，也不支持扩展 / 用户脚本；这类浏览器需要先更换为支持其中一种方式的浏览器。

## 功能

- 学期名称下拉框内置同济开放平台返回的 66 个学期（1995-1996 至 2027-2028），默认选中 2026-2027第2学期；选择名称后自动匹配 `calendarId`，无需手动输入学期 ID
- 课表面板顶部也可以直接切换学期，切换后自动重新查询，不需要重新生成书签
- `studentCode` 留空时，自动从当前教务页面已经发出的请求里识别加密的 studentCode；识别不到时会弹框要求粘贴
- 结果面板默认以周课表网格显示（可按周切换）；也可切换到课程列表，支持搜索、复制文本、下载 CSV / JSON
- 只读 GET 查询，不会选课、退课、保存或提交

## 文件

- `index.html`：工具页（书签生成器、浏览器兼容说明、API 代码）
- `timetable_bookmarklet.js`：书签运行时脚本，读取页面上的 `window.__TJU_TIMETABLE_CFG__` 配置
- `tju-timetable-tool.user.js`：用户脚本版入口，添加“个人课表”按钮并加载运行时脚本

## 技术说明

- 查询接口：`GET /api/electionservice/reportManagement/findSchoolTimetab2?calendarId=...&studentCode=...`
- 接口依赖教务系统登录 Cookie 和同源策略，所以工具必须在 `1.tongji.edu.cn` 页面内执行查询。
- 学期名称与 calendarId 的映射来自同济开放平台「学年学期信息」接口（`/v1/rt/teaching_info/semester`）；该接口没有开放浏览器跨域头，工具页内置了查询时的完整学期映射。
- 兼容版书签会从 `https://xlsabc.github.io/tju-timetable-tool/timetable_bookmarklet.js` 加载运行时；如果这个脚本加载失败，可以改用完整版书签。

## 隐私

本仓库不包含任何个人课表、学号、studentCode 或浏览器数据。如果你在工具页填写了固定 studentCode，生成的浏览器书签会包含该值，请不要分享该文件或书签。

## 免责声明

本工具仅用于查询自己的课表，按现状提供，不保证长期可用；接口和页面结构可能随学校系统更新而变化。

