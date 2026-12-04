const { Menu, shell } = require('electron');

const {
  linkToGitHub,
  linkToDocs,
  linkToDiscord,
  isProduction,
  isMac,
  releaseTag,
  projectsPath,
  corruptProjectsPath,
  crashLogPath,
  stylesPath,
  externalPath,
  downloadPath,
} = require('../externals.js');

/**
 * Creates the application menu
 * @param {function} askToQuit - function for quitting process
 * @param {string} clientUrl - base url for the application
 * @param {string} serverUrl - base url for the application
 * @param {function} redirectWindow - function to redirect main window content
 * @param {function} showDialog - asks the react app to show a user dialog
 * @param {function} download - function to download a resource from url
 * @param {{ version: string, url: string } | null} availableUpdate - newer release, if one was found
 * @param {function} checkForUpdates - function to manually check for a newer release
 * @returns {Menu} - application menu
 */
function getApplicationMenu(
  askToQuit,
  clientUrl,
  serverUrl,
  redirectWindow,
  showDialog,
  download,
  availableUpdate,
  checkForUpdates,
) {
  const template = [
    ...(isMac ? [makeMacMenu(askToQuit)] : []),
    makeFileMenu(askToQuit, serverUrl, redirectWindow, showDialog, download),
    makeEditMenu(),
    makeViewMenu(clientUrl),
    makeSettingsMenu(redirectWindow),
    makeHelpMenu(redirectWindow, download, availableUpdate, checkForUpdates),
    ...(isProduction ? [] : [{ label: 'Dev', submenu: [{ role: 'toggleDevTools' }] }]),
  ];
  return Menu.buildFromTemplate(template);
}

/**
 * Utility function generates the app menu (macOS only)
 * @param {function} askToQuit - function for quitting process
 * @returns {Object}
 */
function makeMacMenu(askToQuit) {
  return {
    label: 'Ontime',
    submenu: [
      { role: 'about', label: '關於 Ontime' },
      { type: 'separator' },
      { role: 'hide', label: '隱藏 Ontime' },
      { role: 'hideOthers', label: '隱藏其他' },
      { role: 'unhide', label: '顯示全部' },
      { type: 'separator' },
      {
        label: '結束',
        click: askToQuit,
        accelerator: 'Cmd+Q',
      },
    ],
  };
}

/**
 * Utility function generates the edit menu
 * @returns {Object}
 */
function makeEditMenu() {
  return {
    label: '編輯',
    submenu: [
      { label: '剪下', accelerator: 'CmdOrCtrl+X', role: 'cut' },
      { label: '複製', accelerator: 'CmdOrCtrl+C', role: 'copy' },
      { label: '貼上', accelerator: 'CmdOrCtrl+V', role: 'paste' },
      { label: '全選', accelerator: 'CmdOrCtrl+A', role: 'selectAll' },
    ],
  };
}

/**
 * Utility function generates the file menu
 * @param {string} serverUrl - base url for the application
 * @param {function} redirectWindow - function to redirect main window content
 * @param {function} showDialog - asks the react app to show a user dialog
 * @param {function} download - function to download a resource from url
 * @returns {Object}
 */
function makeFileMenu(askToQuit, serverUrl, redirectWindow, showDialog, download) {
  const downloadProject = () => {
    try {
      download(serverUrl + downloadPath);
    } catch (_error) {
      /** unhandled error */
    }
  };

  return {
    label: '檔案',
    submenu: [
      {
        label: '新增專案...',
        click: () => redirectWindow('/editor?settings=project__create'),
      },
      {
        label: '載入專案...',
        click: () => showDialog('welcome'),
      },
      {
        label: '快速建立...',
        click: () => redirectWindow('/editor?settings=project__create'),
      },
      {
        label: '編輯專案資訊...',
        click: () => redirectWindow('/editor?settings=settings__data'),
      },
      {
        label: '管理專案',
        click: () => redirectWindow('/editor?settings=project__list'),
      },
      {
        label: '下載專案',
        click: downloadProject,
      },
      { type: 'separator' },
      {
        label: '開啟資料夾',
        submenu: [
          makeItemOpenInDesktop('專案資料夾', projectsPath),
          makeItemOpenInDesktop('損毀專案檔案', corruptProjectsPath),
          makeItemOpenInDesktop('當機紀錄', crashLogPath),
          makeItemOpenInDesktop('CSS 覆寫', stylesPath),
          makeItemOpenInDesktop('外部自訂檢視', externalPath),
        ],
      },
      { type: 'separator' },
      isMac ? { role: 'close', label: '關閉視窗' } : { label: '結束', click: askToQuit, accelerator: 'Alt+F4' },
    ],
  };
}

/**
 * Utility function generates the views menu
 * @param {string} clientUrl - base url for the application
 * @returns {Object}
 */
function makeViewMenu(clientUrl) {
  return {
    label: '檢視',
    submenu: [
      makeItemOpenInBrowser('編輯器', `${clientUrl}/editor`),
      makeItemOpenInBrowser('Cue 表', `${clientUrl}/cuesheet`),
      makeItemOpenInBrowser('控台檢視', `${clientUrl}/op`),
      makeItemOpenInBrowser('提詞機', `${clientUrl}/teleprompter`),
      { type: 'separator' },
      makeItemOpenInBrowser('計時器', `${clientUrl}/timer`),
      makeItemOpenInBrowser('後台檢視', `${clientUrl}/backstage`),
      makeItemOpenInBrowser('時間軸', `${clientUrl}/timeline`),
      makeItemOpenInBrowser('演播室時鐘', `${clientUrl}/studio`),
      makeItemOpenInBrowser('倒數計時', `${clientUrl}/countdown`),
      makeItemOpenInBrowser('專案資訊', `${clientUrl}/info`),
      { type: 'separator' },
      { role: 'forceReload', label: '強制重新載入' },
      { type: 'separator' },
      { role: 'resetZoom', label: '重設縮放' },
      // NOTE: I still contend this zoomin mess is an electron bug
      { role: 'zoomIn', label: '放大', accelerator: 'CmdOrCtrl+Plus' },
      { role: 'zoomIn', accelerator: 'CmdOrCtrl+=', visible: false },
      { role: 'zoomIn', accelerator: 'CmdOrCtrl+numadd', visible: false },
      { role: 'zoomOut', label: '縮小' },
      { type: 'separator' },
      { role: 'togglefullscreen', label: '切換全螢幕' },
    ],
  };
}

