const { Menu } = require('electron');

/**
 * Creates the application tray menu
 * @param {function} showApp - function for making the window visible
 * @param {function} askToQuit - function for quitting process
 * @returns {Menu} - application tray menu
 */
function getTrayMenu(showApp, askToQuit) {
  return Menu.buildFromTemplate([
    {
      label: '顯示 Ontime',
      click: showApp,
    },
    {
      label: '關閉程式',
      click: askToQuit,
    },
  ]);
}

module.exports = { getTrayMenu };