/**
 * Utility function generates the settings menu
 * @param {function} redirectWindow - function to redirect main window content
 * @returns {Object}
 */
function makeSettingsMenu(redirectWindow) {
  return {
    label: '設定',
    submenu: [
      {
        label: '開啟設定',
        accelerator: 'CommandOrControl+,',
        click: () => redirectWindow('/editor?settings=settings'),
      },
      {
        label: '應用程式設定',
        submenu: [
          {
            label: '專案資訊',
            click: () => redirectWindow('/editor?settings=settings__data'),
          },
          {
            label: '一般設定',
            click: () => redirectWindow('/editor?settings=settings__general'),
          },
          {
            label: '檢視頁面設定',
            click: () => redirectWindow('/editor?settings=settings__view'),
          },
          {
            label: '自訂檢視頁面',
            click: () => redirectWindow('/editor?settings=settings__custom-views'),
          },
          {
            label: 'MCP 伺服器',
            click: () => redirectWindow('/editor?settings=settings__mcp'),
          },
          {
            label: '伺服器連接埠',
            click: () => redirectWindow('/editor?settings=settings__port'),
          },
        ],
      },
      {
        label: '專案管理',
        submenu: [
          {
            label: '建立專案...',
            click: () => redirectWindow('/editor?settings=project__create'),
          },
          {
            label: '管理專案',
            click: () => redirectWindow('/editor?settings=project__list'),
          },
        ],
      },
      {
        label: '節目表設定',
        submenu: [
          {
            label: '節目表預設值',
            click: () => redirectWindow('/editor?settings=manage__defaults'),
          },
          {
            label: '自訂欄位',
            click: () => redirectWindow('/editor?settings=manage__custom'),
          },
          {
            label: '管理節目表',
            click: () => redirectWindow('/editor?settings=manage__rundowns'),
          },
          {
            label: '匯入試算表',
            click: () => redirectWindow('/editor?settings=manage__sheets'),
          },
          {
            label: '與 Google 試算表同步',
            click: () => redirectWindow('/editor?settings=manage__sheets'),
          },
        ],
      },
      {
        label: '自動化控制',
        submenu: [
          {
            label: '自動化設定',
            click: () => redirectWindow('/editor?settings=automation__settings'),
          },
          {
            label: '管理自動化規則',
            click: () => redirectWindow('/editor?settings=automation__automations'),
          },
          {
            label: '管理觸發器',
            click: () => redirectWindow('/editor?settings=automation__triggers'),
          },
        ],
      },
      {
        label: '分享與報表',
        submenu: [
          {
            label: '網址預設集',
            click: () => redirectWindow('/editor?settings=sharing__presets'),
          },
          {
            label: '分享連結',
            click: () => redirectWindow('/editor?settings=sharing__link'),
          },
          {
            label: '執行紀錄報表',
            click: () => redirectWindow('/editor?settings=sharing__report'),
          },
        ],
      },
      {
        label: '網路與連線',
        submenu: [
          {
            label: '事件紀錄',
            click: () => redirectWindow('/editor?settings=network__log'),
          },
          {
            label: '管理用戶端',
            click: () => redirectWindow('/editor?settings=network__clients'),
          },
        ],
      },
    ],
  };
}

/**
 * Utility function generates the help menu
 * @param {function} redirectWindow - function to redirect main window content
 * @param {function} download - function to download a resource from url
 * @param {{ version: string, url: string } | null} availableUpdate - newer release, if one was found
 * @param {function} checkForUpdates - function to manually check for a newer release
 * @returns {Object}
 */
function makeHelpMenu(redirectWindow, download, availableUpdate, checkForUpdates) {
  return {
    role: 'help',
    label: '說明',
    submenu: [
      {
        label: `Ontime ${releaseTag}`,
        click: () => redirectWindow('/editor?settings=about'),
      },
      availableUpdate
        ? { label: `下載 Ontime ${availableUpdate.version}`, click: () => download(availableUpdate.url) }
        : { label: '檢查更新', click: checkForUpdates },
      {
        type: 'separator',
      },
      makeItemOpenInBrowser('前往 GitHub', linkToGitHub),
      makeItemOpenInBrowser('線上說明文件', linkToDocs),
      makeItemOpenInBrowser('加入 Discord 社群', linkToDiscord),
    ],
  };
}

/**
 * Utility function to safely open a URL in the default browser
 * @param {string} label
 * @param {string} url
 * @returns {object} - MenuItem
 */
function makeItemOpenInBrowser(label, url) {
  return {
    label: `${label} ↗`,
    click: async () => {
      try {
        await shell.openExternal(url);
      } catch (_error) {
        /** unhandled error */
      }
    },
  };
}

/**
 * Utility function to open a file in the OS explorer / finder
 * @param {string} label
 * @param {string} path
 * @returns {object} - MenuItem
 */
function makeItemOpenInDesktop(label, path) {
  return {
    label,
    click: () => {
      try {
        shell.openPath(path);
      } catch (_error) {
        /** unhandled error */
      }
    },
  };
}

module.exports = { getApplicationMenu };
